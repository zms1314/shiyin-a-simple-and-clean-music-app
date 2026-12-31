package com.shiyin.player.imported;

import android.content.*;
import android.net.Uri;
import android.widget.Toast;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;
import org.json.*;

/** Catalog metadata, matching and optional copying of public song links. */
final class Catalog {
    private static final String[] DEST={
        "https://music.163.com/song?id=",
        "https://y.qq.com/n/ryqq_v2/songDetail/",
        "https://www.kuwo.cn/play_detail/",
        "https://audius.co/tracks/",
        "https://music.douyin.com/qishui/share/track?track_id=",
        "",
        "https://www.kugou.com/song/#hash=",
        "https://music.migu.cn/v3/music/song/",
        "https://www.bilibili.com/video/"
    };
    private final MainActivity host;
    private final ExecutorService pool=Executors.newFixedThreadPool(4);
    private final ThreadPoolExecutor lookups=new ThreadPoolExecutor(3,3,30,TimeUnit.SECONDS,new ArrayBlockingQueue<>(6));
    private static final class Lookup {
        volatile HttpURLConnection connection;
    }
    private final ConcurrentHashMap<Integer,Lookup> pending=new ConcurrentHashMap<>();
    private final HttpURLConnection[] current=new HttpURLConnection[3];
    private volatile int generation;
    Catalog(MainActivity host){this.host=host;}

