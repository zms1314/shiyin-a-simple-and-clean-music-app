package com.shiyin.player.imported;

import android.annotation.SuppressLint;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.webkit.*;
import java.io.*;
import java.util.concurrent.*;
import org.json.JSONObject;

/** Local-only documents with provider-scoped HTTP and one QQ Music login WebSocket. No PlayerBridge. */
final class PlatformAccounts {
    private static final String ORIGIN="https://accounts.shiyin.invalid/";
    private final MainActivity activity;
    private final AccountVault vault;
    private final Handler ui=new Handler(Looper.getMainLooper());
    private final ExecutorService pool=Executors.newFixedThreadPool(5);
    private volatile Task task;
    private boolean closed;
    PlatformAccounts(MainActivity activity){
        this(activity,new AccountVault(activity));
    }
    private PlatformAccounts(MainActivity activity,AccountVault vault){
        this.activity=activity;
        this.vault=vault;
    }
    // Isolate playback cancellation from QR login and playlist synchronization.
    PlatformAccounts forPlayback(){return new PlatformAccounts(activity,vault);}
    interface StreamResult {void done(String url,String reason);}
    void cancelStream(int ticket){
        ui.post(()->{if(task!=null&&task.id==ticket&&task.callback!=null)task.stop();});
    }
    void resolve(int ticket,int site,JSONObject pick,int quality,StreamResult callback){
        ui.post(()->{
            if(closed)return;
            String provider=site==1?"qq":site==0?"netease":site==6?"kugou":null;
            if(provider==null){callback.done(null,"unavailable");return;}
            if(task!=null)task.stop();
            Task next=new Task(ticket,provider,"stream");
            next.callback=callback;
            task=next;
            try{
                JSONObject input=new JSONObject().put("quality",quality);
                for(String name:new String[]{"uid","id","mediaMid","albumId","albumAudioId","hash320","hashSq"}){
                    String value=pick.optString(name,"");
                    if(value.matches("[a-zA-Z0-9_.-]{1,128}"))input.put(name,value);
                }
                if(!input.has("uid")||!input.has("id")){next.error();return;}
                next.open(input);
            }catch(Exception ex){next.error();}
        });
    }
    static String streamUrl(String provider,String raw){
        try{
            if(raw.length()>16384)return null;
            java.net.URI uri=new java.net.URI(raw.replaceFirst("^http://","https://"));
            if(!"https".equals(uri.getScheme())||uri.getHost()==null||uri.getRawUserInfo()!=null
                    ||(uri.getPort()!=-1&&uri.getPort()!=443))return null;
            String host=uri.getHost().toLowerCase(java.util.Locale.ROOT);
            boolean ok="qq".equals(provider)?host.endsWith(".qq.com")||host.endsWith(".qqmusic.cn"):
                "netease".equals(provider)?host.endsWith(".music.126.net")||host.endsWith(".music.163.com"):
                "kugou".equals(provider)&&(host.endsWith(".kugou.com")||host.endsWith(".kugou.net")||host.endsWith(".kgimg.com"));
            if(ok)return uri.toASCIIString();
        }catch(Exception ignored){}
        return null;
    }
    String readIndex(){return vault.readIndex();}
    boolean writeIndex(String json){return vault.writeIndex(json);}
    void request(int id,String provider,String op,String input){
        if(closed||id<=0||provider==null||op==null||input==null||input.length()>2048
            ||!provider.matches("netease|qq|kugou")||!op.matches("login|sync|tracks|forget|cancel|check"))return;
        if("check".equals(op)){
            if(task!=null&&task.id==id&&task.provider.equals(provider))checkLogin();
            return;
        }
        if("cancel".equals(op)){
            if(task!=null&&task.id==id)task.stop();
            return;
        }
        if(task!=null)task.stop();
        Task next=new Task(id,provider,op);
        task=next;
        if("forget".equals(op)){
            pool.execute(()->next.emit(vault.remove(provider)?"{\"kind\":\"forgotten\"}":"{\"kind\":\"error\",\"reason\":\"storage\"}"));
            return;
        }
        try{next.open(new JSONObject(input));}catch(Exception ex){next.error();}
    }
    void checkLogin(){
        Task current=task;
        if(current!=null&&current.started&&"login".equals(current.op)&&current.isolated!=null)
            current.isolated.evaluateJavascript("window.checkAccountNow?.()",null);
    }
    void close(){
        closed=true;
        if(task!=null)task.stop();
        pool.shutdownNow();
    }

