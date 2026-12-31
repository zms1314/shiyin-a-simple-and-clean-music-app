const P=document.getElementById('sy-phone'), $=q=>P.querySelector(q), $$=q=>[...P.querySelectorAll(q)];
const player=$('#sy-player'),main=$('#sy-main'),body=$('#sy-body'),modal=$('#sy-modal'),sheet=$('#sy-sheet'),cover=$('#sy-cover'),lyrics=$('#sy-lyrics');
const songs=[],lists=[];
const providers=[['网易云音乐','wy','','Disc3'],['QQ 音乐','tx','','Music2'],['酷我音乐','kw','','AudioLines'],
  ['Audius','audius','','Radio'],['汽水音乐','qs','','Music2'],['文件歌单','file','','FileText'],
  ['酷狗音乐','kg','','Music2'],['咪咕音乐','mg','','Radio'],['哔哩哔哩','bili','','CirclePlay']];
const modes=['Repeat','Shuffle','Repeat1'],modeText=['列表循环','随机播放','单曲循环'];
let queue=[],idx=-1,elapsed=0,playing=false,tickAt=0,repeat=0,page='home',opened=false,currentList=0,isLyric=false,lastLyric=-1,toastTimer,activeSource=-1;
let liked=new Set(),recent=[],autoSwap=true,query='',historyItems=[],selected=-1;
let appVisible=true,conservePower=false,progressTimer=0,deferredArt=false;
const displayActive=()=>appVisible&&!document.hidden;
const theme={blur:28,glass:13,radius:23,pick:false};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const wide=matchMedia('(min-width:800px) and (min-aspect-ratio:6/5)');
const extras={
  Fidelity:'<path d="M1.8 12h2.8L7 6l4 13L14.4 4l3.1 12 2.1-4H22"/>',
  Styles:'<rect x="3" y="3" width="14" height="15" rx="4"/><path d="M8 21h9a4 4 0 0 0 4-4V8"/><circle cx="10" cy="10.5" r="3"/>',
  Logo:'<g stroke-width="3.1"><path d="M2 12v3M7 7v11M12 3v16M17 8v7M22 6v3"/></g>',
  Play:'<path fill="currentColor" stroke="none" d="M6 5.5Q6 2.7 8.65 4.1L20.2 10.6Q22.5 12 20.2 13.45L8.65 20Q6 21.35 6 18.55Z"/>',
  Pause:'<g fill="currentColor" stroke="none"><rect x="5" y="4" height="16" width="5" rx="1.8"/><rect x="14" y="4" height="16" width="5" rx="1.8"/></g>',
  Next:'<g fill="currentColor" stroke="none"><path d="M3.3 5.8Q3.3 3 5.85 4.55L16 10.6Q18.2 12 16 13.4L5.85 19.45Q3.3 21 3.3 18.2Z"/><rect x="17.2" y="4.15" width="3.6" height="15.7" rx="1.7"/></g>',
  Reception:'<path stroke="none" fill="currentColor" d="M1 17h3v5H1zm5-4h3v9H6zm5-4h3v13h-3zm5-4h3v17h-3z"/>',
  Battery:'<rect x="1" y="3" rx="3" width="24" height="12" stroke-width="1.3" opacity=".8"/><rect x="3" y="5" width="18" height="8" rx="1.4" fill="currentColor" stroke="none"/><path d="M27 7v4"/>'
};
extras.Prev='<g transform="translate(24,0) scale(-1,1)">'+extras.Next+'</g>';
function icon(k){return `<svg viewBox="0 0 ${k==='Battery'?'28 18':'24 24'}" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${extras[k]||icons[k]||''}</svg>`}
$$('[data-i]').forEach(e=>e.outerHTML=icon(e.dataset.i));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const tag=(a,text,c='',aria='')=>`<button type="button" class="${c}" data-a="${a}"${aria?' aria-label="'+esc(aria)+'"':''}>${text}</button>`;
const ib=(a,i,label,c='')=>tag(a,icon(i),c,label);
const pos=i=>nativePic(i);
const pic=(i,c='')=>`<span class="sy-pic sy-square ${c}" style="${pos(i)}" aria-hidden="true"></span>`;
const txt=(title,sub)=>`<span class="sy-txt"><strong>${esc(title)}</strong><small>${esc(sub)}</small></span>`;
const format=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
const word=`<div class="sy-word">${icon('Logo')}拾音</div>`;
const animate=(el,frames,dur=420)=>el.animate?.(frames,{duration:reduce.matches?1:dur,easing:'cubic-bezier(.21,.7,.22,1)'});
function popControl(button){
  if(reduce.matches||!button?.isConnected||!button.matches('.sy-round,.sy-haptic button,.sy-filters button,#sy-controls button,#sy-mini button:not(.sy-minilink),.sy-download'))return;
  button.animate?.([{scale:'.91'},{scale:'1.075',offset:.41},{scale:'.984',offset:.72},{scale:'1'}],
    {duration:340,easing:'cubic-bezier(.24,.6,.31,1)'});
}
let ambientKey='';
function paint(sampleFinished=false){
  if(!displayActive()){deferredArt=true;return}
  const url=(theme.pick||immersive)&&idx>=0?sampleUrl():'';
  const cached=colorCache.get(url);
  if(url&&!cached&&!sampleFinished)sampleArt(idx,url);
  else cancelSample();
  // Keep the previous theme while the next cover loads, avoiding a second full restyle.
  if(theme.pick&&pendingSample&&ambientKey)return;
  const hues=theme.pick&&cached,preset=presets[coverChoice];
  const key=hues?'tone:'+hues.join(':'):'preset:'+coverChoice;
  if(key===ambientKey)return;
  const day=!hues;
  if(!ambientKey||P.classList.contains('sy-day')!==day){
    P.classList.toggle('sy-day',day);ShiYin.lightBars(day);
  }
  ambientKey=key;
  const [h,mid,alt]=hues||[preset[3],preset[3],preset[3]+14];
  P.style.setProperty('--h',h);P.style.setProperty('--alt',alt);
  P.style.setProperty('--accent',day?`hsl(${h} 54% 34%)`:`hsl(${h-6} 94% 79%)`);
  const group=$('#sy-atmos'),layer=group.firstElementChild||document.createElement('div');
  layer.className='sy-ambient '+(day?'sy-preset':'sy-tinted');
  layer.style.background=day?gradient(coverChoice):
    `radial-gradient(ellipse 100% 58% at 92% 23%,hsl(${mid} 68% 47%/.54),transparent),
     radial-gradient(ellipse 92% 55% at -10% 54%,hsl(${alt} 65% 51%/.48),transparent),
     linear-gradient(170deg,hsl(${h} 48% 15%),hsl(${mid} 39% 21%) 43%,hsl(${h} 35% 8%) 94%)`;
  if(!layer.parentNode)group.append(layer);
}
function applyTheme(){
  P.style.setProperty('--blur',theme.blur+'px');P.style.setProperty('--glass',theme.glass/100);P.style.setProperty('--curve',theme.radius+'px');paint();
}
function notify(str){
  const n=$('#sy-notice');n.textContent=str;n.classList.add('sy-show');clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>n.classList.remove('sy-show'),1950);
}
function setIcon(btn,name,label){
  if(btn.dataset.icon===name&&btn.getAttribute('aria-label')===label)return;btn.dataset.icon=name;btn.innerHTML=icon(name);btn.setAttribute('aria-label',label);
}
function updatePlay(){
  if(!songs[idx])return;
  if(!displayActive()){syncControls();return}
  P.classList.toggle('sy-audible',playing);scheduleType();scheduleProgress();
  $$('[data-a=play]').forEach(b=>setIcon(b,playing?'Pause':'Play',playing?'暂停':'播放'));
  setIcon($('#sy-controls [data-a=mode]'),modes[repeat],modeText[repeat]);
  const likedNow=liked.has(idx),b=$('#sy-player [data-a=heart]');
  setIcon(b,'Heart',likedNow?'取消收藏':'收藏');b.classList.toggle('sy-liked',likedNow);b.setAttribute('aria-pressed',likedNow);
  const provider=songs[idx][4]==='已下载'||songs[idx][3]==='本地音乐'?'本地音乐':streamLabel(activeSource<0?nativeSongs.get(idx)?.site:activeSource);
  const device=$('.sy-device');
  if(device.dataset.provider!==provider){
    device.dataset.provider=provider;
    device.innerHTML=icon(provider==='本地音乐'?'Headphones':'AudioLines')+'<span>'+esc(provider)+'</span>'+icon('ChevronRight');
  }
  const qualityBadge=$('.sy-quality');if(qualityBadge)qualityBadge.textContent=(localFiles.has(idx)||nativeSongs.has(idx))?displayQuality(songs[idx][4]):soundLevels[quality][1];
  refreshPlayerDownload();
  $('#sy-controls [data-a=queue]').classList.toggle('sy-on',stackOpen);
  $('#sy-controls [data-a=queue]').setAttribute('aria-expanded',stackOpen);
  syncControls();
}
let waveBars=[],waveId=-1,passed=0,lastSecond=-1;
function wave(){
  waveId=idx;
  let out='',seed=idx*91+135;
  const rand=()=>((seed=(seed*16807)%2147483647)/2147483647);
  for(let i=0;i<87;i++){
    const x=i/86,env=.28+.46*Math.pow(Math.sin(x*16+idx*.5),2)+.25*Math.pow(Math.sin(x*35),2);
    const v=.086+env*(.22+.8*rand())*Math.pow(Math.sin(x*Math.PI),.19);
    out+=`<i style="height:${Math.round(v*94)}%;--bar-index:${i}"></i>`;
  }
  $('#sy-wave').innerHTML=out+'<span class="sy-cursor"></span>';waveBars=$$('#sy-wave i');passed=0;lastSecond=-1;
}
function progress(force=false){
  if(!songs[idx]||!displayActive())return;
  const t=songs[idx],pc=t[2]>0?clamp(elapsed/t[2]):0;
  if(!opened||force){
    const line=$('#sy-mini .sy-mini-progress');
    if(line)line.style.transform='scaleX('+pc+')';
  }
  if(!opened||(!force&&immersive))return;
  if(waveId!==idx)wave();
  const cursor=$('#sy-wave .sy-cursor');
  if(cursor){
    cursor.style.transitionDuration=force||!needsLyricsFrame()||reduce.matches||conservePower?'0s':'330ms';
    cursor.style.transform='translateX('+(pc*100)+'%)';
  }
  if(lastSecond!==Math.floor(elapsed)){
    lastSecond=Math.floor(elapsed);$('#sy-past').textContent=format(elapsed);
    $('#sy-seek').setAttribute('aria-valuetext',format(elapsed));
  }
  $('#sy-seek').value=elapsed;
  const limit=Math.round(pc*waveBars.length);
  if(passed!==limit)$('#sy-wave').style.setProperty('--wave-step',1/Math.max(1,limit-1));
  while(passed<limit)waveBars[passed++].classList.add('sy-passed');
  while(passed>limit)waveBars[--passed].classList.remove('sy-passed');
  if(opened&&(force||!playing))followLyrics(elapsed,force);
  if(force)scheduleType();
}

