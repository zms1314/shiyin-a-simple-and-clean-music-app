package com.shiyin.player.imported;

import android.app.Activity;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.*;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.media.AudioAttributes;
import android.provider.Settings;
import org.json.JSONObject;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;

@SuppressWarnings("deprecation")
public final class MainActivity extends Activity {
    private static final String HOST="appassets.androidplatform.net";
    private static final String PAGE="https://"+HOST+"/index.html";
    private WebView browser;
    private PlayerFiles files;
    private Catalog catalog;
    private PlatformAccounts accounts;
    private PhoneMusic library;
    private AudioEngine engine;
    private PlaybackService controls;
    private JSONObject sessionInfo;
    private boolean bound;
    private static final int ASK_NOTIFICATIONS=74;
    private boolean visible,askingNotifications,checkedPlaybackAccess,conserveDisplay=true;
    private boolean animating,interacting;
    private final Runnable endInteraction=()->{interacting=false;applyRefreshRate();};
    private final ServiceConnection mediaConnection=new ServiceConnection(){
        public void onServiceConnected(ComponentName name,IBinder binder){
            controls=((PlaybackService.LocalBinder)binder).get();
            controls.render(MainActivity.this,sessionInfo,artwork);
        }
        public void onServiceDisconnected(ComponentName name){controls=null;}
    };
    private LxTransport lx;
    private LocalRemoval removal;
    private SongDownloads downloads;
    Uri downloadedSong(String key)throws IOException{return downloads.local(key);}
    final LocalMedia localMedia=new LocalMedia(this);
    private final CoverArt artwork=new CoverArt(localMedia);
    private boolean cinema, light=true;
    private int normalOrientation=ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
    private int top, bottom, left, right;
    private volatile boolean treeNext;
    private FrameLayout root;
    private boolean pageDrawn;
    private Runnable dismissLaunch;

