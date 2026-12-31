package com.shiyin.player.imported;

import android.content.Context;
import android.media.MediaDataSource;
import java.io.*;
import java.net.*;
import java.util.*;
import java.util.concurrent.*;
import org.json.JSONArray;
import org.json.JSONException;

/** Keep only slow playlist intros. Previously verified whole files remain usable offline. */
final class AudioCache {
    private static final long MIB=1024L*1024,LIMIT=256*MIB,MAX_FILE=256*MIB,MAX_INTRO=8*MIB;
    private static final int SLOW_MS=2000,INTRO_MS=10000;
    private static final long INTRO_FORMAT=-10;
    private volatile Set<String> members=Collections.emptySet();
    private final File root;
    private final Runnable onSaved;
    private final ExecutorService checks=Executors.newSingleThreadExecutor();
    private final ExecutorService continuations=Executors.newFixedThreadPool(2);
    private volatile int epoch;
    private volatile boolean enabled=true;
    AudioCache(Context app,Runnable onSaved){
        this.onSaved=onSaved;
        root=new File(app.getCacheDir(),"streams");
        root.mkdirs();
        for(File f:files())if(f.getName().endsWith(".part"))f.delete();
        trim();
    }
    private File[] files(){File[] all=root.listFiles();return all==null?new File[0]:all;}
    private File file(String key){
        if(key==null||!key.matches("custom-[01267]-[a-zA-Z0-9]{1,64}-[0-3]"))return null;
        return new File(root,key+".audio");
    }
    void playlistScope(String json){
        Set<String> next=new HashSet<>();
        try{
            JSONArray values=new JSONArray(json);
            for(int i=0;i<values.length();i++)next.add(values.getString(i));
        }catch(JSONException e){return;}
        Set<String> previous;
        synchronized(this){previous=members;members=next;}
        if(next.containsAll(previous)&&!previous.isEmpty())return;
        // Remove only new managed intros. Do not discard offline files from older releases.
        try{checks.execute(()->{
            for(File f:files()){
                if(!f.getName().endsWith(".audio.head"))continue;
                try(DataInputStream input=new DataInputStream(new FileInputStream(f))){
                    if(input.readLong()!=INTRO_FORMAT)continue;
                    String owner=input.readUTF();
                    synchronized(this){if(!members.contains(owner))f.delete();}
                }catch(IOException ignored){}
            }
        });}catch(RejectedExecutionException ignored){}
    }
    synchronized void setEnabled(boolean value){
        if(!value&&enabled)epoch++;
        enabled=value;
    }
    synchronized boolean has(String key){File f=file(key);return enabled&&f!=null&&f.length()>=1024;}
    synchronized boolean hasIntro(String key){File f=file(key);return enabled&&f!=null&&head(f).length()>0;}
    synchronized File hit(String key){
        if(!has(key))return null;
        File f=file(key);f.setLastModified(System.currentTimeMillis());return f;
    }
    private File head(File f){return new File(root,f.getName()+".head");}
    private boolean retained(File f){return f.getName().endsWith(".audio")||f.getName().endsWith(".audio.head");}
    synchronized void remove(String key){File f=file(key);if(f!=null){f.delete();head(f).delete();}}
    synchronized long bytes(){
        long total=0;for(File f:files())if(retained(f))total+=f.length();
        return total;
    }
    synchronized void clear(){
        epoch++;
        for(File f:files())f.delete();
    }
    private void trim(){
        File[] all=files();
        Arrays.sort(all,Comparator.comparingLong(File::lastModified));
        long total=bytes();
        for(File f:all){
            if(total<=LIMIT)break;
            if(!retained(f))continue;
            long n=f.length();if(f.delete())total-=n;
        }
    }
    void close(){checks.shutdown();continuations.shutdownNow();}
    Stream open(String key,String safe,int seconds,String owner){
        File target=file(key);
        if(!enabled||target==null||owner==null||owner.isEmpty()||!members.contains(owner)||root.getUsableSpace()<96*MIB)return null;
        Stream source=new Stream(target,seconds,owner);
        try{
            URL url=new URL(safe);
            source.temp=File.createTempFile("stream-",".part",root);
            source.data=new RandomAccessFile(source.temp,"rw");
            // The seek buffer is private to this playback and cannot become a library cache entry.
            source.temp.delete();
            if(!source.resumeHead(url))source.connect(url,0);
            if(source.length<1024||source.length>MAX_FILE||root.getUsableSpace()<source.length+64*MIB)
                throw new IOException();
            return source;
        }catch(Exception e){source.close();return null;}
    }
    // A seek can leave holes. Save only a contiguous prefix consumed by the decoder.
    final class Stream extends MediaDataSource {
        private final File target;
        private final String owner;
        private final int seconds,version=epoch;
        private final byte[] block=new byte[65536];
        private final TreeMap<Long,Long> spans=new TreeMap<>();
        private RandomAccessFile data;
        private File temp;
        private URL url;
        private HttpURLConnection conn;
        private InputStream in;
        private long length=-1,cursor;
        private boolean closed;
        private String validator;
        private volatile int wanted;
        private CompletableFuture<Stream> continuation;
        private int restored;
        Stream(File target,int seconds,String owner){this.target=target;this.seconds=seconds;this.owner=owner;}
        // Only a selected, successfully started recording can acquire a retained prefix.
        void started(int duration,long waited){
            if(duration<=0&&seconds>0&&seconds<86400)duration=seconds*1000;
            if(waited<=SLOW_MS||duration<=INTRO_MS||length<1024||!members.contains(owner))return;
            int size=(int)Math.min(MAX_INTRO,(length*INTRO_MS+duration-1)/duration);
            if(size<=restored||size>=length)return;
            wanted=size;
            try{checks.execute(()->{synchronized(this){retainHead();}});}
            catch(RejectedExecutionException ignored){}
        }
        private void retainHead(){
            int n=wanted;
            if(n<=0||closed||!enabled||version!=epoch||!members.contains(owner)||spans.getOrDefault(0L,0L)<n)return;
            wanted=0;
            try{
                byte[] prefix=new byte[n];
                data.seek(0);data.readFully(prefix);
                String tag=validator!=null&&validator.startsWith("\"")&&validator.length()<512?validator:"";
                checks.execute(()->{
                    File tmp=null;
                    try{
                        tmp=File.createTempFile("intro-",".part",root);
                        try(DataOutputStream out=new DataOutputStream(new FileOutputStream(tmp))){
                            out.writeLong(INTRO_FORMAT);out.writeUTF(owner);
                            out.writeLong(length);out.writeUTF(tag);out.writeInt(n);out.write(prefix);
                        }
                        synchronized(AudioCache.this){
                            if(!enabled||version!=epoch||!members.contains(owner)||target.exists()||!tmp.renameTo(head(target)))return;
                            trim();
                            android.util.Log.i("ShiYinCache","saved intro bytes="+n);
                        }
                        onSaved.run();
                    }catch(IOException ignored){}finally{if(tmp!=null)tmp.delete();}
                });
            }catch(IOException|RejectedExecutionException ignored){}
        }
        private boolean resumeHead(URL address)throws IOException{
            File file=head(target);
            if(!file.isFile())return false;
            final byte[] prefix;
            final long total;
            final String tag;
            try(DataInputStream input=new DataInputStream(new FileInputStream(file))){
                long marker=input.readLong();
                if(marker==INTRO_FORMAT){
                    if(!members.contains(input.readUTF()))return false;
                    marker=input.readLong();
                }
                total=marker;tag=input.readUTF();int n=input.readInt();
                if(total>MAX_FILE||n<=0||n>=total||n>MAX_INTRO||tag.length()>512)throw new IOException();
                prefix=new byte[n];input.readFully(prefix);
            }catch(IOException e){file.delete();return false;}
            data.write(prefix);length=total;spans.put(0L,(long)prefix.length);
            file.setLastModified(System.currentTimeMillis());
            restored=prefix.length;
            CompletableFuture<Stream> next=continuation=new CompletableFuture<>();
            // Separate network state lets readAt serve the prefix immediately.
            continuations.execute(()->{
                Stream tail=new Stream(target,seconds,owner);
                try{
                    if(next.isCancelled())return;
                    tail.length=total;
                    tail.validator=tag.isEmpty()?null:tag;
                    tail.connect(address,tag.isEmpty()?0:prefix.length);
                    if(tail.cursor==0){
                        // No strong validator, or a server that ignored Range.
                        // Never splice a different recording onto a saved intro.
                        int at=0;
                        while(at<prefix.length){
                            int n=tail.in.read(tail.block,0,Math.min(tail.block.length,prefix.length-at));
                            if(n<=0||next.isCancelled())throw new IOException();
                            for(int i=0;i<n;i++)if(prefix[at+i]!=tail.block[i])throw new IOException();
                            at+=n;
                        }
                        tail.cursor=at;
                    }else if(!tag.equals(tail.conn.getHeaderField("ETag")))throw new IOException();
                    if(!next.complete(tail))tail.disconnect();
                }catch(Exception e){
                    tail.disconnect();
                    if(!next.isCancelled())file.delete();
                    next.completeExceptionally(e);
                }
            });
            android.util.Log.i("ShiYinCache","using intro bytes="+prefix.length);
            return true;
        }
        private void joinStream()throws Exception{
            if(continuation==null)return;
            Stream tail=continuation.get(9,TimeUnit.SECONDS);
            continuation=null;
            url=tail.url;conn=tail.conn;in=tail.in;cursor=tail.cursor;validator=tail.validator;
        }
        private void disconnect(){
            if(conn!=null)conn.disconnect();
            conn=null;in=null;
        }
        private void connect(URL address,long from)throws Exception{
            connect(address,from,-1);
        }
        private void connect(URL address,long from,long until)throws Exception{
            disconnect();
            for(int hop=0;hop<6;hop++){
                conn=(HttpURLConnection)address.openConnection();
                conn.setInstanceFollowRedirects(false);conn.setUseCaches(false);
                conn.setConnectTimeout(4500);conn.setReadTimeout(6500);
                conn.setRequestProperty("User-Agent","Mozilla/5.0 (Linux; Android 13)");
                conn.setRequestProperty("Accept-Encoding","identity");
                if(until>=0||from>0){
                    conn.setRequestProperty("Range","bytes="+from+"-"+(until<0?"":Long.toString(until-1)));
                    if(validator!=null)conn.setRequestProperty("If-Range",validator);
                }
                int status=conn.getResponseCode();
                if(status>=300&&status<400){
                    address=LxTransport.safeAddress(new URL(address,conn.getHeaderField("Location")).toString());
                    disconnect();continue;
                }
                if(status!=200&&status!=206||until>=0&&status!=206)throw new IOException();
                long n=conn.getContentLengthLong();
                if(length<0){
                    length=n;
                    validator=conn.getHeaderField("ETag");
                    if(validator==null||validator.startsWith("W/"))validator=conn.getHeaderField("Last-Modified");
                }
                long end=until<0?length:until;
                if(status==206&&!(("bytes "+from+"-"+(end-1)+"/"+length).equals(conn.getHeaderField("Content-Range"))))
                    throw new IOException();
                cursor=status==206?from:0;
                if(n!=end-cursor)throw new IOException();
                url=address;in=conn.getInputStream();return;
            }
            throw new IOException();
        }
        @Override public long getSize(){return length;}
        private void add(long start,long end){
            Map.Entry<Long,Long> prev=spans.floorEntry(start);
            if(prev!=null&&prev.getValue()>=start){start=prev.getKey();end=Math.max(end,prev.getValue());}
            Map.Entry<Long,Long> after;
            while((after=spans.ceilingEntry(start))!=null&&after.getKey()<=end){
                end=Math.max(end,after.getValue());spans.remove(after.getKey());
            }
            spans.put(start,end);
            if(wanted>0)retainHead();
            if(start==0&&end==length)disconnect();
        }
        @Override public synchronized int readAt(long pos,byte[] out,int offset,int size)throws IOException{
            if(closed||data==null||pos<0||pos>=length)return -1;
            if(size==0)return 0;
            Map.Entry<Long,Long> span=spans.floorEntry(pos);
            if(span==null||span.getValue()<=pos){
                try{
                    joinStream();
                    if(pos<cursor||pos-cursor>512*1024)connect(url,pos);
                    do{
                        int n=in.read(block,0,(int)Math.min(block.length,length-cursor));
                        if(n<=0)throw new EOFException();
                        data.seek(cursor);data.write(block,0,n);
                        long start=cursor;cursor+=n;add(start,cursor);
                    }while(cursor<=pos);
                    span=spans.floorEntry(pos);
                }catch(Exception e){throw new IOException(e);}
            }
            data.seek(pos);return data.read(out,offset,(int)Math.min(size,span.getValue()-pos));
        }
        private void cleanup(){
            disconnect();
            if(data!=null)try{data.close();}catch(IOException ignored){}
            data=null;
            if(temp!=null)temp.delete();
        }
        @Override public synchronized void close(){
            if(closed)return;
            retainHead();
            closed=true;
            if(continuation!=null){
                continuation.thenAccept(Stream::disconnect);
                continuation.cancel(false);
                cleanup();return;
            }
            cleanup();
        }
    }
}
