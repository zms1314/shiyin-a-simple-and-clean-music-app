const lyricModes=['流光','跃动','波浪','渐显','整句'];
const lyricShifts=new Map();
const lyricShift=()=>localLyrics.has(idx)?(lyricShifts.get(idx)||0)/10:0;
let stylePrefs={tint:0,size:22,motion:0},manualUntil=0,typeFrame=0,trackText=[],touchTimer=0;
let activeRibbon=null,previewFrame=0;
const typePalette=[
 ['随主题','#922559','#ffc5da','#ffffff'],
 ['樱粉','#c13464','#ff9fc2','#ffa3cc'],
 ['琥珀','#a15d0b','#ffcf7f','#ffcf90'],
 ['青玉','#06796d','#87ebcf','#85f6d6'],
 ['湖蓝','#1465b1','#93d7ff','#8cdcff'],
 ['鸢尾','#6339c3','#c3a7ff','#b7a0ff']
];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function applyType(){
  const [name,day,night,spatial]=typePalette[stylePrefs.tint];
  P.style.setProperty('--line-color',stylePrefs.tint?day:'var(--accent)');
  P.style.setProperty('--night-line',stylePrefs.tint?night:'var(--accent)');
  P.style.setProperty('--type-px',stylePrefs.size+'px');
  P.style.setProperty('--beam',spatial);
  P.style.setProperty('--text-scale',stylePrefs.size/22);
  $$('.sy-shades button').forEach((b,i)=>b.setAttribute('aria-pressed',i===stylePrefs.tint));
  $$('.sy-lyric-modes button').forEach((b,i)=>b.setAttribute('aria-pressed',i===stylePrefs.motion));
  const slider=$('#sy-letter-size');
  if(slider){
    slider.value=stylePrefs.size;slider.style.setProperty('--range',(stylePrefs.size-16)/.14+'%');
    slider.setAttribute('aria-valuetext',stylePrefs.size+' 像素');
    $('#sy-point').textContent=stylePrefs.size+' px';
    $('#sy-hue').textContent=name;
  }
  if(!lyrics.hidden)centerLine(lastLyric,true);
  if(immersive)refreshStage();
}
function lyricSettings(){
  const phrase=localLyrics.has(idx)?trackText[Math.max(0,lastLyric)]:songs[idx][0];
  panel('歌词样式',`<div class="sy-font-sample"><div id="sy-motion-sample">${esc([...(phrase||songs[idx][0])].slice(0,9).join(''))}</div></div>
    <div class="sy-typelabel"><b>歌词颜色</b><small id="sy-hue"></small></div>
    <div class="sy-shades" role="group" aria-label="歌词颜色">${typePalette.map(([label,light,dark],i)=>`<button aria-label="${label}" data-a="pigment:${i}" style="--chip:${i?light:'var(--accent)'};--chip-night:${i?dark:'var(--accent)'}"><span>${icon('Check')}</span></button>`).join('')}</div>
    <label for="sy-letter-size" class="sy-typelabel"><b>歌词大小</b><small id="sy-point"></small></label>
    <div class="sy-size"><span>字</span><input id="sy-letter-size" aria-label="歌词大小" type="range" min="16" max="30" step="1"><span>字</span></div>
    <div class="sy-typelabel"><b>歌词动画</b></div>
    <div class="sy-lyric-modes" role="group" aria-label="歌词动画">${lyricModes.map((name,i)=>tag('lyricMotion:'+i,name)).join('')}</div>
    <div id="sy-lyric-timing">
      <div class="sy-typelabel"><b>本曲歌词时间</b><small aria-live="polite"></small></div>
      <div class="sy-shift-actions">${tag('shiftLyric:1','提前 0.1 秒')}${tag('shiftLyric:0','重置')}${tag('shiftLyric:-1','延后 0.1 秒')}</div>
    </div>
    <div class="sy-type-actions">${tag('originalType',icon('RotateCcw')+'恢复默认','sy-link')}${tag('close','完成','sy-action')}</div>`);
  applyType();updateLyricTiming();previewMotion();
}
function updateLyricTiming(){
  const box=$('#sy-lyric-timing');if(!box)return;
  const value=lyricShift(),timed=localLyrics.has(idx);
  box.querySelector('small').textContent=!timed?'当前歌词没有时间轴':value?
    (value>0?'提前 ':'延后 ')+Math.abs(value).toFixed(1)+' 秒':'原始时间';
  for(const b of box.querySelectorAll('button')){
    const step=Number(b.dataset.a.split(':')[1]);
    b.disabled=!timed||(step?value*step>=10:!value);
  }
}
function adjustLyrics(step){
  if(!localLyrics.has(idx))return;
  const ticks=step?clamp((lyricShifts.get(idx)||0)+step,-100,100):0;
  if(ticks)lyricShifts.set(idx,ticks);else lyricShifts.delete(idx);
  updateLyricTiming();refreshLyricStyle();previewMotion(true);
}
function refreshLyricStyle(){
  if(!opened||!songs[idx])return;
  manualUntil=0;
  const time=playing&&audioFile?audioFile.currentTime:elapsed;
  followLyrics(time,true);
}
function previewMotion(live=false){
  cancelAnimationFrame(previewFrame);
  const sample=$('#sy-motion-sample');if(!sample)return;
  const began=performance.now();
  let ribbon=live?null:freshWords(sample,sample.textContent,0,1.8);
  let line=-2,track=-1,windowStart=-1,words,characters,previous=-Infinity;
  function update(t){
    if(!sample.isConnected||modal.hidden||!displayActive())return;
    if(live){
      const times=localLyrics.get(idx);if(!times)return;
      const time=lyricPosition(playing&&audioFile?audioFile.currentTime:elapsed,times);
      const cur=lyricIndex(times,time);
      if(cur!==line||idx!==track){
        line=cur;track=idx;windowStart=-1;
        const label=cur<0?songs[idx][0]:trackText[cur];
        const [a,b]=lineInterval(idx,cur);
        characters=Array.from(label);
        words=wordTiming(label,a,Math.max(a+.05,b),lyricAnchors.get(times)?.[cur]);
      }
      // Keep the currently sung word in view even for long, fast lines.
      const active=words.findIndex(word=>time<word.b);
      const first=cur<0?0:Math.floor((active<0?characters.length-1:active)/9)*9;
      if(first!==windowStart){
        windowStart=first;
        ribbon=makeRibbon(sample,characters.slice(first,first+9).join(''),words.slice(first,first+9));
      }
      if(cur<0||t-previous>=(conservePower||reduce.matches?120:30)){
        paintRibbon(ribbon,cur<0?Infinity:time);previous=t;
      }
      if(playing)previewFrame=requestAnimationFrame(update);
    }else{
      const seconds=(t-began)/1000;
      paintRibbon(ribbon,seconds);
      if(seconds<1.85&&!reduce.matches&&stylePrefs.motion!==4)previewFrame=requestAnimationFrame(update);
    }
  }
  update(began);
}
function lineMarkup(str,active=false){
  return (str.match(/\S+\s*|\s+/gu)||[]).map(part=>{
    const text=active?[...part].map(c=>'<span>'+esc(c)+'</span>').join(''):esc(part);
    return '<span class="sy-part">'+text+'</span>';
  }).join('');
}
function renderLines(s){
  if(!displayActive()){deferredArt=true;return}
  trackText=s[5].split('|');lastLyric=-2;manualUntil=0;activeRibbon=null;
  updateLyricTiming();
  lyrics.classList.toggle('sy-plain',plainLyrics.has(idx));
  lyrics.classList.toggle('sy-lyric-status',trackText.length===1&&!localLyrics.has(idx)&&!plainLyrics.has(idx));
  lyrics.replaceChildren();
  if(!lyrics.hidden&&opened&&!immersive)mountLyrics();
}
function mountLyrics(){
  if(lyrics.childElementCount)return;
  // A status message has no timestamp. Tapping it must never seek to zero.
  if(lyrics.classList.contains('sy-lyric-status')){
    lyrics.innerHTML='<p>'+esc(trackText[0])+'</p>'+tag('queue',icon('ListMusic')+'查看播放队列','sy-queue-link');
    return;
  }
  if(plainLyrics.has(idx)){
    lyrics.innerHTML=trackText.map(l=>'<p>'+esc(l)+'</p>').join('');
    lyrics.scrollTop=0;return;
  }
  lyrics.innerHTML=trackText.map((l,i)=>tag('line:'+i,lineMarkup(l))).join('');
}
function centerLine(cur,immediate){
  if(lyrics.classList.contains('sy-lyric-status'))return;
  const node=lyrics.children[cur];if(!node||manualUntil>performance.now())return;
  if(immediate)for(const animation of lyrics.getAnimations({subtree:true})){
    if(animation.id==='sy-follow')animation.cancel();
  }
  const before=lyrics.scrollTop;
  lyrics.scrollTop=node.offsetTop-(lyrics.clientHeight-node.offsetHeight)/2;
  const delta=lyrics.scrollTop-before;
  if(immediate||!delta||reduce.matches)return;
  const dy=clamp(delta,-92,92);
  const [begin,end]=lineInterval(idx,cur);
  const duration=clamp((end-begin)*150,85,260);
  for(let i=Math.max(0,cur-6);i<=Math.min(cur+6,lyrics.children.length-1);i++){
    const line=lyrics.children[i];line.getAnimations().filter(a=>a.id==='sy-follow').forEach(a=>a.cancel());
    const k=clamp(i-cur+1,0,5);
    line.animate([{translate:'0 '+dy+'px'},{translate:'0 0'}],{id:'sy-follow',delay:i===cur?0:k*5,duration:duration+k*6,fill:'backwards',easing:'cubic-bezier(.19,.78,.15,1)'});
  }
}
function holdLyrics(){
  manualUntil=performance.now()+3300;clearTimeout(touchTimer);
  touchTimer=setTimeout(()=>{if(!lyrics.hidden&&!immersive&&opened)centerLine(lastLyric,false)},3350);
}
function installLineInput(){
  lyrics.addEventListener('wheel',holdLyrics,{passive:true});
  lyrics.addEventListener('touchmove',holdLyrics,{passive:true});
  new ResizeObserver(()=>{if(!lyrics.hidden&&opened&&!immersive)centerLine(lastLyric,true);}).observe(lyrics);
}
function lineInterval(id,i){
  const times=localLyrics.get(id),s=songs[id];
  if(i<0)return [0,times?.[0]||0];
  if(!times)return [i*s[2]/trackText.length,(i+1)*s[2]/trackText.length];
  return [times[i]||0,times[i+1]??s[2]];
}
// Use the file's timing where available. Interpolate only between known anchors.
// For line-only LRC, leave time for breaths instead of stretching a short
// phrase across an instrumental break or the entire outro.
function wordTiming(str,begin,end,marks){
  const chars=Array.from(str),count=chars.length,weights=[0],words=[];
  for(const c of chars){
    const w=/\s/.test(c)?.16:/[，。？、,;.!！?：…]/.test(c)?.26:/[a-zA-Z]/.test(c)?.48:1;
    weights.push(weights[weights.length-1]+w);
  }
  let from=0,at=begin;
  function segment(to,until){
    if(to<from||to>count||until<at||until>end)return;
    const scale=(until-at)/(weights[to]-weights[from]||1);
    for(let i=from;i<to;i++){
      words.push({a:at+(weights[i]-weights[from])*scale,b:at+(weights[i+1]-weights[from])*scale});
    }
    from=to;at=until;
  }
  if(marks)for(const [index,t] of marks)segment(index,t);
  if(from<count){
    const available=Math.max(0,end-at);
    const breath=marks?.length?0:Math.min(.42,available*.10);
    segment(count,Math.min(end,at+Math.min(available-breath,1.15+(weights[count]-weights[from])*.48)));
  }
  return words;
}
function freshWords(node,text,begin,end,marks){
  return makeRibbon(node,text,wordTiming(text,begin,Math.max(begin+.05,end),marks));
}
function makeRibbon(node,text,words){
  node.classList.add('sy-ribbon');
  node.innerHTML=lineMarkup(text,true);
  const nodes=[...node.querySelectorAll('.sy-part>span')];
  return {nodes,words,fractions:[],wave:[]};
}
function paintRibbon(ribbon,time){
  if(!ribbon)return;
  const {nodes,words,fractions,wave}=ribbon;
  const mode=stylePrefs.motion,still=reduce.matches||mode===4;
  if(still&&fractions[0]===100&&fractions[nodes.length-1]===100&&!wave.length)return;
  let cursor=-1;
  for(let i=0;i<nodes.length;i++){
    const n=nodes[i],v=words[i];
    const raw=still||!v?1:clamp((time-v.a)/Math.max(.001,v.b-v.a));
    if(raw>0&&raw<1)cursor=i+raw;
    const fraction=Math.round(raw*100),prior=fractions[i];
    if(fraction===prior)continue;
    fractions[i]=fraction;
    if(!fraction||fraction===100){
      n.className=fraction?'sy-sung':'';
      if(n.style.opacity)n.style.opacity='';
    }else if(mode===3){
      n.className='sy-sung';
      n.style.opacity=String(.38+.62*raw);
    }else{
      if(!prior||prior===100)n.className='sy-singing';
      n.style.setProperty('--sung',fraction+'%');
      if(mode===1)n.style.setProperty('--word-lift',(-Math.sin(raw*Math.PI)*2.6).toFixed(2)+'px');
    }
  }
  // A wave travels through the nearest letters only. Keep the rest static.
  if(mode===2||wave.length){
    const next=[];
    if(cursor>=0)for(let i=Math.max(0,Math.floor(cursor)-2);i<Math.min(nodes.length,Math.ceil(cursor)+2);i++){
      const distance=Math.abs(i+.5-cursor);
      if(distance>=2.25)continue;
      const crest=(1+Math.cos(distance*Math.PI/2.25))*.5;
      nodes[i].style.transform='translateY('+(-crest*3.2).toFixed(2)+'px) scale('+(1+crest*.09).toFixed(3)+')';
      next.push(i);
    }
    for(const i of wave)if(!next.includes(i))nodes[i].style.transform='';
    ribbon.wave=next;
  }
}
function showLine(cur,time,force){
  if(!lyrics.hidden&&!immersive)mountLyrics();
  const prior=lastLyric,old=lyrics.children[prior],onTop=$('#sy-verse'),s=songs[idx];
  if(old){old.innerHTML=lineMarkup(trackText[prior]);old.classList.remove('sy-ribbon','sy-here');old.removeAttribute('aria-current')}
  lastLyric=cur;
  const label=cur<0?s[0]:trackText[cur]||s[0],node=lyrics.children[cur];
  onTop.replaceChildren();onTop.classList.remove('sy-three','sy-ribbon');activeRibbon=null;
  const [begin,end]=lineInterval(idx,cur),marks=lyricAnchors.get(localLyrics.get(idx))?.[cur];
  const highlight=element=>{activeRibbon=freshWords(element,label,begin,end,marks)};
  const duration=clamp((end-begin)*135,80,220);
  onTop.getAnimations().filter(a=>a.id==='sy-line-in').forEach(a=>a.cancel());
  if(node&&!lyrics.hidden&&!immersive&&!lyrics.classList.contains('sy-lyric-status')){
    node.classList.add('sy-here');node.setAttribute('aria-current','true');highlight(node);
    centerLine(cur,force||prior<0);
  }else if(lyrics.hidden&&!immersive){
    if(smallPlayer&&!wide.matches&&(trackText.length>1||localLyrics.has(idx))){
      onTop.classList.add('sy-three');
      // Always reserve both neighbours. The active line stays centred even at the ends.
      const center=plainLyrics.has(idx)?1:Math.max(cur,0);
      for(let i=center-1;i<=center+1;i++){
        const line=document.createElement('span');
        onTop.append(line);
        if(i<0||i>=trackText.length){line.setAttribute('aria-hidden','true');continue}
        if(i===cur){line.setAttribute('aria-current','true');highlight(line)}
        else line.textContent=trackText[i];
      }
    }else highlight(onTop);
    if(!force&&!reduce.matches&&cur!==prior){
      const start=stylePrefs.motion===4?{opacity:.64}:{opacity:.84,translate:'0 '+(cur>prior?4:-4)+'px'};
      onTop.animate([start,{opacity:1,translate:'0 0'}],{id:'sy-line-in',duration,easing:'ease-out'});
    }
  }
  if(immersive){
    const bounds=lineInterval(idx,cur);
    const line=cur<0||!localLyrics.has(idx)&&(localFiles.has(idx)||nativeSongs.has(idx))?s[0]:label;
    paintImmersive(line,cur,bounds,time,force);
  }
}
function lyricIndex(times,time){
  let lo=0,hi=times.length;
  while(lo<hi){
    const mid=(lo+hi)>>>1;
    if(times[mid]<=time)lo=mid+1;else hi=mid;
  }
  return lo-1;
}
function lyricPosition(position,times){
  if(!times)return position;
  // Use a small visual lead only for ordinary line timestamps. Manual offsets
  // are in tenths of a second and never change the audio clock or seek bar.
  return position+lyricShift()+(lyricAnchors.has(times)?0:.08);
}
function followLyrics(position,force=false){
  if(!trackText.length)return position;
  const s=songs[idx],times=localLyrics.get(idx);
  const time=lyricPosition(position,times);
  const cur=plainLyrics.has(idx)?-1:times?lyricIndex(times,time):Math.min(trackText.length-1,Math.floor(time/s[2]*trackText.length));
  if(force||cur!==lastLyric)showLine(cur,time,force);
  if(opened&&!stackOpen&&!immersive)paintRibbon(activeRibbon,cur<0?Infinity:time);
  return time;
}
let typeTimer=0,motionActive=false,lastScrollBoost=-Infinity,lastMotionFrame=-Infinity;
// Cover inertial scrolling after the finger has left the screen. Do not
// cross the WebView bridge for every scroll event or animation frame.
document.addEventListener('scroll',()=>{
  if(!displayActive()||conservePower||motionActive)return;
  const now=performance.now();
  if(now-lastScrollBoost>600){lastScrollBoost=now;ShiYin.scrolling()}
},{capture:true,passive:true});
function setMotionActive(active){
  if(active===motionActive)return;
  motionActive=active;
  ShiYin.animationActive(active);
}
function needsLyricsFrame(){
  if(!opened||stackOpen||!modal.hidden||!displayActive())return false;
  if(immersive)return playing||stageBusy(performance.now());
  return playing&&localLyrics.has(idx)&&!plainLyrics.has(idx);
}
function scheduleType(delay=0){
  const needed=needsLyricsFrame();
  setMotionActive(needed&&!reduce.matches&&!conservePower);
  if(!needed){
    if(typeFrame)cancelAnimationFrame(typeFrame);
    clearTimeout(typeTimer);typeFrame=typeTimer=0;return;
  }
  if(typeFrame||typeTimer)return;
  // Timed lyrics follow the display clock. Only throttle for reduced motion
  // or power/temperature limits. Static covers never enter this loop.
  function queueFrame(){
    typeTimer=0;
    if(needsLyricsFrame())typeFrame=requestAnimationFrame(drawLyrics);
    else setMotionActive(false);
  }
  if(delay>0)typeTimer=setTimeout(queueFrame,delay);
  else queueFrame();
}
function drawLyrics(t){
  typeFrame=0;
  if(!needsLyricsFrame()){setMotionActive(false);return}
  // Stay on vsync. On devices that keep 144/165 Hz despite the window hint,
  // use an even divisor rather than drawing every other frame irregularly.
  if(t-lastMotionFrame<8){scheduleType();return}
  lastMotionFrame=t;
  const now=playing?(audioFile?audioFile.currentTime:elapsed+(performance.now()-tickAt)/1000):elapsed;
  const lyricTime=followLyrics(now);
  if(immersive)drawStage(t,lyricTime);
  const quiet=conservePower||reduce.matches;
  scheduleType(quiet?180:0);
}

