// This edition never seeds, downloads or enables a script on its own.
const lxFiles=[];
const customKey='shiyin.lx.scripts',selectionKey='shiyin.lx.selected',sourceKey='shiyin.source.mode';
try{
  const files=JSON.parse(localStorage.getItem(customKey));
  if(Array.isArray(files))for(const f of files)if(f&&typeof f.code==='string'&&typeof f.name==='string')
    lxFiles.push({name:f.name,version:f.version,code:f.code});
}catch{}
const scriptId=i=>lxFiles[i]?'custom:'+lxFiles[i].name:'off';
let nativeSourcePrefs;
try{nativeSourcePrefs=JSON.parse(ShiYin.sourcePreferences()||'null')}catch{}
const savedSource=nativeSourcePrefs?.selected??localStorage.getItem(selectionKey);
let lxCurrent=lxFiles.findIndex((_,i)=>scriptId(i)===savedSource),lxPending,lxRuntime,lxRun=0,lxCounter=0;
let sourceMode=nativeSourcePrefs?.mode??localStorage.getItem(sourceKey);
const savedPlayback=nativeSourcePrefs?.playback??localStorage.getItem('shiyin.playback');
// Until an explicit choice, use the origin of the queue, not the page currently being browsed.
let playbackMode=['sources','platform'].includes(savedPlayback)?savedPlayback:'default';
function platformPlayback(origin=queueOrigin){
  if(playbackMode!=='default')return playbackMode==='platform';
  return origin!=='search'&&origin!=='local'&&!origin.startsWith('own:');
}
const platformSearch=()=>platformPlayback('search');
if(lxCurrent<0||sourceMode!=='lx')sourceMode='off';
const lxHttp=new Map();
const quickStart=false; // no speculative requests from user-provided code
function saveSource(){
  const selected=scriptId(lxCurrent);
  const value={mode:sourceMode,selected,autoSwap,pickerV2:true,playback:playbackMode};
  try{ShiYin.saveSourcePreferences(JSON.stringify(value))}catch{}
  try{
    localStorage.setItem(sourceKey,sourceMode);
    localStorage.setItem('shiyin.playback',playbackMode);
    localStorage.setItem('shiyin.picker.v2','1');
    localStorage.setItem(selectionKey,selected);
  }catch{}
}
const sourceId=(index=lxCurrent)=>sourceMode==='off'?'off':scriptId(index);
const sourceLabel=()=>sourceMode==='lx'&&lxFiles[lxCurrent]?lxFiles[lxCurrent].name:lxFiles.length?'音源已关闭':'未导入音源';
const selectedLx=i=>sourceMode==='lx'&&i===lxCurrent;
const searchSites=()=>sourceMode==='lx'&&lxFiles[lxCurrent]?audioSites.slice():[];
function catalogSites(){
  if(!platformSearch())return searchSites();
  const selected=preferredPlatform();
  const sites=(accountCount()?connectedAccounts():accountTypes).map(p=>p.site);
  return selected?[selected.site,...sites.filter(i=>i!==selected.site)]:sites;
}
function changePlayback(mode,retry=false){
  if(!['platform','sources'].includes(mode))return;
  close();
  if(mode===playbackMode)return;
  const changed=platformPlayback()!==(mode==='platform');
  playbackMode=mode;saveSource();
  stopWarming();stopFallback(audioFile);clearStreamCache(true);if(platformPlayback())disposeLx();
  resetSearch();recentPages.clear();
  activeSource=manualSource=-1;
  if(changed&&playing&&(audioFile?.site>=0||audioFile?.matching)){
    accountPlayback();startMusic();updatePlay();
  }else if(retry&&!playing&&nativeSongs.get(idx)?.site>=0)setPlaying(true);
  else{planNext();if(songs[idx])updatePlay()}
  if(page==='sources')drawPage(false);
  if(page==='search'){drawPage(false);if(query.trim())startSearch(true)}
}
function sourcePicker(){
  const choices=lxFiles.map((f,i)=>item('lxSelect:'+i,'FileMusic',f.name,selectedLx(i))).join('');
  panel(lxFiles.length?'选择音源':'导入音源',choices+
    (choices?item('sourceOff','WifiOff','关闭我的音源',sourceMode==='off'):'<p class="sy-caption">拾音不预装第三方音源。请选择可信且已获授权的洛雪 JS 脚本。</p>')+
    item('fromFile','FolderOpen','从本地导入')+item('sourceAdd','Link2','从 HTTPS 地址导入'));
}
function sourcesView(){
  const priority=platformSearch()?'platform':'sources';
  const top=heading(ib('return','ChevronLeft','返回','sy-round')+'<h1>音源配置</h1>')+
    '<div class="sy-source-title">在线播放优先级</div><div class="sy-glass sy-playback-choice" role="group" aria-label="在线播放方式">'+
    [['platform','登录的音乐平台'],['sources','我的音乐源']].map(([mode,label])=>
      '<button type="button" data-a="playback:'+mode+'" aria-pressed="'+(mode===priority)+'">'+label+'</button>').join('')+'</div>';
  if(platformSearch()){
    return top+'<p class="sy-caption">按歌曲所属平台播放，音质和可播范围以该账号的权限为准。本地和已下载的歌曲优先从手机播放。</p>'+
      '<div class="sy-source-title">平台账号</div><div class="sy-glass sy-sources">'+accountTypes.map(p=>{
        const u=accountData[p.key];
        return tag('account:manage-'+p.key,accountImage(u?.avatar,p.mark,'sy-account-avatar')+
          txt(p.name,u?'已连接 · '+(u.nickname||p.name):'扫码连接')+icon('ChevronRight'),'sy-provider sy-line');
      }).join('')+'</div><p class="sy-caption">搜索结果按所选平台播放。要使用自定义音源，请切换到「我的音乐源」并手动导入。</p>';
  }
  const rows=lxFiles.map((f,i)=>{
    const active=selectedLx(i);
    return '<div class="sy-line">'+
      '<button class="sy-lx-name" data-a="lxSelect:'+i+'" aria-pressed="'+active+'">'+
      icon(active?'CircleCheck':'Radio')+txt(f.name,(f.version||'')+(active?' · 使用中':''))+'</button>'+
      ib('lxRemove:'+i,'Trash2','移除 '+f.name,'sy-lx-delete')+'</div>';
  });
  return top+
    '<div class="sy-source-title">我的音源</div>'+
    (rows.length?'<div class="sy-glass sy-sources">'+rows.join('')+
      '<div class="sy-line">'+txt('启用我的音源',sourceLabel())+toggle('toggleSource:'+Math.max(0,lxCurrent),'启用我的音源',sourceMode==='lx')+'</div></div>':
      '<div class="sy-glass sy-import-empty">'+icon('AudioLines')+txt('尚未导入音源','可导入洛雪 JS 脚本。播放本地音乐无需导入。')+'</div>')+
    '<div class="sy-source-pair">'+tag('fromFile',icon('FileUp')+'本地导入','sy-glass')+
    tag('sourceAdd',icon('Link2')+'在线导入','sy-glass')+'</div>'+
    '<p class="sy-caption">仅导入你信任且有权使用的脚本。播放时，脚本可将歌曲信息发送给第三方服务。</p>'+
    (rows.length?'<div class="sy-glass sy-sources"><div class="sy-line">'+txt('自动切换平台','在已选音源支持的平台间尝试播放')+
      toggle('autoswap','自动切换平台',autoSwap)+'</div></div>':'')+
    '<p class="sy-caption">也可以选择「登录的音乐平台」，按账号权限播放。</p>';
}
function changeSource(key,n=lxCurrent){
  if(!['lx','off'].includes(key)||key==='lx'&&!lxFiles[n])return;
  close();
  if(key===sourceMode&&lxCurrent===n)return;
  sourceMode=key;lxCurrent=n;
  saveSource();
  stopWarming();disposeLx();resetSearch();resetMatching();recentPages.clear();clearStreamCache();
  const cancelled=cancelPendingResolutions();
  const t=nativeSongs.get(idx);
  if(t?.site>=0){
    const online=playing&&!audioFile?.plan?.platform&&audioFile?.site>=0;
    activeSource=manualSource=-1;
    if(online){
      if(key==='off'&&!t.download)setPlaying(false);
      else{accountPlayback();startMusic()}
    }
    if(!playing&&t.download)songs[idx][4]='已下载';
    updatePlay();
  }
  if(page==='sources')drawPage(false);
  planNext();
  if(page==='search'){drawPage(false);startSearch(true)}
  if(cancelled)notify('已取消 '+cancelled+' 个待下载任务');
  else if(!opened&&page!=='search')notify(key==='off'?sourceLabel():'已选用'+sourceLabel());
}
function selectLx(n){changeSource('lx',n)}
function removeLx(n){
  if(!lxFiles[n])return;
  const next=lxFiles.filter((_,i)=>i!==n);
  try{localStorage.setItem(customKey,JSON.stringify(next))}catch{notify('保存失败，请重试');return}
  const selected=lxCurrent===n;
  lxFiles.splice(n,1);
  if(lxCurrent>n)lxCurrent--;
  if(selected)changeSource('off',-1);
  else{saveSource();drawPage(false)}
}
function sourceForm(){
  panel('导入洛雪音源','<div class="sy-input">'+icon('Link2')+'<input id="sy-link" aria-label="在线音源地址" placeholder="粘贴洛雪 JS 的 HTTPS 地址" maxlength="1800"></div>'+
    '<p class="sy-caption">仅导入你信任的洛雪脚本。音乐信息会用于向脚本指定的服务请求播放地址。</p>'+
    tag('online','读取音源','sy-action')+item('fromFile','FolderOpen','从本地选择脚本'));
}
async function readOnline(){
  const btn=$('[data-a=online]');
  try{
    const url=new URL($('#sy-link').value.trim());
    if(url.protocol!=='https:'||url.username||url.password)throw Error();
    btn.disabled=true;btn.textContent='正在读取…';
    const r=await requestLx({url:url.href,sourceFile:true,timeout:11500});
    if(!btn.isConnected)return;
    if(r?.statusCode!==200)throw Error();
    inspectSource(r.body,url.hostname);
  }catch{notify('请检查地址或音源文件格式')}
  finally{btn.disabled=false;btn.textContent='读取音源'}
}
function inspectSource(text,file){
  if(text.length>4000000||!/(?:globalThis|self)\.lx|\blx\.(EVENT_NAMES|on)\b/.test(text)||!text.includes('musicUrl'))
    throw Error('仅支持洛雪自定义 JS 音源');
  const name=(text.match(/@name\s+([^\r\n*]+)/)?.[1]||file).trim().slice(0,50);
  const version=(text.match(/@version\s+([^\s*]+)/)?.[1]||'1.0').slice(0,24);
  lxPending={name,version,code:text};
  panel('导入洛雪音源','<div class="sy-line">'+icon('AudioLines')+txt(name,version)+'</div>'+
    '<p class="sy-caption">确认后启用此脚本。播放时脚本可向第三方请求歌曲信息，请确认来源可信。</p>'+tag('commitSrc','导入并使用','sy-action'));
}
function commitSource(){
  if(!lxPending)return;
  const next=lxFiles.filter(s=>s.name!==lxPending.name);next.push(lxPending);
  try{localStorage.setItem(customKey,JSON.stringify(next))}catch{notify('空间不足，请删除不使用的音源后再试');return}
  lxFiles.splice(0,lxFiles.length,...next);lxPending=null;disposeLx();lxCurrent=-1;selectLx(lxFiles.length-1);
}
function requestLx(spec,owner){
  return bridgeRequest(id=>ShiYin.lxRequest(id,JSON.stringify(spec)),15000,owner);
}
function bridgeRequest(send,timeout=15000,owner){
  if(lxHttp.size>=18)return Promise.resolve(null);
  return new Promise(resolve=>{
    const id=++lxCounter;
    const timer=setTimeout(()=>window.lxReply(id,null),timeout);
    owner?.requests.add(id);
    lxHttp.set(id,v=>{clearTimeout(timer);owner?.requests.delete(id);resolve(v)});
    send(id);
  });
}
window.lxReply=(id,value)=>{const cb=lxHttp.get(id);lxHttp.delete(id);cb?.(value)};

