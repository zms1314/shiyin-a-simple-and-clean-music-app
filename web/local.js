const localFiles=new Map(),localLyrics=new Map();
const fileTokens=new Map(),plainLyrics=new Set(),lyricChecks=new Map();
function localToken(id){
  const t=nativeSongs.get(id);
  return t?.site===-1?String(t.id):t?.download?t.site+':'+t.id:fileTokens.get(id);
}
function lyricToken(id){
  const key=localToken(id);
  const revision=nativeSongs.get(id)?.attachedLyrics;
  return key&&revision?key+'~user'+revision:key;
}
function loadLocalLyrics(id){
  const key=lyricToken(id);
  if(!key||localLyrics.has(id)||plainLyrics.has(id)||lyricChecks.get(id)===key)return;
  lyricChecks.set(id,key);
  ShiYin.readLocalLyrics(id,key);
}
function applyLocalText(id,text){
  if(!text||!songs[id])return;
  const lines=readLrc(text);
  const plain=lines.length?[]:text.split(/\r\n?|\n/).map(l=>l.replace(/^\[(?:ar|al|ti|by|offset|length|re|ve):.*?\]/i,'')
    .replaceAll('|',' ').trim().slice(0,260)).filter(Boolean).slice(0,1600);
  if(!lines.length&&!plain.length)return;
  if(lines.length){
    setTimedLyrics(id,lines);
  }else{
    localLyrics.delete(id);plainLyrics.add(id);songs[id][5]=plain.join('|');
  }
  if(id===idx){immersiveID='';renderLines(songs[id]);progress(true)}
}
window.localLyricResult=(id,key,text)=>{
  if(key!==lyricToken(id)||localLyrics.has(id)||plainLyrics.has(id))return;
  lyricChecks.delete(id);
  if(!text)return;
  applyLocalText(id,text);
};
function editLocalMedia(id){
  if(!localToken(id))return;
  const t=nativeSongs.get(id);
  const caption=t?'仅在拾音内保存，不修改音乐文件。':'手动打开的歌曲仅在本次会话有效。';
  panel(songs[id][0],'<p class="sy-caption">可以同时选择一张图片和一个 LRC 或 TXT 歌词文件，文件名可以和歌曲不同。'+caption+'</p>'+
    tag('pickMedia:'+id,icon('FolderOpen')+'选择封面或歌词','sy-action')+
    (t?.attachedArt||t?.attachedLyrics?item('resetMedia:'+id,'RotateCcw','恢复自动读取'):''));
}
function mediaChanged(id,lyricsChanged){
  if(lyricsChanged){
    localLyrics.delete(id);plainLyrics.delete(id);lyricChecks.delete(id);songs[id][5]='暂无歌词';
  }
  if(pendingSample?.id===id)cancelSample();
  if(id===idx){immersiveID='';art();syncControls(true)}
  if(stackOpen)fillStack();
  drawPage(false);
}
function forgetLocalMedia(id,t){
  if(!t)return;
  if(t.attachedArt||t.attachedLyrics)ShiYin.resetLocalAttachments(localToken(id));
  if(t.attachedLyrics||plainLyrics.has(id)){
    localLyrics.delete(id);plainLyrics.delete(id);songs[id][5]='暂无歌词';
  }
  lyricChecks.delete(id);
  delete t.attachedArt;delete t.attachedLyrics;
}
function resetLocalMedia(id){
  const t=nativeSongs.get(id);
  if(!t||!localToken(id))return;
  const lyricsChanged=t.attachedLyrics;
  forgetLocalMedia(id,t);
  catalogDirty=true;close();mediaChanged(id,lyricsChanged);storePlayer();
}
window.localAttached=(id,token,photo,lyric)=>{
  const t=nativeSongs.get(id);
  if(!t||localToken(id)!==token)return;
  if(!photo&&!lyric){notify('文件读取失败，请重新选择');return}
  if(photo)t.attachedArt=Date.now();
  if(lyric)t.attachedLyrics=Date.now();
  catalogDirty=true;mediaChanged(id,lyric);
  if(storePlayer())notify(photo&&lyric?'已关联封面和歌词':photo?'已关联封面':'已关联歌词');
};
function pickLocalMedia(id){
  const key=localToken(id);
  if(!key)return;
  const picker=document.createElement('input');
  picker.type='file';picker.multiple=true;picker.accept='.jpg,.jpeg,.png,.webp,.lrc,.txt';
  picker.onchange=async()=>{
    const files=Array.from(picker.files),batch=ShiYin.pickedBatch();
    if(!files.length||key!==localToken(id))return;
    const photos=files.filter(f=>/\.(?:jpe?g|png|webp)$/i.test(f.name)&&f.size<=12582912);
    const lyrics=files.filter(f=>/\.(?:lrc|txt)$/i.test(f.name)&&f.size<=524288);
    if(photos.length>1||lyrics.length>1||files.length!==photos.length+lyrics.length){
      notify('最多选一张 12 MB 内的图片和一份 512 KB 内的歌词');return;
    }
    const token=f=>f?'p'+batch+'-'+files.indexOf(f):'';
    close();
    if(nativeSongs.has(id)){
      ShiYin.attachLocal(id,key,token(photos[0]),token(lyrics[0]));return;
    }
    const text=await sidecarText(lyrics[0]);
    if(key!==localToken(id))return;
    if(photos.length)embeddedCovers.set(id,'!'+token(photos[0]));
    if(text)applyLocalText(id,text);
    mediaChanged(id,false);notify(photos.length||text?'已为当前歌曲关联文件':'文件读取失败');
  };
  picker.click();
}
async function sidecarText(file){
  if(!file)return '';
  try{
    const bytes=new Uint8Array(await file.arrayBuffer());
    let le=0,be=0;
    for(let i=0;i+1<Math.min(bytes.length,128);i+=2){
      if(bytes[i]&&bytes[i]<128&&!bytes[i+1])le++;
      if(!bytes[i]&&bytes[i+1]&&bytes[i+1]<128)be++;
    }
    const charset=bytes[0]===255&&bytes[1]===254?'utf-16le':bytes[0]===254&&bytes[1]===255?'utf-16be':
      le>=4&&le>be*3?'utf-16le':be>=4&&be>le*3?'utf-16be':'utf-8';
    const text=new TextDecoder(charset).decode(bytes);
    return text.includes('\ufffd')?new TextDecoder('gb18030').decode(bytes):text;
  }catch{return ''}
}
let audioFile=null,candidates=[],scanSession=0;
const soundExt=/\.(?:mp3|flac|wav|m4a|aac|oga|ogg|opus|webm|wma|alac)$/i;
const excluded=/(?:录音|录制|录屏|语音|通话|电话会议|会议纪要|备忘录|采访|对话|铃声|闹钟|微信|腾讯会议|record(?:ers?|ings?|s)?|voice|voicemail|memos?|audiolog|microphone|soundrec|weixin|wechat|whatsapp|meeting|(?:^|[\/ _.-])(?:rec|mic|call|calls|ptt|zoom|screen|interview|vmsg|ringtones?|notifications?|alarms?)(?:$|[\/ _.\d-]))/i;
function scanMenu(){
  panel('扫描本地音乐',`<div class="sy-scan-lead">${icon('ScanLine')}<b>选择音乐所在的位置</b><small>只扫描你选择的文件，音频留在本机。</small></div>`+
    tag('scanDir',icon('FolderSearch')+'选择音乐文件夹','sy-action')+item('scanFiles','FileMusic','选择本地音乐文件')+
    '<p class="sy-caption">可同时选择同名 LRC、TXT 歌词和封面图片。文件夹内也支持 cover、folder、front、album 或 artwork 图片。手动打开的文件需在重启后重新选择。</p>');
}
function getFileDuration(f){
  return new Promise(resolve=>{
    const probe=new Audio(),url=URL.createObjectURL(f);
    const done=()=>{
      const time=probe.duration;clearTimeout(timer);probe.onloadedmetadata=probe.onerror=null;
      probe.removeAttribute('src');probe.load();URL.revokeObjectURL(url);
      resolve(Number.isFinite(time)&&time>0?time:0);
    };
    const timer=setTimeout(done,4500);probe.preload='metadata';probe.onerror=done;probe.onloadedmetadata=done;probe.src=url;
  });
}
const metaPending=new Map();
let metaTicket=0;
window.localMetadataResult=(id,info)=>metaPending.get(id)?.(info);
function pickedMetadata(token){
  if(!token||!ShiYin.readLocalMetadata)return Promise.resolve(null);
  return new Promise(resolve=>{
    const id=++metaTicket;
    const finish=value=>{metaPending.delete(id);clearTimeout(timer);resolve(value)};
    const timer=setTimeout(finish,4500);
    metaPending.set(id,finish);
    try{ShiYin.readLocalMetadata(id,token)}catch{finish(null)}
  });
}
async function songMetadata(f,token){
  const pair=f.name.replace(/\.[^.]+$/,'').split(/\s+[-–—]\s+/);
  let artist=pair.length>=2?pair.shift():'',title=pair.join(' - '),tagged=false;
  if(/\.mp3$/i.test(f.name)){
    const b=new Uint8Array(await f.slice(0,131072).arrayBuffer());
    const str=(p,l)=>String.fromCharCode(...b.subarray(p,p+l));
    const size=p=>b[p]*2097152+b[p+1]*16384+b[p+2]*128+b[p+3];
    if(str(0,3)==='ID3'&&[3,4].includes(b[3])){
      const view=new DataView(b.buffer);
      for(let i=10;i+10<Math.min(b.length,10+size(6));){
        const id=str(i,4),len=b[3]===4?size(i+4):view.getUint32(i+4);
        if(!len||i+10+len>b.length)break;
        if(/^(TIT2|TPE1)$/.test(id)&&len<1500){
          const charset=['windows-1252',b[i+11]===254?'utf-16be':'utf-16le','utf-16be','utf-8'][b[i+10]];
          const val=new TextDecoder(charset).decode(b.subarray(i+11,i+10+len)).replace(/\0/g,'').trim();
          if(val){if(id==='TIT2')title=val;else{artist=val;tagged=true}}
        }
        i+=10+len;
      }
    }
  }
  const info=!tagged?await pickedMetadata(token):null;
  if(info?.title?.trim()){title=info.title.trim();tagged=true}
  if(info?.artist?.trim()){artist=info.artist.trim();tagged=true}
  const time=Number(info?.ms)/1000;
  return {title:title.slice(0,125),artist:artist.slice(0,90),tagged,time:Number.isFinite(time)&&time>0?time:0};
}
// Keep word anchors alongside the timestamps. Replacing or deleting the track
// times automatically releases its anchors, including on a source change.
const lyricAnchors=new WeakMap();
function setTimedLyrics(id,lines){
  const times=lines.map(l=>l[0]);
  if(lines.some(l=>l[2]?.length))lyricAnchors.set(times,lines.map(l=>l[2]));
  plainLyrics.delete(id);localLyrics.set(id,times);
  songs[id][5]=lines.map(l=>l[1]).join('|');
}
function readLrc(text){
  const lines=[];
  const offset=Number(text.match(/\[offset:\s*([+-]?\d{1,7})\]/i)?.[1]||0)/1000;
  const seconds=(m,s,f)=>+m*60+Number(s)+Number('0.'+(f||0))-offset;
  for(const l of text.split(/\r\n?|\n/)){
    const starts=Array.from(l.matchAll(/\[(\d{1,3}):(\d{1,2})(?:[.:,](\d+))?\]/g),m=>seconds(m[1],m[2],m[3]));
    if(!starts.length)continue;
    const markers=[];
    let removed=0;
    const raw=l.replace(/\[[^\]]*?\]/g,'').replaceAll('|',' ')
      .replace(/<(\d{1,3}):(\d{1,2})(?:[.:,](\d+))?>/g,(tag,m,s,f,at)=>{
        if(at-removed<=280)markers.push([at-removed,seconds(m,s,f)]);
        removed+=tag.length;return '';
      });
    const words=Array.from(raw.trim()).slice(0,140).join('');
    if(!words)continue;
    const trim=raw.length-raw.trimStart().length;
    for(const start of starts){
      const line=[Math.max(0,start),words];
      if(markers.length){
        // An enhanced LRC can repeat the same phrase at multiple timestamps.
        const marks=[];
        for(const [at,time] of markers){
          if(at-trim>words.length)break;
          const index=Array.from(words.slice(0,Math.max(0,at-trim))).length;
          const point=Math.max(0,time+start-starts[0]),prev=marks[marks.length-1];
          if(prev&&(point<prev[1]||index===prev[0]))continue;
          marks.push([index,point]);
        }
        if(marks.length)line.push(marks);
      }
      lines.push(line);
      if(lines.length>=1600)break;
    }
    if(lines.length>=1600)break;
  }
  return lines.sort((a,b)=>a[0]-b[0]);
}
async function scanLocal(input){
  const files=Array.from(input.files);input.value='';if(!files.length)return;
  const session=++scanSession;
  const batch=ShiYin.pickedBatch(),folders=String(ShiYin.pickedFolders()||'').split(',');
  const positions=new Map(files.map((f,i)=>[f,i]));
  const token=f=>batch&&f?'p'+batch+'-'+positions.get(f):'';
  const path=f=>f.webkitRelativePath||(folders[positions.get(f)]||'')+'/'+f.name,stem=f=>path(f).replace(/\.[^.]+$/,'').toLowerCase();
  const synced=new Map();
  for(const f of files){
    if(!/\.(lrc|txt)$/i.test(f.name)||f.size>524288)continue;
    const raw=stem(f),key=raw.replace(/\.(?:zh(?:[-_]cn)?|en|ja|lyrics)$/,'');
    const score=(/\.lrc$/i.test(f.name)?2:0)+(raw===key?1:0);
    if(!synced.has(key)||synced.get(key).score<score)synced.set(key,{f,score});
    if(raw!==key)synced.set(raw,{f,score:score+1});
  }
  const photos=new Map(files.filter(f=>/\.(jpe?g|png|webp)$/i.test(f.name)&&f.size<=12582912).map(f=>[stem(f),f]));
  const existing=new Map(phoneIds().map(id=>{const t=nativeSongs.get(id);return [t.file+':'+t.size,id]}));
  for(const id of downloads){
    const f=nativeSongs.get(id)?.download;
    if(f)existing.set(f.file+':'+f.size,id);
  }
  for(const [id,f] of localFiles)existing.set(f.name+':'+f.size,id);
  const tracks=files.filter(f=>soundExt.test(f.name)),seen=new Set();
  let rejected=0,unread=0,dup=0,index=0,finished=0,updated=0;
  const found=[];
  panel('扫描本地音乐','<div class="sy-scan-lead">'+icon('ScanLine')+'<b id="sy-scan-progress">正在识别歌曲…</b></div>');
  const status=$('#sy-scan-progress');
  const live=()=>status.isConnected&&session===scanSession;
  const worker=async()=>{
    while(live()&&index<tracks.length){
      const ordinal=index++,f=tracks[ordinal],key=f.name+':'+f.size;
      try{
        if(excluded.test(path(f))){rejected++;continue}
        const base=stem(f),folder=base.slice(0,base.lastIndexOf('/')+1);
        const full=path(f).toLowerCase();
        const photo=token(photos.get(base)||photos.get(full)||photos.get(folder+'cover')||photos.get(folder+'folder')||photos.get(folder+'front')||photos.get(folder+'album')||photos.get(folder+'artwork'));
        const lyric=(synced.get(base)||synced.get(full))?.f;
        if(existing.has(key)){
          const id=existing.get(key),text=await sidecarText(lyric);
          if(!live())return;
          if(removedLocal.has(id)){
            const [title,artist,time]=songs[id];
            found.push({title,artist,time,f,ordinal,restoreId:id,photo,text,lrc:readLrc(text),selected:false});
            continue;
          }
          if(text&&!nativeSongs.get(id)?.attachedLyrics)applyLocalText(id,text);
          if(photo&&!embeddedCovers.get(id)?.startsWith('!'))embeddedCovers.set(id,photo);
          if(text||photo)updated++;
          dup++;continue;
        }
        if(seen.has(key)){dup++;continue}
        seen.add(key);
        const meta=await songMetadata(f,token(f));
        if(excluded.test(meta.artist+' '+meta.title)){rejected++;continue}
        const time=meta.time||await getFileDuration(f);
        if(!time){unread++;continue}
        const text=await sidecarText(lyric),lrc=readLrc(text);
        const numeric=/^(?:audio|aud|文件|新建|未命名|untitled|[0-9_ .-]{6,})/i.test(meta.title);
        const certain=!numeric&&time>=45&&time<1200&&(meta.tagged||lrc.length>0||!!meta.artist&&/\.(mp3|flac|m4a|ogg|opus)$/i.test(f.name));
        found.push({...meta,ordinal,f,time,lrc,text,photo,token:token(f),selected:certain});
      }catch{unread++}finally{if(live())status.textContent='正在扫描 '+(++finished)+' / '+tracks.length}
    }
  };
  await Promise.all(Array.from({length:4},worker));
  if(!live())return;
  if(updated){
    if(songs[idx]){art();syncControls(true)}
    drawPage(false);
    if(!found.length){close();notify('已为 '+updated+' 首本地歌曲匹配歌词或封面');return}
  }
  candidates=found.sort((a,b)=>Number(b.selected)-Number(a.selected)||a.ordinal-b.ordinal);
  const total=found.filter(v=>v.selected).length;
  panel('扫描结果',`<p class="sy-caption">跳过 ${rejected} 个疑似录音或铃声，${dup} 个重复文件，${unread} 个无法播放。${found.length>total?'不确定的文件默认未选中。':''}</p>`+
    (found.length?'<div class="sy-candidates">'+candidates.map((v,i)=>`<button class="sy-item" data-a="checkFile:${i}" aria-pressed="${v.selected}">${icon(v.selected?'CircleCheck':'Circle')}${txt(v.title,(v.artist||'未知歌手')+' · '+format(v.time)+(v.lrc.length?' · 歌词':'')+(v.selected?'':' · 待确认'))}</button>`).join('')+'</div>'+
      tag('addFiles','加入本地音乐（'+total+'）','sy-action'):empty('没有发现可加入的音乐')+tag('scan','重新选择','sy-action')));
}
function checkCandidate(n,b){
  const track=candidates[n];track.selected=!track.selected;b.setAttribute('aria-pressed',track.selected);
  b.firstElementChild.outerHTML=icon(track.selected?'CircleCheck':'Circle');
  $('[data-a=addFiles]').textContent='加入本地音乐（'+candidates.filter(t=>t.selected).length+'）';
}
function addLocal(){
  const chosen=candidates.filter(t=>t.selected);
  if(!chosen.length){notify('请选择要加入的音乐');return}
  for(const t of chosen){
    const id=t.restoreId??songs.length;
    if(t.restoreId!==undefined)removedLocal.delete(id);
    else{
      songs.push([t.title,t.artist||'未知歌手',t.time,'本地音乐',t.f.name.split('.').pop().toUpperCase(),'暂无歌词']);
      localFiles.set(id,t.f);
      if(t.token)fileTokens.set(id,t.token);
      counts.push(0);
    }
    if(t.photo)embeddedCovers.set(id,t.photo);
    if(t.text)applyLocalText(id,t.text);
  }
  candidates=[];close();drawPage(false);save();notify('已加入 '+chosen.length+' 首本地音乐');
}
function stopFile(){
  if(!audioFile)return;
  const el=audioFile;audioFile=null;
  if(el.ticket){
    discardNext(el);
    stopFallback(el);cancelPreview(el);
    if(el.lookup&&!el.lookup.done&&el.lookup!==transfer?.lookup)forgetLookup(el.lookup);
    P.classList.remove("sy-connecting");
    if(!playing&&el.ready)ShiYin.pauseTrack(el.ticket);
    else ShiYin.stopTrack(el.ticket);
    return;
  }
  el.onended=el.onpause=null;el.pause();disconnectFileEqualizer(el);
  URL.revokeObjectURL(el.src);el.removeAttribute('src');el.load();
}
function startFile(){
  const file=localFiles.get(idx);
  const el=audioFile=new Audio(URL.createObjectURL(file));
  if(eqEnabled)applyFileEqualizer(el);
  el.currentTime=elapsed;
  el.onended=()=>{if(audioFile===el&&playing)skip(1,true)};
  el.onpause=()=>{if(audioFile===el&&!el.ended&&playing)setPlaying(false)};
  el.play().then(()=>{if(audioFile===el){el.ready=true;notePlay();planNext()}}).catch(()=>{if(audioFile===el){setPlaying(false);notify('无法播放这个文件')}});
}
