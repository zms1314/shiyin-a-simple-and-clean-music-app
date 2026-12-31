// Account metadata and playlist membership only. Authentication runs in a separate WebView.
const accountTypes=[
  {key:'netease',site:0,scanner:'网易云音乐',tone:'#ed6b78',mark:'Disc3'},
  {key:'qq',site:1,scanner:'QQ 音乐 App',tone:'#24b984',mark:'Music2'},
  {key:'kugou',site:6,scanner:'酷狗音乐',tone:'#449cf5',mark:'Headphones'}
].map(p=>({...p,name:providers[p.site][0]}));
const accountKey='shiyin.android.accounts.v1';
function restoreAccounts(){
  try{
    const saved=ShiYin.accountIndex?.();
    if(saved)return JSON.parse(saved);
  }catch{}
  return getState(accountKey)||{};
}
let accountData=restoreAccounts(),accountTicket=0,accountJob=null,cloudAlbum=null;
const connectedAccounts=()=>accountTypes.filter(p=>accountData[p.key]?.id&&Array.isArray(accountData[p.key].lists));
const accountCount=()=>connectedAccounts().length;
const primaryAccount=()=>connectedAccounts().find(p=>p.key===accountData.active)||connectedAccounts()[0];
const linkedLists=()=>connectedAccounts().flatMap(p=>accountData[p.key].lists.filter(list=>!list.hidden).map(list=>({p,list})));
function accountPlaybackChanged(p){
  const current=audioFile;
  if(current?.plan?.platform&&current.site===p.site&&
     current.plan.choices.find(c=>c.site===p.site)?.uid!==accountData[p.key]?.id){
    ShiYin.stopTrack(current.ticket);
    setPlaying(false);
  }else planNext();
  if(page==='search'){resetSearch();if(query.trim())startSearch(true)}
}
function persistAccounts(data){
  try{
    // Commit the visible account and playlist IDs before reporting success.
    // WebView may still have pending localStorage writes when Android stops the app.
    const json=JSON.stringify(data),saved=ShiYin.saveAccountIndex?.(json);
    if(saved===false)throw Error('save');
    if(saved===true){try{localStorage.removeItem(accountKey)}catch{}}
    else localStorage.setItem(accountKey,json);
    accountData=data;return true;
  }catch{notify('未能保存账号歌单，请检查设备存储');return false}
}
function accountImage(src,fallback,cls){
  const url=artUrl(src);
  return '<span class="'+cls+'">'+icon(fallback)+(url?'<img alt="" loading="lazy" referrerpolicy="no-referrer" src="'+esc(url)+'">':'')+'</span>';
}
P.addEventListener('error',e=>{
  if(!e.target.matches?.('.sy-account-avatar img,.sy-cloud-cover img'))return;
  const fallback=e.target.parentNode?.dataset.fallback;
  if(fallback){delete e.target.parentNode.dataset.fallback;e.target.src=fallback}
  else e.target.remove();
},true);
function accountHeading(){
  const p=primaryAccount(),user=p&&accountData[p.key];
  return tag('accounts',accountImage(user?.avatar,'UserRound','sy-account-avatar'),'sy-profile','管理平台账号')+
    '<h1 class="sy-account-heading">'+(user?'<span>'+esc(user.nickname||p.name)+'</span><small>'+p.name+'</small>':'我的')+'</h1>';
}
function preferredPlatform(){
  return connectedAccounts().find(p=>p.key===accountData.preferred);
}
function platformPriority(){
  panel('首选音乐平台',item('account:prefer-auto','AudioLines','跟随歌曲平台',!preferredPlatform())+
    connectedAccounts().map(p=>item('account:prefer-'+p.key,p.mark,p.name,preferredPlatform()===p)).join('')+
    '<p class="sy-caption">首选平台用于搜索和普通歌单。平台歌单、喜欢和历史优先使用歌曲所属的平台。</p>',false);
}
function accountSheet(){
  const primary=primaryAccount();
  panel('平台账号',accountTypes.map(p=>{
    const u=accountData[p.key],sub=u?u.nickname||p.name:'扫码连接';
    const face=u?accountImage(u.avatar,p.mark,'sy-account-avatar'):'<span class="sy-account-avatar">'+icon(p.mark)+'</span>';
    return tag('account:manage-'+p.key,'<span style="--brand:'+p.tone+'">'+face+'</span>'+txt(p.name,sub)+
      (u?'<small>'+(p===primary?'正在展示':u.lists.length+' 个歌单')+'</small>':'')+icon('ChevronRight'),'sy-item sy-provider');
  }).join('')+item('account:priority','AudioLines','首选音乐平台',preferredPlatform()?.name||'跟随歌曲平台')+'<p class="sy-caption">扫码后读取头像、昵称和歌单。登录信息加密保存在本机。</p>'+ 
    tag('nav:playlists',accountCount()?'查看同步歌单':'查看我的歌单','sy-action')+
    tag('account:about','Folia Android · 开源说明','sy-account-notice'),false);
}
function accountInfo(p){
  const u=accountData[p.key];
  if(!u)return runAccount(p,'login');
  const stamp=u.updated?new Date(u.updated).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+' 同步':'等待首次同步';
  panel(p.name,'<div class="sy-who">'+accountImage(u.avatar,p.mark,'sy-account-avatar')+txt(u.nickname||p.name,
      u.lists.length+' 个歌单 · '+stamp)+'</div>'+
    tag('account:sync-'+p.key,icon('RefreshCw')+'同步歌单','sy-action')+
    (p!==primaryAccount()?item('account:primary-'+p.key,'CircleUserRound','在「我的」显示此头像'):'')+
    item('nav:playlists','ListMusic','查看同步歌单')+item('account:login-'+p.key,'ScanLine','重新扫码登录')+
    item('account:confirm-'+p.key,'Link2','断开连接')+item('accounts','ChevronLeft','全部平台'),false);
}
function accountAction(value){
  if(value==='priority')return platformPriority();
  if(value.startsWith('prefer-')){
    const key=value.slice(7);
    if(key!=='auto'&&!connectedAccounts().some(p=>p.key===key))return;
    if(persistAccounts({...accountData,preferred:key})){planNext();accountSheet()}
    return;
  }
  if(value==='check'){
    const job=accountJob,status=$('.sy-signin strong');
    if(job?.op!=='login'||!status)return;
    status.textContent='正在查询 QQ 登录状态…';
    try{ShiYin.platformAccount(job.id,job.p.key,'check','{}')}
    catch{cancelAccountTask();accountFailure(job,'network')}
    return;
  }
  if(value==='about'){
    panel('开源说明','<p class="sy-caption">平台账号基于 whycfawa/folia-android 的登录、歌单读取和播放模块，按 GNU AGPL v3 提供。拾音使用独立的本机网络与会话存储，未引入歌单写入功能。</p>'+
      '<p class="sy-caption">github.com/whycfawa/folia-android<br>版本 384a217 · 许可和署名见安装包 assets/account-NOTICE.txt</p>'+item('accounts','ChevronLeft','平台账号'),false);
    return;
  }
  if(value==='refreshTracks'&&cloudAlbum)return runAccount(cloudAlbum.p,'tracks',cloudAlbum.list);
  if(value==='retry'&&lastAccountTask){
    const {p,op,list}=lastAccountTask;return runAccount(p,op,list);
  }
  const [action,key]=value.split('-'),p=accountTypes.find(x=>x.key===key);
  if(!p)return;
  if(action==='manage')return accountInfo(p);
  if(action==='primary'&&accountData[key]){
    if(persistAccounts({...accountData,active:key})){close();drawPage(false);notify('已切换展示账号')}
  }else if(action==='confirm'){
    panel('断开'+p.name+'？','<p class="sy-delete-note">移除这台设备上的登录信息和同步歌单。平台歌单、拾音本地歌单和已收藏歌曲会保留。</p>'+
      tag('account:forget-'+key,'断开连接','sy-action')+item('accounts','ChevronLeft','取消'),false);
  }else if(['login','sync','forget'].includes(action))runAccount(p,action);
}
const accountReasons={
  session:'登录已失效，请重新扫码。',expired:'二维码已过期，请重新获取。',
  login:'暂时无法获取或确认二维码，请检查网络后重试。',profile:'未能确认平台账号，请稍后重试。',
  network:'连接超时或网络不可用，请稍后重试。',storage:'本机无法保存登录信息，请检查设备存储。',
  sync:'平台暂未返回歌单，请稍后重试。',empty:'暂无可读取的曲目，歌单可能为空或访问受限。',
  qrTimeout:'获取二维码超时，请检查网络后重试。',offline:'网络不可用，请联网后重试。',
  qqExchange:'QQ 音乐授权未完成，请重新获取二维码，用 QQ 音乐 App 扫码并确认。',
  qqSync:'QQ 音乐已登录，歌单暂未同步完成。可以直接重试同步，无需再次扫码。',
  qrImage:'二维码图片无法显示，请重新获取。'
};
let lastAccountTask=null;
function accountFailure(job,reason){
  lastAccountTask=job;
  const {p,op}=job;
  if(op==='tracks'&&job.list?.extra?.length&&reason!=='storage'){
    const ids=syncedIds(p,job.list);
    if(ids.length){
      showCloudAlbum(p,job.list,ids);
      notify('正在显示本机保存的曲目，可稍后更新');
      return;
    }
  }
  if(job.connected&&['sync','network'].includes(reason))reason='qqSync';
  const relog=reason==='session'||reason==='profile';
  panel(p.name,'<p class="sy-delete-note">'+(accountReasons[reason]||accountReasons.network)+'</p>'+
    (op!=='login'&&op!=='forget'&&!job.connected?'<p class="sy-caption">已保存的歌单保持不变。</p>':'')+
    tag(relog?'account:login-'+p.key:'account:retry',relog?'重新登录':op==='login'?'重新获取二维码':'重试','sy-action')+
    item('accounts','ChevronLeft','平台账号'),false);
}
function cancelAccountTask(){
  if(!accountJob)return;
  const job=accountJob;accountJob=null;
  clearTimeout(job.timer);
  try{ShiYin.platformAccount(job.id,job.p.key,'cancel','{}')}catch{}
}
function limitAccountStage(job,ms,reason){
  clearTimeout(job.timer);
  job.timer=setTimeout(()=>{
    if(job!==accountJob)return;
    cancelAccountTask();accountFailure(job,reason);
  },ms);
}
function runAccount(p,op,list){
  cancelAccountTask();
  const job={p,op,list,id:++accountTicket};
  lastAccountTask=null;
  if(typeof ShiYin?.platformAccount!=='function')return accountFailure(job,'network');
  if(op!=='forget'&&ShiYin.offline?.()===true)return accountFailure(job,'offline');
  const title=op==='tracks'?list.title:p.name;
  const msg={login:'正在获取二维码',sync:'正在同步歌单',tracks:'正在读取曲目',forget:'正在断开连接'}[op];
  accountJob=job;
  panel(title,'<div class="sy-account-progress" role="status">'+icon('RefreshCw')+msg+'…</div>',false);
  if(op==='login')limitAccountStage(job,p.key==='qq'?30000:18000,'qrTimeout');
  else limitAccountStage(job,op==='forget'?8000:125000,'network');
  const input={uid:accountData[p.key]?.id,id:list?.id,dirid:list?.dirid,globalId:list?.globalId};
  try{ShiYin.platformAccount(job.id,p.key,op,JSON.stringify(input))}
  catch{cancelAccountTask();accountFailure(job,'network')}
}
window.onPlatformEvent=(ticket,event)=>{
  const job=accountJob;
  if(!job||job.id!==ticket||!event)return;
  const {p,op,list}=job,key=p.key;
  if(event.kind==='qr'){
    limitAccountStage(job,180000,'expired');
    if(!/^data:image\/(png|svg\+xml);base64,[a-z0-9+/=]+$/i.test(event.image||'')){
      cancelAccountTask();return accountFailure(job,'login');
    }
    panel('连接'+p.name,'<div class="sy-signin"><img alt="登录二维码" src="'+event.image+'">'+
      '<strong role="status">请使用 '+p.scanner+' 扫码</strong><small>仅在确认登录本机拾音时授权</small></div>'+
      (key==='qq'?tag('account:check','已在 QQ 音乐确认，检查登录状态','sy-action'):'')+
      tag('account:login-'+key,icon('RefreshCw')+'刷新二维码','sy-action sy-secondary'),false);
    const img=$('.sy-signin img');
    img.onerror=()=>{
      if(accountJob!==job||!img.isConnected)return;
      cancelAccountTask();accountFailure(job,'qrImage');
    };
    return;
  }
  if(event.kind==='confirming'){
    job.confirming=true;
    limitAccountStage(job,50000,'qqExchange');
    panel(p.name,'<div class="sy-account-progress" role="status">'+icon('RefreshCw')+'已扫码确认，正在连接 QQ 音乐…</div>',false);
    return;
  }
  if(event.kind==='connected'&&event.user?.id&&key==='qq'){
    const old=accountData[key]?.id===event.user.id?accountData[key]:null;
    const user={lists:[],...old,...event.user};
    if(!persistAccounts({...accountData,[key]:user,active:key})){
      cancelAccountTask();return accountFailure(job,'storage');
    }
    accountPlaybackChanged(p);
    job.connected=true;job.op='sync';
    limitAccountStage(job,90000,'sync');
    refreshPlaylistScope();drawPage(false);
    panel('已连接 QQ 音乐','<div class="sy-who">'+accountImage(user.avatar,p.mark,'sy-account-avatar')+
      txt(user.nickname||p.name,'登录已保存，正在同步歌单…')+'</div>',false);
    return;
  }
  if(event.kind==='waiting'||event.kind==='retrying'){
    const status=$('.sy-signin strong')||$('.sy-account-progress');
    const message=event.kind==='waiting'?'请使用 '+p.scanner+' 扫码并确认':job.confirming?'正在重试 QQ 音乐授权…':'网络不稳定，正在重新检查…';
    if(status&&status.textContent!==message)status.textContent=message;
    return;
  }
  if(event.kind==='scanned'||event.kind==='fetching'){
    const status=$('.sy-signin strong');
    if(status)status.textContent=event.kind==='scanned'?'已扫码，请在手机上确认':'已确认，正在同步歌单…';
    if(event.kind==='fetching'){
      limitAccountStage(job,60000,'sync');
      panel(p.name,'<div class="sy-account-progress" role="status">'+icon('RefreshCw')+'已确认，正在同步歌单…</div>',false);
    }
    return;
  }
  clearTimeout(job.timer);accountJob=null;
  if(event.kind==='forgotten'&&op==='forget'){
    const data={...accountData};delete data[key];
    if(data.active===key)delete data.active;
    if(data.preferred===key)delete data.preferred;
    if(!persistAccounts(data)){localStorage.removeItem(accountKey);accountData=data}
    accountPlaybackChanged(p);
    refreshPlaylistScope();drawPage(false);accountSheet();return;
  }
  if(event.kind==='library'&&event.user?.id&&Array.isArray(event.lists)){
    const prior=accountData[key],same=prior?.id===event.user.id;
    if(same&&prior.lists.length&&!event.lists.length)return accountFailure(job,'sync');
    const old=new Map((same?prior.lists:[]).map(v=>[v.id,v])),seen=new Set();
    const rows=[];
    for(const row of event.lists){
      if(!row.id||seen.has(row.id))continue;
      seen.add(row.id);
      const saved=old.get(row.id);
      rows.push({...row,cover:row.cover||saved?.cover,tracks:saved?.tracks,hidden:saved?.hidden,
        sort:saved?.sort,manual:saved?.manual,removed:saved?.removed,extra:saved?.extra,stale:true});
    }
    // Keep local additions when the provider returns a partial list of playlists.
    for(const saved of old.values())if(!seen.has(saved.id)&&saved.extra?.length)
      rows.push({...saved,missing:true,stale:false});
    const user={...(same?prior:{}),...event.user,nickname:event.user.nickname||(same?prior.nickname:''),avatar:event.user.avatar||(same?prior.avatar:''),lists:rows,updated:Date.now()};
    const active=op==='login'||!accountCount()?key:accountData.active;
    if(!persistAccounts({...accountData,[key]:user,active}))return accountFailure(job,'storage');
    if(!same)accountPlaybackChanged(p);
    close();refreshPlaylistScope();drawPage(false);
    panel('同步完成','<div class="sy-who">'+accountImage(user.avatar,p.mark,'sy-account-avatar')+
      txt(user.nickname||p.name,p.name+' · '+rows.length+' 个歌单')+'</div>'+
      (!rows.length?'<p class="sy-caption">本次没有读到歌单，可稍后在平台账号中重试。</p>':'')+
      tag('nav:playlists','查看同步歌单','sy-action')+item('accounts','Link2','管理平台账号'),false);
    return;
  }
  if(event.kind==='tracks'&&op==='tracks'&&event.tracks?.length){
    const ids=[...new Set(event.tracks.filter(t=>t.id&&t.title).map(t=>registerTrack({...t,site:p.site,synced:true})))];
    if(!ids.length)return accountFailure(job,'empty');
    const total=Math.max(list.count,event.total||0);
    if(list.tracks?.length>ids.length&&total>ids.length)return accountFailure(job,'sync');
    if(!storePlayer())return accountFailure(job,'storage');
    const prev={...list};
    if(!list.cover)list.cover=event.tracks.find(t=>t.cover)?.cover||'';
    const trackIds=ids.map(id=>nativeSongs.get(id).id),incoming=new Set([...trackIds,...(list.extra||[])]);
    Object.assign(list,{tracks:trackIds,removed:list.removed?.filter(id=>incoming.has(id)),stale:false,count:Math.max(ids.length,event.total||0)});
    if(!persistAccounts(accountData)){Object.assign(list,prev);return accountFailure(job,'storage')}
    refreshPlaylistScope();
    showCloudAlbum(p,list,syncedIds(p,list));
    if(total>ids.length)notify('平台返回 '+ids.length+' / '+total+' 首');
    return;
  }
  accountFailure(job,event.reason);
};
const expandedShelves=new Set();
function foldShelves(key,rows,render){
  const open=expandedShelves.has(key);
  return (open?rows:rows.slice(0,4)).map(render).join('')+(rows.length>4?
    '<button class="sy-fold" data-a="foldShelf:'+key+'" aria-expanded="'+open+'">'+
    (open?'收起':'展开其余 '+(rows.length-4)+' 个歌单')+icon('ChevronDown')+'</button>':'');
}
function toggleShelf(key){
  const old=body.querySelector('[data-a="foldShelf:'+key+'"]');
  const top=old?.getBoundingClientRect().top;
  if(!expandedShelves.delete(key))expandedShelves.add(key);
  drawPage(false);
  const button=body.querySelector('[data-a="foldShelf:'+key+'"]');
  if(button&&old&&!expandedShelves.has(key))body.scrollTop+=button.getBoundingClientRect().top-top;
}
function customOrder(rows,manual,key){
  const rank=new Map((manual||[]).map((id,i)=>[id,i]));
  return rows.sort((a,b)=>(rank.get(key(a))??Infinity)-(rank.get(key(b))??Infinity));
}
function sortedCloudLists(key){
  const u=accountData[key],rows=u.lists.filter(l=>!l.hidden);
  if(u.sort===1)rows.reverse();
  if(u.sort===2)rows.sort((a,b)=>a.title.localeCompare(b.title,'zh-Hans-CN',{numeric:true}));
  if(u.sort===3)rows.sort((a,b)=>cloudCount(b)-cloudCount(a));
  if(u.sort===4)customOrder(rows,u.manual,l=>l.id);
  return rows;
}
// Keep provider IDs in their original order. Local additions belong to this account and list only.
function cloudTrackKey(p,id){
  const t=nativeSongs.get(id),file=localFiles.get(id);
  if(t)return t.site===p?.site?t.id:memberKey(t);
  return 'file:'+JSON.stringify([file?.name,file?.size]);
}
function extraTrackId(p,key){
  if(key.startsWith('file:')){
    for(const id of localFiles.keys())if(cloudTrackKey(p,id)===key)return id;
  }else return idsByKey.get(key.includes(':')?key:p.site+':'+key);
}
function cloudCount(list){
  const tracks=new Set(list.tracks||[]);
  const added=(list.extra||[]).filter(k=>!tracks.has(k)).length;
  return Math.max(0,(list.count||tracks.size)+added-(list.removed?.length||0));
}
function addToPlatform(i){
  const pair=linkedLists()[i],ids=selectedSongs();
  if(!pair||!ids.length||!storePlayer())return;
  const {p,list}=pair,known=new Set(list.tracks||[]),extra=new Set(list.extra||[]),hidden=new Set(list.removed||[]);
  let count=0;
  for(const id of ids){
    const key=cloudTrackKey(p,id);
    if(hidden.delete(key)||(!known.has(key)&&!extra.has(key)))count++;
    if(!known.has(key))extra.add(key);
  }
  if(!count)return finishAdding('所选歌曲已在歌单中');
  if(saveCloudEdit(list,{extra:[...extra],removed:[...hidden]}))notify('已在拾音中添加 '+count+' 首');
}
function shelfArt(p,list){
  const covers=new Set();
  if(list.cover)covers.add(list.cover);
  for(const key of list.tracks||[]){
    const url=nativeSongs.get(idsByKey.get(p.site+':'+key))?.cover;
    if(url)covers.add(url);
    if(covers.size>=2)break;
  }
  if(covers.size<2)for(const key of list.extra||[]){
    const id=extraTrackId(p,key),url=Number.isInteger(id)&&coverSource(id);
    if(url)covers.add(url);
    if(covers.size>=2)break;
  }
  const [main,alt]=covers;
  const image=accountImage(main,p.mark,'sy-cloud-cover sy-square');
  return alt?image.replace('<span ','<span data-fallback="'+esc(artUrl(alt))+'" '):image;
}
function syncedShelf(){
  const index=new Map(linkedLists().map(({list},i)=>[list,i]));
  return ['qq','netease','kugou'].map(key=>{
    const p=connectedAccounts().find(p=>p.key===key);
    if(!p)return '';
    const rows=sortedCloudLists(key);
    return group(p.name,'<span class="sy-tools-row">'+link('cloud:sort-'+key,'排序','ArrowDownUp')+
      link('account:sync-'+key,'同步','RefreshCw')+'</span>')+
      (rows.length?foldShelves(key,rows,list=>{
        const i=index.get(list);
        return '<div class="sy-row sy-list">'+tag('cloudList:'+i,shelfArt(p,list)+
          txt(list.title,cloudCount(list)+' 首'+(list.missing?' · 本机保留':list.saved?' · 收藏':'')))+ib('cloud:remove-'+i,'Ellipsis','删除歌单 · '+list.title)+'</div>';
      }):'<p class="sy-caption">暂无歌单</p>')+
      (accountData[key].lists.some(l=>l.hidden)?tag('cloud:removed-'+key,'已删除的歌单','sy-fold'):'');
  }).join('');
}
// Sorting and deletion only modify the encrypted local index. Never send writes to a provider.
function saveCloudEdit(target,values){
  const previous={...target};
  Object.assign(target,values);
  if(!persistAccounts(accountData)){
    for(const k of Object.keys(values))target[k]=previous[k];
    return;
  }
  if(target===cloudAlbum?.list)cloudAlbum.ids=syncedIds(cloudAlbum.p,target);
  close();endSelection();refreshPlaylistScope();drawPage(false);return true;
}
let pendingCloudEdit=null;
function confirmCloudTracks(ids){
  if(!cloudAlbum||currentList!==-4||!ids.length)return;
  pendingCloudEdit={album:cloudAlbum,ids};
  panel('从拾音歌单移除','<p class="sy-delete-note">从「'+esc(cloudAlbum.list.title)+'」移除 '+ids.length+' 首歌曲？</p>'+
    '<p class="sy-caption">只修改拾音中的显示，可在歌单内恢复。平台原歌单和本地文件都会保留。</p>'+
    tag('cloud:apply-songs','确认移除','sy-action')+item('close','ChevronLeft','取消'),false);
}
function cloudAction(value){
  const [action,key,slot]=value.split('-'),u=accountData[key];
  if(action==='drop'&&albumIds.includes(Number(key)))return confirmCloudTracks([Number(key)]);
  if(action==='apply'&&cloudAlbum&&pendingCloudEdit?.album===cloudAlbum){
    const hidden=new Set(cloudAlbum.list.removed||[]);
    for(const id of pendingCloudEdit.ids)hidden.add(cloudTrackKey(cloudAlbum.p,id));
    pendingCloudEdit=null;
    return saveCloudEdit(cloudAlbum.list,{removed:[...hidden]});
  }
  if(action==='undo'&&cloudAlbum)return saveCloudEdit(cloudAlbum.list,{removed:[]});
  if(action==='remove'||action==='delete'){
    const pair=linkedLists()[Number(key)];
    if(!pair)return;
    if(action==='delete')return saveCloudEdit(pair.list,{hidden:true});
    return panel('删除歌单','<p class="sy-delete-note">从拾音中删除「'+esc(pair.list.title)+'」？</p>'+
      '<p class="sy-caption">平台原歌单会保留，再次同步时仍保持删除。可在该平台分组下恢复。</p>'+
      tag('cloud:delete-'+key,'确认删除','sy-action')+item('close','ChevronLeft','取消'),false);
  }
  if(action==='removed'&&u)return panel('已删除的歌单',u.lists.map((l,i)=>l.hidden?
    item('cloud:restore-'+key+'-'+i,'RefreshCw',l.title,'恢复'):'').join(''),false);
  if(action==='restore'&&u?.lists[slot]?.hidden)return saveCloudEdit(u.lists[slot],{hidden:false});
  const tracks=key==='songs',target=tracks?cloudAlbum?.list:u;
  if(!target)return;
  const labels=tracks?['平台顺序','倒序','歌曲名称','歌手名称','手动排序','播放次数']:['平台顺序','倒序','歌单名称','歌曲数量','手动排序'];
  if(action==='sort')return panel(tracks?'歌曲排序':'歌单排序',labels.map((label,i)=>
    item('cloud:order-'+key+'-'+i,['ListMusic','History','Music2','AudioLines','ArrowDownUp','Headphones'][i],label,(target.sort||0)===i)).join(''),false);
  if(action!=='order'||!labels[slot])return;
  if(slot!=='4')return saveCloudEdit(target,{sort:Number(slot)});
  const rows=tracks?syncedAlbum()[2]:sortedCloudLists(key);
  if(rows.length<2){close();notify('至少需要两项才能调整顺序');return}
  editOrdering('cloud',{ids:rows,label:id=>tracks?songs[id]:[id.title,cloudCount(id)+' 首'],
    save:draft=>saveCloudEdit(target,{sort:4,manual:draft.map(id=>tracks?cloudTrackKey(cloudAlbum.p,id):id.id)})});
}
function syncedIds(p,list){
  const hidden=new Set(list.removed||[]);
  const ids=(list.tracks||[]).filter(id=>!hidden.has(id)).map(id=>idsByKey.get(p.site+':'+id)).filter(Number.isInteger);
  // Stored IDs remain in transport order so both old and refreshed playlists flip exactly once.
  if(p.key==='kugou')ids.reverse();
  for(const key of list.extra||[]){
    if(hidden.has(key))continue;
    const id=extraTrackId(p,key);
    if(Number.isInteger(id))ids.push(id);
  }
  return [...new Set(ids)];
}
function openSynced(n){
  const pair=linkedLists()[n];
  if(!pair)return;
  const {p,list}=pair,ids=syncedIds(p,list);
  if((ids.length||list.removed?.length)&&((list.tracks&&!list.stale)||ShiYin.offline()))return showCloudAlbum(p,list,ids);
  runAccount(p,'tracks',list);
}
function showCloudAlbum(p,list,ids){
  const refresh=page==='album'&&currentList===-4;
  for(const id of ids){
    const t=nativeSongs.get(id);
    if(t?.site===p.site)t.synced=true;
  }
  cloudAlbum={p,list,ids};
  currentList=-4;
  if(refresh){close();drawPage()}else nav('album');
}
function syncedAlbum(){
  const {p,list}=cloudAlbum,ids=cloudAlbum.ids.slice();
  if(list.sort===1)ids.reverse();
  if(list.sort===2||list.sort===3){
    const i=list.sort-2;
    ids.sort((a,b)=>songs[a][i].localeCompare(songs[b][i],'zh-Hans-CN',{numeric:true}));
  }
  if(list.sort===4)customOrder(ids,list.manual,id=>cloudTrackKey(p,id));
  if(list.sort===5)ids.sort((a,b)=>counts[b]-counts[a]);
  return [list.title,ids[0]??-1,ids,p.name];
}
function syncAlbumActions(){
  return link('cloud:sort-songs','排序','ArrowDownUp')+link('account:refreshTracks','更新','RefreshCw')+
    (albumIds.length?link('random','随机听','Shuffle'):'');
}

