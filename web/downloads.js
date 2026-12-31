// Downloads are only available with an enabled user import.
function supportsDownload(t){
  return !!t?.id&&searchSites().includes(t.site);
}
const pendingDownloads=new Map(),downloadLevels=new Map();
let transfer=null,downloadSerial=0,downloadChoice=null;
// A transfer already writing its file can finish. Unresolved jobs must never
// start under a different provider after a switch.
function cancelPendingResolutions(){
  folderTrack=downloadChoice=null;
  const before=pendingDownloads.size;
  if(!transfer?.writing)transfer=null;
  for(const id of pendingDownloads.keys())if(id!==transfer?.id){
    pendingDownloads.delete(id);downloadLevels.delete(id);
  }
  refreshDownloadButton();
  return before-pendingDownloads.size;
}
function downloadIcon(id){
  return downloads.has(id)?icon('Check'):pendingDownloads.get(id)||icon('Download');
}
function downloadItem(id){
  const t=nativeSongs.get(id);
  if(!t||t.site<0)return '';
  return item('download:'+id,t.download?'CircleCheck':'Download',t.download?'已下载':'下载',
    pendingDownloads.get(id)||t.download?.folder);
}
function refreshPlayerDownload(){
  const btn=$('#sy-player [data-a=download]');
  if(btn){
    const local=nativeSongs.get(idx)?.site===-1||localFiles.has(idx);
    const status=local?'本地':downloads.has(idx)?'已下载':pendingDownloads.get(idx)||'下载';
    if(btn.getAttribute('aria-label')===status&&btn.querySelector('.sy-get').hasChildNodes())return;
    btn.setAttribute('aria-label',status);
    btn.querySelector('.sy-get').innerHTML=status==='已下载'?icon('Check'):esc(status);
  }
}
// Auto-extended searches can have hundreds of buttons. Only a change to
// the download queue needs to refresh them, not every player update.
function refreshDownloadButton(){
  refreshPlayerDownload();
  for(const b of $$('.sy-download')){
    const row=currentRows[Number(b.dataset.a.split('-')[1])];
    if(!row)continue;
    const id=idsByKey.get(row.site+':'+row.id);
    b.innerHTML=downloadIcon(id);
    b.setAttribute('aria-label',(downloads.has(id)?'已下载 ':pendingDownloads.has(id)?'下载中 ':'下载 ')+row.title);
  }
}
function beginDownload(id){
  const t=nativeSongs.get(id);if(!t)return;
  close();$('#sy-search')?.blur();
  if(t.download){notify('已保存到 '+t.download.folder+' · '+t.download.file);return}
  if(pendingDownloads.has(id)){notify('下载任务 · '+pendingDownloads.get(id));return}
  if(sourceMode==='off'){sourcePicker();return}
  if(!supportsDownload(t)){notify('当前音源未提供这首歌的直接下载');return}
  downloadChoice={id,allowLower:true};
  const levels=[[0,'标准','128 kbps'],[1,'高清','320 kbps'],[2,'无损','FLAC']];
  if(t.site===0&&sourceMode==='lx')levels.push([3,'高解析','Hi-Res']);
  panel('选择下载音质','<div class="sy-line">'+songTile(t)+txt(t.title,t.artist)+'</div>'+
    levels.map(([level,label,detail])=>item('downloadLevel:'+level,'Download',label,detail)).join('')+
    '<div class="sy-line">'+txt('允许降低音质','音质低于选择的档位时仍然保存')+toggle('lowerQuality','允许降低音质',downloadChoice.allowLower)+'</div>'+
    '<p class="sy-caption">点击音质开始下载，不影响播放音质。完成后显示文件的实际格式。</p>');
}
function queueDownload(level){
  const job=downloadChoice;downloadChoice=null;
  if(!job||!Number.isInteger(level)||level<0||level>4)return;
  close();enqueueDownload({...job,level});
}
function enqueueDownload(job){
  const {id}=job;
  const t=nativeSongs.get(id);
  if(!supportsDownload(t)||t.download||pendingDownloads.has(id))return;
  if(!targetDir&&!ShiYin.sharedMusic()){folderTrack=job;pickFolder();return}
  downloadLevels.set(id,job);
  pendingDownloads.set(id,'等待');
  if(transfer)notify('已加入下载队列');
  refreshDownloadButton();pumpDownloads();
}
async function pumpDownloads(){
  if(transfer||!pendingDownloads.size)return;
  const id=pendingDownloads.keys().next().value,t=nativeSongs.get(id);
  const token=++downloadSerial,{level,allowLower}=downloadLevels.get(id);
  transfer={id,token};pendingDownloads.set(id,'解析');
  refreshDownloadButton();notify('正在下载「'+t.title+'」');
  try{
    const {url}=await resolveSong(t,t.site,t.id,level,()=>transfer?.token===token,true);
    if(transfer?.token!==token)return;
    if(!url||typeof url!=='string')throw Error();
    transfer.writing=true;
    ShiYin.downloadTrack(token,JSON.stringify({key:t.site+':'+t.id,title:t.title,artist:t.artist,time:t.time,level,allowLower}),url);
  }catch{window.downloadEvent(token,'error','暂时无法获取完整音频，请更换音源重试')}
}
window.downloadEvent=(token,state,data)=>{
  if(token!==transfer?.token)return;
  const {id,lookup}=transfer,t=nativeSongs.get(id);
  if(state==='progress'){
    pendingDownloads.set(id,String(data));refreshDownloadButton();return;
  }
  pendingDownloads.delete(id);downloadLevels.delete(id);transfer=null;
  if(state==='done'){
    t.download=data;downloads.add(id);removedLocal.delete(id);catalogDirty=true;
    keepDownloadedLyrics(id,t);
    if(!playing||id!==idx)songs[id][4]='已下载';
    if(storePlayer())notify('下载完成 · '+(data.format||data.file.split('.').pop().toUpperCase())+' · '+data.folder);
    if(!opened&&modal.hidden&&['album','home','library','playlists','me'].includes(page))drawPage(false);
  }else{
    forgetLookup(lookup);
    notify(data||'下载失败，请重试');
  }
  refreshDownloadButton();
  setTimeout(pumpDownloads,900);
};
