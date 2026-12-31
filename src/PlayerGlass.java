package com.shiyin.player.imported;

import android.graphics.*;

/** Small, low-frequency artwork for System UI. Never alter the full cover in the library. */
final class PlayerGlass {
    private static final int SIZE=352;
    static final Bitmap DEFAULT=render(null);

    static Bitmap render(Bitmap cover){
        Bitmap out=Bitmap.createBitmap(SIZE,SIZE,Bitmap.Config.ARGB_8888);
        Canvas canvas=new Canvas(out);
        Paint paint=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.FILTER_BITMAP_FLAG);
        Rect frame=new Rect(0,0,SIZE,SIZE);
        canvas.drawColor(0xff9dacc9);
        if(cover!=null){
            // Successive linear reductions average the artwork, including fine type.
            Bitmap small=cover;
            for(int n=128;n>=4;n/=2){
                if(Math.max(small.getWidth(),small.getHeight())>n)
                    small=Bitmap.createScaledBitmap(small,n,n,true);
            }
            for(int n=8;n<=64;n*=2)small=Bitmap.createScaledBitmap(small,n,n,true);
            canvas.drawBitmap(small,null,frame,paint);
        }
        paint.setShader(new LinearGradient(0,60,SIZE,SIZE-36,
                new int[]{0xffde99b5,0xffb6b1dc,0xff71bad0},null,Shader.TileMode.CLAMP));
        paint.setAlpha(cover==null?255:100);
        canvas.drawRect(frame,paint);
        paint.setAlpha(255);
        paint.setShader(new RadialGradient(255,95,172,0xbfe5faff,0x00ffffff,Shader.TileMode.CLAMP));
        canvas.drawRect(frame,paint);
        paint.setShader(new LinearGradient(0,80,0,286,0x38fffaff,0x20232a54,Shader.TileMode.CLAMP));
        canvas.drawRect(frame,paint);
        // A single soft highlight follows the curved glass used in the app.
        paint.setShader(new LinearGradient(210,128,255,258,0x48ffffff,0x03ffffff,Shader.TileMode.CLAMP));
        canvas.drawCircle(392,520,392,paint);
        return out;
    }
}