function mini(){
  const s=songs[idx];
  P.classList.remove('sy-nothing');$('#sy-mini').hidden=false;
  $('#sy-mini').innerHTML=tag('open',pic(idx)+txt(s[0],s[1]),'sy-minilink','打开播放页 · '+s[0])+
    (wide.matches?ib('prev','Prev','上一首'):'')+ib('play',playing?'Pause':'Play',playing?'暂停':'播放')+
    (wide.matches?ib('next','Next','下一首'):'')+ib('queue','ListMusic','播放队列')+
    '<i class="sy-mini-progress" aria-hidden="true"></i>';
}
function syncPlayerPanes(){
  cover.hidden=isLyric&&!wide.matches;
  lyrics.hidden=!isLyric&&!wide.matches;
  player.classList.toggle('sy-reading',cover.hidden);
  $('#sy-art-zone').inert=stackOpen&&!wide.matches;
  lyrics.inert=stackOpen;
}
function syncTabs(){
  const hidden=!wide.matches&&['search','album','playlists'].includes(page);
  $('#sy-tabs').hidden=hidden;
  P.classList.toggle('sy-no-tabs',hidden);
}
function layoutPlayer(){
  // Move the existing nodes without replacing the queue, track or lyric state.
  const info=$('.sy-info'),stack=$('#sy-stack');
  P.classList.toggle('sy-wide',wide.matches);
  if(wide.matches)stack.before(info,lyrics);
  else{
    $('#sy-desk').prepend(info);
    $('#sy-art-zone').append(lyrics);
  }
  cover.setAttribute('aria-label',wide.matches?'切换歌词和播放队列':'查看歌词');
  syncTabs();syncPlayerPanes();
  if(songs[idx]){
    mini();progress(true);
    if(stackOpen)requestAnimationFrame(revealCurrent);
  }
}
function art(direction=0){
  if(!displayActive()){deferredArt=true;return}
  if(nativeSongs.get(idx)?.synced)checkCloudArt(idx);
  loadLocalLyrics(idx);
  paint();
  const s=songs[idx],moving=direction&&opened&&!isLyric&&!stackOpen&&!immersive&&!reduce.matches;
  player.dataset.look=playerStyle;
  drawPoster(moving);
  if(playerStyle===1){
    // The transparent button stays interactive, but no card can animate over the poster.
    cover.replaceChildren();
  }else{
    const prev=cover.lastElementChild,el=document.createElement('div');
    el.className='sy-record-art';el.innerHTML=artwork(playerStyle,idx);
    if(moving&&prev){
      prev.getAnimations().forEach(a=>a.cancel());
      cover.replaceChildren(prev,el);
      animate(el,[{opacity:.16,transform:'translateX('+direction*22+'%) scale(.94)'},
        {opacity:1,transform:'translateX('+direction*-1.4+'%) scale(1.016)',offset:.7},
        {opacity:1,transform:'none'}],420);
      animate(prev,[{transform:'none'},{opacity:0,transform:'translateX('+direction*-18+'%) scale(.96)'}],280).onfinish=()=>prev.remove();
    }else cover.replaceChildren(el);
  }
  $('#sy-info-text').innerHTML=`<h1>${esc(s[0])}</h1><div><span class="sy-singer">${esc(s[1])}</span><span class="sy-quality">${displayQuality(s[4])}</span></div>`;
  if(moving)animate($('#sy-info-text'),[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}]);
  renderLines(s);
  syncPlayerPanes();
  $('#sy-seek').max=s[2];$('#sy-total').textContent=format(s[2]);
  mini();updatePlay();progress(true);if(stackOpen){fillStack();revealCurrent()}
}
function seek(t){
  elapsed=Math.max(0,Math.min(t,songs[idx][2]));tickAt=performance.now();
  if(playing){if(audioFile)audioFile.currentTime=elapsed;else startMusic()}
  if(audioFile?.next){
    if(audioFile.next.sent&&!audioFile.next.local&&songs[idx][2]-elapsed>stageWindow()+6)planNext();
    else prepareAhead(audioFile,elapsed);
  }
  manualUntil=0;progress(true);syncControls(true);save();
}
function setPlaying(next){
  if(!songs[idx])return;
  if(playing===next&&!next)return updatePlay();
  if(playing&&!next)accountPlayback();
  playing=next;tickAt=performance.now();
  if(playing){if(elapsed>=songs[idx][2]){elapsed=0;counted=false}startMusic()}else stopMusic();
  updatePlay();refreshWarm();save();
}
function accountPlayback(){
  const now=performance.now(),dt=Math.max(0,(now-tickAt)/1000);
  const head=audioFile?audioFile.currentTime:Math.min(songs[idx][2],elapsed+dt);
  recordTime(Math.max(0,Math.min(dt+.025,head-elapsed)));elapsed=head;tickAt=now;
}
function choose(i,start=playing,direction=1){
  if(!songs[i])return;
  if(playing)accountPlayback();
  idx=i;elapsed=0;activeSource=manualSource=-1;counted=false;
  // Start audio work before building the cover, wave and lyric DOM.
  setPlaying(start);art(direction);
  refreshPlayingRows();save();
}
function skip(by,auto=false){
  const count=queue.length;if(!count)return;
  const next=audioFile?.next;
  if(playing&&by===1&&next&&queue.includes(next.id)&&(auto||repeat!==2)){
    if(!auto&&next.armed)ShiYin.takeNext(audioFile.ticket,next.ticket);
    else choose(next.id,true,by);
    return;
  }
  let i=(queue.indexOf(idx)+count+by)%count;
  if(repeat===1&&count>1){
    const prepared=playing&&by===1&&audioFile?.ready?queue.indexOf(upcoming[0]):-1;
    i=prepared>=0?prepared:(queue.indexOf(idx)+1+Math.floor(Math.random()*(count-1)))%count;
  }
  if(auto&&repeat===2)i=queue.indexOf(idx);
  choose(queue[i],playing,by);
}
function scheduleProgress(){
  clearTimeout(progressTimer);
  if(!playing||!displayActive())return;
  const delay=!opened||immersive?1000:conservePower?600:330;
  progressTimer=setTimeout(()=>{
    if(!playing||!displayActive())return;
    accountPlayback();
    if(audioFile?.ready&&!audioFile.ticket)refreshUpcoming(audioFile,elapsed);
    if(!audioFile?.ticket&&elapsed>=songs[idx][2])skip(1,true);
    else{progress();scheduleProgress()}
  },delay);
}
$('#sy-seek').addEventListener('input',e=>seek(+e.target.value));

