package com.shiyin.player.imported;

import android.app.Activity;
import android.content.*;
import android.database.Cursor;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;
import android.webkit.ValueCallback;
import android.widget.Toast;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.regex.Pattern;

/** Use Android's file picker. Read grants last for the task, only the user-chosen output directory persists. */
final class PlayerFiles {
    private static final int OPEN=31, TREE=32, DESTINATION=34;
    private static final int RW=Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION;
    private static final Pattern AUDIO=Pattern.compile("(?i).*\\.(mp3|flac|wav|m4a|aac|oga|ogg|opus|webm|wma|alac)$");
    private static final Pattern EXTRA=Pattern.compile("(?i).*\\.(lrc|txt|jpg|jpeg|png|webp)$");
    private static final Pattern SKIP=Pattern.compile("(?i)录音|录屏|通话|会议|微信|备忘录|铃声|语音|recording|recorder|voicemail|whatsapp|ringtones|notifications|alarms");
    private final MainActivity host;
    private final ContentResolver resolver;
    private final SharedPreferences prefs;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private ValueCallback<Uri[]> chooser;
    volatile String folderGroups="";

    PlayerFiles(MainActivity activity){
        host=activity;resolver=host.getContentResolver();
        prefs=host.getSharedPreferences("downloads",Activity.MODE_PRIVATE);
    }
    private void launch(Intent intent,int code){
        try { host.startActivityForResult(intent,code); }
        catch(ActivityNotFoundException|SecurityException e){
            toast("手机没有可用的系统文件选择器");
            result(code,null);
        }
    }
    private void toast(String text){Toast.makeText(host,text,Toast.LENGTH_SHORT).show();}
    void select(ValueCallback<Uri[]> receive,boolean tree,boolean multiple){
        chosen(null);chooser=receive;
        if(tree) launch(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(RW),TREE);
        else launch(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE)
                .putExtra(Intent.EXTRA_ALLOW_MULTIPLE,multiple).addFlags(multiple?RW:Intent.FLAG_GRANT_READ_URI_PERMISSION),OPEN);
    }
    private void chosen(Uri[] files){
        ValueCallback<Uri[]> value=chooser;chooser=null;
        if(value!=null){
            if(files!=null)host.localMedia.remember(files);
            value.onReceiveValue(files);
        }
    }
    private static boolean valid(Uri uri){return uri!=null&&"content".equals(uri.getScheme());}
    void result(int request,Intent data){
        Uri uri=data==null?null:data.getData();

        if(request==DESTINATION){
            if(valid(uri)){
                try{
                    resolver.takePersistableUriPermission(uri,data.getFlags()&RW);
                    String id=DocumentsContract.getTreeDocumentId(uri);
                    String name=id.substring(1+Math.max(id.lastIndexOf('/'),id.lastIndexOf(':')));
                    if(!uri.toString().equals(prefs.getString("uri","")))resetDestination();
                    prefs.edit().putString("uri",uri.toString()).putString("name",name.isEmpty()?"所选目录":name).apply();
                    host.js("window.onDestination(true)");return;
                }catch(RuntimeException ignored){toast("请重新选择可以写入的文件夹");}
            }
            host.js("window.onDestination(false)");return;
        }
        if(chooser==null)return;
        if(request==TREE&&valid(uri)){
            toast("正在检查所选文件夹");
            worker.execute(()->scan(uri));return;
        }
        if(request==OPEN&&data!=null){
            folderGroups="";
            LinkedHashSet<Uri> list=new LinkedHashSet<>();
            if(valid(uri))list.add(uri);
            ClipData clip=data.getClipData();
            if(clip!=null)for(int i=0;i<clip.getItemCount()&&list.size()<600;i++){
                Uri u=clip.getItemAt(i).getUri();if(valid(u))list.add(u);
            }
            chosen(list.isEmpty()?null:list.toArray(new Uri[0]));
        }else chosen(null);
    }
    private void scan(Uri tree) {
        List<Uri> found=new ArrayList<>();
        StringBuilder groups=new StringBuilder();
        Map<String,Integer> seen=new HashMap<>();
        ArrayDeque<String> dirs=new ArrayDeque<>();
        String[] fields={Document.COLUMN_DOCUMENT_ID,Document.COLUMN_DISPLAY_NAME,Document.COLUMN_MIME_TYPE};
        boolean failed=false;
        try{
            String id=DocumentsContract.getTreeDocumentId(tree);
            if(!SKIP.matcher(id).find())dirs.add(id);
            while(!dirs.isEmpty()&&found.size()<600&&seen.size()<350&&!Thread.currentThread().isInterrupted()){
                String node=dirs.removeFirst();
                if(seen.put(node,1)!=null)continue;
                Uri children=DocumentsContract.buildChildDocumentsUriUsingTree(tree,node);
                try(Cursor cursor=resolver.query(children,fields,null,null,null)){
                    if(cursor==null)continue;
                    Set<String> names=new HashSet<>();
                    Map<String,String> extras=new LinkedHashMap<>();
                    while(cursor.moveToNext()&&found.size()<600){
                        String child=cursor.getString(0),name=cursor.getString(1);
                        if(name==null||child==null||name.startsWith("."))continue;
                        if(Document.MIME_TYPE_DIR.equals(cursor.getString(2))){
                            if(!SKIP.matcher(name).find())dirs.add(child);
                        }
                        else if(AUDIO.matcher(name).matches()){
                            names.add(name.substring(0,name.lastIndexOf('.')).toLowerCase(Locale.ROOT));
                            names.add(name.toLowerCase(Locale.ROOT));
                            found.add(DocumentsContract.buildDocumentUriUsingTree(tree,child));
                            groups.append(seen.size()).append(',');
                        }else if(EXTRA.matcher(name).matches()){
                            extras.put(name.toLowerCase(Locale.ROOT),child);
                        }
                    }
                    // Only pass artwork and lyric files associated with this folder's songs.
                    if(!names.isEmpty())for(Map.Entry<String,String> entry:extras.entrySet()){
                        if(found.size()>=600)break;
                        String name=entry.getKey(),stem=name.substring(0,name.lastIndexOf('.'));
                        boolean lyric=name.endsWith(".lrc")||name.endsWith(".txt");
                        boolean album=!lyric&&stem.matches("cover|folder|front|album|artwork");
                        if(lyric&&!names.contains(stem))stem=stem.replaceFirst("\\.(?:zh(?:[-_]cn)?|en|ja|lyrics)$","");
                        if(!album&&!names.contains(stem))continue;
                        found.add(DocumentsContract.buildDocumentUriUsingTree(tree,entry.getValue()));
                        groups.append(seen.size()).append(',');
                    }
                }
            }
        }catch(RuntimeException e){failed=true;}
        boolean truncated=found.size()>=600||!dirs.isEmpty();
        String empty=failed?"读取失败，请直接选择文件":"未找到音乐，请换一个文件夹";
        host.runOnUiThread(()->{
            if(host.isDestroyed())return;
            if(found.isEmpty())toast(empty);
            else if(truncated)toast("本次仅检查部分文件，可按子文件夹继续扫描");
            folderGroups=groups.toString();
            chosen(found.isEmpty()?null:found.toArray(new Uri[0]));
        });
    }
    void pickDestination(){
        launch(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(RW|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION),DESTINATION);
    }
    String savedName(){return prefs.getString("name","");}
    void resetDestination(){
        String previous=prefs.getString("uri",null);
        if(previous!=null)try{resolver.releasePersistableUriPermission(Uri.parse(previous),RW);}catch(RuntimeException ignored){}
        prefs.edit().clear().apply();
    }
    String savedTree(){return prefs.getString("uri",null);}
    void close(){worker.shutdownNow();chosen(null);}
}
