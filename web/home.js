// Reserve the full scroll range immediately. Only nearby blocks need cover
// images and controls. Keep queue indices absolute even after a long fling.
const blockSize=24;
const rowObservers=new WeakMap();
function rows(ids,context='normal'){
  if(ids.length<=120||!window.IntersectionObserver)return rowChunk(ids,context);
  const current=context==='queue'?ids.indexOf(idx):albumStart;
  let html='';
  for(let start=0;start<ids.length;start+=blockSize){
    const end=Math.min(ids.length,start+blockSize);
    const initial=current>=start&&current<end?rowChunk(ids.slice(start,end),context,start):'';
    html+='<div class="sy-song-block" data-start="'+start+'" style="--count:'+(end-start)+'">'+initial+'</div>';
  }
  return html;
}
function watchRows(area,ids,context='normal'){
  rowObservers.get(area)?.disconnect();
  rowObservers.delete(area);
  const blocks=area.querySelectorAll('.sy-song-block');
  if(!blocks.length)return;
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!target.isConnected)continue;
      if(!isIntersecting){
        if(!target.contains(document.activeElement))target.replaceChildren();
      }else if(!target.firstChild){
        const start=Number(target.dataset.start);
        target.innerHTML=rowChunk(ids.slice(start,start+blockSize),context,start);
        if(area===body)observeCloudArt(target);
        if(songSelection&&area===body)syncSelectedRows(target);
      }
    }
  },{root:area,rootMargin:'1100px 0px'});
  rowObservers.set(area,observer);
  blocks.forEach(block=>observer.observe(block));
}
function welcome(){
  const count=localTracks().length;
  return '<div class="sy-welcome">'+
    '<span class="sy-hero-label">'+icon('Logo')+'每日一曲</span>'+
    '<div class="sy-disc" aria-hidden="true"><i>'+icon('Logo')+'</i></div>'+
    '<div class="sy-hero-title">'+(count?'从本地音乐开始':'听点什么？')+'</div>'+
    '<small>本地音乐 · '+count+' 首</small>'+
    tag(count?'list:-2':'nav:search',icon(count?'Play':'Search')+(count?'打开本地音乐':'搜索歌曲'),'sy-start')+'</div>';
}
// Store only two local calendar days. A repeated track counts once in its originating playlist.
const rotationKey='shiyin.rotation.v1';
const playsByDay=getState(rotationKey)||{};
function previousDay(){
  const now=new Date();now.setDate(now.getDate()-1);
  return now.toLocaleDateString('sv-SE');
}
function originOfList(i){
  if(i===-4&&cloudAlbum)return cloudOrigin(cloudAlbum.p,cloudAlbum.list);
  if(i<0)return i===-1?'liked':i===-3?'history':'local';
  if(!lists[i])return 'history';
  return lists[i][4]??='own:'+Date.now().toString(36)+'-'+i;
}
function cloudOrigin(p,list){return 'cloud:'+p.key+':'+accountData[p.key]?.id+':'+list.id}
function notePlaylistPlay(){
  if(!/^(own|cloud):/.test(queueOrigin))return;
  const t=nativeSongs.get(idx);
  const key=t?memberKey(t):'file:'+songs[idx].slice(0,3).join('|');
  const date=today(),prior=previousDay();
  for(const day of Object.keys(playsByDay))if(day!==date&&day!==prior)delete playsByDay[day];
  const ids=(playsByDay[date]??={})[queueOrigin]??=[];
  if(!ids.includes(key)){
    ids.push(key);
    try{localStorage.setItem(rotationKey,JSON.stringify(playsByDay))}catch{}
  }
}
function frequentLists(){
  const yesterday=playsByDay[previousDay()]||{};
  const local=orderedShelves().map(([l,i])=>({action:'list:'+i,title:l[0],art:pic(l[1]),key:originOfList(i)}));
  const cloud=linkedLists().map(({p,list},i)=>({action:'cloudList:'+i,title:list.title,art:shelfArt(p,list),key:cloudOrigin(p,list)}));
  const score=r=>yesterday[r.key]?.length||0;
  return [...local,...cloud].sort((a,b)=>score(b)-score(a)).slice(0,3);
}
let homeDateTimer;
function homeView(){
  const midnight=new Date();
  midnight.setHours(24,0,0,100);
  homeDateTimer=setTimeout(()=>{
    if(page==='home'&&displayActive()&&!opened)drawPage(false);
  },Math.max(100,midnight.getTime()-Date.now()));
  const header=heading(word,ib('nav:search','Search','搜索','sy-round sy-longsearch')+ib('settings','SlidersHorizontal','偏好设置','sy-round'));
  const frequent=frequentLists();
  const records=frequent.length?'<div class="sy-albums">'+frequent.map(r=>tag(r.action,r.art+'<b>'+esc(r.title)+'</b>')).join('')+'</div>':
    '<div class="sy-first-actions">'+tag('firstScan',icon('ScanLine')+txt('扫描本地音乐','过滤录音和铃声'),'sy-glass')+
    tag('import',icon('FolderInput')+txt('导入歌单','粘贴链接或选择文件'),'sy-glass')+'</div>';
  return header+'<div class="sy-highlights-home">'+dailyMarkup()+group(frequent.length?'常听歌单':'我的音乐',link('nav:library','音乐库'))+records+'</div>'+
    '<div class="sy-recent-home">'+group('最近播放',recent.length?link('recent','查看全部'):'')+
    (recent.length?rows(recent.slice(0,7)):tag('nav:search',icon('AudioLines')+'播放过的歌曲会出现在这里','sy-quiet'))+'</div>';
}
function notePlay(){
  if(counted||!songs[idx])return;
  notePlaylistPlay();
  counted=true;counts[idx]=(counts[idx]||0)+1;
  recent=[idx,...recent.filter(i=>i!==idx)].slice(0,200);
  if(displayActive()&&!opened){
    if(page==='home'){
      const area=$('.sy-recent-home');
      if(area)area.innerHTML=group('最近播放',link('recent','查看全部'))+rows(recent.slice(0,7));
    }else if(page==='album'&&(currentList===-3||sortBy[currentList]===4))drawPage(false);
  }
  save();
}
