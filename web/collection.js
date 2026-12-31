let haptic=1,sortBy={},searchedSongs=[],listening={total:0,days:{},artists:{},tracks:{}},checkpoint=0;
const haptics=['关闭','低','中','高'];
// Retain the stored IDs for artist and play count. Old sorts 2 and 5 are retired.
const orders={0:'原始顺序',1:'最近加入',3:'歌手名称',4:'播放次数',6:'手动排序'};
const manualOrders=new Map();
function inManualOrder(ids,key){
  const rest=new Set(ids),saved=manualOrders.get(key)||[];
  return saved.filter(id=>rest.delete(id)).concat([...rest]);
}
function forgetPosition(key,id){
  if(manualOrders.has(key))manualOrders.set(key,manualOrders.get(key).filter(i=>i!==id));
}
function pulse(n=haptic){
  try{if(n)ShiYin.tap(n)}catch{}
}
function hapticRow(){
  return `<div class="sy-line sy-haptic">${tag('touchSettings',icon('Vibrate')+'<strong>震动强度</strong>'+icon('ChevronRight'),'sy-touch-settings','打开系统声音与振动设置')}<div role="group" aria-label="震动强度">${haptics.map((t,i)=>`<button data-a="pulse:${i}" aria-pressed="${i===haptic}">${t}</button>`).join('')}</div></div>`;
}
function updateHaptic(n){
  haptic=n;
  $$('.sy-haptic [role=group] button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a==='pulse:'+n));
  storePlayer();
}
function ordered(list,id){
  const order=sortBy[id]||0;
  const ids=order===6?inManualOrder(list[2],id):[...list[2]];
  if(order===1)ids.reverse();
  if(order===3)ids.sort((a,b)=>songs[a][1].localeCompare(songs[b][1],'zh-Hans-CN',{numeric:true}));
  if(order===4)ids.sort((a,b)=>counts[b]-counts[a]);
  return [list[0],list[1],ids,...list.slice(3)];
}
function orderedShelves(){
  const result=lists.map((l,i)=>[l,i]);
  if(sortBy.shelf===6)return inManualOrder(result.map(pair=>pair[1]),'shelf').map(i=>result[i]);
  if(sortBy.shelf===1)result.reverse();
  if(sortBy.shelf===2)result.sort(([a],[b])=>a[0].localeCompare(b[0],'zh-Hans-CN',{numeric:true}));
  if(sortBy.shelf===3)result.sort(([a],[b])=>b[2].length-a[2].length);
  return result;
}
function shelfMenu(){
  panel('歌单排序',['原始顺序','最新创建','歌单名称','歌曲数量'].map((name,i)=>item('shelfOrder:'+i,['ListMusic','History','Music2','AudioLines'][i],name,(sortBy.shelf||0)===i)).join('')+
    (lists.length>1?item('manual:shelf','ArrowDownUp','手动排序',sortBy.shelf===6):''));
}
function sortMenu(){
  const images={0:'ListMusic',1:'History',3:'UserRound',4:'AudioLines',6:'ArrowDownUp'};
  panel('歌曲排序',Object.keys(orders).map(Number).map(i=>item(i===6?'manual:songs':'order:'+i,images[i],orders[i],(sortBy[currentList]||0)===i)).join(''));
}
function remember(id){
  const q=query.trim();
  if(!q)return;
  historyItems=[q,...historyItems.filter(t=>t!==q)].slice(0,8);
  if(songs[id])searchedSongs=[id,...searchedSongs.filter(i=>i!==id)].slice(0,10);
  save();
}
function recordTime(seconds){
  if(!(seconds>0))return;
  const key=today(),track=songs[idx],artist=track[1],title=track[0]+' · '+artist;
  listening.total+=seconds;
  for(const [table,name] of [[listening.days,key],[listening.artists,artist],[listening.tracks,title]]){
    const k='$'+name;
    table[k]=(table[k]||0)+seconds;
  }
  if(displayActive()&&!modal.hidden&&$('.sy-journal')&&Math.floor(listening.total)!==Math.floor(listening.total-seconds))journal(true);
  checkpoint+=seconds;
  if(checkpoint>(displayActive()?30:60)){save();checkpoint=0}
}
function journal(update=false){
  const days=Array.from({length:7},(_,i)=>{
    const d=new Date();d.setDate(d.getDate()-6+i);
    const key=d.toLocaleDateString('sv-SE');
    return [i===6?'今天':(d.getMonth()+1)+'/'+d.getDate(),listening.days['$'+key]||0];
  });
  const favorite=table=>Object.entries(table).sort((a,b)=>b[1]-a[1])[0]?.[0]?.slice(1);
  const fav=favorite(listening.artists),song=favorite(listening.tracks),minutes=Math.floor(listening.total/60);
  const max=Math.max(1,...days.map(v=>v[1]));
  const sum=days.reduce((total,d)=>total+d[1],0);
  const duration=seconds=>seconds<60?Math.floor(seconds)+' 秒':Math.floor(seconds/60)+' 分钟';
  const bars=days.map(([date,n],i)=>`<div title="${date} · ${duration(n)}" aria-label="${date}听歌${duration(n)}"><i style="--bar:${n?Math.max(5,n/max*100):0}%;--n:${i}"></i><small>${date}</small></div>`).join('');
  const content=`<div class="sy-journal">
   <div class="sy-listened"><div>累计听歌</div><div><b>${minutes}</b> 分钟 <span>${Math.floor(listening.total%60)} 秒</span></div>
   <small>听过 ${Object.keys(listening.tracks).length} 首歌　·　相伴 ${Object.keys(listening.days).length} 天</small>
   <svg viewBox="0 0 160 128" aria-hidden="true">${Array.from({length:23},(_,i)=>`<path d="M-6 ${74+i*2.3} C40 ${126-i*4} 78 ${-50+i*6} 168 ${54+i*1.9}" fill="none" stroke="currentColor" stroke-width=".85"/>`).join('')}</svg></div>
   <div class="sy-week sy-glass"><div><b>近 7 天</b><small>${duration(sum)}</small></div><div class="sy-bars">${bars}</div></div>
   <div class="sy-highlights sy-glass"><div>${icon('Heart')}${txt(fav||'还没有听歌记录','最爱歌手')}</div>
   <div>${icon('Headphones')}${txt(song||'播放后自动记录','听得最久的歌')}</div></div>
   </div>`;
  if(update){
    const next=document.createElement('div');next.innerHTML=content;
    const old=$('.sy-journal');
    for(const selector of ['.sy-listened','.sy-highlights','.sy-week>div:first-child']){
      const dest=old.querySelector(selector),src=next.querySelector(selector);
      if(src.textContent!==dest.textContent)dest.replaceWith(src);
    }
    const bars=next.querySelectorAll('.sy-bars i');
    old.querySelectorAll('.sy-bars i').forEach((b,i)=>{b.style.cssText=bars[i].style.cssText;b.parentElement.title=bars[i].parentElement.title});
  }else panel('拾音记录',content);
}
let heldList,removal,songSelection=null,suppressHeldTap=false;
const selectionBar=document.createElement('div');
selectionBar.id='sy-selection';
selectionBar.className='sy-glass';
selectionBar.hidden=true;
selectionBar.innerHTML=tag('cancelSelection','取消')+'<strong aria-live="polite"></strong>'+
  tag('selectAll','全选')+'<div class="sy-batch">'+
  tag('likeSelection',icon('Heart')+'我喜欢的')+tag('addSelection',icon('ListPlus')+'添加到歌单')+
  tag('deleteSelection',icon('Trash2')+'删除')+'</div>';
main.append(selectionBar);
function selectionRows(){
  if(page==='search')return currentRows.map(t=>registerTrack(t));
  return albumIds;
}
function selectableAlbum(){
  return !opened&&(page==='search'&&currentRows.length>0||page==='album'&&(currentList>=-4&&currentList<0||!!lists[currentList]));
}
// Keep the selection by song ID. Long lists discard their off-screen DOM.
function syncSelectedRows(root){
  for(const b of root.querySelectorAll('button[data-a^="song:"],button[data-a^="catalog:open-"]')){
    const id=b.dataset.a.startsWith('song:')?Number(b.dataset.a.slice(5)):songSelection?.rows[Number(b.dataset.a.slice(13))];
    if(songSelection)b.setAttribute('aria-pressed',String(songSelection.ids.has(id)));
    else b.removeAttribute('aria-pressed');
  }
}
function syncSelection(){
  selectionBar.hidden=!songSelection;
  P.classList.toggle('sy-selecting',!!songSelection);
  syncSelectedRows(body);
  if(!songSelection)return;
  const n=songSelection.ids.size;
  selectionBar.querySelector('strong').textContent='已选 '+n+' 首';
  selectionBar.querySelector('[data-a=selectAll]').textContent=n===songSelection.rows.length?'全不选':'全选';
  selectionBar.querySelector('[data-a=deleteSelection]').hidden=page==='search'||currentList===-3;
  for(const b of selectionBar.querySelectorAll('.sy-batch button'))b.disabled=!n;
}
function startSelection(id){
  if(!selectableAlbum()||songSelection)return;
  const selectedRows=selectionRows();
  if(!selectedRows.includes(id))return;
  if(page==='search')$('#sy-search')?.blur();
  if(pendingFileRemoval||fileBatch){notify('请先完成文件删除');return}
  close();stopWarming();
  songSelection={index:currentList,list:lists[currentList],rows:selectedRows,ids:new Set([id])};
  syncSelection();
}
function endSelection(){
  if(!songSelection)return;
  if(removal?.selection===songSelection)removal=null;
  songSelection=null;syncSelection();refreshWarm();
  if(page==='search'&&batchPage)updateSearch();
}
function toggleSongSelection(id){
  if(!songSelection)return;
  const {ids}=songSelection;
  if(!ids.delete(id))ids.add(id);
  syncSelection();
}
function selectAllSongs(){
  if(!songSelection)return;
  songSelection.ids=songSelection.ids.size===songSelection.rows.length?new Set():new Set(songSelection.rows);
  syncSelection();
}
function selectedSongs(){
  return songSelection?songSelection.rows.filter(i=>songSelection.ids.has(i)):[selected];
}
function likeSelection(){
  const n=liked.size;
  for(const id of selectedSongs())liked.add(id);
  endSelection();refreshPlaylistScope();storePlayer();drawPage(false);updatePlay();
  notify(liked.size>n?'已加入我喜欢的 '+(liked.size-n)+' 首':'已在我喜欢的中');
}
function confirmSelectedSongs(){
  if(!songSelection?.ids.size||!selectableAlbum())return;
  const {ids,index,list}=songSelection;
  if(index!==currentList||list!==lists[index])return;
  const selectedIds=albumIds.filter(id=>ids.has(id));
  if(!selectedIds.length)return;
  if(index===-4)return confirmCloudTracks(selectedIds);
  const local=index===-2;
  removal={selection:songSelection,tracks:selectedIds,local,disk:false};
  if(local){localRemovalDialog();return}
  const name=index===-1?'我喜欢的':list[0];
  panel('移出歌单','<p class="sy-delete-note">从「'+esc(name)+'」移除选中的 '+selectedIds.length+' 首歌曲？</p>'+
    '<p class="sy-caption">只修改当前歌单，其他歌单和本地文件都会保留。</p>'+
    '<div class="sy-source-pair">'+tag('close','取消','sy-glass')+tag('deleteEntry','确认移除','sy-glass')+'</div>');
}
function deleteSelectedSongs(job){
  const {selection,tracks,disk}=job;
  const {index,list}=selection;
  if(songSelection!==selection||!selectableAlbum()||currentList!==index||lists[index]!==list){close();return}
  if(disk&&index===-2){removeSelectedFiles(job);return}
  const ids=new Set(tracks);
  if(index===-2)for(const id of ids)removedLocal.add(id);
  else if(index===-1)for(const id of ids)liked.delete(id);
  else{
    list[2]=list[2].filter(id=>!ids.has(id));
    list[1]=list[2][0]??-1;
  }
  if(manualOrders.has(index))manualOrders.set(index,manualOrders.get(index).filter(id=>!ids.has(id)));
  if(index!==-2)refreshPlaylistScope();
  close();endSelection();drawPage(false);
  if(index===-1)updatePlay();
  if(storePlayer())notify('已移除 '+ids.size+' 首歌曲');
}
function stopHold(){
  clearTimeout(heldList?.timer);
  heldList=null;
}
function shelfButton(e){
  if(page==='search'&&!opened)return e.target.closest('#sy-results button[data-a^="catalog:open-"]');
  if(selectableAlbum())return e.target.closest('.sy-album-tracks button[data-a^="song:"]');
  return e.target.closest('.sy-list button[data-a^="list:"],.sy-albums button[data-a^="list:"]');
}
function holdMenu(button){
  if(!modal.hidden||!button.isConnected||opened)return;
  const search=button.dataset.a.startsWith('catalog:open-');
  const index=search?selectionRows()[Number(button.dataset.a.slice(13))]:Number(button.dataset.a.slice(5));
  if(search||button.dataset.a.startsWith('song:')){
    suppressHeldTap=true;
    if(!songSelection){pulse();startSelection(index)}
    return;
  }
  if(!lists[index])return;
  pulse();
  confirmRemoval(index);
}
P.addEventListener('pointerdown',e=>{
  stopHold();
  if(e.isPrimary)suppressHeldTap=false;
  const button=shelfButton(e);
  if(songSelection||!button||!e.isPrimary||e.button!==0)return;
  heldList={x:e.clientX,y:e.clientY,timer:setTimeout(()=>{stopHold();holdMenu(button)},520)};
});
P.addEventListener('pointermove',e=>{
  if(heldList&&Math.hypot(e.clientX-heldList.x,e.clientY-heldList.y)>10)stopHold();
});
for(const event of ['pointerup','pointercancel','scroll'])P.addEventListener(event,stopHold,true);
window.addEventListener('blur',stopHold);
P.addEventListener('contextmenu',e=>{
  const button=shelfButton(e);if(!button)return;
  e.preventDefault();stopHold();
  if(!songSelection)holdMenu(button);
});
// WebView can dispatch a click after the long press, even after the menu
// gesture was consumed. Only swallow the release of that same gesture.
P.addEventListener('click',e=>{
  if(suppressHeldTap&&e.target.closest('.sy-album-tracks,#sy-results')&&e.detail!==0){
    suppressHeldTap=false;e.preventDefault();e.stopImmediatePropagation();
  }
},true);
function confirmRemoval(index,track){
  if(index===-2&&localTracks().includes(track)){
    removal={local:true,track,disk:false};
    localRemovalDialog();
    return;
  }
  const list=lists[index];
  if(!list||(track!==undefined&&!list[2].includes(track)))return;
  removal={list,track};
  const title=track===undefined?'删除歌单':'从歌单中删除';
  const message=track===undefined?'确定删除「'+list[0]+'」和其中的 '+list[2].length+' 条歌单记录吗？':
    '确定从「'+list[0]+'」中删除「'+songs[track][0]+'」吗？';
  panel(title,'<p class="sy-delete-note">'+esc(message)+'</p><p class="sy-caption">其他歌单、收藏和本地文件都会保留。</p>'+
    '<div class="sy-source-pair">'+tag('close','取消','sy-glass')+tag('deleteEntry','确认删除','sy-glass')+'</div>');
}
function deleteEntry(){
  if(!removal)return;
  if(removal.selection){const job=removal;removal=null;deleteSelectedSongs(job);return}
  const job=removal,{list,track,local,disk}=job,index=lists.indexOf(list);removal=null;
  if(local&&disk){removeSelectedFiles(job);return}
  if(local){
    removedLocal.add(track);forgetPosition(-2,track);
  }else if(index<0){close();return}
  else if(track===undefined){
    lists.splice(index,1);
    if(manualOrders.has('shelf'))manualOrders.set('shelf',manualOrders.get('shelf').filter(i=>i!==index).map(i=>i>index?i-1:i));
    for(let i=index;i<lists.length;i++){
      if(manualOrders.has(i+1))manualOrders.set(i,manualOrders.get(i+1));
      else manualOrders.delete(i);
      if(sortBy[i+1]===undefined)delete sortBy[i];
      else sortBy[i]=sortBy[i+1];
    }
    delete sortBy[lists.length];
    manualOrders.delete(lists.length);
    if(currentList>index)currentList--;
    else if(currentList===index)currentList=0;
  }else{
    forgetPosition(index,track);
    list[2]=list[2].filter(i=>i!==track);
    list[1]=list[2][0]??-1;
  }
  if(!local)refreshPlaylistScope();
  close();drawPage(false);
  if(storePlayer())notify(local?'已从本地音乐移除':track===undefined?'歌单已删除':'已从歌单中删除');
}
function showRemovedLocal(){
  panel('已移除的歌曲',[...removedLocal].map(id=>tag('restoreLocal:'+id,txt(songs[id][0],songs[id][1])+'<small>恢复</small>','sy-item','恢复 '+songs[id][0])).join(''));
}
function restoreLocal(id){
  if(!removedLocal.delete(id))return;
  close();drawPage(false);
  if(storePlayer())notify('已恢复到本地音乐');
}