    private final class Task {
        final int id;
        final String provider,op;
        final AccountHttp client=new AccountHttp();
        WebView isolated;
        StreamResult callback;
        boolean started;
        final Runnable timeout=()->error();
        Task(int id,String provider,String op){this.id=id;this.provider=provider;this.op=op;}
        void stop(){
            if(task!=this)return;
            task=null;
            ui.removeCallbacks(timeout);
            if(isolated!=null){
                isolated.removeJavascriptInterface("AccountHost");
                isolated.stopLoading();
                isolated.destroy();
                isolated=null;
            }
            pool.execute(client::close);
        }
        void error(){emit("{\"kind\":\"error\",\"reason\":\"network\"}");}

        @SuppressLint("SetJavaScriptEnabled")
        void open(JSONObject input){
            isolated=new WebView(activity);
            WebSettings settings=isolated.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setAllowContentAccess(false);
            settings.setAllowFileAccess(false);
            settings.setDomStorageEnabled(false);
            settings.setGeolocationEnabled(false);
            settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
            isolated.setWebViewClient(new WebViewClient(){
                @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
                @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                    String url=r.getUrl().toString();
                    if(url.startsWith(ORIGIN)){
                        String file=url.substring(ORIGIN.length());
                        if(file.matches("accounts\\.html|transport\\.js|folia-accounts\\.js|session\\.js")){
                            try{return new WebResourceResponse(file.endsWith(".js")?"application/javascript":"text/html",
                                    "UTF-8",activity.getAssets().open("account-"+file));}catch(IOException ignored){error();}
                        }
                    }
                    return new WebResourceResponse("text/plain","UTF-8",403,"Denied",null,null);
                }
                @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){
                    if(r.isForMainFrame())error();
                }
                @Override public void onPageFinished(WebView v,String url){
                    if(started||task!=Task.this||!(ORIGIN+"accounts.html").equals(url))return;
                    started=true;
                    v.evaluateJavascript("if(typeof startAccountTask==='function')startAccountTask('"+provider+"','"+op+"',"+
                        input.toString()+");else AccountHost.emit('{\"kind\":\"error\",\"reason\":\"network\"}');",null);
                }
            });
            isolated.addJavascriptInterface(this,"AccountHost");
            ui.postDelayed(timeout,callback!=null?22000:"login".equals(op)?240000:120000);
            isolated.loadUrl(ORIGIN+"accounts.html");
        }

        @JavascriptInterface public String read(){return task==this?vault.read(provider):"";}
        @JavascriptInterface public boolean store(String state){return task==this&&callback==null&&vault.write(provider,state);}
        @JavascriptInterface public void abort(int ticket){
            if(task==this)client.abort(ticket);
        }
        @JavascriptInterface public void http(int ticket,String spec){
            if(task!=this||spec==null)return;
            try{
                pool.execute(()->{
                    if(task!=this)return;
                    String response="null";
                    try{response=client.fetch(provider,ticket,spec).toString();}catch(Exception ignored){}
                    String packet=response;
                    ui.post(()->{
                        if(task!=this)return;
                        isolated.evaluateJavascript("httpDone("+ticket+","+packet+");",null);
                    });
                });
            }catch(RejectedExecutionException ignored){}
        }
        @JavascriptInterface public void emit(String json){
            if(task!=this||json==null)return;
            ui.post(()->{
                if(task!=this)return;
                try{
                    JSONObject event=new JSONObject(json);
                    String kind=event.getString("kind");
                    if(callback!=null){
                        String url="stream".equals(kind)?streamUrl(provider,event.optString("url")):null;
                        String reason=event.optString("reason","");
                        stop();
                        callback.done(url,reason.matches("session|restricted|network")?reason:"unavailable");
                        return;
                    }
                    boolean progress=kind.matches("qr|waiting|scanned|confirming|retrying|connected|fetching");
                    if(!progress&&!kind.matches("error|library|tracks|forgotten"))return;
                    if("connected".equals(kind)){
                        ui.removeCallbacks(timeout);
                        ui.postDelayed(timeout,120000);
                    }
                    activity.js("window.onPlatformEvent?.("+id+","+event.toString()+")");
                    if(!progress)stop();
                }catch(Exception ignored){stop();}
            });
        }
    }
}
