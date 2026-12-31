const PAGE_SIZE=30;
function scopeSites(scope){
  if(scope==='all')return catalogSites();
  return catalogSites().filter(i=>String(i)===scope);
}
let searchSeq=0,searchTimer,searchScope='all',batchPage=0;
let results=new Map(),waiting=new Set(),currentRows=[],chosenOnline;
const failed=new Map(),nextPages=new Map();
// Reuse successful catalog pages when moving between 综合 and individual tabs.
// A different resolver must get its own result set, even for the same keyword.
const recentPages=new Map();
const pageKey=(site,n)=>JSON.stringify([sourceId(),query.trim(),site,n]);
let orderedHits=[],remainingSites=[],searchKey='',partialTimer;
const folded=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\s·]/g,'');
let suggesting=false;
function submitSearch(title){
  const input=$('#sy-search');
  if(page!=='search'||!input)return;
  if(title){input.value=title;searchScope='all'}
  query=input.value;remember();startSearch(true);input.blur();
}
function resetSearch(){
  suggesting=false;resetHints();
  clearTimeout(searchTimer);clearTimeout(partialTimer);partialTimer=null;searchSeq++;searchScope='all';searchKey='';
  waiting.clear();failed.clear();results.clear();currentRows=[];orderedHits=[];remainingSites=[];
  batchPage=0;nextPages.clear();chosenOnline=null;searchStart=0;
  refreshWarm();
  ShiYin.search(searchSeq,'',0,1);
}
function searchSourceActions(){
  if(!query.trim()||!batchPage&&!suggesting)return '';
  if(platformSearch())return tag('nav:sources','<span>平台播放</span>'+icon('ChevronDown'),'sy-source-picker');
  return tag('sourcePicker','<span>'+esc(sourceMode==='lx'?sourceLabel():lxFiles.length?'选择音源':'导入音源')+'</span>'+icon('ChevronDown'),'sy-source-picker')+
    ib('nav:sources','AudioLines','音源管理','sy-round');
}
function revealScope(position=0){
  const bar=$('.sy-filters'),button=bar?.querySelector('[aria-pressed=true]');
  if(!button)return;
  const left=button.offsetLeft,right=left+button.offsetWidth;
  bar.scrollLeft=Math.min(left,Math.max(position,right-bar.clientWidth));
}
function updateSearch(reset=false){
  if(songSelection)return;
  const box=$('#sy-results');if(page!=='search'||!box)return;
  const list=$('#sy-song-hits'),status=$('#sy-search-tail');
  if(!reset&&list&&status){
    if(!currentRows.every((t,i)=>t===orderedHits[i])){
      currentRows=[];list.innerHTML=orderedHits.map(onlineRow).join('');
    }else{
      const addition=orderedHits.slice(currentRows.length);
      if(addition.length)list.insertAdjacentHTML('beforeend',addition.map(onlineRow).join(''));
    }
    status.innerHTML=searchTail();
  }else{
    $('#sy-search-source').innerHTML=searchSourceActions();
    const position=$('.sy-filters')?.scrollLeft;
    box.innerHTML=resultView();revealScope(position);
  }
}
function startSearch(immediate){
  if(songSelection)endSelection();
  if(platformSearch()&&!catalogSites().includes(Number(searchScope)))searchScope=String(catalogSites()[0]);
  const term=query.trim(),key=sourceId()+'|'+searchScope+'|'+query.trim();
  if(immediate&&!suggesting&&key===searchKey&&batchPage>0&&(waiting.size||orderedHits.length))return;
  const scope=term?searchScope:'all';
  resetSearch();searchScope=scope;searchKey=key;
  body.scrollTop=0;
  suggesting=!!term&&!immediate&&catalogSites().length>0;
  remainingSites=suggesting&&!platformSearch()?audioSites.slice(0,3):scopeSites(scope);
  if(term)waiting=new Set(remainingSites);
  if(!term||!immediate)updateSearch(true);
  if(!term)return;
  const launch=()=>{
    if(!catalogSites().length){batchPage=1;updateSearch(true);return}
    requestBatch(remainingSites,1);
  };
  if(!suggesting)launch();else searchTimer=setTimeout(()=>fetchHints(searchSeq,term),190);
}
function requestBatch(targets,pageNo){
  if(page!=='search'||!query.trim()||pageNo<1||pageNo>4||!targets.length)return;
  clearTimeout(searchTimer);
  const seq=++searchSeq;
  const first=!batchPage;
  batchPage=pageNo;waiting=new Set(targets);
  for(const site of targets){nextPages.delete(site);failed.delete(site)}
  updateSearch(first);
  const missing=[];
  for(const site of targets){
    const cached=recentPages.get(pageKey(site,pageNo));
    if(!cached||Date.now()-cached.at>90000){missing.push(site);continue}
    queueMicrotask(()=>window.catalogDone(seq,site,pageNo,cached.items,cached.more,true));
  }
  if(missing.length)ShiYin.search(seq,query.trim(),missing.reduce((bits,i)=>bits|(1<<i),0),pageNo);
  for(const site of missing)if(site>=3)extraSearch(seq,site,query.trim(),pageNo);
  searchTimer=setTimeout(()=>{
    if(seq!==searchSeq||!waiting.size)return;
    for(const site of waiting)failed.set(site,pageNo);
    waiting.clear();finishBatch();
  },suggesting?4200:13500);
}
window.catalogDone=(seq,site,pageNo,items,more,cached=false)=>{
  if(seq!==searchSeq||page!=='search'||pageNo!==batchPage||!waiting.delete(site))return;
  if(!Array.isArray(items))failed.set(site,pageNo);
  else{
    if(!cached&&items.length){
      recentPages.set(pageKey(site,pageNo),{items,more,at:Date.now()});
      if(recentPages.size>36)recentPages.delete(recentPages.keys().next().value);
    }
    results.set(site,[...(results.get(site)||[]),...items]);
    if((more??(items.length>=PAGE_SIZE))&&pageNo<4)nextPages.set(site,pageNo+1);
  }
  if(!waiting.size)finishBatch();
  else if(items?.length&&!partialTimer){
    partialTimer=setTimeout(()=>{
      partialTimer=null;
      if(seq===searchSeq&&waiting.size)rankHits();
    },suggesting?85:240);
  }
};
function relevance(t,q,words){
  const title=folded(t.title),artist=folded(t.artist),both=title+artist;
  if(title===q||artist===q||both===q||artist+title===q)return 0;
  if(artist.split(/[、,&/，;；]/).includes(q)||title.split(/[（(【\[]/)[0]===q)return 1;
  if(title.startsWith(q)||artist.startsWith(q))return 2;
  if(title.includes(q)||artist.includes(q)||words.every(word=>both.includes(word)))return 3;
  return folded(t.album).includes(q)?4:5;
}
function rankHits(){
  if(suggesting){catalogHints();updateSearch(true);return}
  // Re-rank initial arrivals. Once scrolling starts, append later matches
  // without moving an existing row under the user's finger.
  const q=folded(query),words=query.trim().split(/\s+/).map(folded),ranked=[];
  for(const site of scopeSites(searchScope)){
    for(const t of results.get(site)||[]){
      const score=relevance(t,q,words);
      if(site===3&&score===5&&/[\u3400-\u9fff]/.test(q))continue;
      ranked.push({t,score});
    }
  }
  ranked.sort((a,b)=>a.score-b.score);
  const seen=new Set();
  const previous=batchPage>1||body.scrollTop>0?orderedHits:[];
  orderedHits=[];
  for(const t of previous.concat(ranked.map(r=>r.t))){
    const id=t.site+':'+t.id,signature=folded(t.title)+'|'+folded(t.artist);
    if(seen.has(id)||seen.has(signature))continue;
    seen.add(id);seen.add(signature);orderedHits.push(t);
  }
  updateSearch();
  refreshWarm();
}
function finishBatch(){
  clearTimeout(searchTimer);clearTimeout(partialTimer);partialTimer=null;
  rankHits();
  if(!suggesting&&nextPages.size)requestAnimationFrame(continueSearch);
}
function loadCatalogPage(pages){
  if(waiting.size||!pages.size)return;
  const n=Math.min(...pages.values());
  requestBatch([...pages.keys()].filter(site=>pages.get(site)===n),n);
}
function continueSearch(){
  if(songSelection)return;
  if(page!=='search'||opened||!displayActive()||suggesting||waiting.size||!nextPages.size)return;
  if(body.scrollHeight-body.scrollTop-body.clientHeight<650)loadCatalogPage(nextPages);
}
body.addEventListener('scroll',continueSearch,{passive:true});
function searchTail(){
  if(waiting.size)return '<div class="sy-wait" role="status">正在加载歌曲…</div>';
  if(failed.size)return tag('catalog:retry',icon('RefreshCw')+[...failed.keys()].map(i=>providers[i][0]).join('、')+' 暂时无法连接，点此重试','sy-retry');
  return orderedHits.length||nextPages.size?'':empty('没有搜到匹配的歌曲');
}
function resultView(){
  currentRows=[];
  let html='';
  if(!query.trim()){
    const shown=recentRefs.filter(r=>r.local===undefined&&catalogSites().includes(r.site));
    if(historyItems.length||shown.length)html+=group('最近搜索',ib('clear','Trash2','清空历史','sy-link'))+
      '<div class="sy-tags">'+historyItems.map((term,i)=>tag('term:'+i,esc(term))).join('')+'</div>';
    return html+group('曲目推荐',shown.length?link('catalog:shuffle','随机听','Shuffle'):'')+
      (shown.length?shown.map(onlineRow).join(''):empty('最近搜索过的 10 首歌会出现在这里'));
  }
  if(suggesting)return suggestionView();
  if(!batchPage)return '';
  if(!catalogSites().length)return empty(lxFiles.length?'音源已关闭，请选择音源或使用登录的音乐平台':'尚未导入音源，也可以选择登录的音乐平台')+
    tag('sourcePicker',lxFiles.length?'选择音源':'导入音源','sy-action')+tag('nav:sources','音源配置','sy-more-search');
  return searchPills()+'<div id="sy-song-hits">'+orderedHits.map(onlineRow).join('')+'</div><div id="sy-search-tail" aria-live="polite">'+searchTail()+'</div>';
}
P.addEventListener('compositionend',e=>{
  if(e.target.id==='sy-search'){query=e.target.value;startSearch(false)}
});
let recentRefs=[];
try{const a=JSON.parse(localStorage.getItem('shiyin.recentRefs'));if(Array.isArray(a))recentRefs=a.slice(0,10)}catch{}
function storeRecent(a){
  recentRefs=a;
  try{localStorage.setItem('shiyin.recentRefs',JSON.stringify(a))}catch{}
}
function addRecent(ref){
  const key=t=>t.local!==undefined?'local'+t.local:t.site+'/'+t.id;
  storeRecent([ref,...recentRefs.filter(r=>key(r)!==key(ref))].slice(0,10));
}
function searchPills(){
  const filters=catalogSites().map(i=>[String(i),providers[i][0]]);
  if(!platformSearch())filters.unshift(['all','综合']);
  return '<div class="sy-filters" role="group" aria-label="搜索平台">'+filters
    .map(([id,name])=>'<button data-a="catalog:scope-'+id+'" aria-label="'+esc(name)+'" aria-pressed="'+(id===searchScope)+'">'+esc(name.replace('网易云音乐','网易云'))+'</button>').join('')+'</div>';
}
function songTile(t){
  const hue=(Number(t.site)*51+String(t.title).charCodeAt(0)*23)%360;
  return '<span class="sy-network-art" style="--disc:'+hue+'">'+icon('Music2')+
    (t.cover?'<img loading="lazy" referrerpolicy="no-referrer" alt="" src="'+esc(artUrl(t.cover))+'">':'')+'</span>';
}
P.addEventListener('error',e=>{if(e.target.matches?.('.sy-network-art img'))e.target.remove()},true);
function onlineRow(track){
  const n=currentRows.push(track)-1,source=providers[track.site][0];
  const id=idsByKey.get(track.site+':'+track.id);
  const desc=[track.artist,query.trim()&&source,track.album].filter(Boolean).join(' · ');
  const time=track.time>0?'<span class="sy-time-tag">'+format(track.time)+'</span>':'';
  return '<div class="sy-row">'+tag('catalog:open-'+n,songTile(track)+txt(track.title,desc)+time,'','播放 '+track.title)+
    (supportsDownload(track)?tag('catalog:download-'+n,downloadIcon(id),'sy-download',
      (downloads.has(id)?'已下载 ':pendingDownloads.has(id)?'下载中 ':'下载 ')+track.title):'')+
    ib('catalog:info-'+n,'Ellipsis','歌曲操作 · '+track.title)+'</div>';
}
function catalogAction(value){
  const [action,arg]=value.split('-');
  if(action==='scope'){if(scopeSites(arg).length){searchScope=arg;startSearch(true)}return}
  if(action==='retry'){loadCatalogPage(failed);return}
  const t=action==='shuffle'?currentRows[Math.floor(Math.random()*currentRows.length)]:arg==='chosen'?chosenOnline:currentRows[Number(arg)];
  if(!t)return;
  if(action==='download'){beginDownload(registerTrack(t));return}
  if(action==='info'){
    chosenOnline=t;
    selected=registerTrack(t);
    panel('歌曲信息','<div class="sy-mini-info">'+songTile(t)+txt(t.title,[t.artist,t.album].filter(Boolean).join(' · '))+'</div>'+
      
      downloadItem(selected)+
      item('heart:'+selected,'Heart',liked.has(selected)?'取消收藏':'加入我喜欢的')+
      item('add','ListPlus','添加到歌单')+
      item('multi:'+selected,'CircleCheck','多选歌曲')+
      (t.artist?item('catalog:artist-chosen','UserRound','搜索歌手',t.artist.slice(0,20)):''),true);
    return;
  }
  close();
  if(action==='artist'){
    query=t.artist.slice(0,60);searchScope='all';remember();drawPage();startSearch(true);return;
  }
  if(action==='open'||action==='shuffle'){
    queueOrigin='search';
    const first=registerTrack(t);
    queue=[...new Set(currentRows.map(row=>registerTrack(row)))];
    if(!queue.includes(first))queue.unshift(first);
    if(action==='shuffle')repeat=1;
    remember();addRecent(t);
    $('#sy-search')?.blur();
    choose(first,true);
    togglePlayer(true);
    return;
  }

}
