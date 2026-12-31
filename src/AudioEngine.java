package com.shiyin.player.imported;

import android.media.*;
import android.os.Handler;
import android.os.HandlerThread;
import java.util.concurrent.*;
import org.json.*;

/** Keep network player setup, seeking and release off the screen's looper. */
final class AudioEngine {
    private final MainActivity host;
    private final SongDownloads downloads;
    final AudioCache cache;
    private final ExecutorService pool=Executors.newFixedThreadPool(4);
    private final HandlerThread thread=new HandlerThread("ShiYinAudio");
    private final Handler handler;
    private final AudioManager audio;
    private final android.os.PowerManager power;
    private boolean visible=true,conserve;
    private long lastPowerCheck;
    private final AudioAttributes attrs=new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build();
    private AudioFocusRequest focus;
    private int focusVersion;
    private MediaPlayer player;
    private final PlayerEqualizer equalizer=new PlayerEqualizer();
    private int eqMode;
    private AudioCache.Stream activeStream;
    private Staged staged;
    private Staged[] contenders;
    private Staged firstBackup;
    private final Runnable expandRace=this::continueRace;
    private boolean kugouRetried;
    private String rejectedRecording="";
    private boolean paused;
    private final Runnable expirePause=()->{if(paused)release();};
    private int previousTicket=-1;
    private static final class Staged {
        int ticket,site,slot=-1;
        JSONObject track,pick;
        MediaPlayer player;
        AudioCache.Stream stream;
        Future<?> task;
        Runnable deadline;
        boolean armed,offered,disk;
        long preparingAt,connectionMs;
    }
    private int ticket=-1,offset,quality,cursor;
    private long startedAt;
    private volatile int attempt;
    private boolean ready,respectFocus;
    private JSONObject track;
    private JSONArray choices;
    private Future<?> resolver;
    private int pendingSite;
    private String pendingId;
    private String pendingLyrics="";
    private Runnable timeout;

