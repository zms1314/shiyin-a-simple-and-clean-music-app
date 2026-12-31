let immersive=false,immersiveID='',fullSession=0,phrase=null,forceRedraw=true;
const sceneEnd=t=>!phrase||t-phrase.born>835;
function stageBusy(t){return forceRedraw||glassMoving(t)||!sceneEnd(t)}
function refreshStage(){
  if(!immersive)return;
  forceRedraw=true;
  if(phrase)phrase.layout=null;
  scheduleType();
}
function measureChars(c){
  if(/\s/.test(c))return .34;
  if(/[lIit.,:!'|]/.test(c))return .37;
  if(/[mwMW@]/.test(c))return .95;
  if(/[\x00-\xff]/.test(c))return .659;
  return 1.15;
}

const graphemeSplit=globalThis.Intl?.Segmenter?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
function glyphsOf(s){return graphemeSplit?Array.from(graphemeSplit.segment(s),v=>v.segment):Array.from(s)}
function phraseUnits(s){return glyphsOf(s).reduce((sum,c)=>sum+measureChars(c),0)}
function breakForStage(str){
  let rest=glyphsOf(str.trim().replace(/\s+/g,' '));
  const parts=[];
  while(rest.length){
    const width=rest.reduce((t,c)=>t+measureChars(c),0);
    if(width<=21){parts.push(rest.join(''));break}
    const target=width/Math.ceil(width/19);
    let distance=Infinity,len=0,cut=1;
    for(let i=0;i<rest.length;i++){
      const c=rest[i];len+=measureChars(c);if(len>21)break;
      const d=Math.abs(len-target)+(/[\s，。,;!！?？、]/.test(c)?0:4.2);
      if(d<distance){distance=d;cut=i+1}
    }
    const part=rest.splice(0,cut).join('').trim();
    if(part)parts.push(part);
  }
  return parts.length?parts:[''];
}

const letterFont=' "MiSans", "PingFang SC", "Microsoft YaHei UI Light", "Microsoft YaHei UI", "Noto Sans CJK SC", sans-serif';
function arrange(p,w,h,ctx){
  const chars=glyphsOf(p.text),ratio=(stylePrefs.size-22)/8;
  ctx.font='300 100px'+letterFont;
  const widths=chars.map(c=>ctx.measureText(c).width/100+(c===' '?.32:/[\x00-\xff]/.test(c)?.045:.135));
  const width=widths.reduce((a,b)=>a+b,0);
  const size=Math.min(h*(.149+ratio*.04),w*(.68+ratio*.115)/Math.max(1,width));
  const entries=[];
  let pos=(w-width*size)/2;
  chars.forEach((c,i)=>{
    const advance=widths[i]*size;
    if(c!==' ')entries.push({c,x:pos+advance/2,tip:findSparkPoint(c,entries.length)});
    pos+=advance;
  });
  return {size,entries};
}
function sceneCue(line,cur,bounds,time){
  const parts=breakForStage(line),[start,end]=bounds;
  // Map the same timing used by the portrait player onto the shorter landscape phrases.
  const anchors=lyricAnchors.get(localLyrics.get(idx))?.[cur];
  const words=wordTiming(line,start,Math.max(start+.05,end),anchors);
  const letters=[];let offset=0;
  for(const glyph of glyphsOf(line)){
    if(glyph.trim())letters.push(words[offset]);
    offset+=Array.from(glyph).length;
  }
  const spans=parts.map(part=>{
    const count=glyphsOf(part).filter(c=>c.trim()).length;
    return letters.splice(0,count);
  });
  const starts=spans.map((span,i)=>i?span[0]?.a??end:start);
  const which=Math.max(0,lyricIndex(starts,time));
  const after=cur===-3?'':(cur===-1?trackText[0]:trackText[cur+1])||'';
  const next=parts[which+1]||breakForStage(after)[0];
  return {main:parts[which],next,span:[starts[which],starts[which+1]??end],timing:spans[which],which};
}
function paintImmersive(line,cur,bounds,time,force){
  const {main,next,span,timing,which}=sceneCue(line,cur,bounds,time);
  const key=[idx,cur,which,main].join('|');
  if(key===immersiveID&&phrase)return;
  immersiveID=key;pickGlass();
  const now=$('#sy-now'),s=songs[idx];
  if(now.dataset.id!==String(idx)){now.innerHTML=pic(idx)+txt(s[0],s[1]);now.dataset.id=idx}
  const hint=$('#sy-upcoming');
  hint.textContent=next;hint.hidden=!next;
  hint.getAnimations().forEach(a=>a.cancel());
  if(next&&!reduce.matches)hint.animate([{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:560,delay:90,fill:'backwards',easing:'cubic-bezier(.24,.76,.22,1)'});
  $('#sy-poem').textContent=main;
  const born=performance.now();
  phrase={text:main||s[0],cur,born:reduce.matches?born-3000:born,bounds:span,timing,layout:null,source:[line,cur,bounds]};
  refreshStage();
}

function drawStage(t,head){
  if(!immersive||!phrase)return;
  const canvas=$('#sy-space'),w=canvas.clientWidth,h=canvas.clientHeight;
  if(w<2||h<2)return;
  const scale=Math.min(Math.max(1,devicePixelRatio),conservePower?1.15:1.75,(conservePower?1050:1440)/w);
  const rw=Math.round(w*scale),rh=Math.round(h*scale);
  if(canvas.width!==rw||canvas.height!==rh){
    canvas.width=rw;canvas.height=rh;phrase.layout=null;forceRedraw=true;
  }
  if(phrase.bounds[1]<phrase.source[2][1]&&head>=phrase.bounds[1])paintImmersive(...phrase.source,head,false);
  if(!stageBusy(t)&&(!playing||reduce.matches||conservePower))return;
  drawWash(t);
  forceRedraw=false;
  const ctx=canvas.getContext('2d'),p=phrase;
  if(!ctx)return;
  const [begin,end]=p.bounds,duration=Math.max(.1,end-begin);
  const quiet=reduce.matches||conservePower;
  const mode=stylePrefs.motion;
  let state=quiet?.5:clamp((head-begin)/duration);
  if(!quiet&&p.timing.length){
    let cursor=0;
    for(const mark of p.timing){
      if(!mark||head<mark.a)break;
      cursor+=clamp((head-mark.a)/Math.max(.001,mark.b-mark.a));
    }
    state=cursor/p.timing.length;
  }
  const age=quiet?1:clamp((t-p.born)/Math.min(310,duration*145));
  const enter=1-(1-age)**3;
  const exit=quiet||!playing||duration<.8?0:clamp(1-(end-head)/Math.min(.17,duration*.07));
  // Keep glyph spacing stable while varying the emphasis at the current syllable.
  const cycle=quiet?0:head;
  const across=quiet?0:w*(.0083*Math.sin(cycle*.89)+.0016*Math.sin(cycle*1.57+.55));
  const drift=quiet?0:h*.0052*Math.sin(cycle*1.23-.7);
  const focus=quiet?1:1+.018*Math.sin(cycle*1.13-.88)+.003*Math.sin(cycle*.46+.58);
  const cy=h*.424+drift+h*(.036*(1-enter)-.023*exit**2);
  ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
  const {size,entries}=p.layout||(p.layout=arrange(p,w,h,ctx));
  ctx.translate(w/2+across,cy);ctx.scale(focus,focus);ctx.translate(-w/2,-cy);
  ctx.font='300 '+size+'px'+letterFont;ctx.textAlign='center';ctx.textBaseline='alphabetic';
  ctx.fillStyle=typePalette[stylePrefs.tint][3];
  ctx.globalAlpha=enter*(1-exit*exit);
  const pose=[];
  for(let i=0;i<entries.length;i++){
    const {c,x,tip}=entries[i],phase=state*entries.length-i-.42;
    const lift=quiet?0:mode===1?Math.max(0,1-Math.abs(phase)*2)*.085:
      mode===2?(1+Math.cos(Math.min(1,Math.abs(phase)/2.25)*Math.PI))*.055:0;
    const y=cy-size*lift;
    if(mode===3&&!quiet)ctx.globalAlpha=enter*(1-exit*exit)*(.37+.63*clamp(phase+.42));
    ctx.fillText(c,x,y+.36*size);
    if(mode!==4)pose.push({x:w/2+across+(x-w/2)*focus,y,size:size*focus,tip,phase,total:entries.length,enter});
  }
  paintGlints(pose,w,h,state,exit*exit);
}
function setupStage(){
  const stage=$('#sy-immersive');
  let swipeStart;
  stage.addEventListener('pointerdown',e=>{
    const bar=!!e.target.closest('#sy-transport');
    if(!e.isPrimary||!bar&&e.target.closest('button'))return;
    swipeStart={x:e.clientX,y:e.clientY,id:e.pointerId,t:performance.now(),bar};
    if(!bar)stage.setPointerCapture?.(e.pointerId);
  });
  stage.addEventListener('pointercancel',()=>{swipeStart=null});
  stage.addEventListener('pointerup',e=>{
    if(!swipeStart||swipeStart.id!==e.pointerId)return;
    const r=stage.getBoundingClientRect(),rot=r.width<r.height&&stage.clientWidth>stage.clientHeight;
    const dx=e.clientX-swipeStart.x,dy=e.clientY-swipeStart.y;
    const move=rot?dy:dx,cross=rot?dx:dy;
    const bar=swipeStart.bar;
    if(Math.abs(move)>(bar?44:Math.max(56,stage.clientWidth*.13))&&Math.abs(move)>1.4*Math.abs(cross)&&(bar||performance.now()-swipeStart.t<690)){
      noTap=performance.now()+240;pulse();skip(bar?barDirection(move):move<0?1:-1);
    }
    swipeStart=null;
  });
  new ResizeObserver(refreshStage).observe(stage);
}
function enterImmersive(){
  if(immersive)return;
  initGlass();
  immersive=true;immersiveID='';
  paint();
  const session=++fullSession;
  const stage=P.parentElement;
  stage.classList.add('sy-cinema');
  player.inert=true;main.inert=true;
  $('#sy-immersive').hidden=false;
  updatePlay();progress(true);scheduleType();
  const leave=$('#sy-immersive [data-a=leave]');
  leave.setAttribute('aria-label','退出全屏，返回'+lookNames[playerStyle]);
  leave.focus({preventScroll:true});
  ShiYin.turn(true);
}
function leaveImmersive(){
  if(!immersive)return;
  immersive=false;fullSession++;phrase=null;
  ShiYin.turn(false);
  P.parentElement.classList.remove('sy-cinema');
  $('#sy-immersive').hidden=true;$('#sy-poem').replaceChildren();
  player.inert=false;changeLook(playerStyle);togglePlayer(true);
  $(smallPlayer&&!wide.matches?'#sy-player [data-a=more]':'#sy-player [data-a=style]').focus({preventScroll:true});
}
document.addEventListener('fullscreenchange',()=>{if(immersive&&!document.fullscreenElement)leaveImmersive()});
