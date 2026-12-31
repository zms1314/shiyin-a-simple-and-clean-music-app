package com.shiyin.player.imported;

import android.app.*;
import android.content.*;
import android.graphics.Bitmap;
import android.media.*;
import android.media.session.*;
import android.os.*;
import android.widget.RemoteViews;
import java.util.concurrent.*;
import org.json.JSONObject;

/** One session for System UI, headsets and older MediaStyle notification actions. */
public final class PlaybackService extends Service {
    private static final int ID=50;
    static final String CHANNEL="shiyin.playback";
    static final String COMPACT="shiyin.transport";
    private static final long ACTIONS=PlaybackState.ACTION_PLAY|PlaybackState.ACTION_PAUSE|
            PlaybackState.ACTION_PLAY_PAUSE|PlaybackState.ACTION_SEEK_TO|PlaybackState.ACTION_STOP|
            PlaybackState.ACTION_SKIP_TO_NEXT|PlaybackState.ACTION_SKIP_TO_PREVIOUS;
    final class LocalBinder extends Binder { PlaybackService get(){return PlaybackService.this;} }
    private final Handler main=new Handler(Looper.getMainLooper());
    private final ExecutorService images=Executors.newSingleThreadExecutor();
    private NotificationManager manager;
    private MainActivity owner;
    private MediaSession session;
    private PendingIntent open;
    private boolean running,foreground,compactMode;
    private final Runnable retire=()->{if(!running)hide();};
    private JSONObject track;
    private Bitmap image=PlayerGlass.DEFAULT;
    private Bitmap rowArt;
    private long lastPublished;
    private Future<?> picture;
    private int generation;
    private String lastArt="";
    private final BroadcastReceiver noisy=new BroadcastReceiver(){
        @Override public void onReceive(Context c,Intent i){if(running)command("pause",0);}
    };

