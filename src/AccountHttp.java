package com.shiyin.player.imported;

import android.util.Base64;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import javax.net.ssl.HttpsURLConnection;

/** One request per hop. No shared cookie jar, credential logs or generic network API on the player. */
final class AccountHttp {
    private final Map<Integer,HttpsURLConnection> inFlight = new ConcurrentHashMap<>();
    private volatile boolean closed;
    static boolean accepts(String provider, URI uri) {
        String host=uri.getHost();
        if (!"https".equals(uri.getScheme()) || host==null || uri.getRawUserInfo()!=null || uri.getPort()!=-1) return false;
        switch(provider){
            case "netease": return host.matches("(?:(?:www|interface3?)\\.)?music\\.163\\.com");
            case "qq": return host.matches("(?:(?:ssl|xui|check|ptlogin2)\\.ptlogin2|ptlogin2|graph|(?:c\\.|u\\.|i\\.)?y)\\.qq\\.com");
            case "kugou": return host.matches("(?:(?:www|wwwapi|login-user|login\\.user|apis\\.user|gateway|mobilecdn|mobileservice|kugouvip|vip|m|h5)\\.)?kugou\\.com");
            default:return false;
        }
    }
    void abort(int ticket){
        HttpsURLConnection conn=inFlight.remove(ticket);
        if(conn!=null)conn.disconnect();
    }
    void close(){
        closed=true;
        for(Integer id:inFlight.keySet())abort(id);
    }
    JSONObject fetch(String platform,int id,String spec) throws Exception {
        if(closed||spec.length()>512*1024)throw new IOException();
        JSONObject req=new JSONObject(spec);
        URI uri=new URI(req.getString("url"));
        if(!accepts(platform,uri))throw new IOException();
        String method=req.getString("method");
        if(!"GET".equals(method)&&!"POST".equals(method))throw new IOException();
        HttpsURLConnection conn=(HttpsURLConnection)uri.toURL().openConnection();
        inFlight.put(id,conn);
        try{
            if(closed)throw new IOException();
            conn.setConnectTimeout(9000);
            conn.setReadTimeout(Math.max(10000,Math.min(50000,req.optInt("timeout",16000))));
            conn.setInstanceFollowRedirects(false);
            conn.setUseCaches(false);
            conn.setRequestMethod(method);
            JSONObject headers=req.getJSONObject("headers");
            for(Iterator<String> keys=headers.keys();keys.hasNext();){
                String name=keys.next(), value=headers.getString(name);
                if(name.matches("(?i)(host|connection|content-length|accept-encoding|transfer-encoding|proxy-.*)"))continue;
                if(!name.matches("[A-Za-z0-9_-]+")||value.contains("\r")||value.contains("\n"))throw new IOException();
                if(!value.isEmpty())conn.setRequestProperty(name,value);
            }
            if("POST".equals(method)){
                byte[] body=req.optString("body","").getBytes(StandardCharsets.UTF_8);
                conn.setDoOutput(true);
                conn.setFixedLengthStreamingMode(body.length);
                try(OutputStream stream=conn.getOutputStream()){stream.write(body);}
            }
            int status=conn.getResponseCode();
            if(status<200||status>599)throw new IOException();
            JSONArray cookies=new JSONArray();
            for(Map.Entry<String,List<String>> h:conn.getHeaderFields().entrySet()){
                if("Set-Cookie".equalsIgnoreCase(h.getKey()))for(String value:h.getValue())cookies.put(value);
            }
            String location=conn.getHeaderField("Location");
            ByteArrayOutputStream bytes=new ByteArrayOutputStream();
            if(status<300||status>=400){
                try(InputStream stream=status>=400?conn.getErrorStream():conn.getInputStream()){
                    if(stream!=null){
                        byte[] buf=new byte[16384];int n;
                        while((n=stream.read(buf))!=-1){
                            if(closed||bytes.size()+n>8*1024*1024)throw new IOException();
                            bytes.write(buf,0,n);
                        }
                    }
                }
            }
            return new JSONObject().put("status",status).put("cookies",cookies)
                .put("location",location==null?"":location).put("mime",conn.getContentType())
                .put("body",Base64.encodeToString(bytes.toByteArray(),Base64.NO_WRAP));
        }finally{inFlight.remove(id);conn.disconnect();}
    }
}
