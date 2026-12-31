package com.shiyin.player.imported;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.FutureTask;
import android.util.LruCache;
import android.webkit.WebResourceResponse;
import java.io.*;
import java.net.*;
import java.util.*;
import java.util.regex.Pattern;

/** Same-origin covers for the WebView and its canvas. Decode only bounded raster images. */
final class CoverArt {
    private final LocalMedia local;
    CoverArt(LocalMedia media){local=media;}
    private static final Pattern CDN=Pattern.compile("y\\.gtimg\\.cn|p[0-9]+\\.music\\.126\\.net|img[0-9]+\\.kuwo\\.cn"
            +"|(?:img|imge|imgessl|imgvip|imguser|img[0-9]+|imgessl[0-9]+|imgcache|image)\\.kugou\\.com|(?:img|imge|imgessl)\\.kgimg\\.com"
            +"|(?:q[0-9]+|thirdqq|y)\\.qlogo\\.cn|qpic\\.y\\.qq\\.com|(?:p|qpic|y|music)\\.qpic\\.cn|(?:y|pic)\\.qq\\.com"
            +"|[a-z0-9-]+\\.musicapp\\.migu\\.cn|p[0-9]+-luna\\.douyinpic\\.com"
            +"|i[0-9]+\\.hdslb\\.com|audius-nodes\\.com|audius-[0-9]+\\.staked\\.cloud|v\\.audius\\.rickyrombo\\.com"
            +"|audius-discovery-[0-9]+\\.altego\\.net|cn[0-9]+\\.mainnet\\.audiusindex\\.org"
            +"|(?:[a-z0-9-]+\\.)+(?:audius\\.co|monophonic\\.digital|figment\\.io|theblueprint\\.xyz|open-audio-validator\\.com)");
    private static final class Cover {
        final byte[] bytes;
        final String mime;
        final int edge;
        Cover(byte[] bytes)throws IOException{
            BitmapFactory.Options o=new BitmapFactory.Options();
            o.inJustDecodeBounds=true;
            BitmapFactory.decodeByteArray(bytes,0,bytes.length,o);
            if(o.outMimeType==null||!o.outMimeType.matches("image/(jpeg|png|webp|gif)")||o.outWidth<2||o.outHeight<2||
                    (long)o.outWidth*o.outHeight>9000000)throw new IOException();
            this.bytes=bytes;mime=o.outMimeType;edge=Math.max(o.outWidth,o.outHeight);
        }
        Bitmap reduced(int target)throws IOException{
            BitmapFactory.Options o=new BitmapFactory.Options();
            o.inSampleSize=1;
            while(edge/o.inSampleSize>=target*2)o.inSampleSize*=2;
            Bitmap raw=BitmapFactory.decodeByteArray(bytes,0,bytes.length,o);
            if(raw==null)throw new IOException();
            if(Math.max(raw.getWidth(),raw.getHeight())<=target)return raw;
            Bitmap small=Bitmap.createScaledBitmap(raw,target,target,true);
            if(small!=raw)raw.recycle();
            return small;
        }
    }
    private final LruCache<String,Cover> covers=new LruCache<String,Cover>(10*1024*1024){
        protected int sizeOf(String key,Cover image){return Math.max(1024,image.bytes.length);}
    };
    private final ConcurrentHashMap<String,FutureTask<Cover>> pending=new ConcurrentHashMap<>();
    private String checked(String src)throws Exception{
        URI u=new URI(src);
        if(!"https".equals(u.getScheme())||u.getPort()!=-1||u.getUserInfo()!=null||u.getHost()==null||
                !CDN.matcher(u.getHost()).matches()||src.length()>1600)throw new IOException();
        return u.getHost();
    }
    private byte[] load(String src,int redirects)throws Exception{
        String domain=checked(src);
        HttpURLConnection conn=(HttpURLConnection)new URL(src).openConnection();
        try{
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(3800);conn.setReadTimeout(4500);
            conn.setRequestProperty("User-Agent","Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/124.0 Mobile Safari/537.36");
            if(domain.endsWith("gtimg.cn"))conn.setRequestProperty("Referer","https://y.qq.com/");
            if(domain.endsWith("kugou.com"))conn.setRequestProperty("Referer","https://www.kugou.com/");
            if(domain.endsWith("126.net"))conn.setRequestProperty("Referer","https://music.163.com/");
            if(domain.endsWith("kuwo.cn"))conn.setRequestProperty("Referer","https://www.kuwo.cn/");
            if(domain.endsWith("hdslb.com"))conn.setRequestProperty("Referer","https://www.bilibili.com/");
            int code=conn.getResponseCode();
            if(code>=300&&code<400&&redirects<2&&conn.getHeaderField("Location")!=null){
                String next=new URI(src).resolve(conn.getHeaderField("Location")).toString().replaceFirst("^http://","https://");
                return load(next,redirects+1);
            }
            if(code!=200||conn.getContentLengthLong()>1500000)throw new IOException();
            try(InputStream in=conn.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
                byte[] buf=new byte[16384];int n;
                while((n=in.read(buf))!=-1){
                    if(out.size()+n>1500000)throw new IOException();
                    out.write(buf,0,n);
                }
                return out.toByteArray();
            }
        }finally{conn.disconnect();}
    }
    // The WebView, palette sampler and notification can all request one cover at once.
    // Share the read (including local tag extraction), but never serialize unrelated URLs.
    private Cover get(String src)throws Exception{
        if(src==null||src.isEmpty()||src.length()>1600)throw new IOException();
        Cover hit=covers.get(src);
        if(hit!=null)return hit;
        FutureTask<Cover> task=new FutureTask<>(()->{
            Cover cached=covers.get(src);
            if(cached!=null)return cached;
            Cover result=read(src);
            covers.put(src,result);
            return result;
        });
        FutureTask<Cover> other=pending.putIfAbsent(src,task);
        if(other!=null)return other.get();
        try{task.run();return task.get();}finally{pending.remove(src,task);}
    }
    private Cover read(String src)throws Exception{
        if(src.startsWith("local:")){
            int split=src.indexOf('|');
            String key=split<0?src:src.substring(0,split);
            if(key.length()>112)throw new IOException();
            byte[] data=local.cover(key.substring(6));
            if(data.length>0)return new Cover(data);
            if(split<0)throw new IOException();
            src=src.substring(split+1);
        }
        String host=checked(src);
        byte[] bytes;
        try{bytes=load(src,0);}
        catch(IOException ex){
            String retry=src;
            if(host.equals("y.gtimg.cn"))retry=src.replaceFirst("R[0-9]+x[0-9]+",src.contains("R300x300")?"R500x500":"R300x300");
            else if(host.endsWith(".kugou.com"))retry=src.replace(host,"imgessl.kugou.com").replace("/240/","/400/");
            else if(host.endsWith(".music.126.net"))retry=src.replace(host,host.startsWith("p1.")?"p2.music.126.net":"p1.music.126.net");
            else if(host.endsWith(".kuwo.cn"))retry=src.replace(host,"img4.kuwo.cn");
            else if(src.contains("/content/"))retry=src.replace(host,"v.monophonic.digital");
            if(retry.equals(src))throw ex;
            bytes=load(retry,0);
        }
        return new Cover(bytes);
    }
    Bitmap thumbnail(String src){
        try{return get(src).reduced(384);}catch(Exception ignored){return null;}
    }
    // shouldInterceptRequest runs off the UI thread. Keep full-size pixels out of the JS canvas.
    WebResourceResponse open(String src,boolean sample){
        try{
            Cover cover=get(src);
            byte[] data=cover.bytes;
            String mime=cover.mime;
            if(sample){
                Bitmap small=cover.reduced(24);
                try(ByteArrayOutputStream out=new ByteArrayOutputStream()){
                    if(!small.compress(Bitmap.CompressFormat.PNG,100,out))throw new IOException();
                    data=out.toByteArray();mime="image/png";
                }finally{small.recycle();}
            }
            String cache=src.startsWith("local:")?"no-store":"private, max-age=86400";
            return new WebResourceResponse(mime,null,200,"OK",Collections.singletonMap(
                    "Cache-Control",cache),new ByteArrayInputStream(data));
        }catch(Exception ex){
            return new WebResourceResponse("text/plain","UTF-8",404,"No cover",null,null);
        }
    }
}
