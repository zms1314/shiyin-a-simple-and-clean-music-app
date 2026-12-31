package com.shiyin.player.imported;

import android.Manifest;
import android.app.AlertDialog;
import android.app.PendingIntent;
import android.app.RecoverableSecurityException;
import android.content.ContentResolver;
import android.content.IntentSender;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import java.io.IOException;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Only confirmed audio IDs are accepted. Never accept paths or arbitrary URIs. */
final class LocalRemoval {
    static final int DELETE=75, GRANT=76, WRITE=77;
    private final MainActivity host;
    private final SongDownloads downloads;
    private final ContentResolver resolver;
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private volatile Job pending;
    private static final class Job {
        final int ticket;
        final String token,name;
        final long size;
        final Uri uri;
        final ArrayList<Job> extra=new ArrayList<>();
        Job(int ticket,String token,String name,long size,Uri uri){
            this.ticket=ticket;this.token=token;this.name=name;this.size=size;this.uri=uri;
        }
        boolean media(){return MediaStore.AUTHORITY.equals(uri.getAuthority());}
        boolean download(){return token.contains(":");}
    }
    LocalRemoval(MainActivity host,SongDownloads downloads){
        this.host=host;this.downloads=downloads;resolver=host.getContentResolver();
    }
    private void reply(int ticket,String state){
        host.js("window.fileRemovalResult?.("+ticket+",'"+state+"')");
    }
    private void finish(Job job,String state){
        host.runOnUiThread(()->{
            if(job!=pending||host.isDestroyed())return;
            pending=null;
            if(state.equals("done")){
                if(job.download())downloads.forget(job.token,job.uri);
                for(Job item:job.extra)if(item.download())downloads.forget(item.token,item.uri);
            }
            reply(job.ticket,state);
        });
    }
    private Job resolve(int ticket,String token,String name,long size)throws IOException{
        if(token==null||name==null||name.isEmpty()||name.length()>512||size<=0)throw new IOException();
        Uri uri;
        if(token.matches("[0-8]:[0-9a-zA-Z]{1,64}"))uri=downloads.local(token);
        else if(token.matches("(?:[0-9]{1,18}|p[0-9]+-[0-9]+)"))uri=host.localMedia.resolve(token);
        else throw new IOException();
        if(uri==null||!"content".equals(uri.getScheme()))throw new IOException();
        return new Job(ticket,token,name,size,uri);
    }
    void beginBatch(int ticket,String json){
        if(host.isDestroyed())return;
        if(pending!=null){reply(ticket,"busy");return;}
        if(Build.VERSION.SDK_INT<30){reply(ticket,"individual");return;}
        try{
            if(json==null||json.length()>512000)throw new IOException();
            JSONArray entries=new JSONArray(json);
            if(entries.length()<2||entries.length()>200)throw new IOException();
            Job first=null;
            for(int i=0;i<entries.length();i++){
                JSONObject f=entries.getJSONObject(i);
                Job item=resolve(ticket,f.getString("token"),f.getString("name"),f.getLong("size"));
                if(!item.media()){reply(ticket,"individual");return;}
                if(first==null)first=item;else first.extra.add(item);
            }
            final Job job=pending=first;
            io.execute(()->inspect(job));
        }catch(Exception e){reply(ticket,"invalid");}
    }
    void begin(int ticket,String token,String name,long size){
        if(host.isDestroyed())return;
        if(pending!=null){reply(ticket,"busy");return;}
        try{
            final Job job=pending=resolve(ticket,token,name,size);
            io.execute(()->inspect(job));
        }catch(Exception e){reply(ticket,"invalid");}
    }
    private boolean matches(Job job)throws IOException{
        if(job.download()&&!job.uri.equals(downloads.local(job.token)))return false;
        try(Cursor c=resolver.query(job.uri,new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE},null,null,null)){
            if(c==null||!c.moveToFirst()||!job.name.equals(c.getString(0))||job.size!=c.getLong(1)||c.moveToNext())return false;
        }
        String mime=resolver.getType(job.uri);
        return (mime!=null&&mime.startsWith("audio/"))||
                job.name.matches("(?is).+\\.(mp3|flac|wav|m4a|aac|oga|ogg|opus|webm|wma|alac)$");
    }
    private void inspect(Job job){
        try{
            if(!matches(job)){finish(job,"changed");return;}
            if(job.media()&&Build.VERSION.SDK_INT>=30){
                LinkedHashSet<Uri> uris=new LinkedHashSet<>();
                uris.add(job.uri);
                for(Job item:job.extra){
                    if(job!=pending)return;
                    if(!matches(item)){finish(job,"changed");return;}
                    uris.add(item.uri);
                }
                request(job,MediaStore.createDeleteRequest(resolver,uris),DELETE);
            }else{
                host.runOnUiThread(()->{
                    if(pending!=job||host.isFinishing()||host.isDestroyed())return;
                    new AlertDialog.Builder(host).setTitle("永久删除音频文件？")
                        .setMessage(job.name+"\n"+android.text.format.Formatter.formatFileSize(host,job.size)
                            +"\n\n删除后无法在拾音中恢复。只删除这一个音频文件。")
                        .setNegativeButton("取消",(dialog,which)->finish(job,"cancel"))
                        .setOnCancelListener(dialog->finish(job,"cancel"))
                        .setPositiveButton("删除",(dialog,which)->{
                            if(job.media()&&Build.VERSION.SDK_INT<=28&&host.checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE)!=PackageManager.PERMISSION_GRANTED)
                                host.requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE},WRITE);
                            else remove(job,false);
                        }).show();
                });
            }
        }catch(SecurityException e){finish(job,"denied");}
        catch(Exception e){finish(job,"failed");}
    }
    private void request(Job job,PendingIntent intent,int code){
        host.runOnUiThread(()->{
            if(pending!=job||host.isDestroyed())return;
            try{host.startIntentSenderForResult(intent.getIntentSender(),code,null,0,0,0);}
            catch(IntentSender.SendIntentException|RuntimeException e){finish(job,"failed");}
        });
    }
    private void remove(Job job,boolean granted){
        io.execute(()->{
            try{
                if(job!=pending||!matches(job)){finish(job,"changed");return;}
                boolean ok;
                if(job.media())ok=resolver.delete(job.uri,null,null)==1;
                else if(DocumentsContract.isDocumentUri(host,job.uri))ok=DocumentsContract.deleteDocument(resolver,job.uri);
                else {finish(job,"denied");return;}
                finish(job,ok?"done":"failed");
            }catch(SecurityException e){
                if(!granted&&Build.VERSION.SDK_INT==29&&job.media()&&e instanceof RecoverableSecurityException){
                    request(job,((RecoverableSecurityException)e).getUserAction().getActionIntent(),GRANT);
                }else finish(job,"denied");
            }catch(Exception e){finish(job,"failed");}
        });
    }
    void result(int code,boolean approved){
        Job job=pending;
        if(job==null)return;
        if(!approved){finish(job,code==WRITE?"denied":"cancel");return;}
        if(code==DELETE)finish(job,"done"); // Never delete a second time.
        else if(code==GRANT||code==WRITE)remove(job,true);
    }
    void close(){pending=null;io.shutdownNow();}
}