    private void showFirstFrame(){
        pageDrawn=true;
        if(dismissLaunch!=null){
            Runnable dismiss=dismissLaunch;
            dismissLaunch=null;
            dismiss.run();
        }
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        // Respect the tablet's system rotation lock, including when returning
        // from fullscreen. Keep the compact phone UI in portrait.
        android.content.res.Configuration config=getResources().getConfiguration();
        if(!isInMultiWindowMode()&&config.smallestScreenWidthDp<600&&
                !config.isLayoutSizeAtLeast(android.content.res.Configuration.SCREENLAYOUT_SIZE_LARGE)){
            normalOrientation=ActivityInfo.SCREEN_ORIENTATION_PORTRAIT;
            setRequestedOrientation(normalOrientation);
        }
        if(Build.VERSION.SDK_INT>=31){
            getSplashScreen().setOnExitAnimationListener(splash->{
                if(pageDrawn||isDestroyed()){splash.remove();return;}
                // Keep the OS launch surface until the WebView can actually draw its first page.
                dismissLaunch=()->splash.animate().alpha(0f).setDuration(145)
                    .withEndAction(splash::remove).start();
                splash.postDelayed(this::showFirstFrame,3500);
            });
        }
        if (Build.VERSION.SDK_INT>=30) getWindow().setDecorFitsSystemWindows(false);
        if (Build.VERSION.SDK_INT>=29) getWindow().setNavigationBarContrastEnforced(false);
        if (Build.VERSION.SDK_INT>=28) {
            WindowManager.LayoutParams lp=getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode=WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        root=new FrameLayout(this);
        int surface=getColor(R.color.launch_surface);
        root.setBackgroundColor(surface);
        browser=new WebView(this);
        browser.setBackgroundColor(surface);
        if(Build.VERSION.SDK_INT>=29)browser.setForceDarkAllowed(false);
        browser.setOverScrollMode(View.OVER_SCROLL_NEVER);
        browser.setVerticalScrollBarEnabled(false);
        browser.setHorizontalScrollBarEnabled(false);
        root.addView(browser, -1,-1);
        files=new PlayerFiles(this);
        catalog=new Catalog(this);
        accounts=new PlatformAccounts(this);
        library=new PhoneMusic(this);
        downloads=new SongDownloads(this,files);
        removal=new LocalRemoval(this,downloads);
        engine=new AudioEngine(this,downloads,accounts.forPlayback());
        bound=bindService(new Intent(this,PlaybackService.class),mediaConnection,BIND_AUTO_CREATE);
        lx=new LxTransport(this);
        root.setOnApplyWindowInsetsListener((v,in)->{
            if(Build.VERSION.SDK_INT>=30) {
                android.graphics.Insets bars=in.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
                int ime=in.getInsets(WindowInsets.Type.ime()).bottom;
                v.setPadding(0,0,0,ime);
                top=bars.top;bottom=ime>0?0:bars.bottom;left=bars.left;right=bars.right;
            } else {
                top=in.getSystemWindowInsetTop();bottom=in.getSystemWindowInsetBottom();
                left=in.getSystemWindowInsetLeft();right=in.getSystemWindowInsetRight();
                if (bottom>130*getResources().getDisplayMetrics().density) {
                    v.setPadding(0,0,0,bottom);bottom=0;
                } else v.setPadding(0,0,0,0);
            }
            insets();
            return WindowInsets.CONSUMED;
        });
        setContentView(root);
        WebSettings s=browser.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setGeolocationEnabled(false);
        CookieManager.getInstance().setAcceptCookie(false);
        browser.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req) {
                return !PAGE.equals(req.getUrl().toString());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req) {
                Uri url=req.getUrl();
                if (HOST.equals(url.getHost()) && "https".equals(url.getScheme())) {
                    String file=url.getPath();
                    if("/cover".equals(file)&&!req.isForMainFrame())return artwork.open(url.getQueryParameter("src"),"1".equals(url.getQueryParameter("sample")));
                    if ("/index.html".equals(file)||"/player.js".equals(file)) {
                        try {
                            String mime=file.endsWith("js")?"application/javascript":"text/html";
                            return new WebResourceResponse(mime,"UTF-8",getAssets().open(file.substring(1)));
                        } catch(IOException ignored) {}
                    }
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Not found",null,null);
            }
            @Override public void onPageFinished(WebView view,String url) {
                insets();
                if(PAGE.equals(url))engine.post(()->engine.visibility(visible));
                if(!pageDrawn&&Build.VERSION.SDK_INT>=31&&PAGE.equals(url))
                    view.postVisualStateCallback(1,new WebView.VisualStateCallback(){
                        @Override public void onComplete(long requestId){showFirstFrame();}
                    });
            }
        });
        browser.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> callback, FileChooserParams params) {
                boolean tree=treeNext;treeNext=false;
                files.select(callback,tree,params.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE);
                return true;
            }
        });
        browser.addJavascriptInterface(new PlayerBridge(),"ShiYin");
        if (Build.VERSION.SDK_INT>=33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT,this::handleBack);
        }
        bars();
        browser.loadUrl(PAGE);
    }
    void js(String command) {
        if(Looper.myLooper()!=Looper.getMainLooper()){runOnUiThread(()->js(command));return;}
        if(browser!=null && !isDestroyed()) browser.evaluateJavascript(command,null);
    }
    private void insets() {
        float d=getResources().getDisplayMetrics().density;
        js("window.setPlayerInsets?.("+top/d+","+bottom/d+","+left/d+","+right/d+")");
    }
    private void bars() {
        Window window=getWindow();
        if(Build.VERSION.SDK_INT>=30) {
            WindowInsetsController controller=window.getInsetsController();
            if(controller==null) return;
            int icons=WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS|WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            controller.setSystemBarsAppearance(light?icons:0,icons);
            controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            if(cinema)controller.hide(WindowInsets.Type.systemBars());
            else controller.show(WindowInsets.Type.systemBars());
        } else {
            int flags=View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
            if(light)flags|=View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            if(cinema)flags|=View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;
            window.getDecorView().setSystemUiVisibility(flags);
        }
        root.requestApplyInsets();
    }
    private void handleBack() {
        browser.evaluateJavascript("window.shiyinBack?.()===true",result->{
            if(!"true".equals(result)) moveTaskToBack(true);
        });
    }
    @Override public void onBackPressed() { handleBack(); }
    void playbackVisibility(boolean active,boolean conserve){
        runOnUiThread(()->{
            if(isDestroyed()||active!=visible)return;
            conserveDisplay=conserve;
            applyRefreshRate();
            js("window.playbackVisibility?.("+active+","+conserve+")");
        });
    }
    private void boostInteraction(){
        if(!visible||browser==null)return;
        browser.removeCallbacks(endInteraction);
        if(!interacting){interacting=true;applyRefreshRate();}
        browser.postDelayed(endInteraction,1400);
    }
    @Override public boolean dispatchTouchEvent(MotionEvent e){
        int action=e.getActionMasked();
        if(action==MotionEvent.ACTION_DOWN||action==MotionEvent.ACTION_UP||action==MotionEvent.ACTION_CANCEL)
            boostInteraction();
        return super.dispatchTouchEvent(e);
    }
    private void applyRefreshRate(){
        if(browser==null)return;
        Window window=getWindow();
        WindowManager.LayoutParams params=window.getAttributes();
        float rate=0f;
        Display display=browser.getDisplay();
        if(visible&&!conserveDisplay&&(animating||interacting)&&display!=null){
            Display.Mode current=display.getMode();
            Display.Mode[] modes=display.getSupportedModes();
            float[] rates=new float[modes.length];
            for(int i=0;i<modes.length;i++){
                Display.Mode mode=modes[i];
                if(mode.getPhysicalWidth()==current.getPhysicalWidth()&&
                        mode.getPhysicalHeight()==current.getPhysicalHeight())rates[i]=mode.getRefreshRate();
            }
            rate=FrameRates.preferred(Build.VERSION.SDK_INT,rates);
        }
        if(params.preferredRefreshRate!=rate){
            params.preferredRefreshRate=rate;
            window.setAttributes(params);
        }
        // WebView draws its own surface. Vote on the view itself on Android
        // 15+, and let the system decide when no animation is being drawn.
        if(Build.VERSION.SDK_INT>=35){
            float hint=rate>0?rate:View.REQUESTED_FRAME_RATE_CATEGORY_DEFAULT;
            if(Float.compare(browser.getRequestedFrameRate(),hint)!=0)browser.setRequestedFrameRate(hint);
        }
    }
    @Override protected void onResume(){
        super.onResume();
        visible=true;
        accounts.checkLogin();
        boostInteraction();
        engine.post(()->engine.visibility(true));
        if(controls!=null)controls.refresh();
        js("window.refreshDeviceOptions?.()");
        checkPlaybackAccess();
    }
    @Override protected void onPause(){
        visible=false;
        browser.removeCallbacks(endInteraction);
        interacting=false;
        applyRefreshRate();
        engine.post(()->engine.visibility(false));
        super.onPause();
    }
    String notificationState(boolean compact){
        if(Build.VERSION.SDK_INT>=33&&checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)
                !=PackageManager.PERMISSION_GRANTED){
            return getPreferences(MODE_PRIVATE).getBoolean("askedForPlayback",false)?"blocked":"ask";
        }
        NotificationManager manager=getSystemService(NotificationManager.class);
        if(!manager.areNotificationsEnabled())return "blocked";
        NotificationChannel channel=manager.getNotificationChannel(compact?PlaybackService.COMPACT:PlaybackService.CHANNEL);
        return channel!=null&&channel.getImportance()==NotificationManager.IMPORTANCE_NONE?"channel":"ok";
    }
    private void checkPlaybackAccess(){
        // Both card styles use the same permission. An empty session means
        // the user disabled controls. Never prompt on app launch or a timer.
        if(checkedPlaybackAccess||!visible||sessionInfo==null||!sessionInfo.optBoolean("playing"))return;
        requestPlaybackAccess(false,sessionInfo.optBoolean("compact"));
    }
    private void requestPlaybackAccess(boolean explicit,boolean compact){
        if(!visible||askingNotifications||isFinishing()||isDestroyed())return;
        checkedPlaybackAccess=true;
        String state=notificationState(compact);
        SharedPreferences prefs=getPreferences(MODE_PRIVATE);
        if("ask".equals(state)&&Build.VERSION.SDK_INT>=33){
            askingNotifications=true;
            prefs.edit().putBoolean("askedForPlayback",true).apply();
            requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},ASK_NOTIFICATIONS);
            return;
        }
        if(explicit){openPlaybackSettings(state,compact);return;}
        // Older builds may already have asked. Offer a settings shortcut once
        // instead of repeatedly requesting a permission the user declined.
        if(!"ok".equals(state)&&!prefs.getBoolean("playbackHelpShown",false)){
            prefs.edit().putBoolean("playbackHelpShown",true).apply();
            new android.app.AlertDialog.Builder(this)
                .setTitle("开启播放通知")
                .setMessage("拾音的播放通知已关闭。可以在系统设置中开启，以便在通知栏查看歌曲和控制播放。")
                .setNegativeButton("暂不开启",null)
                .setPositiveButton("去设置",(dialog,which)->openPlaybackSettings(state,compact))
                .show();
        }
    }
    private void openPlaybackSettings(String state,boolean compact){
        if("blocked".equals(state))openSettings(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                .putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName()));
        else openSettings(new Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS)
                .putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName())
                .putExtra(Settings.EXTRA_CHANNEL_ID,compact?PlaybackService.COMPACT:PlaybackService.CHANNEL));
    }
    private void openSettings(Intent intent){
        try{startActivity(intent);}
        catch(RuntimeException unsupported){
            try{startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,Uri.fromParts("package",getPackageName(),null)));}
            catch(RuntimeException ignored){android.widget.Toast.makeText(this,"请打开手机系统设置",android.widget.Toast.LENGTH_SHORT).show();}
        }
    }
    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if(focused && root!=null){bars();applyRefreshRate();}
    }
    @Override protected void onActivityResult(int request,int result,Intent data) {
        super.onActivityResult(request,result,data);
        if(request==LocalRemoval.DELETE||request==LocalRemoval.GRANT){removal.result(request,result==RESULT_OK);return;}
        files.result(request,result==RESULT_OK?data:null);
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results){
        super.onRequestPermissionsResult(code,permissions,results);
        if(code==LocalRemoval.WRITE){removal.result(code,results.length>0&&results[0]==PackageManager.PERMISSION_GRANTED);return;}
        if(code==PhoneMusic.REQUEST)library.afterPermission();
        if(code==ASK_NOTIFICATIONS){
            askingNotifications=false;
            if(results.length==0){
                getPreferences(MODE_PRIVATE).edit().remove("askedForPlayback").apply();
            }else if(results[0]!=PackageManager.PERMISSION_GRANTED){
                getPreferences(MODE_PRIVATE).edit().putBoolean("playbackHelpShown",true).apply();
                android.widget.Toast.makeText(this,"通知未开启，可在「我的 → 更多设置 → 锁屏与通知栏控制」中设置",
                        android.widget.Toast.LENGTH_LONG).show();
            }
            if(controls!=null)controls.refresh();
            js("window.refreshDeviceOptions?.()");
        }
    }
    @Override protected void onDestroy() {
        if(controls!=null)controls.detach(this);
        if(bound)unbindService(mediaConnection);
        controls=null;
        removal.close();engine.close();library.close();lx.close();downloads.close();
        accounts.close();catalog.close();files.close();localMedia.close();
        root.removeView(browser);browser.removeJavascriptInterface("ShiYin");
        browser.destroy();browser=null;
        super.onDestroy();
    }
    private final class PlayerBridge {
        @JavascriptInterface public String accountIndex(){return accounts.readIndex();}
        @JavascriptInterface public boolean saveAccountIndex(String data){return accounts.writeIndex(data);}
        @JavascriptInterface public void platformAccount(int ticket,String provider,String action,String params){
            runOnUiThread(()->accounts.request(ticket,provider,action,params));
        }
        @JavascriptInterface public void animationActive(boolean active){
            runOnUiThread(()->{
                if(isDestroyed()||animating==active)return;
                animating=active;applyRefreshRate();
            });
        }
        @JavascriptInterface public void scrolling(){runOnUiThread(MainActivity.this::boostInteraction);}
        @JavascriptInterface public void search(int request,String query,int flags,int page) {catalog.search(request,query,flags,page);}
        @JavascriptInterface public void lookupCatalog(int request,int site,String term){catalog.lookup(request,site,term);}
        @JavascriptInterface public void scanMusic(int ticket){runOnUiThread(()->library.scan(ticket));}
        @JavascriptInterface public void deleteAudioFile(int ticket,String token,String name,long bytes){
            runOnUiThread(()->removal.begin(ticket,token,name,bytes));
        }
        @JavascriptInterface public void deleteAudioFiles(int ticket,String json){
            runOnUiThread(()->removal.beginBatch(ticket,json));
        }
        @JavascriptInterface public int pickedBatch(){return localMedia.batch();}
        @JavascriptInterface public String pickedFolders(){return files.folderGroups;}
        @JavascriptInterface public void readLocalMetadata(int id,String token){localMedia.metadata(id,token);}
        @JavascriptInterface public void readLocalLyrics(int id,String token){localMedia.lyrics(id,token);}
        @JavascriptInterface public void attachLocal(int id,String token,String photo,String lyric){localMedia.attach(id,token,photo,lyric);}
        @JavascriptInterface public void resetLocalAttachments(String token){localMedia.forgetAttachments(token);}
        @JavascriptInterface public void copySong(int site,String id){runOnUiThread(()->catalog.copy(site,id));}
        @JavascriptInterface public void startTrack(int ticket,String track,int offset,int quality,boolean focus){
            engine.post(()->engine.start(ticket,track,offset,quality,focus));
        }
        @JavascriptInterface public void stopTrack(int ticket){engine.post(()->engine.stop(ticket));}
        @JavascriptInterface public void pauseTrack(int ticket){engine.post(()->engine.pause(ticket));}
        @JavascriptInterface public void playback(String json){
            runOnUiThread(()->{
                if(isDestroyed())return;
                try{sessionInfo=json.isEmpty()?null:new JSONObject(json);}
                catch(Exception e){return;}
                if(controls!=null)controls.render(MainActivity.this,sessionInfo,artwork);
                checkPlaybackAccess();
            });
        }
        @JavascriptInterface public String notificationStatus(boolean compact){return notificationState(compact);}
        @JavascriptInterface public void notificationSettings(boolean compact){runOnUiThread(()->requestPlaybackAccess(true,compact));}
        @JavascriptInterface public void showNotice(){
            runOnUiThread(()->{
                if(!isFinishing()&&!isDestroyed())startActivity(new Intent(MainActivity.this,NoticeActivity.class).putExtra("review",true));
            });
        }
        @JavascriptInterface public void touchSettings(){runOnUiThread(()->openSettings(new Intent(Settings.ACTION_SOUND_SETTINGS)));}
        @JavascriptInterface public void mixAudio(boolean mix){engine.post(()->engine.focusPolicy(!mix));}
        @JavascriptInterface public void setEqualizer(int mode,int bass,int low,int mid,int high,int treble){
            if(mode<0||mode>5)return;
            int[] levels={bass,low,mid,high,treble};
            for(int db:levels)if(db < -6||db>6)return;
            engine.post(()->engine.setEqualizer(mode,levels));
        }
        @JavascriptInterface public void stageNext(int ticket,int key,String json,String url){
            engine.post(()->engine.stage(ticket,key,json,url));
        }
        @JavascriptInterface public void takeNext(int ticket,int next){engine.post(()->engine.takeNext(ticket,next));}
        @JavascriptInterface public void enableAudioCache(boolean enabled){engine.cache.setEnabled(enabled);}
        @JavascriptInterface public void playlistScope(String members){engine.cache.playlistScope(members);}
        @JavascriptInterface public boolean offline(){
            try{return getSystemService(android.net.ConnectivityManager.class).getActiveNetwork()==null;}
            catch(RuntimeException e){return false;}
        }
        @JavascriptInterface public void clearAudioCache(){engine.cache.clear();}
        @JavascriptInterface public long audioCacheBytes(){return engine.cache.bytes();}
        @JavascriptInterface public boolean audioCached(String key){return engine.cache.has(key);}
        @JavascriptInterface public boolean introCached(String key){return engine.cache.hasIntro(key);}
        @JavascriptInterface public void seekTrack(int ticket,int time){engine.post(()->engine.seek(ticket,time));}
        // A forced stop can discard recent WebView storage writes. Persist the
        // small source selection on the bridge thread, never the script code.
        @JavascriptInterface public String sourcePreferences(){
            return getPreferences(MODE_PRIVATE).getString("sourcePreferences","");
        }
        @JavascriptInterface public void saveSourcePreferences(String value){
            if(value!=null&&value.length()<=512)
                getPreferences(MODE_PRIVATE).edit().putString("sourcePreferences",value).commit();
        }
        @JavascriptInterface public void lxRequest(int id,String spec){lx.request(id,spec);}
        @JavascriptInterface public void cancelLookup(int id){lx.cancel(id);catalog.cancelLookup(id);}
        @JavascriptInterface public void preferReady(int run,int site){engine.post(()->engine.preferReady(run,site));}
        @JavascriptInterface public void raceResult(int run,int site,String url,String id,String cacheKey,int seconds){
            if(site==0||site==1||site==2||site==6||site==7)engine.post(()->engine.raceResult(run,site,url,id,cacheKey,seconds));
        }
        @JavascriptInterface public void lxResult(int run,String url,String id,String cacheKey,int seconds){
            engine.post(()->engine.resolved(run,url,id,cacheKey,seconds));
        }
        @JavascriptInterface public void lxLyrics(int run,String text){engine.post(()->engine.lyrics(run,text));}
        @JavascriptInterface public void turn(boolean enabled) {
            runOnUiThread(()->{
                cinema=enabled;
                if(cinema)getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                setRequestedOrientation(enabled?ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE:normalOrientation);
                bars();
            });
        }
        @JavascriptInterface public void lightBars(boolean value) {
            runOnUiThread(()->{if(light!=value){light=value;bars();}});
        }
        @JavascriptInterface public void tap(int level){runOnUiThread(()->feedback(level));}
        @JavascriptInterface public void scanTree() {treeNext=true;}
        @JavascriptInterface public void selectDestination() {runOnUiThread(files::pickDestination);}
        @JavascriptInterface public String destination() {return files.savedName();}
        @JavascriptInterface public void resetDestination() {files.resetDestination();}
        @JavascriptInterface public boolean sharedMusic(){return Build.VERSION.SDK_INT>=29;}
        @JavascriptInterface public void downloadTrack(int ticket,String meta,String url){downloads.start(ticket,meta,url);}
    }
    private void feedback(int level){
        if(level<1||level>3||root==null||browser==null)return;
        // Use the device's own keyboard tap for light feedback. Some ROMs
        // report predefined vibration support yet produce no perceptible click.
        if(level==1&&root.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP))return;
        try{
            Vibrator v=Build.VERSION.SDK_INT>=31?getSystemService(VibratorManager.class).getDefaultVibrator():
                    (Vibrator)getSystemService(VIBRATOR_SERVICE);
            if(v==null||!v.hasVibrator()){root.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY);return;}
            int duration=level==3?56:level==2?32:18;
            int strength=level==3?255:level==2?218:152;
            VibrationEffect effect=VibrationEffect.createOneShot(duration,v.hasAmplitudeControl()?
                    strength:VibrationEffect.DEFAULT_AMPLITUDE);
            if(Build.VERSION.SDK_INT>=33)v.vibrate(effect,new VibrationAttributes.Builder()
                    .setUsage(VibrationAttributes.USAGE_TOUCH).build());
            else v.vibrate(effect,new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        }catch(RuntimeException e){root.performHapticFeedback(level==3?HapticFeedbackConstants.LONG_PRESS:HapticFeedbackConstants.VIRTUAL_KEY);}
    }
}
