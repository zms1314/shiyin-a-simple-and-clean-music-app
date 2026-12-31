package com.shiyin.player.imported;

import java.io.*;
import java.net.*;
import java.util.*;
import java.util.concurrent.*;
import org.json.*;

/** A bounded HTTPS transport for the LX worker. Never forward cookies or device identifiers. */
final class LxTransport {
    private final MainActivity host;
    private final ThreadPoolExecutor pool=new ThreadPoolExecutor(4,4,30,TimeUnit.SECONDS,new ArrayBlockingQueue<>(24));
    private final ThreadPoolExecutor audioPool=new ThreadPoolExecutor(4,4,30,TimeUnit.SECONDS,new ArrayBlockingQueue<>(10));
    private static final class Request {
        volatile HttpURLConnection connection;
        volatile boolean cancelled;
        void use(HttpURLConnection next)throws IOException{
            connection=next;
            if(cancelled)throw new InterruptedIOException();
        }
    }
    private final ConcurrentHashMap<Integer,Request> live=new ConcurrentHashMap<>();
    void cancel(int id){
        Request req=live.remove(id);
        if(req==null)return;
        req.cancelled=true;
        HttpURLConnection c=req.connection;
        if(c!=null)try{pool.execute(c::disconnect);}catch(RejectedExecutionException ignored){}
    }
    LxTransport(MainActivity host){this.host=host;}
    static URL safeAddress(String text)throws Exception{
        if(text==null||text.length()>8192||text.indexOf('\\')>=0)throw new IOException();
        if(text.startsWith("//"))text="https:"+text;
        URI uri=new URI(text.trim().replaceFirst("^http://","https://"));
        if(!"https".equalsIgnoreCase(uri.getScheme())||uri.getUserInfo()!=null||
            (uri.getPort()!=-1&&uri.getPort()!=443)||uri.getHost()==null)throw new IOException();
        String name=uri.getHost().toLowerCase(Locale.ROOT);
        if(!name.contains(".")||name.endsWith(".local")||name.endsWith(".localhost"))throw new IOException();
        InetAddress[] addresses=InetAddress.getAllByName(name);
        // Some VPNs return paired synthetic A and AAAA records for public HTTPS names.
        // Only recognize this pair for built-in services. Never accept a private-only answer.
        boolean platform=musicCdn(name)||name.endsWith(".kugou.com")
                ||name.equals("music.163.com")||name.equals("d.musicapp.migu.cn")
                ||name.equals("pd.musicapp.migu.cn")||name.equals("songsearch.kugou.com");
        boolean synthetic=false;
        if(platform)for(InetAddress a:addresses){
            byte[] b=a.getAddress();
            if(b.length==4&&(b[0]&255)==198&&(b[1]&254)==18)synthetic=true;
        }
        for(InetAddress a:addresses){
            byte[] ip=a.getAddress();
            if(synthetic&&ip.length==16&&(ip[0]&255)==253){
                boolean mapped=true;
                for(int i=1;i<14;i++)if(ip[i]!=0)mapped=false;
                if(mapped)continue;
            }
            if(a.isAnyLocalAddress()||a.isLoopbackAddress()||a.isSiteLocalAddress()||a.isLinkLocalAddress()||a.isMulticastAddress()||
              (ip.length==16&&(ip[0]&254)==252)||(ip.length==4&&((ip[0]&255)==0||
              ((ip[0]&255)==100&&(ip[1]&192)==64))))throw new IOException();
        }
        return uri.toURL();
    }
    private static boolean musicCdn(String host){
        return host.endsWith(".music.126.net")||host.endsWith(".kuwo.cn")||host.endsWith(".qq.com");
    }
    void request(int id,String json){
        if(json==null||json.length()>262144||pool.isShutdown()){reply(id,"null");return;}
        Request req=new Request();
        live.put(id,req);
        try{
            JSONObject spec=new JSONObject(json);
            // A match needed for playback must not queue behind unrelated
            // catalog pages, lyrics or playlist imports.
            boolean priority=spec.optBoolean("playback")||spec.optBoolean("catalogMatch");
            (priority?audioPool:pool).execute(()->{
                if(req.cancelled)return;
                try{reply(id,fetch(spec,req).toString());}
                catch(Exception e){
                    android.util.Log.w("ShiYinNet","Request "+id+" failed: "+e.getClass().getSimpleName());
                    reply(id,"null");
                }
            });
        }catch(RejectedExecutionException|JSONException e){reply(id,"null");}
    }
    private void reply(int id,String json){
        live.remove(id);
        if(pool.isShutdown())return;
        host.js("window.lxReply?.("+id+","+json.replace("\u2028","\\u2028").replace("\u2029","\\u2029")+")");
    }
    private JSONObject fetch(JSONObject spec,Request req)throws Exception{
        URL address=safeAddress(spec.getString("url"));
        String method=spec.optString("method","GET").toUpperCase(Locale.ROOT);
        if(!method.matches("GET|POST|HEAD"))throw new IOException();
        int millis=Math.max(1000,Math.min(12000,spec.optInt("timeout",7500)));
        boolean download=spec.optBoolean("sourceFile"),playlist=spec.optBoolean("playlist");
        for(int hop=0;hop<5;hop++){
            if(playlist&&!address.getHost().toLowerCase(Locale.ROOT).matches(
                    "(?:[a-z0-9-]+\\.)*(?:y\\.qq\\.com|music\\.163\\.com|163cn\\.tv|kuwo\\.cn|douyin\\.com|iesdouyin\\.com|qishui\\.com|qishui\\.music)"))
                throw new IOException();
            HttpURLConnection c=(HttpURLConnection)address.openConnection();
            try{
                req.use(c);
                c.setConnectTimeout(millis);c.setReadTimeout(millis);
                c.setInstanceFollowRedirects(false);c.setUseCaches(false);
                c.setRequestMethod(method);
                JSONObject headers=spec.optJSONObject("headers");
                if(headers!=null){
                    Iterator<String> keys=headers.keys();
                    while(keys.hasNext()){
                        String name=keys.next(),v=headers.optString(name);
                        // Only forward credentials supplied by the user's own script on its first request.
                        boolean scriptHeader=hop==0&&spec.optBoolean("playback")&&!download&&!playlist
                                &&name.matches("(?i)x-token|x-client");
                        if((scriptHeader||name.matches("(?i)accept|content-type|range|user-agent|referer|accept-language"))
                                &&v.length()<1500&&!v.contains("\n")&&!v.contains("\r"))c.setRequestProperty(name,v);
                    }
                }
                if(method.equals("POST")){
                    c.setDoOutput(true);
                    byte[] bytes=spec.optString("body","").getBytes("UTF-8");
                    c.setFixedLengthStreamingMode(bytes.length);
                    try(OutputStream os=c.getOutputStream()){os.write(bytes);}
                }
                int status=c.getResponseCode();
                if(status>=400)android.util.Log.w("ShiYinNet",address.getHost()+" HTTP "+status);
                if(status>=300&&status<=399&&c.getHeaderField("Location")!=null){
                    address=safeAddress(new URL(address,c.getHeaderField("Location")).toString());
                    if(!method.equals("HEAD")&&status!=307&&status!=308)method="GET";
                    continue;
                }
                JSONObject meta=new JSONObject();
                for(String k:new String[]{"Content-Type","Content-Length","Content-Range","Accept-Ranges","Last-Modified"}){
                    String v=c.getHeaderField(k);
                    if(v!=null)meta.put(k.toLowerCase(Locale.ROOT),v);
                }
                String body="";
                if(!method.equals("HEAD")&&!meta.optString("content-type").startsWith("audio/")){
                    InputStream stream=status>=400?c.getErrorStream():c.getInputStream();
                    if(stream!=null)try(InputStream in=stream;ByteArrayOutputStream buf=new ByteArrayOutputStream()){
                        byte[] block=new byte[16384];int n;
                        while((n=in.read(block))!=-1){
                            if(Thread.interrupted()||buf.size()+n>(download?4000000:playlist?3000000:800000))throw new IOException();
                            buf.write(block,0,n);
                        }
                        body=buf.toString("UTF-8");
                    }
                }
                return new JSONObject().put("body",body).put("statusCode",status).put("headers",meta)
                        .put("url",playlist?address.toString():null);
            }finally{c.disconnect();}
        }
        throw new IOException();
    }
    void close(){
        for(int id:live.keySet())cancel(id);
        pool.shutdown();audioPool.shutdownNow();
    }
}
