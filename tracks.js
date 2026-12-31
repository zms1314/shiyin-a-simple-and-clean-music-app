// Indexed phone tracks and online catalog entries share the same queue, controls and lyric view.
const nativeSongs=new Map(),idsByKey=new Map();
const phoneIds=()=>[...nativeSongs].filter(([,t])=>t.site===-1).map(([id])=>id);
let trackTicket=0,manualSource=-1,queueOrigin='history';
function playbackAccount(t){
  const exact=connectedAccounts().find(p=>p.site===t.site);
  if(queueOrigin==='search')return exact;
  if(queueOrigin.startsWith('cloud:')){
    const [,key,uid]=queueOrigin.split(':');
    const owner=connectedAccounts().find(p=>p.key===key&&accountData[key].id===uid);
    return exact||owner||preferredPlatform()||connectedAccounts()[0];
  }
  if(queueOrigin==='liked'||queueOrigin==='history')return exact||preferredPlatform()||connectedAccounts()[0];
  return preferredPlatform()||exact||connectedAccounts()[0];
}
function displayQuality(value){return ['已缓存','开头已缓存'].includes(value)?'在线':value}
function registerTrack(ref){
  const k=ref.site+':'+ref.id;
  if(idsByKey.has(k)){
    const id=idsByKey.get(k),old=nativeSongs.get(id);
    if(ref.cover&&(!old.cover||ref.synced&&old.cover!==ref.cover)){
      old.cover=ref.cover;catalogDirty=true;
    }
    if(ref.synced&&!old.synced){old.synced=true;catalogDirty=true}
    if(ref.albumId&&!old.albumId){old.albumId=ref.albumId;catalogDirty=true}
    for(const field of ['mediaMid','albumAudioId','hash320','hashSq']){
      if(ref[field]&&ref[field]!==old[field]){old[field]=ref[field];catalogDirty=true}
    }
    if(ref.lyricUrl&&!old.lyricUrl){old.lyricUrl=ref.lyricUrl;catalogDirty=true}
    if(ref.canDownload!==undefined&&ref.canDownload!==old.canDownload){old.canDownload=ref.canDownload;catalogDirty=true}
    return id;
  }
  const id=songs.length,t={...ref};
  delete t.selected;
  const local=t.site===-1;
  const label=local?String(t.file||'').split('.').pop().replace(/[^a-z0-9]/ig,'').slice(0,5).toUpperCase():t.download?'已下载':'在线';
  nativeSongs.set(id,t);idsByKey.set(k,id);
  songs.push([t.title,t.artist||'未知歌手',Number(t.time)||240,local?'本地音乐':providers[t.site][0],label||'本地','暂无歌词']);
  counts.push(0);catalogDirty=true;
  return id;
}
function coverUrl(url,big=false){
  if(!url||typeof url!=='string'||url.length>1500)return '';
  url=url.replace(/^http:/,'https:').replace(/^\/\//,'https://');
  return big?url.replace('R150x150','R500x500').replace('param=150y150','param=500y500'):url;
}
function artUrl(source,big=false){
  const url=coverUrl(source,big);
  if(!url)return '';
  return '/cover?src='+encodeURIComponent(url).replace(/\(/g,'%28').replace(/\)/g,'%29');
}
function coverSource(id){
  const t=nativeSongs.get(id);
  const key=localToken(id);
  if(key){
    const linked=t?.attachedArt?'~user'+t.attachedArt:embeddedCovers.has(id)?'~'+embeddedCovers.get(id):'';
    const fallback=t?.download&&t.cover&&t.cover.length<1370?'|'+t.cover.replace(/^http:/,'https:').replace(/^\/\//,'https://'):'';
    return 'local:'+key+linked+fallback;
  }
  return t?.cover||'';
}
function nativePic(id){
  const url=artUrl(coverSource(id),id===idx);
  const bg=url?'url('+url+')'+(localToken(id)?',var(--sy-local)':''):'var(--sy-local)';
  return 'background-image:'+bg+','+gradient(coverChoice)+';background-position:center;background-size:cover';
}
function clockFile(ticket=++trackTicket){
  let at=elapsed,since=0,limit=0;
  return {ticket,
    get currentTime(){return at+(since?Math.min(limit,(performance.now()-since)/1000):0)},
    set currentTime(value){this.sync(value*1000);ShiYin.seekTrack(ticket,Math.round(at*1000))},
    sync(ms){
      at=ms/1000;since=performance.now();
      limit=displayActive()?(conservePower?1.8:1.3):15.5;
    }
  };
}
function streamLabel(site){
  if(audioFile?.plan?.platform??platformPlayback())return '平台 · '+(providers[site]?.[0]||'在线音乐');
  if(sourceMode==='off')return sourceLabel();
  return sourceLabel()+' · '+(providers[site]?.[0]||'在线音乐');
}
function streamSites(t){
  return searchSites().filter(site=>audioSites.includes(site)||site===t.site&&site!==4);
}
// Membership follows the original library entry, even when another platform wins.
const playlistMembers=new Set();
const memberKey=t=>t.site+':'+t.id;
function refreshPlaylistScope(){
  const next=audioFile?.next,prior=next?.plan.cacheOwner;
  playlistMembers.clear();
  const add=id=>{
    const t=nativeSongs.get(id);
    if(t?.site>=0)playlistMembers.add(memberKey(t));
  };
  liked.forEach(add);
  for(const list of lists)list[2].forEach(add);
  for(const {p,list} of linkedLists())syncedIds(p,list).forEach(add);
  ShiYin.playlistScope(JSON.stringify([...playlistMembers]));
  refreshPlayingCache();
  if(next&&prior!==cacheOwner(nativeSongs.get(next.id)))planNext();
}
// Imported scripts do not opt in to persistent audio caching.
function cacheOwner(){return ''}
function cacheKeyFor(){return ''}
function nativePlan(t,source,script=lxCurrent,platform=platformPlayback(),matched){
  const choices=[],online=[],owner=cacheOwner(t);
  if(platform&&t.site>=0){
    const provider=playbackAccount(t);
    if(provider&&provider.site!==t.site&&!t.download){
      const found=matched||matchingTrack(t,provider.site);
      if(!found)return {platform:true,matchSite:provider.site,choices};
      t=found;
    }
    const uid=provider?accountData[provider.key].id:'';
    if(t.download)choices.push({site:-2,id:t.site+':'+t.id});
    if(uid&&t.site===provider.site)choices.push({site:t.site,id:t.id,uid,mediaMid:t.mediaMid,albumId:t.albumId,
      albumAudioId:t.albumAudioId,hash320:t.hash320,hashSq:t.hashSq});
    return {choices,title:t.title,artist:t.artist,time:t.time,originalSite:t.site,cacheOwner:'',
      session:JSON.stringify(['platform',t.site,t.id,uid,!!t.download]),source:'platform',platform:true,
      fastFallback:false,anotherSource:false};
  }
  if(t.site===-1)choices.push({site:-1,id:t.id});
  else{
    if(t.download&&source<0&&script===lxCurrent)choices.push({site:-2,id:t.site+':'+t.id});
    const offline=owner&&ShiYin.offline();
    for(const site of streamSites(t)){
      if(script!==lxCurrent&&!audioSites.includes(site))continue;
      if(source>=0?site!==source:!autoSwap&&t.site!==5&&t.site!==4&&site!==t.site)continue;
      const match=matchingTrack(t,site);
      const pick={site,id:match?.id||'',cacheKey:cacheKeyFor(match,quality,script,t),time:match?.time||0};
      // Local copies come first. Keep platform order within both groups.
      let cached=pick.cacheKey&&ShiYin.audioCached(pick.cacheKey);
      if(!cached&&offline&&pick.cacheKey){
        for(const level of [3,2,1,0]){
          if(level===quality)continue;
          const key=cacheKeyFor(match,level,script,t);
          if(ShiYin.audioCached(key)){pick.cacheKey=key;cached=true;break}
        }
      }
      if(cached)pick.cached=true;
      (cached?choices:online).push(pick);
    }
    choices.push(...online);
  }
  const session=JSON.stringify([t.site,t.id,!!t.download,source,sourceId(script),autoSwap,owner]);
  return {choices,title:t.title,artist:t.artist,time:t.time,originalSite:t.site,cacheOwner:owner,session,script,source:sourceId(script),fastFallback:false,anotherSource:false};
}
function retryRoute(t,platform,began,reason){
  if(t.site<0||!playing||platform!==platformPlayback()||ShiYin.offline())return false;
  if(platform&&queueOrigin==='search'&&page==='search'&&reason==='restricted')return false;
  if(platform?!searchSites().length:!playbackAccount(t))return false;
  activeSource=manualSource=-1;
  startNative(t,lxCurrent,began,!platform);
  return true;
}
function startNative(t,script=lxCurrent,began=performance.now(),platform=platformPlayback(),matched){
  stopWarming(manualSource<0?t:null);
  const plan=nativePlan(t,manualSource,script,platform,matched),{choices}=plan;
  if(plan.matchSite!==undefined){
    const pending=audioFile=clockFile();
    Object.assign(pending,{plan,matching:true,site:plan.matchSite});
    P.classList.add('sy-connecting');
    findRecording(t,plan.matchSite,'',pending,true).catch(()=>null).then(row=>{
      if(audioFile!==pending||!playing)return;
      cancelPreview(pending);
      if(row&&playbackAccount(t)?.site===row.site)return startNative(t,script,began,platform,row);
      if(retryRoute(t,true,began))return;
      setPlaying(false);notify('没有找到可播放的版本');
    });
    return;
  }
  if(!choices.length){
    if(retryRoute(t,platform,began))return;
    playing=false;P.classList.remove('sy-connecting');audioFile=null;
    if(plan.platform)return platformFailure(t,'missing');
    const issue=sourceMode==='off'?'请先在音源配置中导入或启用音源':'当前音源不支持该平台，请切换音源';
    if(!localLyrics.has(idx))setStreamText(issue);
    notify(issue);return;
  }
  const f=audioFile=clockFile();
  const first=choices[0];
  f.site=first.site;f.plan=plan;f.began=began;f.recording=matched;f.platformMatch=matched;
  P.classList.add('sy-connecting');
  // Overlap a cold Kugou lookup with native setup and WebView rendering.
  // Do not touch the network for a local copy, a cached track or a resume.
  let initialUrl;
  if(first.site===6&&!first.cached&&elapsed===0&&quickStart&&plan.fastFallback&&
     displayActive()&&!conservePower&&!ShiYin.offline()){
    const early=f.early={};
    const live=()=>audioFile===f&&f.early===early&&!f.ready;
    early.result=resolveRecording(t,first.site,first.id,quality,live).catch(()=>null);
    if(first.id&&f.lookup?.done)initialUrl=f.lookup.url;
    if(manualSource<0&&autoSwap&&choices[1]?.site===0&&choices[2]?.site===1){
      plan.fastRace=true;
      f.probes=new Map();
      for(const pick of choices.slice(1,3))startRaceProbe(f,t,pick);
    }
  }
  plan.priorMs=Math.floor(performance.now()-began);
  ShiYin.startTrack(f.ticket,JSON.stringify(initialUrl?{...plan,initialUrl}:plan),Math.round(elapsed*1000),quality,!mixAudio);
}

let controlsActive=false,lastControls='',lastPositionSync=0;
function syncControls(force=false){
  if(!lockControls||!songs[idx]){
    if(controlsActive)ShiYin.playback('');
    controlsActive=false;lastControls='';return;
  }
  if(!playing&&!controlsActive)return;
  const [title,artist,seconds]=songs[idx],duration=Math.round(seconds*1000);
  const loading=playing&&P.classList.contains('sy-connecting');
  const signature=[idx,playing,loading,duration,compactCard].join('/');
  if(!force&&lastControls===signature)return;
  controlsActive=true;lastControls=signature;lastPositionSync=performance.now();
  // Share the current artwork request with the cover and sampler, including resized CDN URLs.
  const cover=coverUrl(coverSource(idx),true);
  ShiYin.playback(JSON.stringify({id:idx,title,artist,cover,duration,playing,loading,compact:compactCard,position:Math.round(elapsed*1000)}));
}
window.mediaCommand=(action,ms)=>{
  if(!lockControls||!songs[idx])return;
  if(action==='play'&&!playing)setPlaying(true);
  if(action==='pause'||action==='stop'){
    if(playing)setPlaying(false);
    if(action==='stop'){controlsActive=false;lastControls='';ShiYin.playback('')}
  }
  if(action==='seek'&&Number.isFinite(ms))seek(ms/1000);
  if(action==='next'||action==='prev')skip(action==='next'?1:-1);
  storePlayer();
};

const stageWindow=()=>conservePower?16:displayActive()?42:24;
function discardNext(f){
  const next=f.next;
  if(!next)return;
  delete f.next;
  if(next.owner)cancelPreview(next.owner);
  if(next.submitted)ShiYin.stageNext(f.ticket,0,'','');
}
// Reserve the next ticket up front. Only the decoder linked to this plan can
// update the UI on completion. A queue change unlinks it synchronously in order.
function planNext(){
  const f=audioFile;
  upcoming=playing&&f?.ready?queuePreview():[];
  if(f)f.queueRechecked=false;
  refreshWarm(0);
  if(!playing||!f?.ticket||!f.ready)return;
  discardNext(f);
  if(!queue.length)return;
  const id=upcoming[0]??idx,t=nativeSongs.get(id);
  if(!t)return;
  const plan=nativePlan(t,-1),pick=plan.choices[0];
  if(!pick)return;
  f.next={id,ticket:++trackTicket,plan,local:pick.site<0||!!pick.cached};
  prepareAhead(f,elapsed);
}
// Bound each lookup so a stalled platform leaves time for another one.
async function resolveNext(f,next,current){
  const t=nativeSongs.get(next.id),plan=next.plan;
  for(let i=0;i<plan.choices.length&&current();i++){
    const pick=plan.choices[i];
    if(!audioSites.includes(pick.site))continue;
    const owner=next.owner={};
    const live=()=>current()&&next.owner===owner;
    const timeLeft=songs[idx][2]-f.currentTime;
    const timeout=i+1===plan.choices.length?8500:timeLeft<9?2200:4200;
    const result=await boundedResult(prepareRecording(t,[pick],live,owner,plan.script).catch(()=>null),timeout);
    delete next.owner;
    cancelPreview(owner);
    if(result&&current())return {...result,index:i};
  }
}
function refreshUpcoming(f,seconds){
  const remaining=songs[idx][2]-seconds;
  if(!f.queueRechecked&&remaining<=60&&upcoming.length&&canWarm()){
    f.queueRechecked=true;
    refreshWarm(0,Math.max(0,remaining)*1000+5000);
  }
}
async function prepareAhead(f,seconds){
  if(audioFile!==f||!f.ready)return;
  refreshUpcoming(f,seconds);
  const next=f.next;
  if(!next||next.sent)return;
  const {plan,id}=next;
  const pick=plan.choices[0];
  const remaining=songs[idx][2]-seconds,windowSeconds=stageWindow();
  if(!gapless||(!next.local&&remaining>windowSeconds)||next.retryAt>performance.now())return;
  let url='';
  if(pick.site>=0&&!plan.platform){
    if(!plan.fastFallback||!audioSites.includes(pick.site))return;
    next.sent=true;
    next.began??=performance.now();
    const current=()=>audioFile===f&&f.next===next&&playing&&gapless;
    const ready=await resolveNext(f,next,current);
    if(!current())return;
    if(!ready){
      if(!next.retried&&songs[idx][2]-f.currentTime>5){
        next.retried=true;next.sent=false;next.retryAt=performance.now()+3000;
      }
      return;
    }
    next.recording=ready.row;url=ready.url;next.url=url;
    plan.choices=plan.choices.slice(ready.index);
    const selected=plan.choices[0];
    Object.assign(selected,{id:ready.row.id,cacheKey:cacheKeyFor(ready.row,quality,plan.script,nativeSongs.get(id)),time:ready.row.time||plan.time});
  }
  next.sent=next.submitted=true;
  plan.priorMs=next.began===undefined?0:Math.floor(performance.now()-next.began);
  ShiYin.stageNext(f.ticket,next.ticket,JSON.stringify(plan),url);
}
function adoptNext(f,[ticket,site,ms,at=0]){
  const next=f.next;
  if(!next||ticket!==next.ticket||!queue.includes(next.id)){
    ShiYin.stopTrack(ticket);skip(1,true);return;
  }
  accountPlayback();
  idx=next.id;elapsed=0;activeSource=manualSource=-1;counted=false;
  audioFile=clockFile(ticket);audioFile.site=site;audioFile.plan=next.plan;audioFile.recording=next.recording;
  art(1);
  window.trackEvent(ticket,'ready',[site,ms,at]);
  refreshPlayingRows();
  if(document.hidden)storePlayer();
}
function setStreamText(text,lines){
  if(lines?.length){
    setTimedLyrics(idx,lines);
  }else{
    localLyrics.delete(idx);songs[idx][5]=text;
  }
  immersiveID='';renderLines(songs[idx]);progress(true);
}
function platformFailure(t,reason){
  const p=accountTypes.find(p=>p.site===t.site),name=p?.name||providers[t.site]?.[0]||'此平台';
  const restricted=reason==='restricted';
  const message=restricted?(sourceMode==='lx'?'歌曲需要平台会员才能播放，可切换本地源播放':'歌曲需要平台会员才能播放'):
    !p?'该平台暂不支持账号播放':reason==='missing'?'请先连接'+name+'账号':
    reason==='session'?'请重新登录'+name:reason==='network'?'暂时无法连接'+name:'暂时无法播放这首歌';
  if(queueOrigin!=='search'||page!=='search'||!platformPlayback()){notify('暂时无法播放这首歌');return}
  if(!restricted||sourceMode!=='lx'){notify(message);return}
  queueMicrotask(()=>{
    if(playing||nativeSongs.get(idx)!==t||!platformPlayback()||queueOrigin!=='search')return;
    if(!modal.hidden||!displayActive()){notify(message);return}
    panel('平台播放','<p class="sy-caption">'+esc(message)+'</p>'+
      item('playOwn','AudioLines','切换本地源播放'),false);
  });
}
function streamFailed(t){
  const compatible=i=>{
    const song=songs[i];
    return song[0]===t.title&&song[1]===t.artist&&t.time>0&&Math.abs(song[2]-t.time)<5;
  };
  const same=t.site!==-1&&autoSwap?[...localFiles.keys(),...phoneIds()].find(compatible):undefined;
  if(same!==undefined){
    queue=[...new Set(queue.map(i=>i===idx?same:i))];
    choose(same,true);notify('已使用本机的同一首歌');return;
  }
  setPlaying(false);
  const message=t.site===-1?'本地文件不可用，请重新扫描或检查权限':sourceLabel()+'暂未提供可播放的音频，点击播放重试';
  if(!localLyrics.has(idx))setStreamText(message);
  notify(message);
}
function refreshPlayingCache(){
  const f=audioFile;
  if(!f?.ready||!f.plan||f.site<0||!songs[idx]||!['在线','已缓存','开头已缓存'].includes(songs[idx][4]))return;
  const key=f.plan.choices.find(p=>p.site===f.site&&p.id===f.recording?.id)?.cacheKey||cacheKeyFor(f.recording,quality,f.plan.script,nativeSongs.get(idx));
  const label=!key||!cacheOwner(nativeSongs.get(idx))?'在线':ShiYin.audioCached(key)?'已缓存':
    ShiYin.introCached(key)?'开头已缓存':'在线';
  if(label!==songs[idx][4]){
    songs[idx][4]=label;
    const badge=$('.sy-quality');if(badge)badge.textContent=displayQuality(label);
  }
}
window.audioCacheSaved=()=>{refreshPlayingCache();refreshCacheLabel()};
window.trackEvent=(ticket,event,value,sampledAt)=>{
  const f=audioFile,t=nativeSongs.get(idx);
  if(!f||ticket!==f.ticket||!t||!playing)return;
  if(event==='time'){
    // A delayed WebView callback used to turn UI stalls into lyric drift.
    const transit=Date.now()-sampledAt;
    f.sync(value+(transit>0&&transit<=250?transit:0));prepareAhead(f,value/1000);
    if(!displayActive())accountPlayback();
    if(lockControls&&performance.now()-lastPositionSync>(compactCard?2900:25000))syncControls(true);
    return;
  }
  if(event==='armed'){if(f.next?.ticket===value)f.next.armed=true;return}
  if(event==='stageRejected'){
    const next=f.next;
    if(!next?.submitted||next.ticket!==value)return;
    // Do not reuse a rejected address on a manual Next tap.
    if(next.url)for(const entry of streamLookups.values()){
      if(entry.url===next.url&&entry!==transfer?.lookup&&entry!==f.lookup)forgetLookup(entry);
    }
    next.armed=next.submitted=false;
    if(next.plan.choices.length<2)return;
    next.plan.choices.shift();
    next.ticket=++trackTicket;next.sent=false;delete next.recording;delete next.url;
    next.local=!!next.plan.choices[0].cached;
    prepareAhead(f,f.currentTime);
    return;
  }
  if(event==='advance'){adoptNext(f,value);return}
  // The first 'loading' event acknowledges the lookup we just started.
  // Only a subsequent attempt should cancel it.
  const initial=event==='loading'&&f.early&&!f.triedSites&&value===f.site;
  if((event==='loading'&&!initial)||event==='failed'){
    delete f.early;
    cancelPreview(f);
    if(f.lookup&&f.lookup!==transfer?.lookup)forgetLookup(f.lookup);
    delete f.lookup;
  }
  if(event==='missing'){
    forgetLocalMedia(idx,t);
    delete t.download;downloads.delete(idx);catalogDirty=true;songs[idx][4]='在线';save();refreshDownloadButton();return;
  }
  if(event==='loading'){
    stopWarming();
    clearTimeout(f.fallbackTimer);delete f.checkConnection;delete f.connectingAt;
    (f.triedSites??=new Set()).add(value);
    f.probes?.delete(value);
    discardNext(f);
    f.site=value;f.ready=false;delete f.recording;
    P.classList.add('sy-connecting');syncControls();
    if(displayActive())$('.sy-device span').textContent=streamLabel(value);
    return;
  }
  if(event==='ready'&&f.plan.fastRace&&value[0]!==f.site){
    cancelPreview(f);
    if(f.lookup&&!f.lookup.done&&f.lookup!==transfer?.lookup)forgetLookup(f.lookup);
    delete f.lookup;
    f.recording=f.probes?.get(value[0])?.row;
  }
  if(event==='ready'||event==='failed'||event==='interrupted')stopFallback(f);
  P.classList.remove('sy-connecting');
  if(event==='failed'){
    if(f.plan.platform){
      if(retryRoute(t,true,f.began,value))return;
      setPlaying(false);
      platformFailure(t,value);
      return;
    }
    if(retryRoute(t,false,f.began))return;
    streamFailed(t);return;
  }
  if(event==='interrupted'){setPlaying(false);return}
  if(event==='ended'){skip(1,true);return}
  if(event==='ready'){
    delete f.early;
    notePlay();
    const [site,ms,at]=value;
    f.site=site;
    // Gapless handoffs and paused decoders may skip the loading event.
    (f.triedSites??=new Set()).add(site);
    f.sync(at);elapsed=at/1000;tickAt=performance.now();
    if(ms>0){
      const seconds=ms/1000;
      songs[idx][2]=seconds;
      if(displayActive()){$('#sy-total').textContent=format(seconds);$('#sy-seek').max=seconds}
      else deferredArt=true;
      if(site!==-1)songs[idx][4]=site===-2?'已下载':'在线';
    }
    if(site===-2){
      activeSource=-1;
    }else if(site!==-1){
      if(f.plan.platform)f.recording=f.platformMatch||f.plan.choices.find(c=>c.site===site&&site!==t.site)||t;
      else{
        f.recording??=matchingTrack(t,site);
        rememberRecording(t,f.recording,true);
      }
      activeSource=site===t.site?-1:site;
    }
    if(site!==-1&&!localLyrics.has(idx)&&!plainLyrics.has(idx)&&!t.attachedLyrics){
      if(displayActive())loadTrackLyrics(t,f);
      else f.lyricsDeferred=true;
    }
    f.ready=true;refreshPlayingCache();
    updatePlay();progress(true);save();planNext();
  }
  if(event==='lyrics'&&value&&!localLyrics.has(idx)&&!plainLyrics.has(idx)&&!t.attachedLyrics){
    const lines=readLrc(value);
    if(lines.length){setStreamText('',lines);saveLyrics(t,lines)}
  }
};
function streamMenu(){
  const t=nativeSongs.get(idx);
  const local=!t||t.site===-1;
  panel('播放优先级',item('playback:platform','Link2','优先使用平台音源',platformPlayback())+
    item('playback:sources','AudioLines','优先使用本地音源',!platformPlayback())+
    (!local&&!platformPlayback()?item('sourcePicker','AudioLines','选择本地音源',sourceLabel())+streamSites(t).map(site=>
      item('streamSite:'+site,providers[site][3],providers[site][0],site===(activeSource<0?t.site:activeSource))).join(''):'')+
    '<p class="sy-caption">'+(local?'本机文件始终直接播放。此设置对在线歌曲生效。':'播放失败后自动切换，下一首仍按优先级播放。')+
    '<br>如果平台会员建议优先使用平台音乐。</p>');
}
function chooseStream(site){
  if(!streamSites(nativeSongs.get(idx)).includes(site))return;
  close();
  if(playing)setPlaying(false);
  activeSource=manualSource=site;setPlaying(true);
}
function streamQuality(id,download){
  const t=nativeSongs.get(id);
  if(t.site===-1){close();notify(download?'这首歌已在本地':'本地文件以原始音质播放');return}
  if(download){beginDownload(id);return}
  panel('播放音质',['标准','高清','高品质','无损优先'].map((name,i)=>item('level:'+i,'AudioLines',name,quality===i)).join('')+
    '<p class="sy-caption">优先使用所选音质，实际以音源可用格式为准。</p>');
}