function cancelRequests(owner){
  for(const id of owner.requests){
    window.lxReply(id,null);
    ShiYin.cancelLookup(id);
  }
}
function disposeLx(rt=lxRuntime){
  if(!rt||rt.closed)return;
  if(rt===lxRuntime)lxRuntime=null;
  rt.closed=true;clearTimeout(rt.timer);cancelRequests(rt);
  rt.worker.terminate();rt.init(null);
  for(const finish of rt.callbacks.values())finish(null);
  rt.callbacks.clear();
}
async function workerRequest(rt,request){
  const spec={...request,sourceFile:false,playlist:false,playback:true};
  return bridgeRequest(id=>ShiYin.lxRequest(id,JSON.stringify(spec)),15000,rt);
}
const scriptBlobs=new WeakMap();
function createLxWorker(i=lxCurrent){
  const file=lxFiles[i];
  if(!file||sourceMode!=='lx'||i!==lxCurrent)throw Error('请先选择音源');
  if(!scriptBlobs.has(file))scriptBlobs.set(file,new Blob([lxBootstrap,'\n;(function(){\n',file.code,'\n})();'],{type:'application/javascript'}));
  const url=URL.createObjectURL(scriptBlobs.get(file));
  let worker;
  try{worker=new Worker(url,{name:file.name})}finally{URL.revokeObjectURL(url)}
  const rt={worker,callbacks:new Map(),requests:new Set()};
  rt.ready=new Promise(resolve=>{rt.init=resolve});
  rt.timer=setTimeout(()=>disposeLx(rt),6500);
  worker.onerror=e=>{e.preventDefault();disposeLx(rt)};
  worker.onmessage=async({data:m})=>{
    if(!m||rt.closed)return;
    if(m.kind==='ready'){clearTimeout(rt.timer);rt.init(m.sources)}
    if(m.kind==='answer'){
      const fn=rt.callbacks.get(m.id);rt.callbacks.delete(m.id);
      if(!rt.callbacks.size)cancelRequests(rt);
      fn?.(m.value);
    }
    if(m.kind==='http'&&m.spec&&rt.callbacks.size&&rt.active()){
      const value=await workerRequest(rt,m.spec);
      if(!rt.closed)worker.postMessage({kind:'http',id:m.id,value});
    }
  };
  return rt;
}
function dropSpare(){}
function primeResolver(){}
function askLx(rt,job){
  if(rt.closed)return Promise.resolve(null);
  return new Promise(resolve=>{
    const id=++lxCounter,timer=setTimeout(()=>{rt.callbacks.delete(id);resolve(null)},18500);
    rt.callbacks.set(id,v=>{clearTimeout(timer);resolve(v)});
    rt.worker.postMessage({kind:'resolve',id,job});
  });
}
// No background workers or warm URLs for external scripts.
const streamLookups=new Map();
function forgetLookup(){}
function clearStreamCache(){}
async function prepareRecording(){return null}
async function resolveSong(t,site,id,level,active,download=false){
  if(!active()||!searchSites().includes(site))throw Error();
  // Imported scripts execute only for explicit requests, never for prefetch.
  if(!download&&lxRuntime?.callbacks.size)disposeLx();
  const rt=download?createLxWorker():(lxRuntime||=createLxWorker());
  try{return await resolveLx(t,site,id,level,active,rt)}
  finally{if(download)disposeLx(rt)}
}
async function resolveLx(t,site,id,level,active,rt){
  rt.active=active;
  const available=await rt.ready,source=providers[site][1],support=available?.[source];
  if(!active()||!support?.actions?.includes('musicUrl'))throw Error();
  const musicInfo={name:t.title,singer:t.artist,songmid:id,id,mid:id,source,albumName:t.album||'',interval:format(t.time||0),duration:t.time||0,img:t.cover||''};
  if(site===6){musicInfo.hash=id;musicInfo.albumId=t.albumId||''}
  if(site===7)musicInfo.copyrightId=t.copyrightId||id;
  const choices=support.qualitys||['128k'];
  const type=['128k','320k','flac','flac24bit','hires'].slice(0,level===3?5:level+1).reverse().find(v=>choices.includes(v))||choices[0];
  const result=await askLx(rt,{action:'musicUrl',source,info:{type,musicInfo}});
  return {url:typeof result==='string'?result:result?.url,lyric:support.actions.includes('lyric')?
    ()=>askLx(rt,{action:'lyric',source,info:{musicInfo}}):null};
}
async function resolveRecording(t,site,id,level,current){
  let row=matchingTrack(t,site);
  if(id&&row?.id!==id)row={...t,site,id};
  const owner=audioFile;
  if(!row)row=await findRecording(t,site,'',owner);
  for(let attempt=0;row&&attempt<2&&current();attempt++){
    const key=cacheKeyFor(row,level,audioFile.plan.script,t);
    if(key&&ShiYin.audioCached(key))return {row,url:''};
    if(ShiYin.offline())return;
    try{
      const result=await resolveSong(row,site,row.id,level,current);
      if(result?.url)return {...result,row};
    }catch{}
    // A playlist ID can disappear while another edition with the same
    // singer and duration is still listed in this platform's search.
    if(!current()||!autoSwap||attempt||!audioSites.includes(site))return;
    // If a matched Kugou ID returned no address, advance immediately.
    // Manual and single-platform plans still get the alternate-ID retry.
    const failed=row.id;
    if(recordings.get(matchKey(t,site))?.id===failed)recordings.delete(matchKey(t,site));
    if(site===6&&quickStart&&owner.plan.fastFallback&&owner.plan.choices.length>1)return;
    row=await findRecording(t,site,failed,owner);
  }
}
function startRaceProbe(f,t,pick,exclude=''){
  const {site}=pick,{probes,plan:{script}}=f,job={};
  probes.set(site,job);
  const current=()=>audioFile===f&&!f.ready&&probes.get(site)===job;
  job.result=prepareRecording(t,[pick],current,probes,script,exclude).then(result=>{
    if(result||!current()||site===6||!pick.id||ShiYin.offline())return result;
    // An imported platform ID can expire. Match another edition once.
    return prepareRecording(t,[{site}],current,probes,script,pick.id);
  }).catch(()=>null);
  return job;
}
function offerRaceProbe(f,run,site,job,level){
  f.triedSites.add(site);
  job.result.then(result=>{
    if(audioFile!==f||lxRun!==run||f.ready||f.probes.get(site)!==job)return;
    const row=job.row=result?.row;
    if(site===6)f.recording=row;
    ShiYin.raceResult(run,site,result?.url||'',row?.id||'',cacheKeyFor(row,level,f.plan.script,nativeSongs.get(idx)),Math.round(row?.time||0));
  });
}
window.lxContinueRace=(ticket,run,site,exclude='')=>{
  const f=audioFile,t=nativeSongs.get(idx);
  if(!t||ticket!==f?.ticket||run!==lxRun||f.ready||!f.plan.fastRace||f.probes.has(site))return;
  const pick=f.plan.choices.find(p=>p.site===site);
  if(!pick||![2,7,6].includes(site))return;
  if(site===6){
    // Only native rejection starts a replacement. A slow live request keeps
    // its original owner and is never duplicated just to open another site.
    f.kugouRetry=true;
    delete f.early;
    cancelPreview(f);
    if(f.lookup!==transfer?.lookup)forgetLookup(f.lookup);
    delete f.lookup;
    emptyMatches.delete(matchKey(t,site)+':'+exclude);
  }
  const job=startRaceProbe(f,t,site===6?{site}:pick,exclude);
  offerRaceProbe(f,run,site,job,quality);
};
window.lxResolve=async(ticket,run,site,id,level,alreadyConnecting=false,racing=false)=>{
  const t=nativeSongs.get(idx),f=audioFile;
  if(!t||ticket!==f?.ticket||f.plan?.platform)return;
  lxRun=run;
  const current=()=>lxRun===run&&audioFile===f&&f.site===site&&(!racing||!f.kugouRetry);
  if(racing&&f.plan.fastRace){
    for(const [other,job] of f.probes)offerRaceProbe(f,run,other,job,level);
  }else watchConnection(f,t,run);
  const result=await (f.early?.result||resolveRecording(t,site,id,level,current).catch(()=>null));
  if(!current()||f.ready)return;
  if(!result){clearTimeout(f.fallbackTimer);ShiYin.lxResult(run,'','','',0);return}
  f.recording=result.row;
  f.connectingAt=performance.now();
  f.checkConnection?.();
  if(!alreadyConnecting)ShiYin.lxResult(run,result.url,result.row.id,cacheKeyFor(result.row,level,f.plan.script,t),Math.round(result.row.time||0));
  if(result.lyric&&!localLyrics.has(idx)&&!plainLyrics.has(idx)&&!t.attachedLyrics&&displayActive()){
    // The URL race has finished, but an imported worker can still make a
    // lyric request while this exact native attempt owns the player.
    if(lxRuntime)lxRuntime.active=current;
    const lyric=await result.lyric().catch(()=>null);
    if(f.lookup?.rt&&current())disposeLx(f.lookup.rt);
    if(current()&&lyric?.lyric)ShiYin.lxLyrics(run,String(lyric.lyric).slice(0,185000));
  }
};
