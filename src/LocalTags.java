package com.shiyin.player.imported;

import java.io.*;
import java.nio.charset.*;
import java.util.Arrays;
import java.util.Base64;
import java.util.Locale;
import java.util.regex.Pattern;

/** Read a single kind of metadata per request. Scrolling the library never loads lyric text. */
final class LocalTags {
    static final int MAX=512*1024, PICTURE=12*1024*1024;
    private static final int TAG_LIMIT=32*1024*1024;
    private static final Pattern TIMED=Pattern.compile("\\[\\d{1,3}:\\d{1,2}(?:[.:,]\\d+)?\\]");
    private final boolean wantImage;
    private byte[] image;
    private String text="";
    private boolean timed;
    private LocalTags(boolean wantImage){this.wantImage=wantImage;}
    private boolean done(){return wantImage?image!=null:timed;}
    private void offer(String s,boolean requireTime){
        s=clean(s);
        if(s.isEmpty()||s.length()>MAX)return;
        boolean hasTime=TIMED.matcher(s).find();
        if(!hasTime&&(requireTime||!text.isEmpty()))return;
        text=s;timed=hasTime;
    }
    private static boolean lyricKey(String key){
        String k=key.trim().toUpperCase(Locale.ROOT).replace("_","").replace(" ","").replace("-","");
        return k.equals("LYRIC")||k.equals("LYRICS")||k.equals("LRC")||k.equals("歌词")||
            k.equals("UNSYNCEDLYRICS")||k.equals("SYNCEDLYRICS")||k.equals("SYNCHRONIZEDLYRICS")||
            k.matches("(?:UN)?(?:SYNCED|SYNCHRONIZED)?LYRICS?(?:[0-9]{1,3}|ZHCN|ZHTW|ZHO|CHI|ENG|ZH|EN|JP|JA)")||
            k.equals("UNSYNCEDLYRIC")||k.equals("LYRICSTEXT")||k.equals("LRCFILE")||
            k.equals("UNSYNCHRONIZEDLYRICS")||k.startsWith("LYRICS:")||k.startsWith("LYRICS[");
    }
    private static int be(byte[] b,int i){
        return (b[i]&255)<<24|(b[i+1]&255)<<16|(b[i+2]&255)<<8|b[i+3]&255;
    }
    private static int sync(byte[] b,int i){
        return (b[i]&127)<<21|(b[i+1]&127)<<14|(b[i+2]&127)<<7|b[i+3]&127;
    }
    private static String id(byte[] b,int i,int n){return new String(b,i,n,StandardCharsets.ISO_8859_1);}
    private static String clean(String s){return s.replace("\0","").replace("\ufeff","").trim();}
    static String decode(byte[] b){return decode(b,0,b.length);}
    private static String decode(byte[] b,int start,int len){
        if(len>=2){
            if((b[start]==-1&&b[start+1]==-2)||(b[start]==-2&&b[start+1]==-1))
                return clean(new String(b,start,len,StandardCharsets.UTF_16));
            // Some Windows LRC writers omit the BOM. Check several ASCII pairs, not just one byte.
            int le=0,be=0;
            for(int i=start;i+1<start+Math.min(len,128);i+=2){
                if(b[i]>0&&b[i+1]==0)le++;
                if(b[i]==0&&b[i+1]>0)be++;
            }
            if(le>=4&&le>be*3)return clean(new String(b,start,len,StandardCharsets.UTF_16LE));
            if(be>=4&&be>le*3)return clean(new String(b,start,len,StandardCharsets.UTF_16BE));
        }
        String s=new String(b,start,len,StandardCharsets.UTF_8);
        if(s.indexOf('\ufffd')>=0)s=new String(b,start,len,Charset.forName("GB18030"));
        return clean(s);
    }
    static String sidecar(InputStream in)throws IOException{
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        byte[] b=new byte[4096];
        for(int n;(n=in.read(b))>0;){
            if(out.size()+n>MAX)return "";
            out.write(b,0,n);
        }
        return decode(out.toByteArray());
    }
    private static void skip(DataInputStream in,long len)throws IOException{
        if(len<0)throw new IOException();
        while(len>0){
            long n=in.skip(len);
            if(n<=0){in.readByte();n=1;}
            len-=n;
        }
    }
    private static byte[] bytes(DataInputStream in,int n)throws IOException{
        byte[] b=new byte[n];in.readFully(b);return b;
    }
    static String read(InputStream stream)throws IOException{
        LocalTags tags=new LocalTags(false);
        tags.inspectStream(stream);
        return tags.text;
    }
    static byte[] picture(InputStream stream)throws IOException{
        LocalTags tags=new LocalTags(true);
        tags.inspectStream(stream);
        return tags.image;
    }
    private void inspectStream(InputStream stream)throws IOException{
        FileInputStream file=stream instanceof FileInputStream?(FileInputStream)stream:null;
        long length=0;
        if(file!=null)try{
            if(file.getChannel().position()==0)length=file.getChannel().size();
        }catch(IOException ignored){} // Document providers may supply a pipe.
        DataInputStream in=new DataInputStream(stream);
        inspect(in);
        if(!done()&&length>=32)try{ape(file,in,length);}catch(IOException ignored){}
    }
    // APEv2 sits at the end of a seekable file, sometimes just before an ID3v1 footer.
    private void ape(FileInputStream file,DataInputStream in,long end)throws IOException{
        if(end>=160){
            file.getChannel().position(end-128);
            if(id(bytes(in,3),0,3).equals("TAG"))end-=128;
        }
        file.getChannel().position(end-32);
        if(!id(bytes(in,8),0,8).equals("APETAGEX")||Integer.reverseBytes(in.readInt())!=2000)return;
        int size=Integer.reverseBytes(in.readInt()),count=Integer.reverseBytes(in.readInt());
        if(size<32||size>TAG_LIMIT||size>end||count<=0||count>4096)return;
        file.getChannel().position(end-size);
        int left=size-32;
        for(int i=0;i<count&&left>=10&&!done();i++){
            int n=Integer.reverseBytes(in.readInt()),fmt=(Integer.reverseBytes(in.readInt())>>>1)&3;
            left-=8;
            if(n<0||n>=left)return;
            StringBuilder key=new StringBuilder();
            while(true){
                if(left--<=n||key.length()>255)return;
                int c=in.readUnsignedByte();
                if(c==0)break;
                key.append((char)c);
            }
            left-=n;
            String k=key.toString().toUpperCase(Locale.ROOT);
            if(!wantImage&&fmt==0&&n<=MAX&&(lyricKey(k)||k.equals("COMMENT"))){
                offer(decode(bytes(in,n)),!lyricKey(k));
            }else if(wantImage&&fmt==1&&k.startsWith("COVER ART")&&n<=PICTURE+4096){
                int limit=Math.min(n,4096);
                while(limit-->0&&n>0){
                    n--;
                    if(in.readByte()==0){
                        if(n>0&&n<=PICTURE){image=bytes(in,n);return;}
                        break;
                    }
                }
                skip(in,n);
            }else skip(in,n);
        }
    }
    private void inspect(DataInputStream in)throws IOException{
        try{
            byte[] h=bytes(in,8);
            if(id(h,0,3).equals("ID3")){
                id3(in,h,Integer.MAX_VALUE);
                if(done())return;
                h=bytes(in,8); // A FLAC stream can follow a leading ID3 tag.
            }
            if(id(h,0,4).equals("fLaC"))flac(in,be(h,4));
            else if(id(h,4,4).equals("ftyp")){
                long len=be(h,0)&0xffffffffL;
                if(len>=8&&len<=65536){skip(in,len-8);mp4(in,0xffffffffL,0);}
            }else if(id(h,0,4).equals("OggS"))ogg(in);
            else if(id(h,0,4).equals("RIFF")&&in.readInt()==0x57415645)wave(in,(Integer.reverseBytes(be(h,4))&0xffffffffL)-4);
        }catch(EOFException ignored){} // Keep an earlier usable field on truncated input.
    }
    private void wave(DataInputStream in,long left)throws IOException{
        for(int i=0;i<512&&left>=8;i++){
            String key=id(bytes(in,4),0,4);
            long n=Integer.reverseBytes(in.readInt())&0xffffffffL;
            if(n>left-8)return;
            if("id3 ".equalsIgnoreCase(key)&&n>=10&&n<=TAG_LIMIT+10){
                id3(in,bytes(in,8),(int)n);return;
            }
            if(!wantImage&&key.equals("LIST")&&n>=4&&n<=MAX+4096){
                byte[] data=bytes(in,(int)n);
                if(id(data,0,4).equals("INFO"))for(int p=4;p+8<=n;){
                    String field=id(data,p,4);
                    int len=Integer.reverseBytes(be(data,p+4));p+=8;
                    if(len<0||len>n-p)break;
                    if(field.equals("ILYR")||field.equals("ICMT"))offer(decode(data,p,len),field.equals("ICMT"));
                    if(done())return;
                    p+=len+(len&1);
                }
                skip(in,n&1);
            }else skip(in,n+(n&1));
            left-=8+n+(n&1);
        }
    }
    // Restore 0xff escape sequences only on frames or tags marked as unsynchronised.
    private static byte[] unstuff(byte[] b){
        int end=0;
        for(int i=0;i<b.length;i++){
            b[end++]=b[i];
            if(b[i]==-1&&i+1<b.length&&b[i+1]==0)i++;
        }
        return end==b.length?b:Arrays.copyOf(b,end);
    }
    private void id3(DataInputStream in,byte[] head,int limit)throws IOException{
        int v=head[3],flags=head[5]&255;
        if(v<2||v>4||!id(head,0,3).equals("ID3"))return;
        int left=sync(new byte[]{head[6],head[7],in.readByte(),in.readByte()},0);
        if(left>TAG_LIMIT||left>limit-10||v==2&&(flags&64)!=0)return;
        if(v<4&&(flags&128)!=0){
            if(left>PICTURE+MAX)return;
            byte[] tag=unstuff(bytes(in,left));
            in=new DataInputStream(new ByteArrayInputStream(tag));left=tag.length;
        }
        if(v>2&&(flags&64)!=0){
            byte[] raw=bytes(in,4);
            int n=v==4?sync(raw,0)-4:be(raw,0);
            if(n<0||n>left-4)return;
            skip(in,n);left-=4+n;
        }
        int header=v==2?6:10;
        for(int i=0;i<2048&&left>=header&&!done();i++){
            byte[] h=bytes(in,header);left-=header;
            if(h[0]==0)break;
            String key=id(h,0,v==2?3:4);
            int len=v==2?be(h,2)&0xffffff:v==4?sync(h,4):be(h,4);
            if(len<=0||len>left)return;
            left-=len;
            int fmt=v==2?0:h[9]&255;
            boolean photo=key.equals("APIC")||key.equals("PIC");
            boolean custom=key.equals("TXXX")||key.equals("TXX");
            boolean comment=key.equals("COMM")||key.equals("COM");
            boolean synced=key.equals("SYLT")||key.equals("SLT");
            boolean lyric=custom||comment||synced||key.equals("USLT")||key.equals("ULT");
            if((wantImage?!photo||len>PICTURE+4096:!lyric||len>MAX)||(fmt&(v==4?12:192))!=0){
                skip(in,len);continue;
            }
            byte[] b=bytes(in,len);
            if(v==4&&((flags&128)!=0||(fmt&2)!=0))b=unstuff(b);
            int p=(fmt&(v==4?64:32))!=0?1:0;
            if(v==4&&(fmt&1)!=0)p+=4;
            if(p>=b.length)continue;
            int enc=b[p++]&255,step=enc==1||enc==2?2:1;
            if(enc>3)continue;
            if(photo){
                p=v==2?p+3:terminator(b,p,1)+1;
                if(p>=b.length)continue;
                p=terminator(b,p+1,step)+step;
                if(p<b.length&&b.length-p<=PICTURE)image=Arrays.copyOfRange(b,p,b.length);
                continue;
            }
            if(!custom)p+=3; // three-byte language
            if(synced){
                if(p+2>=b.length||b[p]!=2)continue; // Only millisecond timestamps are directly seekable.
                p+=2;
            }
            if(p>=b.length)continue;
            int end=terminator(b,p,step);
            Charset charset=enc==2?StandardCharsets.UTF_16BE:StandardCharsets.UTF_16LE;
            if(enc==1&&p+1<b.length&&b[p]==-2&&b[p+1]==-1)charset=StandardCharsets.UTF_16BE;
            if(end+step>=b.length){
                if(!custom&&!synced)offer(field(b,p,b.length,step,charset),comment);
                continue;
            }
            String label=field(b,p,end,step,charset);
            if(custom&&!lyricKey(label))continue;
            p=end+step;
            if(synced)syncLyrics(b,p,step,charset);
            else offer(field(b,p,b.length,step,charset),comment&&!lyricKey(label));
        }
        if(!done())skip(in,left);
    }
    private static int terminator(byte[] b,int p,int step){
        while(p+step<=b.length&&(b[p]!=0||step==2&&b[p+1]!=0))p+=step;
        return p;
    }
    private static String field(byte[] b,int start,int end,int step,Charset charset){
        if(step==1)return decode(b,start,end-start);
        if(end-start>=2&&((b[start]==-2&&b[start+1]==-1)||(b[start]==-1&&b[start+1]==-2)))charset=StandardCharsets.UTF_16;
        return new String(b,start,end-start,charset).replace("\ufeff","");
    }
    private void syncLyrics(byte[] b,int p,int step,Charset charset){
        StringBuilder lrc=new StringBuilder();
        for(int i=0;i<4096&&p<b.length&&lrc.length()<MAX;i++){
            int end=terminator(b,p,step);
            if(end+step+4>b.length)break;
            String line=field(b,p,end,step,charset).trim();p=end+step;
            int ms=be(b,p);p+=4;
            if(line.isEmpty()||ms<0||ms>=60000000)continue;
            lrc.append(String.format(Locale.ROOT,"[%02d:%02d.%03d]",ms/60000,ms/1000%60,ms%1000))
                .append(line.replace('\n',' ').replace('\r',' ')).append('\n');
        }
        offer(lrc.toString(),true);
    }
    private void flac(DataInputStream in,int h)throws IOException{
        int budget=TAG_LIMIT;
        for(int i=0;i<128;i++,h=in.readInt()){
            int len=h&0xffffff,type=(h>>>24)&127;
            if((budget-=len)<0)return;
            if(type==4)comments(in,len);
            else if(type==6&&wantImage)flacPicture(in,len);
            else skip(in,len);
            if(done()||h<0)return;
        }
    }
    private void flacPicture(DataInputStream in,int left)throws IOException{
        if(left<32){skip(in,left);return;}
        in.readInt();left-=4;
        for(int i=0;i<2;i++){ // MIME type and description
            int n=in.readInt();left-=4;
            if(n<0||n>left-20){skip(in,left);return;}
            skip(in,n);left-=n;
        }
        skip(in,16);
        int size=in.readInt();left-=20;
        if(size>0&&size<=PICTURE&&size<=left){image=bytes(in,size);return;}
        skip(in,left);
    }
    // Read the comment key before its payload. Large base64 cover fields should
    // neither exhaust the lyric budget nor hide a later LYRICS field.
    private void comments(DataInputStream in,int left)throws IOException{
        if(left<8){skip(in,left);return;}
        int vendor=Integer.reverseBytes(in.readInt());left-=4;
        if(vendor<0||vendor>left-4){skip(in,left);return;}
        skip(in,vendor);
        int count=Integer.reverseBytes(in.readInt());left-=vendor+4;
        for(int i=0;i<Math.min(count,4096)&&left>=4;i++){
            int n=Integer.reverseBytes(in.readInt());left-=4;
            if(n<0||n>left)break;
            left-=n;
            StringBuilder key=new StringBuilder();
            boolean found=false;
            while(n>0&&key.length()<80){
                int c=in.readUnsignedByte();n--;
                if(c=='='){found=true;break;}
                key.append((char)c);
            }
            String k=found?new String(key.toString().getBytes(StandardCharsets.ISO_8859_1),StandardCharsets.UTF_8)
                .trim().toUpperCase(Locale.ROOT):"";
            boolean comment=k.equals("COMMENT")||k.equals("DESCRIPTION");
            if(!wantImage&&n<=MAX&&(lyricKey(k)||comment)){
                offer(decode(bytes(in,n)),comment);
            }else if(wantImage&&n>0&&n<=17*1024*1024&&(k.equals("METADATA_BLOCK_PICTURE")||k.equals("COVERART")||k.equals("ALBUMART")||k.equals("COVER ART (FRONT)"))){
                // Decode only the selected image. Keep the following comment in the original stream.
                byte[] raw=bytes(in,n);
                try{
                    if(!k.equals("METADATA_BLOCK_PICTURE")){
                        byte[] decoded=Base64.getMimeDecoder().decode(raw);
                        if(decoded.length>0&&decoded.length<=PICTURE)image=decoded;
                    }
                    else flacPicture(new DataInputStream(Base64.getMimeDecoder().wrap(new ByteArrayInputStream(raw))),PICTURE+MAX);
                }catch(IllegalArgumentException|IOException ignored){}
            }else skip(in,n);
            if(done())return;
        }
        skip(in,left);
    }
    /** Concatenate the lacing segments of one Ogg packet at a time. */
    private static final class Packet extends InputStream {
        private final DataInputStream source;
        private byte[] sizes=new byte[0];
        private int index,remaining,pages;
        private boolean last;
        Packet(DataInputStream in){source=in;}
        boolean segment()throws IOException{
            while(remaining==0){
                if(last)return false;
                if(index==sizes.length){
                    if(pages>=320)throw new EOFException();
                    if(pages++>0&&!id(bytes(source,8),0,4).equals("OggS"))throw new EOFException();
                    skipHeader();continue;
                }
                remaining=sizes[index++]&255;last=remaining<255;
            }
            return true;
        }
        private void skipHeader()throws IOException{
            LocalTags.skip(source,18);sizes=bytes(source,source.readUnsignedByte());index=0;
        }
        @Override public int read()throws IOException{
            if(!segment())return -1;
            remaining--;return source.readUnsignedByte();
        }
        @Override public int read(byte[] b,int off,int len)throws IOException{
            if(len==0)return 0;
            if(!segment())return -1;
            int n=Math.min(remaining,len);source.readFully(b,off,n);remaining-=n;return n;
        }
        @Override public long skip(long len)throws IOException{
            if(!segment())return 0;
            int n=(int)Math.min(remaining,len);LocalTags.skip(source,n);remaining-=n;return n;
        }
        void next()throws IOException{
            while(segment()){LocalTags.skip(source,remaining);remaining=0;}
            last=false;
        }
    }
    private void ogg(DataInputStream in)throws IOException{
        Packet packet=new Packet(in);
        DataInputStream stream=new DataInputStream(packet);
        for(int i=0;i<3;i++){
            String key=id(bytes(stream,7),0,7);
            if(key.equals("\003vorbis")||key.equals("OpusTag")&&stream.readByte()=='s'){
                comments(stream,TAG_LIMIT);return;
            }
            packet.next();
        }
    }
    private void mp4(DataInputStream in,long left,int level)throws IOException{
        boolean custom=false;
        for(int i=0;i<2048&&left>=8&&!done();i++){
            long size=in.readInt()&0xffffffffL;
            String type=id(bytes(in,4),0,4);
            int header=size==1?16:8;
            if(header==16)size=in.readLong();
            if(size<header||size>left)return;
            long n=size-header;left-=size;
            if(level==0&&type.equals("moov")||level==1&&type.equals("udta"))mp4(in,n,level+1);
            else if((level==1||level==2)&&type.equals("meta")&&n>=4){skip(in,4);mp4(in,n-4,3);}
            else if(level==3&&type.equals("ilst"))mp4(in,n,4);
            else if(level==4&&(wantImage?type.equals("covr"):type.equals("\u00a9lyr")||type.equals("lyri")||type.equals("lrc ")))mp4(in,n,5);
            else if(level==4&&!wantImage&&(type.equals("\u00a9cmt")||type.equals("desc")))mp4(in,n,7);
            else if(level==2&&!wantImage&&type.equals("\u00a9lyr")&&n>=4&&n<=MAX){
                byte[] b=bytes(in,(int)n);
                int len=be(b,0)>>>16;
                if(len>0&&len<=n-4)offer(decode(b,4,len),false);
                else offer(decode(b),true);
            }
            else if(level==4&&!wantImage&&type.equals("----"))mp4(in,n,6);
            else if(level==6&&type.equals("name")&&n>=4&&n<=256){
                skip(in,4);custom=lyricKey(decode(bytes(in,(int)n-4)));
            }else if((level==5||level==7||custom)&&type.equals("data")&&n>8&&n<=8+(wantImage?PICTURE:MAX)){
                int code=in.readInt();skip(in,4);
                byte[] raw=bytes(in,(int)n-8);
                if(wantImage)image=raw;
                else offer(code==2?new String(raw,StandardCharsets.UTF_16):decode(raw),level==7);
            }else skip(in,n);
            if(level==0&&type.equals("moov"))return;
        }
        if(!done())skip(in,left);
    }
}
