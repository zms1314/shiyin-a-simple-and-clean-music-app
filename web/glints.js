// Locate a lit pixel on a letter instead of scattering points in empty space.
const inkMask=document.createElement('canvas');
inkMask.width=inkMask.height=96;
const inkCtx=inkMask.getContext('2d',{willReadFrequently:true});
const sparkPoints=new Map();
function findSparkPoint(c,i){
  const key=c+'-'+i%3;if(sparkPoints.has(key))return sparkPoints.get(key);
  if(!inkCtx)return [.2,-.25];
  inkCtx.clearRect(0,0,96,96);
  inkCtx.font='300 76px'+letterFont;inkCtx.textAlign='center';inkCtx.textBaseline='alphabetic';
  inkCtx.fillText(c,48,48+.36*76);
  const data=inkCtx.getImageData(0,0,96,96).data;
  const [aimX,aimY]=[[69,26],[26,31],[72,64]][i%3];
  let tip=[0,0],nearest=1e6;
  for(let j=3;j<data.length;j+=4){
    if(data[j]<100)continue;
    const x=(j>>2)%96,y=Math.floor(j/384),dist=(x-aimX)**2+(y-aimY)**2;
    if(dist<nearest){nearest=dist;tip=[(x-48)/76,(y-48)/76]}
  }
  if(sparkPoints.size>=512)sparkPoints.clear();sparkPoints.set(key,tip);return tip;
}
function drawSpark(c,x,y,size,alpha,angle){
  c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=clamp(alpha);
  const r=size*1.45;
  const soft=c.createRadialGradient(0,0,0,0,0,r);
  soft.addColorStop(0,'#fff');soft.addColorStop(.095,'#f9fcffda');soft.addColorStop(.28,'#cfdeff75');
  soft.addColorStop(.57,'#c3d1ff24');soft.addColorStop(1,'#bcd5ff00');
  c.fillStyle=soft;c.fillRect(-r,-r,2*r,2*r);
  for(let j=0;j<2;j++){
    c.rotate(Math.PI*.5);
    const long=size*(j?1.2:.87),base=Math.max(1.1,size*.077);
    const ray=c.createLinearGradient(-long,0,long,0);
    ray.addColorStop(0,'#ffffff00');ray.addColorStop(.34,'#ffffffeb');ray.addColorStop(.5,'#fff');ray.addColorStop(.66,'#ffffffeb');ray.addColorStop(1,'#ffffff00');
    c.fillStyle=ray;c.beginPath();c.moveTo(-long,0);c.quadraticCurveTo(0,-base*.23,0,-base*2.3);c.quadraticCurveTo(0,-base*.23,long,0);
    c.quadraticCurveTo(0,base*.23,0,base*2.3);c.quadraticCurveTo(0,base*.23,-long,0);c.fill();
  }
  c.restore();
}
function paintGlints(letters,w,h,position,fall){
  const el=$('#sy-glints'),d=Math.min(1,devicePixelRatio,900/w);
  const width=Math.round(w*d),height=Math.round(h*d);
  if(el.width!==width||el.height!==height){el.width=width;el.height=height}
  const c=el.getContext('2d');if(!c)return;
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
  if(reduce.matches||conservePower||!letters.length||fall>=1)return;
  c.globalCompositeOperation='lighter';
  for(const q of letters){
    if(q.enter<.47)continue;
    const font=q.size,x=q.x+q.tip[0]*font,y=q.y+q.tip[1]*font;
    const weight=(1-fall)*clamp((q.enter-.47)*2.35);
    const ripple=clamp(1-Math.abs(position-.5)*1.35);
    const sweep=Math.exp(-1.8*q.phase*q.phase);
    const wave=.5+.5*Math.cos(q.phase*1.6+.47);
    const glow=weight*(.94*sweep+.075*wave*ripple);
    if(glow>.04){
      const px=q.x,py=q.y,r=.68*font;
      const shine=c.createRadialGradient(px,py,0,px,py,r);
      shine.addColorStop(0,'rgba(249,251,255,'+(.22*glow)+')');shine.addColorStop(.44,'rgba(203,212,255,'+(.117*glow)+')');shine.addColorStop(1,'rgba(200,213,255,0)');
      c.fillStyle=shine;c.fillRect(px-r,py-r,r*2,r*2);
    }
    const beat=Math.exp(-q.phase*q.phase*3);
    const second=Math.exp(-Math.pow((q.phase+q.total*.52)%q.total,2)*2.6);
    const glint=weight*(beat+.66*second);
    if(glint>.018)drawSpark(c,x,y,clamp(font*.406,9,h*.074)*(.48+.64*Math.sqrt(glint)),glint,-.12+.08*Math.sin(q.phase*1.4));
  }
}
