function cacheChanged(){
  ShiYin.enableAudioCache(cacheActive);
  refreshPlayingCache();
}
function stopMusic(){stopFile()}
function startMusic(){
  stopMusic();
  if(nativeSongs.has(idx))return startNative(nativeSongs.get(idx));
  if(localFiles.has(idx))return startFile();
  playing=false;notify('歌曲已不可用');
}
function chooseQuality(download,id=idx){
  if(nativeSongs.has(id))return streamQuality(id,download);
  close();notify(download?'这首歌已在本地':'本地文件以原始音质播放');
}

// Targets in dB at 60, 230, 910, 3600 and 14000 Hz. The native player
// interpolates the curve to the output's actual band centers.
const eqProfiles=[
  {name:'流行',hint:'低频饱满，旋律更突出',db:[3,1,0,2,3]},
  {name:'重低音',hint:'加强鼓点和贝斯',db:[6,4,0,-1,0]},
  {name:'人声',hint:'减轻低频，突出歌声',db:[-3,-1,3,4,1]},
  {name:'清亮',hint:'突出弦乐和高频细节',db:[-2,-1,0,3,5]},
  {name:'柔和',hint:'温暖中低频，减弱尖锐高音',db:[2,3,1,-2,-4]}
];
let eqPreset=0,eqEnabled=false,eqContext=null,eqUnsupported=false;
const eqLevels=()=>eqEnabled?eqProfiles[eqPreset].db:[0,0,0,0,0];
function equalizerPanel(){
  panel('均衡器','<div class="sy-eq-card"><div class="sy-eq-heading"><strong></strong>'+
    toggle('eqPower','启用均衡器',eqEnabled)+'</div><div class="sy-eq-graph" aria-hidden="true"></div>'+
    '<div class="sy-eq-axis"><span>60 Hz</span><span>230</span><span>910</span><span>3.6k</span><span>14k</span></div></div>'+
    '<div class="sy-eq-list" role="group" aria-label="音效预设">'+eqProfiles.map((p,i)=>
      tag('eqProfile:'+i,'<span class="sy-eq-bars" aria-hidden="true">'+p.db.map(db=>'<i style="height:'+(15+db*2)+'px"></i>').join('')+
        '</span>'+txt(p.name,p.hint)+icon('Check'))).join('')+'</div><p class="sy-caption sy-eq-note" role="status"></p>');
  refreshEqualizer();
}
function refreshEqualizer(){
  const card=$('.sy-eq-card');if(!card)return;
  card.querySelector('strong').textContent=eqEnabled?eqProfiles[eqPreset].name:'原声';
  card.querySelector('[role=switch]').setAttribute('aria-checked',String(eqEnabled));
  const points=eqLevels().map((v,i)=>[6+72*i,40-v*5]);
  const line=points.map(p=>p.join(',')).join(' ');
  card.querySelector('.sy-eq-graph').innerHTML='<svg viewBox="0 0 300 80" preserveAspectRatio="none">'+
    '<path d="M6 10H294M6 40H294M6 70H294" stroke="currentColor" opacity=".16" stroke-dasharray="3 3"/>'+
    '<polygon points="6,80 '+line+' 294,80" fill="currentColor" opacity=".09"/>'+
    '<polyline points="'+line+'" stroke="currentColor" stroke-width="2.5" fill="none"/>'+
    points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="currentColor"/>').join('')+'</svg>';
  $$('.sy-eq-list button').forEach((b,i)=>b.setAttribute('aria-pressed',String(eqEnabled&&i===eqPreset)));
  $('.sy-eq-note').textContent=eqEnabled?(eqUnsupported?'当前音频输出不支持均衡器，已按原声播放。':'关闭开关可恢复原声。为避免失真，音量可能稍有降低。'):'点选任一音效即可开启均衡器。';
}
function chooseEqualizer(index,enabled){
  if(!eqProfiles[index])return;
  eqPreset=index;eqEnabled=enabled;
  applyEqualizer();refreshEqualizer();storePlayer();
}
function equalizerStatus(ok){
  if(eqUnsupported===!ok)return;
  eqUnsupported=!ok;refreshEqualizer();
  if(!ok&&!$('.sy-eq-card'))notify('当前音频输出不支持均衡器，已按原声播放');
}
window.equalizerResult=(ticket,mode,ok)=>{
  if(eqEnabled&&mode===eqPreset+1&&ticket===audioFile?.ticket)equalizerStatus(ok);
};
function applyEqualizer(){
  eqUnsupported=false;
  ShiYin.setEqualizer(eqEnabled?eqPreset+1:0,...eqLevels());
  if(audioFile&&!audioFile.ticket)applyFileEqualizer(audioFile);
}

// Manually picked audio is played by an HTML audio element. Keep its EQ
// local to that element. Other apps and the system volume are unaffected.
async function applyFileEqualizer(el){
  if(!el.eq&&!eqEnabled)return;
  try{
    const ctx=eqContext??=new AudioContext();
    if(ctx.state==='suspended')await ctx.resume();
    if(el!==audioFile||!el.eq&&!eqEnabled)return;
    if(!el.eq){
      const filters=[60,230,910,3600,14000].map(hz=>{
        const f=ctx.createBiquadFilter();
        f.type='peaking';f.frequency.value=Math.min(hz,ctx.sampleRate*.45);f.Q.value=.9;
        return f;
      });
      const gain=ctx.createGain();
      filters.reduceRight((next,f)=>{f.connect(next);return f},gain);
      gain.connect(ctx.destination);
      const src=ctx.createMediaElementSource(el);
      el.eq={src,filters,gain};
      src.connect(filters[0]);
    }
    const levels=eqLevels(),now=ctx.currentTime;
    el.eq.gain.gain.setTargetAtTime(10**(-Math.max(0,...levels)/20),now,.012);
    el.eq.filters.forEach((f,i)=>f.gain.setTargetAtTime(levels[i],now,.012));
    equalizerStatus(true);
  }catch{
    if(el!==audioFile)return;
    if(el.eq){
      el.eq.src.disconnect();el.eq.src.connect(eqContext.destination);
    }
    equalizerStatus(false);
  }
}
function disconnectFileEqualizer(el){
  if(!el.eq)return;
  el.eq.src.disconnect();el.eq.gain.disconnect();
  for(const f of el.eq.filters)f.disconnect();
  delete el.eq;
}
