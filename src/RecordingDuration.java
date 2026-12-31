package com.shiyin.player.imported;

/** Compare a prepared decoder (milliseconds) with the song catalog (seconds). */
final class RecordingDuration {
    private RecordingDuration(){}

    // Some music endpoints return a short spoken notice with a valid audio
    // header. Use this narrow fallback only if neither catalog knows the length.
    private static boolean likelyNotice(long ms){
        return ms>=10000 && ms<=14000;
    }
    private static boolean notTruncated(long ms,int seconds){
        // Keep the previous 12 s preview boundary, with less slack on short songs.
        return ms>0&&seconds*1000L-ms<=Math.min(12000L,Math.max(2000L,seconds*100L));
    }
    static boolean playable(int site,int original,int seconds,long ms){
        if(site<0)return true; // Phone files and the user's saved copies.
        if(seconds<=0){
            boolean music=site==6||site==0||site==1||site==2||site==7;
            return !music||!likelyNotice(ms);
        }
        long missing=seconds*1000L-ms;
        if(site!=original&&Math.abs(missing)>7500)return false;
        return notTruncated(ms,seconds);
    }
    static boolean completeFile(long ms,int seconds){
        if(ms<1000)return false;
        if(seconds<=0)return !likelyNotice(ms);
        return Math.abs(ms-seconds*1000L)<=Math.max(4000L,seconds*30L)
            &&notTruncated(ms,seconds);
    }
}