function togglePlayer(show){
  if(show&&!songs[idx])return;
  if(show&&songSelection)endSelection();
  if(!show&&opened&&page!=='search')drawPage(false);
  opened=show;
  if(!show)continueSearch();
  main.inert=show;player.inert=!show;player.classList.toggle('sy-open',show);
  if(show&&songs[idx])progress(true);
  if(!show&&songs[idx]){manualUntil=0;isLyric=false;hideStack(true);progress(true)}
  updatePlay();refreshWarm();save();
}
const tabs=[['home','Home','首页'],['library','Library','音乐库'],['me','UserRound','我的']];
const heading=(content,acts='')=>`<header class="sy-head">${content}${acts}</header>`;
const group=(title,act='')=>`<div class="sy-group"><h2>${title}</h2>${act}</div>`;
const link=(act,title,i='ChevronRight')=>tag(act,title+icon(i),'sy-link');
const toggle=(act,label,on)=>`<button aria-label="${label}" role="switch" aria-checked="${on}" class="sy-switch" data-a="${act}"></button>`;
const empty=t=>`<p class="sy-empty">${t}</p>`;
function rowStatus(id){
  return idx===id?icon('AudioLines'):`<span class="sy-time-tag">${format(songs[id][2])}</span>`;
}
function refreshPlayingRows(){
  if(!displayActive()||opened||page==='search')return;
  // Lists can contain thousands of tracks. Keep mounted rows, scroll and selection intact.
  for(const button of body.querySelectorAll('.sy-row button.sy-playing,.sy-row button[data-a="song:'+idx+'"]')){
    const id=Number(button.dataset.a.slice(5)),active=id===idx;
    if(!songs[id]||active===button.classList.contains('sy-playing'))continue;
    button.classList.toggle('sy-playing',active);
    button.lastElementChild.outerHTML=rowStatus(id);
  }
}
function rowChunk(ids,context='normal',offset=0){
  return ids.map((id,ix)=>{
    const s=songs[id],a=idx===id;if(!s)return '';
    return `<div class="sy-row">${tag('song:'+id,pic(id)+txt(s[0],s[1]+(context==='search'?' · '+s[3]:''))+rowStatus(id),a?'sy-playing':'')}${context==='queue'?ib('remove:'+(ix+offset),'X','移出队列'):ib('item:'+id,'Ellipsis','歌曲操作 · '+s[0])}</div>`
  }).join('');
}

