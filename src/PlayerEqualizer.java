package com.shiyin.player.imported;

import android.media.MediaPlayer;
import android.media.audiofx.AudioEffect;
import android.media.audiofx.Equalizer;
import java.util.IdentityHashMap;

/** Audio-thread only. Apply the same curve to the current and gapless players. */
final class PlayerEqualizer {
    private static final int[] HZ={60,230,910,3600,14000};
    private final IdentityHashMap<MediaPlayer,Equalizer> effects=new IdentityHashMap<>();
    private int[] gains;
    private float volume=1;

    void configure(int[] levels){
        gains=levels;
        int peak=0;
        if(levels!=null)for(int db:levels)peak=Math.max(peak,db);
        // Leave headroom for boosted frequencies without changing system volume.
        volume=(float)Math.pow(10,-peak/20.0);
    }
    private short level(double hz,short[] range){
        int i=0;
        while(i<HZ.length-2&&hz>HZ[i+1])i++;
        double t=Math.log(Math.max(1,hz)/HZ[i])/Math.log((double)HZ[i+1]/HZ[i]);
        double db=gains[i]+Math.max(0,Math.min(1,t))*(gains[i+1]-gains[i]);
        return (short)Math.max(range[0],Math.min(range[1],Math.round(db*100)));
    }
    boolean apply(MediaPlayer player){
        if(gains==null){reset(player);return true;}
        try{
            Equalizer eq=effects.get(player);
            if(eq==null){
                int session=player.getAudioSessionId();
                if(session<=0)return false;
                eq=new Equalizer(0,session);
                effects.put(player,eq);
            }
            short bands=eq.getNumberOfBands();
            short[] range=eq.getBandLevelRange();
            if(bands<1||!eq.hasControl())throw new IllegalStateException();
            for(short i=0;i<bands;i++){
                // Android reports center frequencies in millihertz and gains in millibels.
                eq.setBandLevel(i,level(eq.getCenterFreq(i)/1000.0,range));
            }
            player.setVolume(volume,volume);
            if(eq.setEnabled(true)==AudioEffect.SUCCESS&&eq.getEnabled())return true;
        }catch(RuntimeException ignored){}
        reset(player);
        return false;
    }
    private void reset(MediaPlayer player){
        if(!effects.containsKey(player))return;
        release(player);
        try{player.setVolume(1,1);}catch(RuntimeException ignored){}
    }
    void release(MediaPlayer player){
        Equalizer eq=effects.remove(player);
        if(eq!=null)try{eq.release();}catch(RuntimeException ignored){}
    }
}
