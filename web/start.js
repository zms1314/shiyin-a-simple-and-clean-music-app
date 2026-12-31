// Keep the bulky library snapshot separate from frequent play position updates.
let catalogDirty=false,savedIndex=new Map(),storeTimer=0,saveQueued=false;
const dbKey='shiyin.android.';
function getState(k){
  try{return JSON.parse(localStorage.getItem(k))}catch{return null}
}
function storePlayer(){
  saveQueued=false;
  try{
    if(catalogDirty){
      const refs=[];
      savedIndex.clear();
      for(const [id,t] of nativeSongs){savedIndex.set(id,refs.length);refs.push(t)}
      localStorage.setItem(dbKey+'refs',JSON.stringify(refs));
      catalogDirty=false;
    }
    const key=id=>savedIndex.get(id)??-1;
    const keys=ids=>ids.map(key).filter(i=>i>=0);
    const data={settingsVersion:52,queueOrigin,idx:key(idx),elapsed,stylePrefs,haptic,sortBy,historyItems,listening,repeat,autoSwap,eqPreset,eqEnabled,
      reverseBar,lyricShifts:[...lyricShifts].map(([id,ticks])=>[key(id),ticks]).filter(([id])=>id>=0),
      removedLocal:keys([...removedLocal]),
      manualOrders:[...manualOrders].map(([list,ids])=>[list,list==='shelf'?ids:keys(ids)]),
      quality,playerStyle,smallPlayer,coverChoice,pick:theme.pick,mixAudio,lockControls,compactCard,gapless,smartCache:cacheActive,
      counts:[...savedIndex.keys()].map(i=>counts[i]),daily:key(daily),dailyDate,
      liked:keys([...liked]),recent:keys(recent),queue:keys(queue),
      lists:lists.map(l=>[l[0],key(l[1]),keys(l[2]),l[3],l[4]])};
    localStorage.setItem(dbKey+'ui',JSON.stringify(data));
    return true;
  }catch{notify('本机存储不足，部分记录未保存');return false}
}
function save(){
  if(saveQueued)return;
  saveQueued=true;
  storeTimer=setTimeout(()=>{
    if(!saveQueued)return;
    if(window.requestIdleCallback)requestIdleCallback(()=>{if(saveQueued)storePlayer()},{timeout:1200});
    else storePlayer();
  },400);
}
function restorePlayer(){
  const old=getState('shiyin.v4.ui');
  const latest=getState(dbKey+'ui'),s=latest||old;
  if(!s)return;
  const refs=latest?getState(dbKey+'refs'):s.nativeRefs;
  const offset=latest?0:7;
  const key=id=>Number.isInteger(id)&&songs[id-offset]?id-offset:-1;
  const keys=a=>(Array.isArray(a)?a:[]).map(key).filter(i=>i>=0);
  for(const t of refs||[])if(t&&(t.site===-1||providers[t.site])&&typeof t.id==='string'&&typeof t.title==='string'){
    const i=registerTrack(t);savedIndex.set(i,i);
  }
  catalogDirty=!latest;
  restorePrefs({...s,counts:(s.counts||[]).slice(offset),recent:keys(s.recent),daily:key(s.daily)});
  for(const l of (latest?s.lists:s.added)||[]){
    if(!Array.isArray(l)||typeof l[0]!=='string')continue;
    const songsInList=keys(l[2]);
    lists.push([l[0],songsInList[0]??-1,songsInList,platforms.includes(l[3])?l[3]:'本地歌单',l[4]]);
  }
  if(!latest){
    for(const name of ['弥岸','林野','沈一朵','白木','渡川','橘子巷'])delete listening.artists['$'+name];
    for(const k of Object.keys(listening.tracks))if(/^\$(潮汐来信|日落之前|慢半拍|去有风的山谷|月光航线|花火) · /.test(k))delete listening.tracks[k];
  }
  if(typeof s.queueOrigin==='string')queueOrigin=s.queueOrigin;
  liked=new Set(keys(s.liked));queue=keys(s.queue);idx=key(s.idx);
  for(const id of keys(s.removedLocal))removedLocal.add(id);
  if(Array.isArray(s.manualOrders))for(const pair of s.manualOrders){
    if(!Array.isArray(pair)||!Array.isArray(pair[1]))continue;
    const [list,ids]=pair;
    if(list==='shelf')manualOrders.set(list,ids.filter(i=>Number.isInteger(i)&&lists[i]));
    else if(Number.isInteger(list)&&list>=-3&&list<lists.length)manualOrders.set(list,keys(ids));
  }
  if(idx>=0){
    elapsed=clamp(+s.elapsed||0,0,songs[idx][2]);
    if(!queue.includes(idx))queue.unshift(idx);
  }
  if(s.stylePrefs&&typePalette[s.stylePrefs.tint]&&s.stylePrefs.size>=16&&s.stylePrefs.size<=30){
    const {tint,size,motion}=s.stylePrefs;
    stylePrefs={tint:+tint,size:+size,motion:Number.isInteger(motion)&&lyricModes[motion]?motion:0};
  }
  reverseBar=s.reverseBar===true;
  if(Array.isArray(s.lyricShifts))for(const pair of s.lyricShifts){
    if(!Array.isArray(pair))continue;
    const id=key(pair[0]),ticks=pair[1];
    if(id>=0&&Number.isInteger(ticks)&&ticks&&Math.abs(ticks)<=100)lyricShifts.set(id,ticks);
  }
  if(modes[s.repeat])repeat=s.repeat;
  autoSwap=s.autoSwap!==false;
  if(!latest||!(s.settingsVersion>=52))save();
}
function boot(){
  restorePlayer();
  refreshPlaylistScope();
  player.classList.toggle('sy-compact',smallPlayer);
  if(eqEnabled)applyEqualizer();
  if(typeof nativeSourcePrefs?.autoSwap==='boolean')autoSwap=nativeSourcePrefs.autoSwap;
  if(!nativeSourcePrefs?.pickerV2||nativeSourcePrefs.selected!==scriptId(lxCurrent)||nativeSourcePrefs.playback!==playbackMode)saveSource();
  ShiYin.enableAudioCache(cacheActive);
  player.inert=true;
  layoutPlayer();
  wide.addEventListener('change',layoutPlayer);
  installLineInput();setupStage();setup();
  drawPage();if(songs[idx])art();applyTheme();applyType();
}
function refreshVisibility(){
  const awake=displayActive();
  if(!awake||conservePower)dropSpare();
  P.classList.toggle('sy-resting',!awake||conservePower);
  if(typeTimer){clearTimeout(typeTimer);typeTimer=0}
  scheduleProgress();scheduleType();refreshWarm();
  audioFile?.checkConnection?.();
  if(!awake){
    cancelSample();
    if(playing){accountPlayback();saveQueued=true}
    clearTimeout(storeTimer);if(saveQueued)storePlayer();
  }else{
    continueSearch();
    if(playing)accountPlayback();
    if(deferredArt){
      deferredArt=false;
      if(songs[idx])art();else paint();
      if(!opened&&page!=='search')drawPage(false);
    }else{
      if((theme.pick||immersive)&&songs[idx])paint();
      updatePlay();
      if(page==='home'&&!opened&&dailyDate!==today())drawPage(false);
    }
    if(playing){
      progress(true);
      const t=nativeSongs.get(idx),f=audioFile;
      if(t&&f?.ready&&f.site!==-1&&!localLyrics.has(idx)&&!plainLyrics.has(idx)&&!t.attachedLyrics&&f.lyricsDeferred){
        f.lyricsDeferred=false;loadTrackLyrics(t,f);
      }
    }else if(songs[idx])progress(true);
  }
}
window.playbackVisibility=(visible,conserve)=>{
  if(appVisible===visible&&conservePower===conserve)return;
  appVisible=visible;conservePower=conserve;
  refreshVisibility();
};
document.addEventListener('visibilitychange',()=>{
  if(appVisible)refreshVisibility();
});
boot();
