package com.shiyin.player.imported;

/** Select a window hint without requesting a resolution or display mode change. */
final class FrameRates {
    private FrameRates(){}
    static float preferred(int sdk,float[] rates){
        float below=0;
        boolean faster=false;
        for(float hz:rates){
            if(!Float.isFinite(hz)||hz<=0)continue;
            if(hz<=120.01f)below=Math.max(below,hz);
            else faster=true;
        }
        // Keep e.g. 90 and 119.88 Hz native modes. Prefer the system default
        // on a 60 Hz display. Never force a 144/165 Hz display mode.
        if(below>60.5f)return sdk>=34?Math.min(120f,below):below;
        return faster&&sdk>=34?120f:0f;
    }
}
