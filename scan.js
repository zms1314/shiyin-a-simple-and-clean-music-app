let phoneBatch=[],phonePage=0,phoneStats='';
function scanPhone(){
  const session=++scanSession;
  phoneBatch=[];phonePage=0;
  panel('扫描本地音乐','<div class="sy-scan-lead">'+icon('ScanLine')+
    '<b id="sy-phone-progress">正在扫描手机音乐…</b><small>检查系统媒体库并过滤录音、铃声和短音频</small></div>'+
    item('pickFiles','FolderOpen','手动选择文件或文件夹'));
  ShiYin.scanMusic(session);
}
function manualFiles(){
  scanSession++;phoneBatch=[];scanMenu();
}
function scanResults(){
  const size=50,start=phonePage*size,total=phoneBatch.length;
  const picked=phoneBatch.filter(t=>t.selected).length;
  const list=phoneBatch.slice(start,start+size).map((t,k)=>
     '<button class="sy-item" data-a="phoneCheck:'+(start+k)+'" aria-pressed="'+t.selected+'">'+
     icon(t.selected?'CircleCheck':'Circle')+txt(t.title,(t.artist||'未知歌手')+' · '+format(t.time)+(t.review?' · 待确认':''))+'</button>').join('');
  const pages=total<=size?'':'<div class="sy-group">'+
      (start>0?tag('phonePage:'+(phonePage-1),'上一页','sy-link'):'<span></span>')+
      '<small>'+(phonePage+1)+' / '+Math.ceil(total/size)+'</small>'+
      (start+size<total?tag('phonePage:'+(phonePage+1),'下一页','sy-link'):'<span></span>')+'</div>';
  panel('扫描结果','<p class="sy-caption">'+esc(phoneStats)+'</p>'+
    (total?'<div class="sy-candidates">'+list+'</div>'+pages+
      tag('phoneAdd','加入本地音乐（'+picked+'）','sy-action'):empty('没有发现可新增的音乐'))+
    item('pickFiles','FolderOpen','手动选择文件或文件夹'));
}
window.scanUpdate=(session,state,data,rejected,duplicates)=>{
  const progress=$('#sy-phone-progress');
  if(!progress||session!==scanSession)return;
  if(state==='denied'||state==='error'){
    panel('扫描本地音乐','<p class="sy-caption">'+(state==='denied'?
      '未获得音频读取权限。可在系统设置中允许读取音乐，也可以只选择需要的文件。':
      '暂时无法读取系统媒体库，可以手动选择音乐文件夹。')+'</p>'+
      tag('scan','重新扫描','sy-action')+item('pickFiles','FolderOpen','手动选择文件或文件夹'));
    return;
  }
  if(state==='batch'){
    phoneBatch.push(...data);
    progress.textContent='已发现 '+phoneBatch.length+' 首候选歌曲';
    return;
  }
  if(state!=='done')return;
  const names=new Set([...localFiles.values()].map(f=>f.name+':'+f.size));
  const saved=new Map([...downloads].map(i=>[String(nativeSongs.get(i).download.mediaId||''),i]));
  let known=duplicates;
  phoneBatch=phoneBatch.filter(t=>{
    const existing=saved.get(t.id)??idsByKey.get('-1:'+t.id);
    if(removedLocal.has(existing)){t.restoreId=existing;t.selected=false;return true}
    if(existing!==undefined||names.has(t.file+':'+t.size)){known++;return false}
    t.review=!t.selected;return true;
  }).sort((a,b)=>Number(b.selected)-Number(a.selected));
  phoneStats='检查 '+data+' 个音频，过滤 '+rejected+' 个，跳过 '+known+' 个重复或已加入的文件。'+
      (phoneBatch.some(t=>t.review)?'待确认的曲目默认不选。':'');
  scanResults();
};
function checkPhone(n,b){
  const t=phoneBatch[n];t.selected=!t.selected;
  b.setAttribute('aria-pressed',t.selected);
  b.firstElementChild.outerHTML=icon(t.selected?'CircleCheck':'Circle');
  $('[data-a=phoneAdd]').textContent='加入本地音乐（'+phoneBatch.filter(t=>t.selected).length+'）';
}
function addPhone(){
  const tracks=phoneBatch.filter(t=>t.selected);
  if(!tracks.length){notify('请选择要加入的音乐');return}
  tracks.forEach(t=>t.restoreId===undefined?registerTrack(t):removedLocal.delete(t.restoreId));
  phoneBatch=[];close();drawPage(false);save();notify('已加入 '+tracks.length+' 首本地音乐');
}
