package com.shiyin.player.imported;

import android.database.Cursor;
import android.graphics.*;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore.Audio.Media;
import android.provider.MediaStore.Audio.Albums;
import android.content.ContentUris;
import android.util.AtomicFile;
import android.util.Size;
import java.nio.charset.StandardCharsets;
import java.io.*;
import java.util.*;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

/** Resolve only MediaStore audio IDs and files explicitly returned by the Android picker. */
final class LocalMedia {
    private final MainActivity host;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private final Map<String,Uri> picked=new HashMap<>();
    private int batch;
    LocalMedia(MainActivity host){this.host=host;}
    synchronized void remember(Uri[] files){
        batch++;
        for(int i=0;i<files.length;i++)picked.put("p"+batch+"-"+i,files[i]);
    }
    synchronized int batch(){return batch;}
    private static boolean persistent(String token){
        return token!=null&&token.matches("(?:[0-9]{1,18}|[0-8]:[0-9a-zA-Z]{1,64})");
    }
    synchronized Uri resolve(String token){
        if(token==null)return null;
        if(token.matches("[0-9]{1,18}"))return PhoneMusic.uri(Long.parseLong(token));
        if(persistent(token))try{return host.downloadedSong(token);}catch(IOException ignored){return null;}
        return picked.get(token);
    }
    private File adjacent(Uri uri,boolean photo){
        if(!android.provider.MediaStore.AUTHORITY.equals(uri.getAuthority()))return null;
        // Older Android versions and app-owned directories may permit sibling files.
        // Scoped storage can deny access. The folder picker handles that case.
        try(Cursor c=host.getContentResolver().query(uri,new String[]{Media.DATA},null,null,null)){
            if(c==null||!c.moveToFirst())return null;
            String path=c.getString(0);
            if(path==null||path.lastIndexOf('.')<=path.lastIndexOf('/'))return null;
            File audio=new File(path),dir=audio.getParentFile();
            if(dir==null||!audio.isAbsolute())return null;
            String name=audio.getName(),prefix=name.substring(0,name.lastIndexOf('.'));
            String[] bases=photo?new String[]{prefix,name,"cover","folder","front","album","artwork","Cover","Folder","Front","Album","Artwork"}:new String[]{prefix,name};
            String[] suffixes=photo?new String[]{".jpg",".jpeg",".png",".webp",".JPG",".JPEG",".PNG",".WEBP"}:
                new String[]{".lrc",".LRC",".Lrc",".zh.lrc",".zh-CN.lrc",".zh-cn.lrc",".lyrics.lrc",".en.lrc",".ja.lrc",".txt",".TXT"};
            for(String base:bases)for(String suffix:suffixes){
                File f=new File(dir,base+suffix);
                if(f.isFile()&&f.canRead()&&f.getCanonicalPath().equals(f.getAbsolutePath()))return f;
            }
        }catch(Exception ignored){}
        return null;
    }
    void metadata(int id,String token){
        Uri uri=token!=null&&token.startsWith("p")?resolve(token):null;
        if(uri==null){host.js("window.localMetadataResult?.("+id+",null)");return;}
        worker.execute(()->{
            JSONObject info=new JSONObject();
            MediaMetadataRetriever reader=new MediaMetadataRetriever();
            try{
                reader.setDataSource(host,uri);
                info.put("title",reader.extractMetadata(MediaMetadataRetriever.METADATA_KEY_TITLE));
                info.put("artist",reader.extractMetadata(MediaMetadataRetriever.METADATA_KEY_ARTIST));
                info.put("ms",reader.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION));
            }catch(Exception ignored){}finally{try{reader.release();}catch(Exception ignored){}}
            String json=info.toString().replace("\u2028","\\u2028").replace("\u2029","\\u2029");
            if(!Thread.currentThread().isInterrupted())host.js("window.localMetadataResult?.("+id+","+json+")");
        });
    }
    void lyrics(int id,String token){
        if(token==null)return;
        String audio=token.split("~",2)[0];
        Uri uri=resolve(audio);
        if(uri==null){host.js("window.localLyricResult?.("+id+","+JSONObject.quote(token)+",\"\")");return;}
        worker.execute(()->{
            String text="";
            if(token.contains("~user")&&persistent(audio))try{
                text=new String(attachment(audio,false).readFully(),StandardCharsets.UTF_8);
            }catch(IOException ignored){}
            if(text.isEmpty()&&!audio.startsWith("p")){
                File f=adjacent(uri,false);
                if(f!=null)try(InputStream in=new FileInputStream(f)){text=LocalTags.sidecar(in);}catch(Exception ignored){}
            }
            if(text.isEmpty())try(InputStream in=host.getContentResolver().openInputStream(uri)){
                if(in!=null)text=LocalTags.read(in);
            }catch(Exception ignored){}
            if(Thread.currentThread().isInterrupted())return;
            String safe=JSONObject.quote(text).replace("\u2028","\\u2028").replace("\u2029","\\u2029");
            host.js("window.localLyricResult?.("+id+","+JSONObject.quote(token)+","+safe+")");
        });
    }
    void close(){worker.shutdownNow();synchronized(this){picked.clear();}}
    private Bitmap decode(InputStream in)throws IOException{
        if(in==null)return null;
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        byte[] buf=new byte[16384];
        for(int n;(n=in.read(buf))>0;){
            if(out.size()+n>12*1024*1024)return null;
            out.write(buf,0,n);
        }
        return decode(out.toByteArray());
    }
    private Bitmap decode(byte[] raw){
        if(raw==null||raw.length==0||raw.length>12*1024*1024)return null;
        BitmapFactory.Options opts=new BitmapFactory.Options();
        opts.inJustDecodeBounds=true;
        BitmapFactory.decodeByteArray(raw,0,raw.length,opts);
        if(opts.outWidth<=0||opts.outHeight<=0||(long)opts.outWidth*opts.outHeight>64000000L)return null;
        opts.inJustDecodeBounds=false;opts.inSampleSize=1;
        while(Math.max(opts.outWidth,opts.outHeight)/opts.inSampleSize>1024)opts.inSampleSize*=2;
        return BitmapFactory.decodeByteArray(raw,0,raw.length,opts);
    }
    private Bitmap pickedImage(String key){
        Uri photo=resolve(key);
        if(photo!=null)try(InputStream in=host.getContentResolver().openInputStream(photo)){
            return decode(in);
        }catch(Exception ignored){}
        return null;
    }
    private Bitmap albumImage(Uri uri){
        if(!android.provider.MediaStore.AUTHORITY.equals(uri.getAuthority()))return null;
        try(Cursor c=host.getContentResolver().query(uri,new String[]{Media.ALBUM_ID,Media.ALBUM},null,null,null)){
            if(c==null||!c.moveToFirst()||c.getLong(0)<=0||c.isNull(1)||c.getString(1).trim().isEmpty()||
                "<unknown>".equalsIgnoreCase(c.getString(1)))return null;
            long id=c.getLong(0);
            if(Build.VERSION.SDK_INT>=29)return host.getContentResolver().loadThumbnail(
                ContentUris.withAppendedId(Albums.EXTERNAL_CONTENT_URI,id),new Size(640,640),null);
            Uri image=ContentUris.withAppendedId(Uri.parse("content://media/external/audio/albumart"),id);
            try(InputStream in=host.getContentResolver().openInputStream(image)){return decode(in);}
        }catch(Exception ignored){return null;}
    }
    private Bitmap picture(String key){
        String[] parts=key.split("~",2);
        Uri uri=resolve(parts[0]);
        if(uri==null)return null;
        if(parts.length==2&&parts[1].startsWith("user")&&persistent(parts[0])){
            try(InputStream in=attachment(parts[0],true).openRead()){
                Bitmap bitmap=decode(in);
                if(bitmap!=null)return bitmap;
            }catch(IOException ignored){}
        }
        if(parts.length==2&&parts[1].startsWith("!p")){
            Bitmap bitmap=pickedImage(parts[1].substring(1));
            if(bitmap!=null)return bitmap;
        }
        MediaMetadataRetriever reader=new MediaMetadataRetriever();
        try{
            reader.setDataSource(host,uri);
            Bitmap bitmap=decode(reader.getEmbeddedPicture());
            if(bitmap!=null)return bitmap;
        }catch(Exception ignored){}finally{try{reader.release();}catch(Exception ignored){}}
        try(InputStream in=host.getContentResolver().openInputStream(uri)){
            Bitmap bitmap=in==null?null:decode(LocalTags.picture(in));
            if(bitmap!=null)return bitmap;
        }catch(Exception ignored){}
        if(parts.length==2&&parts[1].startsWith("p")){
            Bitmap bitmap=pickedImage(parts[1]);
            if(bitmap!=null)return bitmap;
        }
        if(!parts[0].startsWith("p")){
            File f=adjacent(uri,true);
            if(f!=null)try(InputStream in=new FileInputStream(f)){
                Bitmap bitmap=decode(in);
                if(bitmap!=null)return bitmap;
            }catch(Exception ignored){}
            if(Build.VERSION.SDK_INT>=29)try{
                Bitmap bitmap=host.getContentResolver().loadThumbnail(uri,new Size(640,640),null);
                if(bitmap!=null)return bitmap;
            }catch(Exception ignored){}
            return albumImage(uri);
        }
        return null;
    }
    // Limit simultaneous full-size decodes when the user opens a long local playlist.
    byte[] cover(String key)throws IOException{
        synchronized(imageLock){
            Bitmap bitmap=picture(key);
            if(bitmap==null)return new byte[0];
            try(ByteArrayOutputStream out=new ByteArrayOutputStream()){
                bitmap.compress(Bitmap.CompressFormat.JPEG,89,out);
                return out.toByteArray();
            }finally{bitmap.recycle();}
        }
    }
    private final Object imageLock=new Object();
    // Store normalized copies only for explicit attachments to persisted local songs.
    private AtomicFile attachment(String audio,boolean photo){
        return new AtomicFile(new File(host.getFilesDir(),"local-"+audio+(photo?".jpg":".txt")));
    }
    private void save(String audio,boolean photo,byte[] data)throws IOException{
        AtomicFile dest=attachment(audio,photo);
        FileOutputStream out=dest.startWrite();
        try{out.write(data);dest.finishWrite(out);}
        catch(IOException e){dest.failWrite(out);throw e;}
    }
    void forgetAttachments(String token){
        if(persistent(token))worker.execute(()->{
            attachment(token,true).delete();attachment(token,false).delete();
        });
    }
    void attach(int id,String token,String photo,String lyric){
        if(!persistent(token)||photo==null||lyric==null)return;
        worker.execute(()->{
            boolean art=false,lines=false;
            if(photo.startsWith("p"))synchronized(imageLock){
                Bitmap b=pickedImage(photo);
                if(b!=null)try(ByteArrayOutputStream out=new ByteArrayOutputStream()){
                    if(b.compress(Bitmap.CompressFormat.JPEG,90,out)){
                        save(token,true,out.toByteArray());art=true;
                    }
                }catch(IOException ignored){}finally{b.recycle();}
            }
            Uri lrc=lyric.startsWith("p")?resolve(lyric):null;
            if(lrc!=null)try(InputStream in=host.getContentResolver().openInputStream(lrc)){
                String text=LocalTags.sidecar(in);
                if(!text.isEmpty()){save(token,false,text.getBytes(StandardCharsets.UTF_8));lines=true;}
            }catch(Exception ignored){}
            host.js("window.localAttached?.("+id+","+JSONObject.quote(token)+","+art+","+lines+")");
        });
    }
}
