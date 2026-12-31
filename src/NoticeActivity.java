package com.shiyin.player.imported;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

/** The launcher makes the decision before creating a media session, WebView or account bridge. */
public final class NoticeActivity extends Activity {
    private static final int VERSION=1;
    private static final String ACCENT="#922559", TEXT="#1C293B", MUTED="#4D5365";
    private boolean review;
    private SharedPreferences preferences;
    private FrameLayout backdrop;
    private LinearLayout card;

    private int dp(float value){return Math.round(value*getResources().getDisplayMetrics().density);}
    private int color(String hex){return Color.parseColor(hex);}
    private GradientDrawable shape(String hex,int radius){
        GradientDrawable d=new GradientDrawable();
        d.setColor(color(hex));d.setCornerRadius(dp(radius));return d;
    }
    private TextView label(String text,int size,String hex,boolean strong){
        TextView t=new TextView(this);
        t.setText(text);t.setTextSize(TypedValue.COMPLEX_UNIT_SP,size);t.setTextColor(color(hex));
        if(strong)t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setIncludeFontPadding(false);t.setLineSpacing(dp(3),1);
        return t;
    }
    private void section(LinearLayout box,String title,String body){
        TextView h=label(title,15,TEXT,true);
        h.setPadding(0,dp(13),0,dp(4));box.addView(h);
        TextView p=label(body,14,MUTED,false);p.setLineSpacing(dp(4),1);
        box.addView(p);
    }
    private Button action(String name,boolean primary,View.OnClickListener listener){
        Button b=new Button(this);
        b.setText(name);b.setTextSize(TypedValue.COMPLEX_UNIT_SP,primary?16:14);
        b.setTextColor(color(primary?"#FFFFFF":MUTED));b.setAllCaps(false);
        b.setMinHeight(dp(48));b.setMinimumHeight(dp(48));b.setPadding(dp(6),dp(8),dp(6),dp(8));
        if(primary)b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setBackground(shape(primary?ACCENT:"#00FFFFFF",15));
        b.setStateListAnimator(null);b.setOnClickListener(listener);
        b.setOnTouchListener((v,e)->{v.setAlpha(e.getActionMasked()==android.view.MotionEvent.ACTION_DOWN?.76f:1f);return false;});
        return b;
    }
    private void enter(){
        startActivity(new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP));
        finish();
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        preferences=getSharedPreferences("terms",Context.MODE_PRIVATE);
        boolean accepted=preferences.getInt("accepted",0)==VERSION;
        review=accepted&&getIntent().getBooleanExtra("review",false);
        if(accepted&&!review){enter();return;}
        setTitle("免责声明");
        backdrop=new FrameLayout(this);
        backdrop.setBackground(new GradientDrawable(GradientDrawable.Orientation.TL_BR,
            new int[]{color("#FCE0EF"),color("#F4EAF5"),color("#DDEFF9")}));
        backdrop.setFitsSystemWindows(true);
        card=new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setBackground(shape("#FFFBFD",26));card.setElevation(dp(5));
        card.setPadding(dp(21),dp(16),dp(21),dp(8));
        FrameLayout.LayoutParams cp=new FrameLayout.LayoutParams(-1,-2,Gravity.CENTER);
        cp.setMargins(dp(16),dp(16),dp(16),dp(16));
        backdrop.addView(card,cp);
        backdrop.addOnLayoutChangeListener((v,l,t,r,b,ol,ot,or,ob)->{
            int w=Math.min(dp(490),Math.max(1,r-l-v.getPaddingLeft()-v.getPaddingRight()-dp(32)));
            if(cp.width!=w){cp.width=w;card.setLayoutParams(cp);}
        });

        ScrollView scroll=new ScrollView(this);scroll.setVerticalScrollBarEnabled(true);
        scroll.setScrollbarFadingEnabled(false);
        scroll.setOverScrollMode(View.OVER_SCROLL_IF_CONTENT_SCROLLS);
        LinearLayout body=new LinearLayout(this);body.setOrientation(LinearLayout.VERTICAL);
        body.setPadding(0,0,dp(7),dp(5));
        scroll.addView(body,new ScrollView.LayoutParams(-1,-2));
        card.addView(scroll,new LinearLayout.LayoutParams(-1,-2,1));