    void copy(int site,String id){
        if(site<0||site>=DEST.length||DEST[site].isEmpty()||id==null||!id.matches("[0-9A-Za-z]{1,64}"))return;
        String address=DEST[site]+id;
        host.getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("歌曲链接",address));
        Toast.makeText(host,"已复制歌曲链接",Toast.LENGTH_SHORT).show();
    }
    synchronized void search(int request,String term,int flags,int page){
        if(page<1||page>4)return;
        generation=request;
        for(int i=0;i<current.length;i++) {
            final int site=i;
            HttpURLConnection prior=current[i];current[i]=null;
            if(prior!=null&&!pool.isShutdown())pool.execute(prior::disconnect);
            if(pool.isShutdown()||term==null||term.isEmpty()||term.length()>60||(flags&(1<<site))==0)continue;
            pool.execute(()->{
                if(generation!=request)return;
                String value="null";
                try{
                    value=query(request,site,term,page).toString().replace("\u2028","\\u2028").replace("\u2029","\\u2029");
                }catch(Exception e){
                    android.util.Log.w("ShiYinCatalog","source "+site+" "+e.getClass().getSimpleName());
                }
                if(generation!=request)return;
                String script="window.catalogDone?.("+request+","+site+","+page+","+value+")";
                host.runOnUiThread(()->{if(generation==request)host.js(script);});
            });
        }
    }
    // Independent of visible searches. The WebView ranks these rows together
    // with the same Kugou/Migu results it uses for the platform tabs.
    void lookup(int id,int site,String term){
        if(site<0||site>=current.length||term==null||term.isEmpty()||term.length()>144){
            host.js("window.lxReply?.("+id+",null)");return;
        }
        Lookup task=new Lookup();
        pending.put(id,task);
        try{
            lookups.execute(()->{
                if(pending.get(id)!=task)return;
                String rows="null";
                try{rows=query(-id,site,term,1).toString().replace("\u2028","\\u2028").replace("\u2029","\\u2029");}
                catch(Exception ignored){}
                if(pending.remove(id,task))host.js("window.lxReply?.("+id+","+rows+")");
            });
        }catch(RejectedExecutionException e){pending.remove(id,task);host.js("window.lxReply?.("+id+",null)");}
    }
    void cancelLookup(int id){
        Lookup task=pending.remove(id);
        if(task==null)return;
        HttpURLConnection conn=task.connection;
        if(conn!=null)try{pool.execute(conn::disconnect);}catch(RejectedExecutionException ignored){}
    }
    synchronized void close(){
        search(-1,null,0,1);
        for(int id:pending.keySet())cancelLookup(id);
        pool.shutdownNow();lookups.shutdownNow();
    }

    private JSONArray query(int request,int site,String term,int page)throws Exception{
        String q=Uri.encode(term);
        String address;
        byte[] body=null;
        if(site==1){
            address="https://u.y.qq.com/cgi-bin/musicu.fcg";
            JSONObject params=new JSONObject().put("num_per_page",30).put("page_num",page).put("query",term).put("search_type",0);
            JSONObject task=new JSONObject().put("method","DoSearchForQQMusicDesktop")
                    .put("module","music.search.SearchCgiService").put("param",params);
            body=new JSONObject().put("req_1",task).toString().getBytes(StandardCharsets.UTF_8);
        }else if(site==0){
            address="https://music.163.com/api/cloudsearch/pc?s="+q+"&type=1&offset="+((page-1)*30)+"&limit=30";
        }else{
            address="https://search.kuwo.cn/r.s?all="+q+"&ft=music&itemset=web_2013&client=kt&pn="+(page-1)+"&rn=30&rformat=json&encoding=utf8&pcjson=1";
        }
        HttpURLConnection conn=(HttpURLConnection)new URL(address).openConnection();
        if(request>=0)synchronized(this){
            if(generation!=request)throw new InterruptedIOException();
            current[site]=conn;
        }
        JSONObject data;
        try{
            if(request<0){
                Lookup task=pending.get(-request);
                if(task==null)throw new InterruptedIOException();
                task.connection=conn;
                if(pending.get(-request)!=task)throw new InterruptedIOException();
            }
            conn.setConnectTimeout(request<0?2000:5500);conn.setReadTimeout(request<0?2600:7200);
            conn.setInstanceFollowRedirects(false);conn.setUseCaches(false);
            conn.setRequestProperty("Accept","application/json");
            if(site==2)conn.setRequestProperty("Referer","https://www.kuwo.cn/");
            if(body!=null){
                conn.setRequestMethod("POST");conn.setDoOutput(true);
                conn.setRequestProperty("User-Agent","Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36");
                conn.setRequestProperty("Content-Type","application/json");
                conn.setFixedLengthStreamingMode(body.length);
                try(OutputStream stream=conn.getOutputStream()){stream.write(body);}
            }
            if(conn.getResponseCode()!=200)throw new IOException();
            try(InputStream in=conn.getInputStream();ByteArrayOutputStream buf=new ByteArrayOutputStream()){
                byte[] block=new byte[16384];
                int count;
                while((count=in.read(block))!=-1){
                    if(buf.size()+count>1500000||(request>=0?generation!=request:!pending.containsKey(-request)))throw new IOException();
                    buf.write(block,0,count);
                }
                data=new JSONObject(buf.toString("UTF-8"));
            }
        }finally{
            synchronized(this){if(current[site]==conn)current[site]=null;}
            conn.disconnect();
        }
        JSONArray list;
        if(site==1){
            JSONObject r=data.getJSONObject("req_1");
            if(r.getInt("code")!=0)throw new IOException();
            list=r.getJSONObject("data").getJSONObject("body").getJSONObject("song").optJSONArray("list");
        }else if(site==0){
            if(data.getInt("code")!=200)throw new IOException();
            list=data.getJSONObject("result").optJSONArray("songs");
        }else{
            list=data.optJSONArray("abslist");
            if(list==null&&data.optInt("TOTAL",-1)!=0)throw new IOException();
        }
        JSONArray matches=new JSONArray();
        if(list==null)return matches;
        for(int i=0;i<Math.min(list.length(),30);i++){
            JSONObject song=list.optJSONObject(i);if(song==null)continue;
            String id=song.optString(site==1?"mid":site==0?"id":"MUSICRID","").replaceFirst("^MUSIC_","");
            if(!id.matches(site==1?"[0-9A-Za-z]{6,32}":"[0-9]{1,18}"))continue;
            String title=song.optString(site==2?"SONGNAME":"name","").trim();
            if(title.isEmpty())continue;
            String artist=site==2?song.optString("ARTIST",""):"";
            if(site!=2){
                JSONArray names=song.optJSONArray(site==1?"singer":"ar");
                if(names!=null)for(int j=0;j<Math.min(6,names.length());j++){
                    JSONObject person=names.optJSONObject(j);if(person==null)continue;
                    artist+=(artist.isEmpty()?"":" / ")+person.optString("name","");
                }
            }
            JSONObject album=song.optJSONObject(site==0?"al":"album");
            String name=album==null?song.optString("ALBUM",""):album.optString("name","");
            String art="";
            if(site==1&&album!=null&&album.optString("mid","").matches("[A-Za-z0-9]{6,32}")){
                art="https://y.gtimg.cn/music/photo_new/T002R150x150M000"+album.optString("mid")+".jpg";
            }else if(site==0&&album!=null){
                String photo=album.optString("picUrl","").replaceFirst("^http:","https:");
                if(photo.matches("https://p[0-9]+\\.music\\.126\\.net/[A-Za-z0-9=/_\\-.]+"))art=photo+"?param=150y150";
            }else if(site==2){
                String photo=song.optString("web_albumpic_short","");
                if(photo.matches("[0-9]+/[A-Za-z0-9/_.-]+\\.jpg"))art="https://img1.kuwo.cn/star/albumcover/"+photo;
                else{
                    photo=song.optString("web_artistpic_short","");
                    if(photo.matches("[0-9]+/[A-Za-z0-9/_.-]+\\.jpg"))art="https://img1.kuwo.cn/star/starheads/"+photo;
                }
            }
            int secs=site==0?song.optInt("dt")/1000:song.optInt(site==1?"interval":"DURATION");
            matches.put(new JSONObject().put("site",site).put("id",id).put("title",clean(title))
                    .put("artist",clean(artist)).put("album",clean(name)).put("cover",art).put("time",secs)
                    .put("popularity",site==0?Math.max(0,Math.min(100,song.optInt("pop"))):0));
        }
        return matches;
    }
    private static String clean(String value){
        String s=value.replace("&amp;","&").replace("&apos;","'").replace("&quot;","\"").replace("&nbsp;"," ").trim();
        return s.substring(0,Math.min(144,s.length()));
    }
}