function searchView(){
  return heading(ib('return','ChevronLeft','返回','sy-round')+'<h1>搜索</h1>',
    '<div id="sy-search-source">'+searchSourceActions()+'</div>')+
    `<div class="sy-input sy-search-box">${ib('searchText','Search','搜索输入内容','sy-search-submit')}<input id="sy-search" type="search" aria-label="搜索曲库" placeholder="搜索在线歌曲、歌手" enterkeyhint="search" value="${esc(query)}" autocomplete="off" maxlength="60"></div><div id="sy-results">${resultView()}</div>`;
}
function activeList(i){
  if(i===-4)return syncedAlbum();
  return ordered(i===-1?['我喜欢的',[...liked][0]??-1,[...liked],'个人收藏']:i===-2?['本地音乐',localTracks()[0]??-1,localTracks(),'本机曲库']:i===-3?['最近播放',recent[0]??-1,recent,'播放记录']:lists[i],i)
}
function libraryView(){
  const title=page==='playlists'?ib('return','ChevronLeft','返回','sy-round')+'<h1>歌单</h1>':'<h1>音乐库</h1>';
  return heading(title,ib('nav:search','Search','搜索','sy-round')+ib('create','Plus','新建歌单','sy-round'))+
   `<div class="sy-quick">${[-1,-2].map(i=>{const l=activeList(i);return tag('list:'+i,icon(i===-1?'Heart':'FolderOpen')+'<b>'+l[0]+'</b><small>'+l[2].length+' 首</small>')}).join('')}</div>`+
    group('我的歌单','<span class="sy-tools-row">'+link('shelf','排序','ArrowDownUp')+link('import','导入歌单','FolderInput')+'</span>')+
    foldShelves('mine',orderedShelves(),([l,i])=>'<div class="sy-row sy-list">'+
      tag('list:'+i,pic(l[1])+txt(l[0],l[2].length+' 首 · '+l[3]))+
      ib('removeList:'+i,'Ellipsis','删除歌单 · '+l[0])+'</div>')+syncedShelf();
}
function albumView(reset){
  const l=activeList(currentList);
  albumIds=l[2];
  // Overlap the first address lookup with construction of the list.
  if(reset&&albumIds.length&&!opened&&canWarm())refreshWarm(0);
  return heading(ib('return','ChevronLeft','返回','sy-round')+'<b>'+ (currentList===-2?'本地':'歌单')+'</b>',ib('nav:search','Search','搜索','sy-round'))+
    `<div class="sy-album-summary"><div class="sy-albumtop">${pic(l[1])}<div class="sy-txt"><strong>${esc(l[0])}</strong><small>${l[3]} · ${l[2].length} 首</small>${l[2].length?tag('feature:'+currentList,icon('Play')+'播放全部','sy-action'):''}</div></div>`+(currentList===-2?tag('scan',icon('ScanLine')+'扫描本地音乐','sy-action sy-scan-button'):'')+'</div>'+
    '<div class="sy-album-tracks">'+group('歌曲','<span class="sy-tools-row">'+(currentList===-4?syncAlbumActions():l[2].length>1?link('sort',orders[sortBy[currentList]]&&sortBy[currentList]?orders[sortBy[currentList]]:'排序','ArrowDownUp')+link('random','随机听','Shuffle'):'')+'</span>')+
    (l[2].length?rows(l[2]):empty(currentList===-2?'扫描手机，加入本地音乐':'歌单还是空的，去搜索喜欢的音乐吧'))+
    (currentList===-4&&cloudAlbum.list.removed?.length?tag('cloud:undo-songs','恢复已移除的 '+cloudAlbum.list.removed.length+' 首歌曲','sy-more-search'):'')+
    (currentList===-2&&removedLocal.size?tag('removedLocal','已移除的歌曲 · '+removedLocal.size,'sy-more-search'):'')+'</div>';
}

