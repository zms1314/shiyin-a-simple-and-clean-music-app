const presets=[
 ['玉白','#e3f4ed','#fbfffc',165],['象牙白','#fff4da','#fffdf6',28],
 ['雪雾白','#e3ecf6','#fdfefe',211],['浅紫','#ccd3ff','#fffccc',244],['浅蓝','#ebffd7','#82f0f9',193],
 ['浅粉','#ffd7ed','#d9fbff',326],['渐变紫','#A4B0FF','#ffdae5',250],['渐变粉','#f8b5d0','#f5f5f5',333]
];
const lookNames=['浮光','无界海报','沉浸式','黑胶播放'];
let smallPlayer=false;
function playerMenu(){
  const tools=smallPlayer&&!wide.matches?item('source','AudioLines','播放优先级')+
    (nativeSongs.get(idx)?.site>=0?item('quality','Fidelity','音质')+item('download','Download','下载'):''):'';
  panel(songs[idx][0],
    item('equalizer','SlidersHorizontal','均衡器',eqEnabled?eqProfiles[eqPreset].name:'关闭')+
    item('smallPlayer',smallPlayer?'Maximize2':'Minimize2',smallPlayer?'恢复卡片':'缩小卡片')+
    item('style','Styles','播放器样式',lookNames[playerStyle])+
    item('typeset','Type','歌词样式')+item('look:2','Maximize2','沉浸式')+tools,true);
}
function resizePlayerCard(){
  smallPlayer=!smallPlayer;
  player.classList.toggle('sy-compact',smallPlayer);
  close();progress(true);storePlayer();
  if(stackOpen)requestAnimationFrame(revealCurrent);
}
const soundLevels=[['标准','128k'],['高清','320k'],['无损','FLAC'],['高解析','Hi-Res']];
const gradient=i=>'linear-gradient(148deg,'+presets[i][1]+','+presets[i][2]+')';
let counts=[],daily=-1,dailyDate='',playerStyle=0,coverChoice=5,quality=0,stackOpen=false,route=[],counted=false;
let mixAudio=true,lockControls=true,compactCard=false,gapless=true,cacheActive=true;
let targetDir=readDestination(),pendingTrack=null,downloads=new Set();
const today=()=>new Date().toLocaleDateString('sv-SE');
function drawDaily(hist,except=-1){
  const top=hist.map((v,i)=>i).filter(i=>hist[i]>0&&songs[i]).sort((a,b)=>hist[b]-hist[a]||a-b).slice(0,20);
  if(!top.length)return -1;
  const pool=top.length>1?top.filter(id=>id!==except):top;
  return pool[Math.floor(Math.random()*pool.length)];
}
function ensureDaily(){
  if(dailyDate!==today()||!songs[daily]){
    daily=drawDaily(counts,daily);dailyDate=today();
    
  }
}
function dailyMarkup(){
  ensureDaily();const t=songs[daily];if(!t)return welcome();
  return `<div class="sy-daily"><button class="sy-feature" data-a="daily" aria-label="播放 ${esc(t[0])}">
    <div class="sy-pic" style="${pos(daily)};--rise:${[-26,-23,-30,-51,-26,-32][daily%6]}%"></div>
    <div aria-live="polite"><b>${esc(t[0])}</b><small>${esc(t[1])}　·　${format(t[2])}</small></div>
    <span class="sy-badge">${icon('Logo')}每日一曲</span><span>${icon('Play')}</span></button>
    ${ib('refresh','RefreshCw','换一首','sy-refresh')}</div>`;
}
function refreshDaily(manual){
  const box=$('.sy-daily');if(!box)return;
  daily=drawDaily(counts,daily);dailyDate=today();
  if(box){
    const a=box.firstElementChild.cloneNode(true);a.inert=true;a.classList.add('sy-previous');
    box.outerHTML=dailyMarkup();$('.sy-daily').append(a);
    animate(a,[{opacity:1},{opacity:0}],440).onfinish=()=>a.remove();
    if(manual)animate($('.sy-refresh svg'),[{transform:'rotate(0)'},{transform:'rotate(350deg)'}],520);
  }
}
function tabParent(){
  return [...route,page].reverse().find(v=>tabs.some(t=>t[0]===v))||'home';
}
const removedLocal=new Set();
function localTracks(){return [...new Set([...localFiles.keys(),...phoneIds(),...downloads])].filter(id=>!removedLocal.has(id))}
function meView(){
  const links=[['喜欢','Heart','list:-1',liked.size,'首','#ff94b0'],['历史','History','list:-3',recent.length,'首','#94dbff'],['平台账号','Link2','accounts',accountCount()||'去连接',accountCount()?'个':'','#c0a5ff'],['本地','FolderOpen','list:-2',localTracks().length,'首','#93e7c8']];
  return heading(accountHeading(),ib('nav:search','Search','搜索','sy-round'))+
  '<div class="sy-favorites">'+links.map(([label,i,a,n,unit,c])=>`<button class="sy-glass" style="--tone:${c}" data-a="${a}"><span>${icon(i)}</span><div><strong>${label}</strong><small>${n} ${unit}</small></div><i aria-hidden="true">${icon(i)}</i></button>`).join('')+'</div>'+
  '<div class="sy-me-options">'+tag('nav:sources',icon('AudioLines')+'音源配置'+icon('ChevronRight'),'sy-glass')+
  tag('journal',icon('ChartNoAxesColumn')+'拾音记录'+icon('ChevronRight'),'sy-glass')+
  tag('nav:extra',icon('Settings2')+'更多设置'+icon('ChevronRight'),'sy-glass')+'</div>';
}
function cardHint(){
  if(!lockControls)return '已关闭';
  const status=ShiYin.notificationStatus(compactCard);
  return status==='ask'?'待允许通知，点此设置':status==='blocked'?'通知已关闭，点此设置':
    status==='channel'?'播放通知已关闭，点此设置':compactCard?'磨砂卡片':'系统媒体卡片';
}
window.refreshDeviceOptions=()=>{
  const hint=$('[data-a="cardMenu"] small');
  if(hint)hint.textContent=cardHint();
};
function cardMenu(){
  const state=ShiYin.notificationStatus(compactCard);
  const needsPermission=['ask','blocked','channel'].includes(state);
  panel('锁屏与通知栏控制',
    (needsPermission?item('notifySettings','Settings2','开启播放通知',state==='ask'?'允许通知':'去设置'):'')+
    item('card:0','AudioLines','系统媒体卡片',!compactCard)+
    item('card:1','PanelTop','磨砂卡片',compactCard)+
    '<p class="sy-caption">下拉展开磨砂卡片可查看播放进度。选择系统媒体卡片后，部分手机会把它放在控制中心。</p>'+
    (needsPermission?'':item('notifySettings','Settings2','系统通知设置','音乐播放')));
}
function moreView(){
  const option=(id,label,sub,on)=>'<div class="sy-line">'+txt(label,sub)+toggle(id,label,on)+'</div>';
  return heading(ib('return','ChevronLeft','返回','sy-round')+'<h1>更多设置</h1>')+
    '<div class="sy-glass sy-sources sy-more">'+
    '<div class="sy-line">'+tag('cardMenu',txt('锁屏与通知栏控制',cardHint())+icon('ChevronRight'),'sy-card-menu')+
    toggle('lockControls','锁屏与通知栏控制',lockControls)+'</div>'+
    option('mixAudio','与其他应用同时播放','关闭后，其他应用播放时自动暂停',mixAudio)+
    option('gapless','无缝切歌','提前缓冲下一首，减少切歌停顿',gapless)+
    option('reverseBar','反转播放条滑动方向',swipeHint(),reverseBar)+
    hapticRow()+'</div><div class="sy-glass sy-sources sy-more">'+
    tag('notice',icon('FileText')+txt('免责声明','查看使用协议与第三方音源说明')+icon('ChevronRight'),'sy-item')+
    tag('path',icon('FolderDown')+txt('下载路径',targetDir?.name||defaultPath)+icon('ChevronRight'),'sy-item')+
    cacheRow()+'</div><div class="sy-author">拾音 1.0　·　zms</div>';
}
function showSettings(){
  panel('偏好设置',`<div class="sy-line">${txt('封面取色','背景跟随当前歌曲封面变化')}${toggle('pick','封面取色',theme.pick)}</div>
  <button data-a="covers" class="sy-line sy-select-cover"><i style="background:${gradient(coverChoice)}"></i>${txt('默认封面',presets[coverChoice][0])}${icon('ChevronRight')}</button>${hapticRow()}`);
}
function coverPicker(){
  panel('默认封面',`<div class="sy-colors">${presets.map(([label],i)=>tag('default:'+i,`<span style="background:${gradient(i)}">${i===coverChoice?icon('Check'):''}</span>${label}`,i===coverChoice?'sy-chosen':'')).join('')}</div>
  <p class="sy-caption">${theme.pick?'选择后使用固定背景，并关闭封面取色。':'已使用固定背景，可在偏好设置中重新开启封面取色。'}</p>`+tag('settings','返回偏好设置','sy-action sy-secondary'));
}
// Two offset contours give the expanding wave a bright crest and a softer rim.
function ripplePath(phase){
  const points=[];
  for(let i=0;i<160;i++){
    const a=i*Math.PI/80,r=96+2.1*Math.sin(5*a+phase)+1.35*Math.cos(9*a-phase)+.85*Math.sin(14*a+phase);
    points.push((100+r*Math.cos(a)).toFixed(2)+' '+(100+r*Math.sin(a)).toFixed(2));
  }
  return 'M'+points.join('L')+'Z';
}
let vinylWaves;
function vinylArt(face){
  vinylWaves??=[0,1,2].map(i=>'<svg class="sy-water" viewBox="0 0 200 200" aria-hidden="true" style="--delay:'+(-i*1.5)+'s">'+
    '<path d="'+ripplePath(i*2)+'" stroke="currentColor" stroke-width="1.5" fill="none"/>'+
    '<path d="'+ripplePath(i*2+.6)+'" stroke="white" stroke-width=".85" fill="none" transform="translate(-1.5 -1.5) scale(1.015)"/></svg>').join('');
  const finish=theme.pick?'night':['jade','amber','frost','night','jade','rose','aurora','aurora'][coverChoice];
  const [,a,b]=presets[coverChoice];
  return '<span class="sy-vinyl" aria-hidden="true" data-finish="'+finish+'" style="--tone-a:'+a+';--tone-b:'+b+'">'+vinylWaves+
    '<span class="sy-platter"><span class="sy-vinyl-label">'+face+'</span></span></span>';
}
function artwork(k,id){
  const face=`<span class="sy-face sy-pic" style="${pos(id)}"></span>`;
  if(k===2)return '<span class="sy-preview-text"><i>拾</i><i>音</i></span>';
  if(k===3)return vinylArt(face);
  return face;
}
function drawPoster(dir){
  const pan=$('#sy-panorama');
  if(playerStyle!==1){pan.replaceChildren();return}
  const prior=pan.firstElementChild;
  const layer=document.createElement('div');layer.className='sy-pic';layer.style.cssText=pos(idx);
  if(prior&&dir){
    pan.replaceChildren(layer,prior);
    animate(prior,[{opacity:1},{opacity:0}],240).onfinish=()=>prior.remove();
  }else pan.replaceChildren(layer);
}
function stylePicker(){
  panel('播放器样式','<div class="sy-looks">'+lookNames.map((name,i)=>tag('look:'+i,`<span class="sy-example" data-kind="${i}">${artwork(i,idx)}</span><span>${name}${playerStyle===i?icon('CircleCheck'):''}</span>`,playerStyle===i?'sy-chosen':'')).join('')+'</div>');
}
function changeLook(n){
  if(n===2){close();hideStack(true);enterImmersive();return}
  playerStyle=n;close();hideStack(true);isLyric=false;art();
  if(n!==1)animate(cover,[{opacity:0,transform:'scale(.88) translateY(12px)'},{opacity:1,transform:'none'}],500);
}
function fillStack(){
  const area=$('#sy-stack'),position=area.querySelector('.sy-stack-tracks')?.scrollTop||0;
  rowObservers.get(area.lastElementChild)?.disconnect();
  area.innerHTML=`<div class="sy-stack-title"><strong>播放队列</strong><span>${queue.length} 首</span>${ib('unstack','X','收起队列')}</div><div class="sy-stack-tracks">${rows(queue,'queue')}</div>`;
  area.lastChild.scrollTop=position;
  watchRows(area.lastChild,queue,'queue');
}
function revealCurrent(){
  const stack=$('#sy-stack'),scroller=stack.lastElementChild,now=scroller?.querySelector('.sy-playing');
  if(!now||!stackOpen)return;
  const r=now.getBoundingClientRect(),box=scroller.getBoundingClientRect(),start=box.top;
  const limit=Math.min(box.bottom,$('#sy-desk').getBoundingClientRect().top);
  if(r.bottom>limit-6)scroller.scrollTop+=Math.ceil(r.bottom-limit+20);
  if(r.top<start)scroller.scrollTop+=r.top-start;
}
function showQueue(){
  if(stackOpen){hideStack();return}
  if(!opened)togglePlayer(true);
  const stack=$('#sy-stack');
  stackOpen=true;stack.hidden=false;player.classList.add('sy-stacked');fillStack();
  syncPlayerPanes();$('#sy-verse').inert=true;
  revealCurrent();
  stack.getAnimations().forEach(a=>a.cancel());
  animate(stack,[{opacity:0,transform:'translateY(26px) scale(.97)'},{opacity:1,transform:'none'}],430);
  updatePlay();
}
function hideStack(immediate=false){
  resetQueuePull();
  const stack=$('#sy-stack');stackOpen=false;player.classList.remove('sy-stacked');
  syncPlayerPanes();$('#sy-verse').inert=false;
  if(opened&&wide.matches)progress(true);
  if(immediate)stack.hidden=true;
  else if(!stack.hidden)animate(stack,[{opacity:1},{opacity:0,transform:'translateY(18px)'}],190).onfinish=()=>{if(!stackOpen)stack.hidden=true};
  updatePlay();
}
function showLists(){
  const ids=selectedSongs();
  if(!ids.length)return;
  let html=item('newlist','CirclePlus','新建歌单');
  html+=lists.map((l,i)=>tag('append:'+i,pic(l[1])+txt(l[0],l[2].length+' 首')+
    icon(ids.every(id=>l[2].includes(id))?'CircleCheck':'Plus'),'sy-item sy-addrow')).join('');
  if(accountCount())html+='<p class="sy-caption">添加至平台歌单的歌曲仅在拾音中显示，刷新同步后保留。</p>';
  for(const p of connectedAccounts()){
    const rows=linkedLists().map(({p:source,list},i)=>source===p?tag('platformAdd:'+i,
      shelfArt(p,list)+txt(list.title,cloudCount(list)+' 首')+icon('Plus'),'sy-item sy-addrow'):'').join('');
    if(rows)html+=group(p.name)+rows;
  }
  panel(ids.length===1?'添加到歌单':'添加 '+ids.length+' 首到歌单',html,false);
}
function finishAdding(message){
  close();endSelection();refreshPlaylistScope();storePlayer();drawPage(false);notify(message);
}
function appendLocal(n){
  const l=lists[n];if(!l)return;
  const previous=l[2].length;
  l[2]=[...new Set([...l[2],...selectedSongs()])];
  l[1]=l[2][0]??-1;
  finishAdding(previous===l[2].length?'所选歌曲已在歌单中':'已添加 '+(l[2].length-previous)+' 首到「'+l[0]+'」');
}
function createPlaylist(){
  const name=$('#sy-name').value.trim();
  if(!name){notify('请输入歌单名称');return}
  const ids=pendingTrack||[];
  lists.push([name,ids[0]??-1,ids,'本地歌单']);
  pendingTrack=null;
  if(lists.length>4)expandedShelves.add('mine');
  finishAdding(ids.length?'已创建歌单并加入 '+ids.length+' 首':'歌单已创建');
}
function setup(){
  $('#sy-file').addEventListener('change',async e=>{
    const input=e.target,f=input.files?.[0];input.value='';if(!f)return;
    if(f.size>4000000){notify('请选择小于 4 MB 的源文件');return}
    try{inspectSource(await f.text(),f.name)}catch(err){notify(err.message)}
  });
}