    @Override public IBinder onBind(Intent intent){return new LocalBinder();}
    @Override public void onCreate(){
        super.onCreate();
        manager=getSystemService(NotificationManager.class);
        for(String key:new String[]{CHANNEL,COMPACT}){
            NotificationChannel channel=new NotificationChannel(key,CHANNEL.equals(key)?"系统媒体卡片":"通知栏播放控制",
                    NotificationManager.IMPORTANCE_DEFAULT);
            channel.setSound(null,null);channel.setShowBadge(false);channel.enableVibration(false);
            channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            channel.setDescription("显示正在播放的歌曲和播放控制按钮");
            manager.createNotificationChannel(channel);
        }
        Intent activity=new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP);
        open=PendingIntent.getActivity(this,0,activity,PendingIntent.FLAG_IMMUTABLE);
        IntentFilter filter=new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY);
        if(Build.VERSION.SDK_INT>=33)registerReceiver(noisy,filter,Context.RECEIVER_NOT_EXPORTED);
        else registerReceiver(noisy,filter);
    }
    private void createSession(){
        session=new MediaSession(this,"拾音");
        session.setSessionActivity(open);
        session.setPlaybackToLocal(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
        session.setCallback(new MediaSession.Callback(){
            public void onPlay(){command("play",0);}
            public void onPause(){command("pause",0);}
            public void onStop(){command("stop",0);}
            public void onSkipToNext(){command("next",0);}
            public void onSkipToPrevious(){command("prev",0);}
            public void onSeekTo(long ms){command("seek",ms);}
        },main);
        session.setActive(true);
    }
    private void command(String action,long ms){
        if(owner!=null)owner.js("window.mediaCommand?.("+JSONObject.quote(action)+","+ms+")");
        if("stop".equals(action))hide();
    }
    @Override public int onStartCommand(Intent intent,int flags,int startId){
        String action=intent==null?null:intent.getAction();
        if(owner==null||session==null){stopSelf(startId);return START_NOT_STICKY;}
        if(action!=null)command(action,0);
        return START_NOT_STICKY;
    }
    private PendingIntent control(String action){
        Intent intent=new Intent(this,PlaybackService.class).setAction(action);
        return PendingIntent.getService(this,0,intent,PendingIntent.FLAG_IMMUTABLE);
    }
    private Notification.Action button(String action,String label,int icon){
        return new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(this,icon),label,control(action)).build();
    }
    private static String time(long ms){
        long seconds=Math.max(0,ms/1000);
        return seconds/60+":"+(seconds%60<10?"0":"")+seconds%60;
    }
    private RemoteViews transportRow(boolean expanded){
        RemoteViews row=new RemoteViews(getPackageName(),expanded?R.layout.expanded_player:R.layout.compact_player);
        if(rowArt==null)rowArt=Bitmap.createScaledBitmap(image,160,160,true);
        row.setImageViewBitmap(R.id.glass,rowArt);
        row.setTextViewText(R.id.song,track.optString("title"));
        row.setTextViewText(R.id.singer,track.optString("artist"));
        row.setImageViewResource(R.id.toggle,running?R.drawable.toggle_pause:R.drawable.toggle_play);
        row.setContentDescription(R.id.toggle,running?"暂停":"播放");
        row.setOnClickPendingIntent(R.id.previous,control("prev"));
        row.setOnClickPendingIntent(R.id.toggle,control(running?"pause":"play"));
        row.setOnClickPendingIntent(R.id.next,control("next"));
        if(expanded){
            int total=Math.max(1,track.optInt("duration")),at=Math.max(0,Math.min(track.optInt("position"),total));
            row.setTextViewText(R.id.elapsed,time(at));
            row.setTextViewText(R.id.total,time(total));
            row.setProgressBar(R.id.played,total,at,false);
        }
        return row;
    }
    private Notification card(){
        Notification.Builder b=new Notification.Builder(this,compactMode?COMPACT:CHANNEL)
            .setSmallIcon(R.drawable.playing).setContentTitle(track.optString("title")).setContentText(track.optString("artist"))
            .setVisibility(Notification.VISIBILITY_PUBLIC).setContentIntent(open)
            .setCategory(Notification.CATEGORY_TRANSPORT).setOnlyAlertOnce(true).setShowWhen(false)
            .setOngoing(running).setDeleteIntent(PendingIntent.getService(this,1,
                new Intent(this,PlaybackService.class).setAction("stop"),PendingIntent.FLAG_IMMUTABLE));
        if(Build.VERSION.SDK_INT>=31)b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        // A MediaStyle notification can be moved entirely into the device's media hub.
        // Publish one ordinary, actionable row instead, keeping the MediaSession active.
        if(compactMode){
            return b.setStyle(new Notification.DecoratedCustomViewStyle())
                    .setCustomContentView(transportRow(false)).setCustomBigContentView(transportRow(true)).build();
        }
        b
            .addAction(button("prev","上一首",android.R.drawable.ic_media_previous))
            .addAction(running?button("pause","暂停",android.R.drawable.ic_media_pause):button("play","播放",android.R.drawable.ic_media_play))
            .addAction(button("next","下一首",android.R.drawable.ic_media_next))
            .setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(0,1,2));
        b.setLargeIcon(image);
        return b.build();
    }
    private void metadata(){
        MediaMetadata.Builder m=new MediaMetadata.Builder()
            .putString(MediaMetadata.METADATA_KEY_MEDIA_ID,track.optString("id"))
            .putString(MediaMetadata.METADATA_KEY_TITLE,track.optString("title"))
            .putString(MediaMetadata.METADATA_KEY_ARTIST,track.optString("artist"))
            .putLong(MediaMetadata.METADATA_KEY_DURATION,track.optLong("duration"));
        m.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART,image);
        session.setMetadata(m.build());
    }
    void render(MainActivity host,JSONObject next,CoverArt artwork){
        owner=host;
        if(next==null){hide();return;}
        boolean play=next.optBoolean("playing");
        if(!play&&session==null)return;
        boolean changed=track==null||!track.optString("id").equals(next.optString("id"))
                ||track.optLong("duration")!=next.optLong("duration")||!lastArt.equals(next.optString("cover"));
        boolean compact=next.optBoolean("compact",false)&&"ok".equals(host.notificationState(true));
        boolean republish=changed||running!=play||compactMode!=compact||
                (track!=null&&track.optBoolean("loading")!=next.optBoolean("loading"));
        compactMode=compact;
        track=next;running=play;
        if(session==null)createSession();
        if(changed){
            String src=next.optString("cover");
            if(!lastArt.equals(src)){
                int version=++generation;
                lastArt=src;image=PlayerGlass.DEFAULT;rowArt=null;
                if(picture!=null)picture.cancel(true);
                if(!src.isEmpty())picture=images.submit(()->{
                    Bitmap original=artwork.thumbnail(src);
                    if(original==null||Thread.currentThread().isInterrupted())return;
                    Bitmap bitmap=PlayerGlass.render(original);
                    main.post(()->{
                        if(generation!=version||session==null)return;
                        image=bitmap;rowArt=null;metadata();publish();
                    });
                });
            }
            metadata();
        }
        boolean loading=running&&track.optBoolean("loading");
        int state=loading?PlaybackState.STATE_BUFFERING:running?PlaybackState.STATE_PLAYING:PlaybackState.STATE_PAUSED;
        session.setPlaybackState(new PlaybackState.Builder().setActions(ACTIONS)
            .setState(state,track.optLong("position"),state==PlaybackState.STATE_PLAYING?1f:0f,SystemClock.elapsedRealtime()).build());
        if(!republish&&(!running||foreground)){
            if(compactMode&&SystemClock.elapsedRealtime()-lastPublished>1400&&
                    getSystemService(PowerManager.class).isInteractive())publish();
            return;
        }
        main.removeCallbacks(retire);
        publish();
        if(!running)main.postDelayed(retire,180000);
    }
    void refresh(){
        if(session==null||owner==null||track==null)return;
        compactMode=track.optBoolean("compact",false)&&"ok".equals(owner.notificationState(true));
        publish();
    }
    private void publish(){
        lastPublished=SystemClock.elapsedRealtime();
        if(running&&!foreground){
            try{
                startForegroundService(new Intent(this,PlaybackService.class));
                startForeground(ID,card());foreground=true;
                return;
            }catch(RuntimeException e){
                android.util.Log.w("ShiYinSession","Foreground playback unavailable",e);
                if(compactMode){
                    compactMode=false;
                    try{startForeground(ID,card());foreground=true;return;}
                    catch(RuntimeException missing){android.util.Log.w("ShiYinSession","Media fallback unavailable",missing);}
                }
                stopSelf();
            }
        }
        try{manager.notify(ID,card());}
        catch(RuntimeException ex){android.util.Log.w("ShiYinSession","Notification unavailable",ex);}
    }
    void detach(MainActivity host){
        if(host==owner){owner=null;hide();}
    }
    private void hide(){
        ++generation;main.removeCallbacks(retire);
        if(picture!=null)picture.cancel(true);
        if(session!=null){session.setActive(false);session.release();session=null;}
        if(foreground){stopForeground(STOP_FOREGROUND_REMOVE);foreground=false;stopSelf();}
        manager.cancel(ID);running=false;track=null;lastArt="";image=PlayerGlass.DEFAULT;rowArt=null;
    }
    @Override public void onDestroy(){
        hide();owner=null;images.shutdownNow();unregisterReceiver(noisy);super.onDestroy();
    }
}