function drawPage(reset=true){
  clearTimeout(albumScrollTimer);clearTimeout(homeDateTimer);
  if(reset)albumStart=0;
  albumIds=[];
  const top=body.scrollTop,old=+P.dataset.section||0,tab=$('#sy-tabs');
  const base=tabParent(),active=tabs.findIndex(t=>t[0]===base);
  P.dataset.section=active;body.dataset.page=page;
  syncTabs();
  body.innerHTML='<div>'+({home:homeView,search:searchView,library:libraryView,playlists:libraryView,sources:sourcesView,album:()=>albumView(reset),me:meView,extra:moreView}[page])()+'</div>';
  if(page==='search')revealScope();
  body.scrollTop=reset?0:top;
  watchRows(body,albumIds);
  observeCloudArt();
  if(songSelection)syncSelection();
  if(page==='album')updateAlbumStart();
  refreshWarm();
  if(!reset)body.firstChild.style.animation='none';
  else if(old!==active)animate(body.firstChild,[{opacity:0,transform:'translateX('+(active>old?22:-22)+'px)'},{opacity:1,transform:'none'}],360);
  if(!songs[idx]){P.classList.add('sy-nothing');$('#sy-mini').hidden=true;}
  if(!tab.children.length)tab.innerHTML=tabs.map(([id,i,title])=>tag('nav:'+id,icon(i)+title)).join('');
  tab.style.setProperty('--offset',active*100+'%');
  [...tab.children].forEach((b,i)=>{if(i===active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
}
function nav(where,back=false){
  endSelection();
  if(!back){if(tabs.some(t=>t[0]===where))route=[];else route.push(page)}
  const resumeSearch=back&&where==='search'&&page==='sources';
  if(page==='search'||where==='search')resetSearch();
  if(where==='search'&&!resumeSearch)query='';
  close();opened=false;page=where;drawPage();togglePlayer(false);
  if(resumeSearch&&query.trim())startSearch(true);
}
function close(){
  resetSheetPull();
  cancelAccountTask();
  cancelOrdering();
  if(!modal.hidden){modal.hidden=true;candidates=[];phoneBatch=[];sheet.innerHTML='';player.inert=!opened;main.inert=opened;P.scrollTop=0;scheduleType()}
}
function panel(title,content,options=!modal.hidden&&modal.classList.contains('sy-options')){
  resetSheetPull();
  cancelOrdering();
  modal.classList.toggle('sy-options',options);
  $('#sy-notice').classList.remove('sy-show');
  main.inert=true;player.inert=true;modal.hidden=false;
  sheet.setAttribute('aria-label',title);
  sheet.innerHTML=`<div class="sy-shead"><h2>${esc(title)}</h2>${ib('close','X','关闭')}</div>${content}`;
  sheet.scrollTop=0;
  sheet.querySelector('[data-a=close]').focus({preventScroll:true});
}
function item(a,i,t,detail=''){
  return tag(a,icon(i)+esc(t)+(detail===true?'<span class="sy-mark">'+icon('Check')+'</span>':detail?'<small>'+esc(detail)+'</small>':''),'sy-item');
}
function showOptions(id){
  const local=page==='album'&&currentList===-2&&localTracks().includes(id);
  const remove=page==='album'&&currentList>=0&&lists[currentList]?.[2].includes(id);
  selected=id;panel(songs[id][0],downloadItem(id)+item('heart:'+id,'Heart',liked.has(id)?'取消收藏':'加入我喜欢的')+item('add','ListPlus','添加到歌单')+(id===idx?item('source','AudioLines','切换音源'):'')+item('details','Disc3','歌曲信息')+
    (selectableAlbum()?item('multi:'+id,'CircleCheck','多选歌曲'):'')+
    (page==='album'&&currentList===-4&&albumIds.includes(id)?item('cloud:drop-'+id,'Trash2','从拾音歌单移除'):
      local||remove?item('dropSong:'+id,'Trash2',local?'从本地音乐中删除':'从歌单中删除'):''),true);
}
function run(a,v,b){
  const n=Number(v);
  if(songSelection&&modal.hidden){
    if(a==='catalog'&&v.startsWith('open-'))toggleSongSelection(songSelection.rows[Number(v.slice(5))]);
    else if(a==='song'||a==='item')toggleSongSelection(n);
    else if(a==='likeSelection')likeSelection();
    else if(a==='addSelection')showLists();
    else if(a==='selectAll')selectAllSongs();
    else if(a==='cancelSelection'||a==='return')endSelection();
    else if(a==='deleteSelection')confirmSelectedSongs();
    return;
  }
  switch(a){
    case 'accounts':accountSheet();break;
    case 'account':accountAction(v);break;
    case 'cloudList':openSynced(n);break;
    case 'foldShelf':toggleShelf(v);break;
    case 'removeList':confirmRemoval(n);break;
    case 'cloud':cloudAction(v);break;
    case 'multi':startSelection(n);break;
    case 'localMedia':editLocalMedia(n);break;
    case 'pickMedia':pickLocalMedia(n);break;
    case 'resetMedia':resetLocalMedia(n);break;
    case 'pulse':updateHaptic(n);break;case 'catalog':catalogAction(v);break;
    case 'leave':leaveImmersive();break;
    case 'journal':journal();break;
    case 'shelf':shelfMenu();break;
    case 'shelfOrder':sortBy.shelf=n;close();drawPage(false);break;
    case 'sort':sortMenu();break;
    case 'manual':editOrdering(v==='shelf'?'shelf':currentList);break;
    case 'shiftUp':case 'shiftDown':shiftOrdered(b,a==='shiftUp'?-1:1);return;
    case 'finishOrder':saveOrdering();return;
    case 'removedLocal':showRemovedLocal();break;
    case 'restoreLocal':restoreLocal(n);break;
    case 'order':sortBy[currentList]=n;close();drawPage(false);break;
    case 'scan':scanPhone();break;
case 'pickFiles':manualFiles();break;
case 'phoneCheck':checkPhone(n,b);break;
case 'phoneAdd':addPhone();break;
case 'phonePage':phonePage=n;scanResults();break;
    case 'scanDir':ShiYin.scanTree();$('#sy-scan-dir').click();break;
    case 'scanFiles':$('#sy-scan-files').click();break;
    case 'checkFile':checkCandidate(n,b);break;
    case 'addFiles':addLocal();break;
    case 'nav': nav(v);break;
    case 'return':nav(route.pop()||'home',true);break;
    case 'firstScan':currentList=-2;nav('album');scanPhone();break;
    case 'daily':if(!songs[daily])return;queueOrigin='daily';queue=[...new Set([daily,...recent,...localTracks()])];choose(daily,true);break;
    case 'refresh':refreshDaily(true);break;
    case 'toList':selected=idx;showLists();break;
    case 'style':stylePicker();break;
    case 'look':changeLook(n);break;
    case 'quality':chooseQuality(false);break;
    case 'download':chooseQuality(true,v===undefined?idx:n);break;
    case 'downloadLevel':queueDownload(n);break;
    case 'lowerQuality':
      if(downloadChoice){downloadChoice.allowLower=!downloadChoice.allowLower;b.setAttribute('aria-checked',downloadChoice.allowLower)}
      break;
    case 'dropSong':confirmRemoval(currentList,n);break;
    case 'includeFile':if(removal?.local){removal.disk=!removal.disk;localRemovalDialog()}break;
    case 'deleteEntry':deleteEntry();break;
    case 'level':quality=n;if(playing)startMusic();updatePlay();refreshWarm();close();notify('已切换至'+soundLevels[n][0]);break;
    case 'covers':coverPicker();break;
    case 'default':coverChoice=n;theme.pick=false;applyTheme();if(songs[idx])art();coverPicker();break;
    case 'unstack':hideStack();break;
    case 'fromFile':$('#sy-file').click();break;
    case 'online':readOnline();break;
    case 'commitSrc':commitSource();break;
    case 'path':pathOptions();break;
    case 'folder':pickFolder();break;
    case 'systemPath':ShiYin.resetDestination();targetDir=null;close();drawPage(false);break;
    case 'mixAudio':
      mixAudio=!mixAudio;b.setAttribute('aria-checked',mixAudio);ShiYin.mixAudio(mixAudio);storePlayer();break;
    case 'lockControls':
      lockControls=!lockControls;b.setAttribute('aria-checked',lockControls);
      if(lockControls&&ShiYin.notificationStatus(compactCard)==='ask')ShiYin.notificationSettings(compactCard);
      syncControls(true);storePlayer();window.refreshDeviceOptions();break;
    case 'cardMenu':cardMenu();break;
    case 'card':
      compactCard=!!n;close();window.refreshDeviceOptions();storePlayer();
      if(lockControls&&ShiYin.notificationStatus(compactCard)==='ask')ShiYin.notificationSettings(compactCard);
      syncControls(true);break;
    case 'notifySettings':close();ShiYin.notificationSettings(compactCard);break;
    case 'notice':ShiYin.showNotice();break;
    case 'touchSettings':ShiYin.touchSettings();break;
    case 'reverseBar':
      reverseBar=!reverseBar;b.setAttribute('aria-checked',reverseBar);
      b.closest('.sy-line').querySelector('small').textContent=swipeHint();storePlayer();break;
    case 'gapless':
      gapless=!gapless;b.setAttribute('aria-checked',gapless);planNext();storePlayer();break;
    case 'cache':
      cacheActive=!cacheActive;b.setAttribute('aria-checked',cacheActive);cacheChanged();refreshCacheLabel();planNext();storePlayer();break;
    case 'erase':askClean();break;
    case 'emptyCache':clearBuffer();close();refreshCacheLabel();notify('已清除应用缓存');break;
    case 'typeset':lyricSettings();break;
    case 'pigment':stylePrefs.tint=n;applyType();break;
    case 'lyricMotion':
      if(lyricModes[n]){stylePrefs.motion=n;applyType();previewMotion();refreshLyricStyle()}
      break;
    case 'shiftLyric':adjustLyrics(n);break;
    case 'originalType':stylePrefs={tint:0,size:22,motion:0};applyType();previewMotion();refreshLyricStyle();break;
    case 'newlist':pendingTrack=selectedSongs();run('create');break;
    case 'makeList':createPlaylist();break;
    case 'back': togglePlayer(false);break;
    case 'open': togglePlayer(true);break;
    case 'next':skip(1);break;
    case 'prev':skip(-1);break;
    case 'play':setPlaying(!playing);break;
    case 'mode':repeat=(repeat+1)%3;planNext();updatePlay();notify(modeText[repeat]);break;
    case 'heart':{
      const id=v===undefined?idx:n,yes=!liked.has(id);
      if(yes)liked.add(id);else{liked.delete(id);forgetPosition(-1,id)}
      refreshPlaylistScope();
      close();updatePlay();drawPage(false);notify(yes?'已加入我喜欢的':'已取消收藏');
      if(id===idx)animate($('.sy-heart'),[{transform:'scale(.8)'},{transform:'scale(1.22)'},{transform:'none'}],365);
      break;
    }
    case 'lyric':
      if(wide.matches){showQueue();break}
      manualUntil=0;isLyric=!isLyric;syncPlayerPanes();
      animate(isLyric?lyrics:cover,[{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}]);
      updatePlay();progress(true);break;
    case 'line':if(!plainLyrics.has(idx))seek((localLyrics.get(idx)?.[n]??(n+.01)*songs[idx][2]/songs[idx][5].split('|').length)-lyricShift());break;
    case 'queue':showQueue();break;
    case 'remove':if(queue[n]===idx){notify('当前曲目正在使用');break}queue.splice(n,1);planNext();fillStack();break;
    case 'close':close();break;
    case 'more':playerMenu();break;
    case 'smallPlayer':resizePlayerCard();break;
    case 'equalizer':equalizerPanel();break;
    case 'eqPower':chooseEqualizer(eqPreset,!eqEnabled);break;
    case 'eqProfile':chooseEqualizer(n,true);break;
    case 'item':showOptions(n);break;
    case 'details':songInfo(selected);break;
    case 'add':showLists();break;
    case 'append':appendLocal(n);break;
    case 'platformAdd':addToPlatform(n);break;
    case 'source':streamMenu();break;
    case 'streamSite':chooseStream(n);break;
    case 'playback':changePlayback(v);break;
    case 'playOwn':changePlayback('sources',true);break;
    case 'lxSelect':selectLx(n);break;
    case 'sourcePicker':sourcePicker();break;
    case 'toggleSource':changeSource(selectedLx(n)?'off':'lx',n);break;
    case 'sourceOff':changeSource('off');break;
    case 'lxRemove':removeLx(n);break;
    case 'settings':showSettings();break;
    case 'pick':theme.pick=!theme.pick;applyTheme();if(playerStyle===3&&songs[idx])art();b.setAttribute('aria-checked',theme.pick);break;
    case 'autoswap':autoSwap=!autoSwap;saveSource();b.setAttribute('aria-checked',autoSwap);planNext();break;
    case 'song':
      if(!stackOpen&&modal.hidden){queueOrigin=page==='album'?originOfList(currentList):'history';queue=page==='album'?[...activeList(currentList)[2]]:[...new Set([n,...recent])] }
      
      close();choose(n,true);togglePlayer(true);break;
    case 'feature':queueOrigin=originOfList(n);queue=[...activeList(n)[2]];choose(queue[0],true);togglePlayer(true);break;
    case 'random':queueOrigin=page==='album'?originOfList(currentList):page==='search'?'search':'history';queue=page==='search'?[...searchedSongs]:page==='album'?[...activeList(currentList)[2]]:songs.flatMap((s,i)=>s?[i]:[]);if(queue.length){repeat=1;choose(queue[Math.floor(Math.random()*queue.length)],true);togglePlayer(true)}break;
    case 'recent':case 'list':currentList=a==='recent'?-3:n;nav('album');break;
    case 'searchText':if(query.trim())submitSearch();else $('#sy-search')?.focus();break;
    case 'searchHint':submitSearch(b.dataset.title);break;
    case 'term':query=historyItems[n];drawPage();startSearch(true);break;
    case 'clear':storeRecent([]);historyItems=[];searchedSongs=[];drawPage();break;
    case 'create':if(!opened&&modal.hidden)pendingTrack=null;panel('新建歌单','<div class="sy-input"><input id="sy-name" aria-label="歌单名称" placeholder="给歌单起个名字" maxlength="18"></div><br>'+tag('makeList','创建歌单','sy-action'));break;
    case 'import':enterImport();break;
    case 'sourceAdd':sourceForm();break;
    case 'platform':markPlatform(n);break;
    case 'importLink':importLink();break;
    case 'filelist':$('#sy-songfile').click();break;
  }
  save();
}
let start=null,noTap=0,reverseBar=false;
const barDirection=dx=>(dx<0)!==reverseBar?1:-1;
const swipeHint=()=>reverseBar?'右滑下一首，左滑上一首':'左滑下一首，右滑上一首';
P.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  noTap=0;
  if(immersive||!modal.hidden||e.target.closest('input,.sy-meter,#sy-lyrics,#sy-stack'))return;
  const zone=e.target.closest('#sy-mini,#sy-desk,#sy-cover,.sy-feature,#sy-player');
  if(zone)start={x:e.clientX,y:e.clientY,zone,bar:zone.matches('#sy-mini,#sy-desk'),drag:false};
});
P.addEventListener('pointermove',e=>{
  if(!start||!e.isPrimary)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  if(start.bar&&!start.drag&&Math.abs(dx)>9&&Math.abs(dx)>Math.abs(dy)*1.2){
    if(!start.horizontal){start.horizontal=true;start.zone.setPointerCapture(e.pointerId)}
  }
  if(!opened||start.horizontal)return;
  if(!start.drag&&dy>9&&dy>Math.abs(dx)*1.15){
    start.drag=true;player.setPointerCapture(e.pointerId);player.style.transition='none';
  }
  if(start.drag){const distance=Math.max(0,dy);player.style.transform='translateY('+distance*.83+'px) scale('+(1-Math.min(.06,distance/2800))+')';player.style.opacity=1-Math.min(.55,distance/player.clientHeight)}
});
function resetGesture(){
  if(start?.drag){player.style.transition='';player.style.transform='';player.style.opacity=''}
  start=null;
}
P.addEventListener('pointercancel',resetGesture);
P.addEventListener('pointerup',e=>{
  if(!start||!e.isPrimary)return;
  const {x,y,zone,drag,bar,horizontal}=start,dx=e.clientX-x,dy=e.clientY-y;
  resetGesture();
  if(bar&&!drag&&(horizontal||Math.abs(dx)>Math.abs(dy)*1.2)){
    if(Math.abs(dx)>=44&&Math.abs(dx)>Math.abs(dy)*1.2){
      noTap=performance.now()+240;pulse();skip(barDirection(dx));
    }else if(horizontal)noTap=performance.now()+240;
    return;
  }
  if(drag||dy>60&&Math.abs(dx)<dy&&opened){
    noTap=performance.now()+240;
    if(dy>Math.min(75,player.clientHeight*.09)){pulse();const parent=tabParent();if(page===parent)togglePlayer(false);else nav(parent);save()}
    return;
  }
  if(Math.abs(dx)<44||Math.abs(dx)<Math.abs(dy))return;
  noTap=performance.now()+220;
  if(zone===cover){pulse();skip(dx>0?-1:1)}
  if(zone.matches('.sy-feature')){pulse();refreshDaily(true);save()}
});
P.addEventListener('click',e=>{
  if(performance.now()<noTap)return;
  if(cover.hidden&&opened&&!stackOpen&&modal.hidden&&e.target.closest('#sy-player')&&!e.target.closest('button,input,#sy-stack')){
    pulse();run('lyric');return;
  }
  const b=e.target.closest('button[data-a]');if(!b||performance.now()<noTap)return;
  if(!modal.hidden&&!modal.contains(b))return;
  const [a,v]=b.dataset.a.split(':');pulse(a==='pulse'?Number(v):haptic);run(a,v,b);popControl(b);
});
for(const el of $$('#sy-scan-dir,#sy-scan-files'))el.addEventListener('change',()=>scanLocal(el));
$('#sy-songfile').addEventListener('change',e=>loadSongfile(e.target));
P.addEventListener('input',e=>{
  if(e.target.id==='sy-letter-size'){stylePrefs.size=Number(e.target.value);applyType();save();return}
  if(e.target.id==='sy-link'&&$('.sy-platforms')){const n=recognizeLink(e.target.value);if(n)markPlatform(n)}
  if(e.target.id==='sy-search'){query=e.target.value;if(!e.isComposing)startSearch(false);else{resetSearch();updateSearch(true)}}});
P.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.id==='sy-search'&&!e.isComposing){e.preventDefault();submitSearch();return}
  if(e.key==='Enter'&&e.target.id==='sy-link'&&$('.sy-platforms')&&!e.isComposing){importLink();return}
  if(e.key==='Escape'){if(immersive){leaveImmersive();save();return}if(!modal.hidden)close();else if(songSelection)endSelection();else if(stackOpen)hideStack();else if(cover.hidden)run('lyric');else if(opened)togglePlayer(false);else if(route.length)run('return');else nav('home')}
  if(e.target.matches('input')){if(e.key==='Enter'&&e.target.id==='sy-name')run('makeList');return}
  if(e.code==='Space'&&opened&&modal.hidden&&e.target.tagName!=='BUTTON'){e.preventDefault();setPlaying(!playing)}
  if(opened&&modal.hidden&&!immersive){
    if(e.key==='ArrowRight')skip(1);if(e.key==='ArrowLeft')skip(-1)
  }
});