        LinearLayout heading=new LinearLayout(this);heading.setGravity(Gravity.CENTER_VERTICAL);
        ImageView glyph=new ImageView(this);glyph.setImageResource(R.drawable.notice_sound);
        glyph.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        heading.addView(glyph,dp(23),dp(23));
        TextView brand=label("拾音",14,ACCENT,true);brand.setPadding(dp(7),0,0,0);
        heading.addView(brand);body.addView(heading);
        TextView title=label("免责声明",23,TEXT,true);
        title.setPadding(0,dp(8),0,dp(4));body.addView(title);
        body.addView(label("拾音是一款音乐播放器，供个人使用、技术学习与研究。请向上滑动，仔细阅读以下内容。",14,MUTED,false));
        section(body,"一、使用范围与责任",
            "请遵守所在国家或地区的法律法规及相关平台的服务规则，尊重他人的合法权益。请勿使用拾音从事违法活动、绕过访问限制或干扰第三方服务。您应当对自己的使用、修改和传播行为依法承担相应责任。");
        section(body,"二、音乐内容与版权",
            "拾音不随安装包提供音乐曲库。歌曲、录音、歌词、封面及其他内容的权利归各自权利人所有。请仅在获得授权的范围内播放、下载和分享。能够搜索到歌曲或取得播放地址，并不代表已获准复制、传播或用于商业用途。");
        section(body,"三、自定义音源与风险",
            "本应用不预装第三方音源脚本。播放手机中的本地音乐无需导入音源。如需导入，请确认脚本来源可信、用途合法。脚本运行时可能向第三方服务发送歌曲名称、歌手、歌曲标识等信息。请勿在脚本中填写账号密码、验证码或登录凭证。发现异常时，请在「我的 → 音源配置」中停用或移除该音源。");
        section(body,"四、平台账号与个人信息",
            "连接音乐平台后，拾音会向相应平台请求头像、昵称、歌单及播放所需的信息。搜索、同步和在线播放需要联网，可播放的曲目及音质取决于平台授权和账号权限。登录状态保存在本机，请妥善保管设备，勿向他人转发登录二维码或凭证。您可以在「我的 → 平台账号」中断开连接。");
        section(body,"五、服务变更与数据保管",
            "第三方平台可能调整接口、变更授权或停止服务，导致登录、同步、播放或下载暂时或长期不可用。清除应用数据或卸载应用可能使本机保存的歌单、导入记录和设置丢失。请提前备份重要数据。");
        section(body,"六、担保与责任限制",
            "本软件按现状提供。在法律允许的范围内，项目作者及贡献者不对软件的适销性、特定用途适用性或不侵权作出担保，也不保证软件始终可用或没有错误。对于因自行导入脚本、未经授权使用内容或第三方服务中断造成的直接或间接损失，作者及贡献者在法律允许的范围内不承担责任。本声明不排除或限制依法不得免除的责任。");
        section(body,"七、开源许可与分发",
            "拾音的平台账号及播放功能使用了 Folia 的部分开源代码，相关代码遵循 GNU AGPL。复制、修改、分发或商用前，请查阅各部分适用的许可证，按要求保留版权和许可声明、注明修改并提供相应源码。可在「我的 → 平台账号」查看开源说明。本声明不改变开源许可证授予的权利。");
        section(body,"八、停止使用与声明更新",
            "如果发现当前使用方式违反当地法律或侵害他人权益，请立即停止相关行为并删除无权持有的内容。如当地法律禁止使用本软件，请停止使用并卸载。我们可能随功能变化更新本声明，您可以在「我的 → 更多设置 → 免责声明」中查看当前内容。");
        TextView tip=label(review?"您可返回「更多设置」继续使用拾音。":"点击「同意并进入」表示您已阅读并同意以上条款。如不同意，请选择「不同意并退出」。",13,MUTED,false);
        tip.setPadding(0,dp(14),0,dp(8));body.addView(tip);
        View border=new View(this);border.setBackgroundColor(color("#18A1396C"));
        card.addView(border,new LinearLayout.LayoutParams(-1,dp(1)));
        Button yes=action(review?"我知道了":"同意并进入",true,v->{
            if(review){finish();return;}
            v.setEnabled(false);
            if(!preferences.edit().putInt("accepted",VERSION).commit()){
                preferences.edit().remove("accepted").apply();v.setEnabled(true);
                Toast.makeText(this,"无法保存选择，请检查存储空间后重试",Toast.LENGTH_SHORT).show();return;
            }
            enter();
        });
        LinearLayout.LayoutParams ok=new LinearLayout.LayoutParams(-1,-2);
        ok.setMargins(0,dp(12),0,dp(review?9:0));card.addView(yes,ok);
        if(!review)card.addView(action("不同意并退出",false,v->finish()),new LinearLayout.LayoutParams(-1,-2));
        setContentView(backdrop);
    }
}