// Repair older library entries lazily. An exact provider ID avoids mismatched
// covers on live, remix and same-title recordings. No playback URL is requested.
const coverChecks=new Map(),coverRequests=new Set();
let coverObserver,coverBusy=0;
function observeCloudArt(area=body){
  if(area===body){coverObserver?.disconnect();coverRequests.clear()}
  if(page!=='album'||currentList!==-4||!window.IntersectionObserver)return;
  coverObserver??=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting&&entry.target.isConnected){
      coverObserver.unobserve(entry.target);
      checkCloudArt(Number(entry.target.dataset.a.slice(5)));
    }
  },{root:body,rootMargin:'160px 0px'});
  for(const row of area.querySelectorAll('.sy-album-tracks [data-a^="song:"]'))coverObserver.observe(row);
}
function checkCloudArt(id){
  const t=nativeSongs.get(id);
  if(!t||t.site<0||t.download||!displayActive()||ShiYin.offline()||coverChecks.get(id)===t.cover&&coverChecks.has(id))return;
  if(t.cover){
    coverChecks.set(id,t.cover);
    const image=new Image();
    image.onerror=()=>{if(t.cover===coverChecks.get(id)){coverRequests.add(id);fillCloudArt()}};
    image.src=artUrl(t.cover,id===idx);
  }else{coverRequests.add(id);fillCloudArt()}
}
async function fillCloudArt(){
  if(coverBusy>=2||!coverRequests.size||!displayActive())return;
  const id=coverRequests.values().next().value,t=nativeSongs.get(id);
  coverRequests.delete(id);
  if(!t)return;
  const old=t.cover;
  coverChecks.set(id,old);coverBusy++;
  try{
    const term=[t.title,t.artist].filter(Boolean).join(' ').slice(0,144);
    const rows=t.site===6?(await extraPage(6,term,1,true)).tracks:
      await bridgeRequest(n=>ShiYin.lookupCatalog(n,t.site,term),4000);
    const hit=rows?.find(r=>r.cover&&String(r.id).toLowerCase()===t.id.toLowerCase());
    if(!hit||t.cover!==old||nativeSongs.get(id)!==t||hit.cover===old)return;
    const test=new Image();test.src=artUrl(hit.cover);await test.decode();
    if(t.cover!==old||nativeSongs.get(id)!==t)return;
    t.cover=hit.cover;coverChecks.set(id,t.cover);catalogDirty=true;
    save();
    for(const node of P.querySelectorAll('[data-a="song:'+id+'"] .sy-pic'))node.style.cssText=nativePic(id);
    if(id===idx){art();updatePlay()}
  }catch{}finally{coverBusy--;fillCloudArt()}
}
