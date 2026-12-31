package com.shiyin.player.imported;

import android.Manifest;
import android.content.ContentUris;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.provider.MediaStore.Audio.Media;
import java.util.*;
import java.util.concurrent.*;
import java.util.regex.Pattern;
import org.json.*;

/** Query the shared audio collection, including music on attached storage. No directory walks. */
final class PhoneMusic {
    static final int REQUEST=73;
    private static final String PERMISSION=Build.VERSION.SDK_INT>=33?
        Manifest.permission.READ_MEDIA_AUDIO:Manifest.permission.READ_EXTERNAL_STORAGE;
    private static final Pattern NOT_SONG=Pattern.compile(
        "录音|录屏|录制|语音|采访|通话|电话会议|会议纪要|备忘录|铃声|闹钟|微信|腾讯会议|"
        +"(?:^|[/ _.\\-])(?:record(?:ings?|ers?|s)?|soundrecorder|callrecorder|voice(?:mail|notes?|record(?:ings?|er)?)?|"
        +"wechat|weixin|whatsapp|ptt|rec|mic|calls?|meeting|memos?|ringtones?|notifications?|alarms?|podcasts?|audiobooks?)(?:$|[/ _.\\-0-9])",
        Pattern.CASE_INSENSITIVE);
    private final MainActivity host;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private volatile int ticket;

    PhoneMusic(MainActivity context){host=context;}
    static Uri uri(long id){return ContentUris.withAppendedId(Media.EXTERNAL_CONTENT_URI,id);}
    void scan(int t){
        ticket=t;
        if(host.checkSelfPermission(PERMISSION)!=PackageManager.PERMISSION_GRANTED){
            host.requestPermissions(new String[]{PERMISSION},REQUEST);
        }else afterPermission();
    }
    void afterPermission(){
        int t=ticket;
        if(host.checkSelfPermission(PERMISSION)!=PackageManager.PERMISSION_GRANTED)emit(t,"'denied'");
        else worker.execute(()->read(t));
    }
    void close(){ticket=-1;worker.shutdownNow();}
    private void emit(int t,String value){
        String js="window.scanUpdate?.("+t+","+value.replace("\u2028","\\u2028").replace("\u2029","\\u2029")+")";
        host.runOnUiThread(()->{if(t==ticket)host.js(js);});
    }
    private static String text(Cursor c,int i){
        if(c.isNull(i))return "";
        String s=c.getString(i).trim();
        return s.equals("<unknown>")?"":s.substring(0,Math.min(s.length(),185));
    }
    private void read(int t){
        int sdk=Build.VERSION.SDK_INT;
        List<String> fields=new ArrayList<>(Arrays.asList(Media._ID,Media.DISPLAY_NAME,Media.TITLE,Media.ARTIST,
            Media.DURATION,Media.SIZE,Media.IS_MUSIC,sdk>=29?Media.RELATIVE_PATH:Media.DATA,
            Media.IS_RINGTONE,Media.IS_NOTIFICATION,Media.IS_ALARM,Media.IS_PODCAST));
        if(sdk>=29)fields.add(Media.IS_AUDIOBOOK);
        if(sdk>=31)fields.add(Media.IS_RECORDING);
        int filtered=0,duplicates=0,total=0;
        Set<String> seen=new HashSet<>();
        JSONArray batch=new JSONArray();
        String where=sdk>=30?"is_pending=0 AND is_trashed=0":sdk>=29?"is_pending=0":null;
        try(Cursor c=host.getContentResolver().query(Media.EXTERNAL_CONTENT_URI,fields.toArray(new String[0]),where,null,Media.TITLE+" COLLATE NOCASE ASC")){
            if(c==null)throw new IllegalStateException();
            while(c.moveToNext()){
                if(t!=ticket||Thread.currentThread().isInterrupted())return;
                total++;
                long ms=c.getLong(4),size=c.getLong(5);
                boolean skip=ms<30000||size<1;
                for(int i=8;i<c.getColumnCount();i++)skip|=c.getInt(i)!=0;
                String file=c.isNull(1)?"":c.getString(1),name=text(c,2),artist=text(c,3),dir=text(c,7);
                if(skip||NOT_SONG.matcher(dir+"/"+file+" "+artist+" "+name).find()){filtered++;continue;}
                if(name.isEmpty())name=file.replaceFirst("\\.[^.]+$","");
                boolean music=c.getInt(6)!=0;
                boolean generic=name.matches("(?i)(audio|file|未命名|aud|录音)?[\\d _.-]{6,}");
                boolean reliable=music&&!generic&&ms>=45000&&ms<1200000;
                if(!music&&artist.isEmpty()&&!dir.toLowerCase(Locale.ROOT).contains("music")){filtered++;continue;}
                String key=(file+"|"+size+"|"+ms).toLowerCase(Locale.ROOT);
                if(!seen.add(key)){duplicates++;continue;}
                batch.put(new JSONObject().put("id",c.getString(0)).put("title",name).put("artist",artist)
                    .put("time",ms/1000.0).put("size",size).put("file",file).put("site",-1).put("selected",reliable));
                if(batch.length()==100){emit(t,"'batch',"+batch);batch=new JSONArray();}
            }
            if(batch.length()>0)emit(t,"'batch',"+batch);
            emit(t,"'done',"+total+","+filtered+","+duplicates);
        }catch(Exception e){emit(t,"'error'");}
    }
}
