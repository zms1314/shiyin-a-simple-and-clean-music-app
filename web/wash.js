// Sample chroma and lightness independently so shadow, highlight and midtone
// remain related to the artwork without drawing an enlarged poster.
const embeddedCovers=new Map();
let glassFrom,glassTo,glassBegan=-1e4,glassKey='',lastWash=-1e4,flowTime=0;
const rgbHex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const blendColor=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function getHue(r,g,b,hi,delta){
  if(delta<1)return 0;
  return (360+60*(hi===r?(g-b)/delta:hi===g?(b-r)/delta+2:(r-g)/delta+4))%360;
}
function tintRgb(h,s,l){
  const a=s*Math.min(l,1-l);
  return [0,8,4].map(i=>{const k=(i+(h+720)/30)%12;return 255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))});
}
// The URL includes the embedded/attached artwork revision. A new URL naturally invalidates its colors.
const sampleUrl=()=>artUrl(coverSource(idx),true);
const colorCache=new Map();
let colorContext,pendingSample;
function readColors(image){
  if(!colorContext){
    const box=document.createElement('canvas');box.width=box.height=24;
    colorContext=box.getContext('2d',{willReadFrequently:true});
  }
  const ctx=colorContext;
  ctx.clearRect(0,0,24,24);
  ctx.drawImage(image,0,0,24,24);
  const pixels=ctx.getImageData(0,0,24,24).data;
  const colors=[[0,0,0],[0,0,0],[0,0,0]];
  for(let i=0;i<pixels.length;i+=4){
    const r=pixels[i],g=pixels[i+1],b=pixels[i+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b);
    const delta=hi-lo;if(delta<8||pixels[i+3]===0)continue;
    const angle=getHue(r,g,b,hi,delta)*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle);
    const l=(hi+lo)/510;
    const weights=[(1-l)**3*delta**1.4,delta**2.1,l**4*delta];
    for(let j=0;j<3;j++){const v=weights[j];colors[j][0]+=cos*v;colors[j][1]+=sin*v;colors[j][2]+=v}
  }
  return colors.map(([x,y,sum],i)=>sum>0?Math.round(Math.atan2(y,x)*180/Math.PI+360)%360:265+i*15);
}
function rememberColors(url,hues){
  colorCache.set(url,hues);
  if(colorCache.size>96)colorCache.delete(colorCache.keys().next().value);
}
function cancelSample(){
  if(!pendingSample)return;
  const {timer,image}=pendingSample;pendingSample=null;clearTimeout(timer);
  if(image){image.onload=image.onerror=null;image.removeAttribute('src')}
}
// One pending cover, even while repeatedly skipping. Never paint a stale response.
function sampleArt(id,url){
  if(pendingSample?.id===id&&pendingSample.url===url)return;
  cancelSample();
  if(!url||!displayActive())return;
  const job=pendingSample={id,url};
  const current=()=>job===pendingSample&&displayActive()&&id===idx&&(theme.pick||immersive)&&url===sampleUrl();
  job.timer=setTimeout(()=>{
    if(!current()){if(pendingSample===job)cancelSample();return}
    const image=job.image=new Image();
    image.decoding='async';image.referrerPolicy='no-referrer';
    const finish=ok=>{
      if(job!==pendingSample)return;
      const valid=current();pendingSample=null;
      image.onload=image.onerror=null;
      if(!valid)return;
      if(ok)try{rememberColors(url,readColors(image))}catch{}
      if(theme.pick)paint(true);
      if(immersive){pickGlass();refreshStage()}
    };
    image.onload=()=>finish(true);image.onerror=()=>finish(false);
    image.src=url+'&sample=1';
  },90);
}
let grainReady=false;
function initGlass(){
  if(grainReady)return;
  grainReady=true;
  const grain=$('#sy-grain'),c=grain.getContext('2d');if(!c)return;
  grain.width=480;grain.height=240;
  const im=c.createImageData(grain.width,grain.height);
  let seed=4879;
  for(let k=0;k<im.data.length;k+=4){
    seed=seed*16807%2147483647;
    im.data[k]=im.data[k+1]=im.data[k+2]=seed%256;im.data[k+3]=255;
  }
  c.putImageData(im,0,0);
}
function glassColors(){
  const fallback=presets[coverChoice],h=fallback[3],hues=colorCache.get(sampleUrl());
  const [low,mid,high]=hues||[h,h,h+48];
  const warm=low>305||low<52;
  const deep=warm?low-51:low;
  const shift=warm?low-99:low+49;
  const chosen=[
    tintRgb(shift,.52,.82),tintRgb(high,.92,.91),tintRgb(mid,.77,.8),
    tintRgb(deep,.23,.53),tintRgb(shift,.40,.69),tintRgb(high,.85,.81),
    tintRgb(mid,.40,.66),tintRgb(deep,.25,.42)
  ];
  if(!hues&&idx>=0){
    chosen[0]=rgbHex(fallback[1]);chosen[1]=rgbHex(fallback[2]);
    chosen[5]=blendColor(chosen[0],chosen[1],.4);
  }
  return chosen;
}
function currentGlass(t){
  const x=reduce.matches?1:clamp((t-glassBegan)/1260);
  return glassTo.map((col,i)=>blendColor(glassFrom[i],col,x*x*(3-2*x)));
}
function pickGlass(){
  const col=glassColors(),key=col.flat().map(Math.round).join('-');
  if(key===glassKey)return;
  const now=performance.now();
  glassFrom=glassTo?currentGlass(now):col;glassTo=col;glassKey=key;
  glassBegan=now;lastWash=-1e4;forceRedraw=true;
}
const glassMoving=t=>!reduce.matches&&t-glassBegan<1300;
function drawWash(t){
  if(!glassTo)pickGlass();
  if(!forceRedraw&&t-lastWash<(glassMoving(t)?70:145))return;
  const canvas=$('#sy-wash'),ctx=canvas.getContext('2d',{alpha:false});if(!ctx)return;
  const colors=currentGlass(t);
  if(playing&&!reduce.matches)flowTime+=clamp(t-lastWash,0,90)/1000;
  lastWash=t;
  const u=flowTime*.41;
  const rgb=(i,a=1)=>'rgba('+colors[i].map(Math.round).join(',')+','+a+')';
  const w=canvas.width,h=canvas.height;
  ctx.setTransform(w,0,0,h,0,0);
  const base=ctx.createLinearGradient(.1,0,.88,1);
  base.addColorStop(0,rgb(0));base.addColorStop(.39,rgb(2));base.addColorStop(.68,rgb(4));base.addColorStop(1,rgb(1));
  ctx.fillStyle=base;ctx.fillRect(0,0,1,1);
  function pool(x,y,rx,ry,color,strength,rot=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(rx,ry);
    const grad=ctx.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,rgb(color,strength));grad.addColorStop(.44,rgb(color,strength*.72));grad.addColorStop(1,rgb(color,0));
    ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  const s=Math.sin(u),a=Math.cos(u*.83),b=Math.sin(u*.68+.32);
  pool(.9-.19*s,.04+.09*b,.55,.66,1,1,.32);
  pool(.05+.14*b,.62+.23*a,.52,.8,4,1,-.18);
  pool(.26+.16*a,.05+.14*s,.5,.6,2,.94,.61);
  pool(.80-.15*b,.78-.12*s,.61,.45,6,.88,-.79);
  pool(.55+.06*s,.42+.045*b,.78,.395,3,.82,-.22+.23*s);
  pool(.41-.09*s,.52-.1*a,.5,.36,7,.44,-.5+.12*a);
  pool(.59-.045*a,.75,.33,.26,7,.48,.08);
  pool(.15+.06*s,1.14,.49,.45,0,1);
  pool(1.01,.94+.17*a,.34,.61,5,.88,.47);
  pool(.15+.11*s,-.11,.60,.30,1,.68,-.13);
  // Diffused rims of translucent layers drift on independent periods.
  function ribbon(y,bend,tint,alpha){
    ctx.beginPath();ctx.moveTo(-.1,y);
    ctx.bezierCurveTo(.28+.115*s,y-.70*bend,.59+.09*a,y+.49*bend,1.15,y-.44*bend);
    ctx.lineTo(1.15,1.33);ctx.lineTo(-.1,1.33);ctx.closePath();
    const fade=ctx.createLinearGradient(0,0,1,0);
    fade.addColorStop(0,rgb(tint,alpha));fade.addColorStop(.53,rgb(tint,.03));fade.addColorStop(1,rgb(tint,alpha*.89));
    ctx.fillStyle=fade;ctx.fill();
  }
  pool(.02+.10*a,.14+.13*b,.45,.44,0,.59,-.31);
  pool(.9+.12*s,.79+.08*b,.44,.21,2,.47,-.9);
  ribbon(.93+.145*s,1.19-.36*a,1,.7);
  ribbon(1.12-.12*a,.74+.2*b,0,.67);
  ribbon(.88+.14*b,.49+.23*s,5,.34);
  ctx.beginPath();
  ctx.moveTo(-.15,.28+.1*b);ctx.bezierCurveTo(.32+.12*a,-.01+.19*s,.46+.1*b,.4,.98,-.18);ctx.lineTo(-.15,-.3);ctx.closePath();
  const light=ctx.createLinearGradient(0,.2,1,.17);
  light.addColorStop(0,'#fff6');light.addColorStop(.4,'#ffffff10');light.addColorStop(.8,'#fff6');
  ctx.fillStyle=light;ctx.fill();
  ctx.beginPath();ctx.moveTo(.28,1.32);ctx.bezierCurveTo(.58+.18*b,.40+.22*s,.61+.04*b,1.02+.09*a,1.15,.29+.12*a);
  ctx.lineTo(1.2,1.4);ctx.closePath();ctx.fillStyle=light;ctx.fill();
}
