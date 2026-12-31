package com.shiyin.player.imported;

import android.content.*;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.DocumentsContract;
import android.provider.MediaStore.Audio.Media;
import java.io.*;
import java.net.*;
import java.util.concurrent.*;
import org.json.*;

/** Stage and verify the whole audio file before publishing it to the music library. */
final class SongDownloads {
    private static final int LIMIT=240*1024*1024;
    private final MainActivity host;
    private final PlayerFiles files;
    private final ContentResolver resolver;
    private final SharedPreferences saved;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private volatile HttpURLConnection connection;
    SongDownloads(MainActivity activity,PlayerFiles files){
        host=activity;this.files=files;resolver=host.getContentResolver();
        saved=host.getSharedPreferences("songFiles",Context.MODE_PRIVATE);
    }
    Uri local(String key)throws IOException{
        String uri=saved.getString(key,"");
        if(!uri.startsWith("content://"))throw new IOException();
        return Uri.parse(uri);
    }
    void forget(String key,Uri uri){
        if(uri.toString().equals(saved.getString(key,null)))saved.edit().remove(key).apply();
    }
    private void event(int ticket,String state,Object data){
        if(worker.isShutdown())return;
        String value=data instanceof JSONObject?data.toString():JSONObject.quote(String.valueOf(data));
        host.js("window.downloadEvent?.("+ticket+",'"+state+"',"+value.replace("\u2028","\\u2028").replace("\u2029","\\u2029")+")");
    }
    void start(int ticket,String meta,String url){
        if(worker.isShutdown())return;
        final String tree=files.savedTree(),folder=files.savedName();
        worker.execute(()->{
            File tmp=null;
            String issue="下载失败，请检查网络或更换音源";
            try{
                if(meta==null||meta.length()>4096)throw new IOException();
                JSONObject t=new JSONObject(meta);
                String key=t.getString("key");
                if(!key.matches("[0-8]:[0-9a-zA-Z]{1,64}"))throw new IOException();
                String name=(t.optString("artist")+" - "+t.getString("title")).trim()
                    .replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]","_").replaceAll("^[-. ]+","");
                if(name.isEmpty())name="拾音";
                name=name.substring(0,name.offsetByCodePoints(0,Math.min(58,name.codePointCount(0,name.length()))));
                tmp=File.createTempFile("song-", ".part",host.getCacheDir());
                fetch(ticket,url,tmp);
                issue="音源返回了试听片段或无效音频，未保存";
                String[] format=verify(tmp,t.optInt("time"));
                int requested=t.optInt("level");
                if(!t.optBoolean("allowLower")&&requested>0&&requested<4&&Integer.parseInt(format[3])<requested){
                    issue="仅收到 "+format[2]+"，未保存。可重选音质或允许降级";
                    throw new IOException();
                }
                issue="保存失败，请检查存储空间和下载目录权限";
                event(ticket,"progress","99%");
                JSONObject result=publish(tmp,tree,folder,name+"."+format[0],format[1],t);
                result.put("format",format[2]);
                saved.edit().putString(key,result.getString("uri")).apply();
                result.remove("uri");
                event(ticket,"done",result);
            }catch(Exception e){
                android.util.Log.w("ShiYinFiles",issue+" "+e.getClass().getSimpleName());
                event(ticket,"error",issue);
            }finally{if(tmp!=null)tmp.delete();}
        });
    }
    private void fetch(int ticket,String raw,File tmp)throws Exception{
        URL url=LxTransport.safeAddress(raw);
        long deadline=System.nanoTime()+TimeUnit.MINUTES.toNanos(8);
        for(int hop=0;hop<7;hop++){
            HttpURLConnection c=(HttpURLConnection)url.openConnection();connection=c;
            try{
                c.setConnectTimeout(10000);c.setReadTimeout(18000);
                c.setInstanceFollowRedirects(false);c.setUseCaches(false);
                c.setRequestProperty("User-Agent","Mozilla/5.0 (Linux; Android 13)");
                c.setRequestProperty("Accept-Encoding","identity");
                int code=c.getResponseCode();
                if(code>=300&&code<400){
                    url=LxTransport.safeAddress(new URL(url,c.getHeaderField("Location")).toString());
                    continue;
                }
                if(code!=200&&code!=206)throw new IOException();
                long size=c.getContentLengthLong();
                if(size>LIMIT||size==0)throw new IOException();
                if(code==206&&!(("bytes 0-"+(size-1)+"/"+size).equals(c.getHeaderField("Content-Range"))))throw new IOException();
                String mime=c.getContentType();
                if(mime!=null&&(mime.startsWith("text/")||mime.contains("json")))throw new IOException();
                long written=0,update=0;
                try(InputStream in=c.getInputStream();OutputStream out=new BufferedOutputStream(new FileOutputStream(tmp))){
                    int count;byte[] buf=new byte[65536];
                    while((count=in.read(buf))!=-1){
                        written+=count;
                        if(worker.isShutdown()||written>LIMIT||System.nanoTime()>deadline)throw new IOException();
                        out.write(buf,0,count);
                        long now=System.nanoTime();
                        if(now>=update){
                            update=now+400000000;
                            event(ticket,"progress",size>0?Math.min(98,written*100/size)+"%":written/1048576+"M");
                        }
                    }
                }
                if(written<1024||(size>0&&written!=size))throw new IOException();
                return;
            }finally{connection=null;c.disconnect();}
        }
        throw new IOException();
    }
    static String[] verify(File file,int expected)throws Exception{
        MediaMetadataRetriever probe=new MediaMetadataRetriever();
        try{
            probe.setDataSource(file.getAbsolutePath());
            long ms=Long.parseLong(probe.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION));
            if(!RecordingDuration.completeFile(ms,expected)
                ||!"yes".equals(probe.extractMetadata(MediaMetadataRetriever.METADATA_KEY_HAS_AUDIO))
                ||"yes".equals(probe.extractMetadata(MediaMetadataRetriever.METADATA_KEY_HAS_VIDEO)))throw new IOException();
            String mime=probe.extractMetadata(MediaMetadataRetriever.METADATA_KEY_MIMETYPE);
            String bitrate=probe.extractMetadata(MediaMetadataRetriever.METADATA_KEY_BITRATE);
            String rate=bitrate!=null&&bitrate.matches("[0-9]{4,9}")?" "+Math.round(Long.parseLong(bitrate)/1000d)+" kbps":"";
            String lossy=!rate.isEmpty()&&Long.parseLong(bitrate)>=304000?"1":"0";
            String hz=Build.VERSION.SDK_INT>=31?probe.extractMetadata(MediaMetadataRetriever.METADATA_KEY_SAMPLERATE):null;
            String bits=Build.VERSION.SDK_INT>=31?probe.extractMetadata(MediaMetadataRetriever.METADATA_KEY_BITS_PER_SAMPLE):null;
            String lossless=hz!=null&&bits!=null&&hz.matches("[0-9]{4,7}")&&bits.matches("[0-9]{1,2}")&&
                    Integer.parseInt(hz)>48000&&Integer.parseInt(bits)>=24?"3":"2";
            switch(mime){
                case "audio/mpeg":return new String[]{"mp3","audio/mpeg","MP3"+rate,lossy};
                case "audio/flac":case "audio/x-flac":return new String[]{"flac","audio/flac","FLAC",lossless};
                case "audio/wav":case "audio/x-wav":case "audio/wave":return new String[]{"wav","audio/wav","WAV",lossless};
                case "audio/mp4":case "audio/mp4a-latm":case "video/mp4":return new String[]{"m4a","audio/mp4","M4A"+rate,lossy};
                case "audio/aac":case "audio/aac-adts":return new String[]{"aac","audio/aac","AAC"+rate,lossy};
                case "audio/ogg":case "application/ogg":return new String[]{"ogg","audio/ogg","OGG"+rate,lossy};
                default:throw new IOException();
            }
        }finally{probe.release();}
    }
    private JSONObject publish(File source,String tree,String folder,String name,String mime,JSONObject track)throws Exception{
        Uri dest=null;
        boolean done=false;
        try{
            if(tree!=null){
                Uri root=Uri.parse(tree);
                Uri parent=DocumentsContract.buildDocumentUriUsingTree(root,DocumentsContract.getTreeDocumentId(root));
                dest=DocumentsContract.createDocument(resolver,parent,mime,name);
            }else if(Build.VERSION.SDK_INT>=29){
                folder=Environment.DIRECTORY_MUSIC+"/拾音";
                ContentValues v=new ContentValues();
                v.put(Media.DISPLAY_NAME,name);v.put(Media.RELATIVE_PATH,folder);
                v.put(Media.MIME_TYPE,mime);v.put(Media.IS_PENDING,1);
                v.put(Media.ARTIST,track.optString("artist"));v.put(Media.TITLE,track.optString("title"));
                dest=resolver.insert(Media.EXTERNAL_CONTENT_URI,v);
            }
            if(dest==null)throw new IOException();
            try(InputStream in=new FileInputStream(source);OutputStream out=resolver.openOutputStream(dest,"w")){
                if(out==null)throw new IOException();
                byte[] block=new byte[65536];int count;
                while((count=in.read(block))!=-1){
                    if(worker.isShutdown())throw new InterruptedIOException();
                    out.write(block,0,count);
                }
            }
            JSONObject result=new JSONObject().put("folder",folder).put("file",name).put("size",source.length()).put("uri",dest.toString());
            if(tree==null&&Build.VERSION.SDK_INT>=29){
                ContentValues v=new ContentValues();v.put(Media.IS_PENDING,0);
                if(resolver.update(dest,v,null,null)!=1)throw new IOException();
                result.put("mediaId",dest.getLastPathSegment());
            }
            // A provider may add a suffix if another track has the requested name.
            try(android.database.Cursor c=resolver.query(dest,new String[]{Media.DISPLAY_NAME},null,null,null)){
                if(c!=null&&c.moveToFirst()&&!c.isNull(0))result.put("file",c.getString(0));
            }catch(RuntimeException ignored){}
            done=true;return result;
        }finally{
            if(!done&&dest!=null)try{
                if(tree!=null)DocumentsContract.deleteDocument(resolver,dest);
                else resolver.delete(dest,null,null);
            }catch(Exception ignored){}
        }
    }
    void close(){
        worker.shutdownNow();
        HttpURLConnection c=connection;
        if(c!=null)new Thread(c::disconnect).start();
    }
}