function clearBuffer(){
  stopWarming();dropSpare();
  recentPages.clear();resetMatching(true);ShiYin.clearAudioCache();refreshPlayingCache();
  for(const entry of streamLookups.values())if(entry.done||entry.speculative)forgetLookup(entry);
}
function cacheBytes(){return Number(ShiYin.audioCacheBytes())||0}
function cacheSize(){
  const n=cacheBytes();return !n?'0 B':n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(2)+' MB';
}
function cacheRow(){
  return tag('erase',icon('BrushCleaning')+txt('清除应用缓存','保留下载、歌单和听歌记录')+'<small id="sy-bytes">'+cacheSize()+'</small>'+icon('ChevronRight'),'sy-item sy-erase');
}
function refreshCacheLabel(){if($('#sy-bytes'))$('#sy-bytes').textContent=cacheSize()}
function askClean(){
  panel('清除应用缓存',`<div class="sy-space-used">${icon('HardDrive')}<strong>${cacheSize()}</strong><small>可释放的播放缓存</small></div>
  <p class="sy-caption">只清除拾音暂存的音频数据。正在播放的音乐会继续，下载文件、歌单、听歌记录和偏好设置都会保留。</p>`+
  tag('emptyCache','确认清除','sy-action')+tag('close','取消','sy-link sy-cancel'));
}