    private final PlatformAccounts streaming;
    AudioEngine(MainActivity activity,SongDownloads downloads,PlatformAccounts streaming){
        this.streaming=streaming;
        host=activity;this.downloads=downloads;audio=host.getSystemService(AudioManager.class);
        power=host.getSystemService(android.os.PowerManager.class);
        cache=new AudioCache(host,()->host.js("window.audioCacheSaved?.()"));
        thread.start();handler=new Handler(thread.getLooper());
    }
    void post(Runnable task){handler.post(task);}
    void setEqualizer(int mode,int[] levels){
        eqMode=mode;
        equalizer.configure(mode==0?null:levels);
        if(player!=null&&(ready||paused))applyEqualizer(player);
        if(staged!=null&&staged.armed)equalizer.apply(staged.player);
    }
    private void applyEqualizer(MediaPlayer target){
        boolean applied=equalizer.apply(target);
        if(eqMode!=0)host.js("window.equalizerResult?.("+ticket+","+eqMode+","+applied+")");
    }
    void visibility(boolean foreground){
        visible=foreground;
        updatePower(true);
        if(ready){
            handler.removeCallbacks(tick);
            handler.post(tick);
        }
    }
    private void updatePower(boolean force){
        long now=android.os.SystemClock.elapsedRealtime();
        if(!force&&now-lastPowerCheck<30000)return;
        lastPowerCheck=now;
        boolean save=power.isPowerSaveMode();
        if(android.os.Build.VERSION.SDK_INT>=29){
            try{save|=power.getCurrentThermalStatus()>=android.os.PowerManager.THERMAL_STATUS_MODERATE;}
            catch(RuntimeException ignored){}
        }
        if(force||save!=conserve){
            conserve=save;
            host.playbackVisibility(visible,conserve);
        }
    }
    private void send(String type,String payload){
        if(ticket>=0)host.js("window.trackEvent?.("+ticket+",'"+type+"',"+payload+")");
    }
    void start(int id,String json,int offset,int quality,boolean requestFocus){
        JSONObject incoming;
        try{incoming=new JSONObject(json);}
        catch(JSONException e){release();ticket=id;fail();return;}
        // Automatic matches may fill in previously empty IDs during playback.
        // They must not invalidate a short pause of the same queue entry.
        if(paused&&this.quality==quality&&incoming.has("session")&&
                incoming.optString("session").equals(track.optString("session"))&&resume(id,offset,requestFocus))return;
        release();
        this.ticket=id;this.offset=Math.max(0,offset);this.quality=quality;this.respectFocus=requestFocus;
        startedAt=android.os.SystemClock.elapsedRealtime();
        try{
            track=incoming;choices=track.getJSONArray("choices");cursor=0;
            next();
        }catch(Exception e){fail();}
    }
    // Keep a prepared decoder across short interruptions without holding focus
    // or a second decoder. A different queue entry, source or quality starts fresh.
    void pause(int id){
        if(id!=ticket||!ready){stop(id);return;}
        try{
            player.pause();
            paused=true;ready=false;
            handler.removeCallbacks(tick);
            if(focus!=null){audio.abandonAudioFocusRequest(focus);focus=null;}
            unstage();
            handler.postDelayed(expirePause,60000);
        }catch(RuntimeException e){release();}
    }
    private boolean resume(int id,int target,boolean exclusive){
        handler.removeCallbacks(expirePause);
        paused=false;respectFocus=exclusive;ticket=id;previousTicket=-1;
        try{
            int duration=player.getDuration(),position=player.getCurrentPosition();
            if(!requestFocus()){send("interrupted","0");release();return true;}
            if(Math.abs(position-target)>250||target==0){
                position=Math.max(0,target);
                player.seekTo(position,MediaPlayer.SEEK_CLOSEST);
            }
            player.start();ready=true;lastPosition=offset=position;
            int site=choices.getJSONObject(cursor-1).getInt("site");
            send("ready","["+site+","+duration+","+position+"]");
            handler.postDelayed(tick,370);
            android.util.Log.i("ShiYinAudio","resumed prepared player site="+site);
            return true;
        }catch(Exception e){return false;}
    }
    private boolean hasAlternate(){
        return track.optBoolean("fastFallback")&&
                (cursor<Math.min(8,choices.length())||track.optBoolean("anotherSource"));
    }
    private void next(){
        clearPlayer();
        if(cursor>=choices.length()||cursor>=8){fail();return;}
        final int run=attempt;
        final JSONObject pick=choices.optJSONObject(cursor++);
        if(pick==null){fail();return;}
        final int site=pick.optInt("site",-2);
        final String selected=pick.optString("id","");
        // Consume the pre-resolved URL once, never on a retry or resume.
        Object initial=cursor==1?track.remove("initialUrl"):null;
        final int level=quality;
        if(site < -2||site>8||site==5){fail();return;}
        timeout=()->{if(run==attempt&&!ready)next();};
        // When another platform is available, do not spend the entire
        // single-source timeout on a stalled lookup. Manual picks keep it.
        handler.postDelayed(timeout,site<0?7000:hasAlternate()?5800:29000);
        if(site==-2){load(run,site,selected,null,null);return;}
        if(site==-1){
            if(!selected.matches("[0-9]{1,18}")){fail();return;}
            load(run,site,selected,null,null);return;
        }
        send("loading",Integer.toString(site));
        if(track.optBoolean("platform")){
            streaming.resolve(ticket,site,pick,level,(url,reason)->post(()->{
                if(run!=attempt)return;
                if(url==null){send("failed",JSONObject.quote(reason));release();return;}
                connectResolved(run,site,selected,pick,"",url);
            }));
            return;
        }
        java.io.File hit=cache.hit(pick.optString("cacheKey"));
        if(hit!=null){
            android.util.Log.i("ShiYinCache","hit site="+site);
            load(run,site,selected,hit.getAbsolutePath(),null);return;
        }
        if(!selected.isEmpty()&&!selected.matches("[a-zA-Z0-9]{1,64}")){next();return;}
        pendingSite=site;pendingId=selected;
        boolean fast=site==6&&!selected.isEmpty()&&initial instanceof String&&track.optBoolean("fastFallback");
        boolean race=cursor==1&&site==6&&offset==0&&track.optBoolean("fastRace")&&
                choices.length()>=3&&choices.optJSONObject(1).optInt("site")==0&&choices.optJSONObject(2).optInt("site")==1;
        if(race){
            handler.removeCallbacks(timeout);
            contenders=new Staged[5];
            for(int i=0;i<3;i++)addContender(i);
            cursor=3;
            handler.postDelayed(expandRace,1800);
        }
        host.js("window.lxResolve?.("+ticket+","+run+","+site+","+JSONObject.quote(selected)+","+level+","+fast+","+race+")");
        // Use the normal connection, cache and duration checks without waiting
        // for the WebView to answer while it is painting the new player.
        if(fast)resolved(run,(String)initial,selected,pick.optString("cacheKey"),pick.optInt("time"));
    }
    // A ready address can overtake a slow lookup or connection. Move only
    // that candidate forward, preserving all untried sites if it fails the
    // duration check. A late request must never interrupt audible playback.
    void preferReady(int run,int site){
        if(run!=attempt||ready||paused||ticket<0||contenders!=null||!track.optBoolean("fastFallback"))return;
        try{
            for(int i=cursor;i<Math.min(8,choices.length());i++){
                JSONObject pick=choices.getJSONObject(i);
                if(pick.getInt("site")!=site)continue;
                for(int j=i;j>cursor;j--)choices.put(j,choices.get(j-1));
                choices.put(cursor,pick);
                next();
                return;
            }
        }catch(JSONException ignored){}
    }
    void resolved(int run,String url,String id,String cacheKey,int matchedSeconds){
        if(run!=attempt||pendingId==null)return;
        pendingId=null;
        if(contenders!=null){raceResult(run,6,url,id,cacheKey,matchedSeconds);return;}
        if(id==null||!id.matches("[a-zA-Z0-9]{1,64}")){next();return;}
        final int site=pendingSite;
        JSONObject pick=choices.optJSONObject(cursor-1);
        final String key=pick.has("cacheKey")?cacheKey:"";
        try{
            pick.put("id",id).put("cacheKey",key);
            if(matchedSeconds>0)pick.put("time",matchedSeconds);
        }catch(JSONException e){next();return;}
        if(hasAlternate()){
            handler.removeCallbacks(timeout);
            handler.postDelayed(timeout,5500);
        }
        java.io.File hit=cache.hit(key);
        if(hit!=null){load(run,site,id,hit.getAbsolutePath(),null);return;}
        if(url==null||url.isEmpty()){next();return;}
        connectResolved(run,site,id,pick,key,url);
    }
    private void connectResolved(int run,int site,String id,JSONObject pick,String key,String url){
        int seconds=expectedSeconds(track,pick);
        String owner=track.optString("cacheOwner");
        resolver=pool.submit(()->{
            try{
                String safe=LxTransport.safeAddress(url).toString();
                AudioCache.Stream stream=key.isEmpty()?null:cache.open(key,safe,seconds,owner);
                if(!handler.post(()->{
                    if(attempt==run)load(run,site,id,safe,stream);
                    else if(stream!=null)stream.close();
                })&&stream!=null)stream.close();
            }catch(Exception e){handler.post(()->{if(attempt==run)next();});}
        });
    }
    private Staged addContender(int slot){
        Staged s=contenders[slot]=new Staged();
        s.slot=slot;s.track=track;s.pick=choices.optJSONObject(slot);s.site=s.pick.optInt("site");
        s.deadline=()->rejectStage(s);
        handler.postDelayed(s.deadline,slot==0&&kugouRetried?3600:5800);
        return s;
    }
    // Keep the same attempt and decoder while opening Kuwo, then Migu.
    // A normal fast Kugou start needs no extra catalog or stream requests.
    private void continueRace(){
        if(contenders==null||ready||firstBackup!=null)return;
        handler.removeCallbacks(expandRace);
        JSONObject pick=choices.optJSONObject(cursor);
        int site=pick==null?-1:pick.optInt("site",-1);
        if(cursor<contenders.length&&(site==2||site==7)&&(cursor==3||contenders[cursor-1]==null)){
            if(cursor==3){
                long elapsed=android.os.SystemClock.elapsedRealtime()-startedAt;
                int delay=contenders[1]!=null||contenders[2]!=null?1800:contenders[0]!=null?450:0;
                if(elapsed<delay){handler.postDelayed(expandRace,delay-elapsed);return;}
            }
            addContender(cursor++);
            host.js("window.lxContinueRace?.("+ticket+","+attempt+","+site+",'')");
        }
        if(cursor>3&&contenders[cursor-1]!=null&&contenders[0]==null&&!kugouRetried){
            // The original lxResult can arrive after its deadline. Only the
            // new raceResult channel may fill the replacement slot.
            pendingId=null;pendingLyrics="";kugouRetried=true;
            addContender(0);
            host.js("window.lxContinueRace?.("+ticket+","+attempt+",6,"+JSONObject.quote(rejectedRecording)+")");
        }
        for(Staged other:contenders)if(other!=null)return;
        next();
    }
    void raceResult(int run,int site,String url,String id,String key,int seconds){
        if(run!=attempt||ready||contenders==null)return;
        Staged s=null;
        for(Staged candidate:contenders)if(candidate!=null&&candidate.site==site){s=candidate;break;}
        if(s==null||s.offered)return;
        s.offered=true;
        try{
            if(id==null||!id.matches("[a-zA-Z0-9]{1,64}")){rejectStage(s);return;}
            s.pick.put("id",id).put("cacheKey",key);
            if(seconds>0)s.pick.put("time",seconds);
            if(site!=6||!kugouRetried){
                handler.removeCallbacks(s.deadline);
                handler.postDelayed(s.deadline,5500);
            }
            connectStage(s,url);
        }catch(Exception e){rejectStage(s);}
    }
    private boolean currentStage(Staged s){
        return s.slot<0?staged==s:contenders!=null&&contenders[s.slot]==s;
    }
    private void promote(Staged s){
        if(!currentStage(s)||!s.armed||ready)return;
        try{
            int duration=s.player.getDuration();
            if(!requestFocus()){send("interrupted","0");release();return;}
            applyEqualizer(s.player);
            s.player.start();
            player=s.player;activeStream=s.stream;
            if(s.slot!=cursor-1){choices.put(s.slot,choices.get(cursor-1));choices.put(cursor-1,s.pick);}
            listen(player,attempt,s.disk||s.stream!=null);
            pendingId=null;
            if(s.site!=6)pendingLyrics="";
            ready=true;lastPosition=0;
            if(activeStream!=null)activeStream.started(duration,connectionTime());
            android.util.Log.i("ShiYinAudio","race site="+s.site+" readyMs="+(android.os.SystemClock.elapsedRealtime()-startedAt));
            send("ready","["+s.site+","+duration+",0]");
            handler.postDelayed(tick,370);
            if(!pendingLyrics.isEmpty())publishLyrics();
            contenders[s.slot]=null;
            clearRace();
        }catch(Exception e){rejectStage(s);}
    }
    private void clearRace(){
        handler.removeCallbacks(expandRace);
        kugouRetried=false;rejectedRecording="";
        firstBackup=null;
        Staged[] old=contenders;contenders=null;
        if(old!=null)for(Staged s:old)if(s!=null)disposeStage(s);
    }
    void lyrics(int run,String value){
        if(attempt!=run||value==null||value.length()>190000)return;
        pendingLyrics=value;
        if(ready)publishLyrics();
    }
    private void publishLyrics(){
        send("lyrics",JSONObject.quote(pendingLyrics).replace("\u2028","\\u2028").replace("\u2029","\\u2029"));
    }
    private MediaPlayer createPlayer(){
        MediaPlayer p=new MediaPlayer();
        p.setAudioAttributes(attrs);
        p.setWakeMode(host,android.os.PowerManager.PARTIAL_WAKE_LOCK);
        return p;
    }
    private void listen(MediaPlayer p,int run,boolean cached){
        p.setOnSeekCompleteListener(mp->{
            if(run==attempt&&mp==player&&ready){
                handler.removeCallbacks(tick);
                handler.post(tick);
            }
        });
        p.setOnErrorListener((mp,what,extra)->{
            if(run==attempt&&mp==player){
                if(paused){release();return true;}
                if(ready)offset=lastPosition;
                retry(run,cached);
            }
            return true;
        });
        p.setOnCompletionListener(mp->{
            if(run!=attempt||mp!=player||paused)return;
            if(staged!=null&&staged.armed)advance();
            else{send("ended","0");release();}
        });
    }
    private void retry(int run,boolean cached){
        if(run!=attempt)return;
        if(cached){
            JSONObject pick=choices.optJSONObject(cursor-1);
            cache.remove(pick.optString("cacheKey"));pick.remove("cacheKey");
            cursor--;
        }
        next();
    }
    private static int expectedSeconds(JSONObject track,JSONObject pick){
        int original=track.optInt("time");
        return original>0?original:pick.optInt("time");
    }
    private boolean acceptsRecording(JSONObject meta,JSONObject pick,int site,int ms,boolean fromDisk,boolean staging){
        if(site<0)return true;
        int expected=expectedSeconds(meta,pick);
        if(RecordingDuration.playable(site,meta.optInt("originalSite"),expected,ms)
                &&(!staging||RecordingDuration.completeFile(ms,expected)))return true;
        android.util.Log.w("ShiYinAudio","Skipped mismatched recording site="+site+" lengthMs="+ms+" expectedSec="+expected);
        // Only evict a failed private cache entry. Never delete a local song.
        int ownSeconds=pick.optInt("time");
        if(fromDisk&&!RecordingDuration.completeFile(ms,ownSeconds>0?ownSeconds:expected)){
            cache.remove(pick.optString("cacheKey"));
        }
        return false;
    }
    private long connectionTime(){
        return android.os.SystemClock.elapsedRealtime()-startedAt+Math.max(0,track.optLong("priorMs"));
    }
    private void load(int run,int site,String id,String url,AudioCache.Stream stream){
        activeStream=stream;
        boolean cached=stream!=null||url!=null&&url.startsWith("/");
        try {
            MediaPlayer p=player=createPlayer();
            listen(p,run,cached);
            p.setOnPreparedListener(mp->{
                if(run!=attempt)return;
                try{
                    handler.removeCallbacks(timeout);
                    int duration=mp.getDuration();
                    if(!acceptsRecording(track,choices.optJSONObject(cursor-1),site,duration,cached&&stream==null,false)){
                        next();return;
                    }
                    if(offset>0&&duration>0&&offset>=duration)offset=0;
                    if(!requestFocus()){send("interrupted","0");release();return;}
                    if(offset>0)mp.seekTo(offset,MediaPlayer.SEEK_CLOSEST);
                    applyEqualizer(mp);
                    mp.start();
                    android.util.Log.i("ShiYinAudio","site="+site+" readyMs="+(android.os.SystemClock.elapsedRealtime()-startedAt));
                    ready=true;lastPosition=offset;
                    if(offset==0&&stream!=null)stream.started(duration,connectionTime());
                    send("ready","["+site+","+duration+","+offset+"]");
                    handler.postDelayed(tick,370);
                    if(site>=0&&!pendingLyrics.isEmpty())publishLyrics();
                }catch(RuntimeException e){next();}
            });
            if(site==-2){
                try{p.setDataSource(host,downloads.local(id));}
                catch(Exception ex){send("missing","0");throw ex;}
            }else if(site==-1)p.setDataSource(host,PhoneMusic.uri(Long.parseLong(id)));
            else if(stream!=null)p.setDataSource(stream);
            else p.setDataSource(url);
            p.prepareAsync();
        }catch(Exception e){if(stream!=null)stream.close();retry(run,cached);}
    }
    /** Prepare a second decoder. Android switches audio before JS redraws the queue. */
    void stage(int current,int key,String json,String raw){
        if(current!=ticket||!ready)return;
        unstage();
        if(key<=0)return;
        Staged s=staged=new Staged();
        try{
            s.ticket=key;s.track=new JSONObject(json);
            s.preparingAt=android.os.SystemClock.elapsedRealtime()-Math.max(0,s.track.optLong("priorMs"));
            JSONObject pick=s.pick=s.track.getJSONArray("choices").getJSONObject(0);
            s.site=pick.getInt("site");
            s.deadline=()->{if(!s.armed)rejectStage(s);};
            if(s.site>=0&&s.track.optBoolean("platform")){
                handler.postDelayed(s.deadline,26000);
                streaming.resolve(s.ticket,s.site,pick,quality,(url,reason)->post(()->{
                    if(!currentStage(s))return;
                    if(url==null){rejectStage(s);return;}
                    connectStage(s,url);
                }));
                return;
            }
            handler.postDelayed(s.deadline,s.track.getJSONArray("choices").length()>1?6000:11000);
            connectStage(s,raw);
        }catch(Exception e){rejectStage(s);}
    }
    private void connectStage(Staged s,String raw){
        JSONObject pick=s.pick;
        String id=pick.optString("id"),name=s.track.optBoolean("platform")?"":pick.optString("cacheKey");
        if(s.site<0){prepareNext(s,id,null,null);return;}
        java.io.File hit=cache.hit(name);
        if(hit!=null){s.disk=true;prepareNext(s,id,hit.getAbsolutePath(),null);return;}
        if(raw==null||raw.isEmpty()){rejectStage(s);return;}
        s.task=pool.submit(()->{
            try{
                String safe=LxTransport.safeAddress(raw).toString();
                AudioCache.Stream stream=name.isEmpty()?null:cache.open(name,safe,expectedSeconds(s.track,pick),s.track.optString("cacheOwner"));
                if(!handler.post(()->prepareNext(s,id,safe,stream))&&stream!=null)stream.close();
            }catch(Exception e){handler.post(()->rejectStage(s));}
        });
    }
    // Only a failed preparation should trigger another choice. Explicit
    // cancellation or a callback from an old queue must never schedule one.
    private void rejectStage(Staged s){
        if(!currentStage(s))return;
        if(s.slot>=0){
            contenders[s.slot]=null;
            disposeStage(s);
            if(firstBackup==s)firstBackup=null;
            if(contenders[0]==null&&firstBackup!=null){promote(firstBackup);return;}
            continueRace();
            return;
        }
        unstage();
        if(ready)send("stageRejected",Integer.toString(s.ticket));
    }
    private void prepareNext(Staged s,String id,String url,AudioCache.Stream stream){
        if(!currentStage(s)){if(stream!=null)stream.close();return;}
        s.stream=stream;
        try{
            MediaPlayer p=s.player=createPlayer();
            p.setOnErrorListener((mp,what,extra)->{rejectStage(s);return true;});
            p.setOnPreparedListener(mp->{
                if(!currentStage(s)||s.slot<0&&!ready)return;
                try{
                    if(!acceptsRecording(s.track,s.pick,s.site,mp.getDuration(),s.disk,s.slot<0)){
                        if(s.slot==0)rejectedRecording=s.pick.optString("id");
                        rejectStage(s);
                        return;
                    }
                    if(s.slot>=0){
                        s.armed=true;
                        handler.removeCallbacks(s.deadline);
                        // A near tie goes to Kugou. A stalled primary must never
                        // hold a playable alternative for seconds.
                        if(s.site!=6&&contenders[0]!=null){
                            if(firstBackup==null)firstBackup=s;
                            handler.postDelayed(()->promote(s),60);
                        }else promote(s);
                        return;
                    }
                    equalizer.apply(mp);
                    player.setNextMediaPlayer(mp);
                    s.connectionMs=android.os.SystemClock.elapsedRealtime()-s.preparingAt;
                    s.armed=true;
                    handler.removeCallbacks(s.deadline);
                    send("armed",String.valueOf(s.ticket));
                    android.util.Log.i("ShiYinAudio","next prepared site="+s.site);
                }catch(RuntimeException e){rejectStage(s);}
            });
            if(s.site==-2)p.setDataSource(host,downloads.local(id));
            else if(s.site==-1)p.setDataSource(host,PhoneMusic.uri(Long.parseLong(id)));
            else if(stream!=null)p.setDataSource(stream);
            else p.setDataSource(url);
            p.prepareAsync();
        }catch(Exception e){rejectStage(s);}
    }
    void takeNext(int owner,int target){
        if(owner!=ticket)return;
        if(staged!=null&&staged.armed&&staged.ticket==target){
            try{
                player.setNextMediaPlayer(null);
                player.pause();
                staged.player.start();
                advance();
                return;
            }catch(RuntimeException ignored){}
        }
        send("ended","0");release();
    }
    private void advance(){
        Staged s=staged;staged=null;
        MediaPlayer prior=player;
        player=s.player;track=s.track;choices=track.optJSONArray("choices");
        cursor=1;offset=lastPosition=0;pendingId=null;pendingLyrics="";
        startedAt=android.os.SystemClock.elapsedRealtime();
        listen(player,++attempt,false);
        equalizer.release(prior);
        prior.release();
        if(activeStream!=null)activeStream.close();
        activeStream=s.stream;
        try{
            int duration=player.getDuration();
            lastPosition=Math.max(0,player.getCurrentPosition());
            if(activeStream!=null)activeStream.started(duration,s.connectionMs);
            send("advance","["+s.ticket+","+s.site+","+duration+","+lastPosition+"]");
            previousTicket=ticket;ticket=s.ticket;
            applyEqualizer(player);
            handler.removeCallbacks(tick);
            handler.postDelayed(tick,370);
            android.util.Log.i("ShiYinAudio","seamless transition site="+s.site);
        }catch(RuntimeException e){send("ended","0");release();}
    }
    private void unstage(){
        Staged s=staged;staged=null;
        if(s==null)return;
        if(s.armed&&player!=null)try{player.setNextMediaPlayer(null);}catch(RuntimeException ignored){}
        disposeStage(s);
    }
    private void disposeStage(Staged s){
        if(s.track!=null&&s.track.optBoolean("platform"))streaming.cancelStream(s.ticket);
        if(s.deadline!=null)handler.removeCallbacks(s.deadline);
        if(s.task!=null)s.task.cancel(true);
        if(s.player!=null){equalizer.release(s.player);s.player.release();}
        if(s.stream!=null)s.stream.close();
    }
    void focusPolicy(boolean exclusive){
        respectFocus=exclusive;
        if(!exclusive&&focus!=null){audio.abandonAudioFocusRequest(focus);focus=null;}
        if(exclusive&&ready&&focus==null&&!requestFocus()){send("interrupted","0");release();}
    }
    private boolean requestFocus(){
        if(!respectFocus)return true;
        final int owner=++focusVersion;
        focus=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN).setAudioAttributes(attrs)
                .setOnAudioFocusChangeListener(change->{
                    if(change<0&&owner==focusVersion&&respectFocus&&focus!=null&&ticket>=0){send("interrupted","0");release();}
                },handler).build();
        return audio.requestAudioFocus(focus)==AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
    }
    private int lastPosition;
    private final Runnable tick=new Runnable(){
        @Override public void run(){
            if(!ready||player==null)return;
            try{
                if(visible)updatePower(false);
                lastPosition=Math.max(0,player.getCurrentPosition());
                send("time",lastPosition+","+System.currentTimeMillis());
                // MediaSession and the visible WebView both interpolate time.
                // Hidden playback only needs occasional corrections and a
                // prompt wake-up when entering the next-song preparation window.
                int interval=visible?(conserve?1500:1000):(power.isInteractive()?10000:15000);
                if(!visible&&staged==null){
                    int until=player.getDuration()-lastPosition-(conserve?16000:24000);
                    if(until>0)interval=Math.min(interval,Math.max(250,until));
                }
                handler.postDelayed(this,interval);
            }catch(IllegalStateException ignored){}
        }
    };
    void seek(int id,int ms){
        if(id!=ticket)return;
        offset=Math.max(0,ms);
        if(ready&&player!=null)try{player.seekTo(offset,MediaPlayer.SEEK_CLOSEST);}catch(IllegalStateException ignored){}
    }
    private void fail(){
        send("failed","0");
        release();
    }
    private void clearPlayer(){
        if(ticket>=0&&track!=null&&track.optBoolean("platform"))streaming.cancelStream(ticket);
        clearRace();
        unstage();
        paused=false;handler.removeCallbacks(expirePause);
        ++attempt;ready=false;
        handler.removeCallbacks(tick);
        if(timeout!=null)handler.removeCallbacks(timeout);
        if(resolver!=null)resolver.cancel(true);
        pendingId=null;pendingLyrics="";
        if(player!=null){equalizer.release(player);player.release();player=null;}
        if(activeStream!=null){activeStream.close();activeStream=null;}
        if(focus!=null){audio.abandonAudioFocusRequest(focus);focus=null;}
    }
    private void release(){clearPlayer();ticket=previousTicket=-1;}
    void stop(int id){if(id==ticket||id==previousTicket)release();}
    void close(){streaming.close();post(()->{release();pool.shutdownNow();cache.close();thread.quitSafely();});}
}
