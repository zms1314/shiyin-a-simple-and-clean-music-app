// Native IDs, document tokens and saved download keys are the only handles
// accepted by the Android side. Never look up a deletion target by title.
function diskTrack(id){
  const t=nativeSongs.get(id),f=localFiles.get(id);
  if(t?.download)return {name:t.download.file,size:t.download.size,token:t.site+':'+t.id,online:true};
  if(t?.site===-1)return {name:t.file,size:t.size,token:localToken(id)};
  if(f)return {name:f.name,size:f.size,token:localToken(id)};
}
function fileSizeLabel(bytes){
  if(!Number.isFinite(bytes)||bytes<0)return '未知';
  if(bytes<1024)return bytes+' B';
  const i=bytes>=1073741824?3:bytes>=1048576?2:1;
  return (bytes/1024**i).toFixed(2)+' '+['B','KB','MB','GB'][i];
}
function songInfo(id){
  const s=songs[id],t=nativeSongs.get(id),f=diskTrack(id);
  const info=[t?.album,s[3],format(t?.time||s[2]),t?.download?.format||(!t||t.site===-1?s[4]:'')];
  const file=f?'<div class="sy-glass sy-file-info"><div><span>文件大小</span><b>'+fileSizeLabel(f.size)+'</b></div>'+
    '<div><span>文件名</span><strong>'+esc(f.name||'未知')+'</strong></div></div>':'';
  panel('歌曲信息','<div class="sy-albumtop">'+pic(id)+txt(s[0],s[1])+'</div><p class="sy-caption">'+
    esc(info.filter(Boolean).join(' · '))+'</p>'+file);
}
let removalSerial=0,pendingFileRemoval=null,fileBatch=null;
const removableFile=f=>!!(f?.token&&f.name&&f.size>0);
function sameFile(f){
  const now=diskTrack(f.track);
  return !!now&&now.token===f.token&&now.name===f.name&&now.size===f.size;
}
function localRemovalDialog(){
  const {track,tracks,disk}=removal;
  const files=removal.files??=(tracks||[track]).map(track=>({track,...diskTrack(track)}));
  const available=files.every(removableFile);
  const copies=files.filter(f=>f.online).length;
  const note=disk?((copies<files.length?'本机文件将永久删除，对应的收藏、歌单和播放队列记录也会移除。':'')+
    (copies?'下载的歌曲只删除下载副本，保留在线记录。':'')+'删除后无法在拾音中恢复。'+(files.length>1?'系统可能分批请求确认。':'')):
    '只从本地音乐列表移除，保留手机文件、收藏和歌单。可在「已移除的歌曲」中恢复。';
  const title=tracks?'已选 '+files.length+' 首歌曲':songs[track][0];
  const details=tracks?files.slice(0,3).map(f=>songs[f.track][0]).join('、')+(files.length>3?'…':''):files[0].name||'';
  const bytes=files.every(f=>f.size>0)?files.reduce((sum,f)=>sum+f.size,0):null;
  panel('从本地音乐中删除','<p class="sy-delete-note">'+esc(title)+'</p>'+
    '<p class="sy-caption sy-file-name">'+esc(details)+' · '+fileSizeLabel(bytes)+'</p>'+
    (available?tag('includeFile',icon(disk?'CircleCheck':'Circle')+'连同手机文件一起删除','sy-file-choice'):
      '<p class="sy-caption">缺少文件信息，仅可移出列表。请重新扫描后再试。</p>')+
    '<p class="sy-caption'+(disk?' sy-warn':'')+'">'+note+'</p>'+
    '<div class="sy-source-pair">'+tag('close','取消','sy-glass')+tag('deleteEntry',disk?'永久删除':'仅移出列表','sy-glass')+'</div>');
  $('[data-a=includeFile]')?.setAttribute('aria-pressed',String(disk));
}
function removeSelectedFiles(job){
  close();
  if(pendingFileRemoval||fileBatch){notify('请先完成上一次删除');return}
  if(!job.disk||!job.files?.length||!job.files.every(f=>removableFile(f)&&sameFile(f))){
    notify('文件信息已变化，请重新扫描');return;
  }
  fileBatch={files:job.files,at:0,individual:false};
  endSelection();
  submitFileBatch();
}
function submitFileBatch(){
  const {files,at,individual}=fileBatch;
  const entries=files.slice(at,at+(individual?1:200));
  const ticket=++removalSerial;
  pendingFileRemoval={ticket,entries};
  if(!entries.every(sameFile)){window.fileRemovalResult(ticket,'changed');return}
  const f=entries[0];
  try{
    if(entries.length===1)ShiYin.deleteAudioFile(ticket,f.token,f.name,f.size);
    else ShiYin.deleteAudioFiles(ticket,JSON.stringify(entries.map(({token,name,size})=>({token,name,size}))));
  }
  catch{window.fileRemovalResult(ticket,'failed')}
}
window.fileRemovalResult=(ticket,state)=>{
  const job=pendingFileRemoval;
  if(!job||job.ticket!==ticket||!fileBatch)return;
  pendingFileRemoval=null;
  if(state==='individual'&&job.entries.length>1){
    fileBatch.individual=true;submitFileBatch();return;
  }
  if(state==='done'){
    const confirmed=job.entries.filter(sameFile);
    if(confirmed.length)applyDeletedFiles(confirmed);
    fileBatch.at+=confirmed.length;
    if(confirmed.length!==job.entries.length)state='changed';
  }
  if(state!=='done'){
    const msg={cancel:'已取消删除',busy:'另一个文件正在处理',changed:'文件已变化，请重新扫描后再试',
      denied:'未获得删除权限，文件已保留',invalid:'文件不可用，请重新扫描'};
    notify((fileBatch.at?'已删除 '+fileBatch.at+' 首。':'')+(msg[state]||'删除失败，请检查文件和权限'));
    fileBatch=null;return;
  }
  if(fileBatch.at<fileBatch.files.length){submitFileBatch();return}
  notify(fileBatch.at>1?'已删除 '+fileBatch.at+' 个音频文件':'已删除音频文件');
  fileBatch=null;
};
function applyDeletedFiles(files){
  const gone=new Set(),localIds=new Set(files.map(f=>f.track));
  const forgetKeys=new Set(files.filter(f=>!f.online).map(f=>cloudTrackKey(null,f.track)));
  let edited=false;
  for(const p of connectedAccounts())for(const list of accountData[p.key].lists){
    if(!list.extra?.some(k=>forgetKeys.has(k)))continue;
    for(const field of ['extra','manual','removed'])if(list[field])list[field]=list[field].filter(k=>!forgetKeys.has(k));
    edited=true;
  }
  if(edited)persistAccounts(accountData);
  const active=localIds.has(idx);
  if(active){
    if(playing)accountPlayback();
    stopMusic();playing=false;elapsed=0;activeSource=manualSource=-1;
    updatePlay();P.classList.remove('sy-connecting');
  }
  for(const {track:id,online} of files){
    const t=nativeSongs.get(id);
    removedLocal.delete(id);
    forgetLocalMedia(id,t);
    if(online){
      delete t.download;downloads.delete(id);songs[id][4]='在线';
      continue;
    }
    gone.add(id);
    if(t){nativeSongs.delete(id);idsByKey.delete('-1:'+t.id)}
    localFiles.delete(id);fileTokens.delete(id);embeddedCovers.delete(id);
    localLyrics.delete(id);lyricShifts.delete(id);plainLyrics.delete(id);lyricChecks.delete(id);
    liked.delete(id);
    if(daily===id)daily=-1;
  }
  const keep=id=>!gone.has(id);
  recent=recent.filter(keep);queue=queue.filter(keep);searchedSongs=searchedSongs.filter(keep);
  for(const [key,order] of manualOrders)if(key!=='shelf'){
    manualOrders.set(key,order.filter(id=>key===-2?!localIds.has(id):keep(id)));
  }
  for(const list of lists){list[2]=list[2].filter(keep);list[1]=list[2][0]??-1}
  if(gone.has(idx)){
    if(opened)togglePlayer(false);
    idx=-1;syncControls(true);paint();
  }else if(active)updatePlay();
  // Keep other session IDs stable. storePlayer compacts persisted references.
  for(const id of gone){songs[id]=null;counts[id]=0}
  catalogDirty=true;
  planNext();drawPage(false);refreshCacheLabel();
  if(stackOpen)fillStack();
  storePlayer();
}
