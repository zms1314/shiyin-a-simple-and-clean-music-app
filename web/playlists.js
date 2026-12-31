// Read public playlist metadata directly from the sharing platform. Keep IDs as strings.
const platforms=['','QQ 音乐','网易云音乐','汽水音乐','酷我音乐','文件歌单'];
let importing=1;
function enterImport(){
  panel('导入歌单','<div class="sy-input">'+icon('Link2')+'<input id="sy-link" aria-label="歌单链接" placeholder="粘贴分享链接、分享文案或歌单 ID" maxlength="3000" autocomplete="off" enterkeyhint="go"></div>'+
    '<div class="sy-platforms">'+platforms.slice(1,5).map((p,i)=>tag('platform:'+(i+1),icon(['Music2','Disc3','AudioLines','Radio'][i])+p)).join('')+'</div>'+
    '<p class="sy-caption sy-import-note" role="status">粘贴公开歌单链接会自动识别平台。导入后将在“我的歌单”中新建歌单。</p>'+
    tag('importLink','一键导入','sy-action')+item('filelist','FileText','选择歌单文件','TXT / CSV / JSON'));
  markPlatform(importing);
}
function markPlatform(n){
  importing=n;
  $$('.sy-platforms button').forEach(b=>{
    const on=b.dataset.a==='platform:'+n;b.classList.toggle('sy-current',on);b.setAttribute('aria-pressed',on);
  });
}
function shareUrl(text){
  const u=text.match(/https?:\/\/[^\s<>"'，。！？、；【】《》「」（）]+/i)?.[0]?.replace(/[),.!;]+$/,'');
  try{
    const url=new URL(u);
    if(!url.username&&!url.password&&!url.port){url.protocol='https:';return url}
  }catch{}
}
function recognizeLink(value){
  const host=shareUrl(value)?.hostname||'';
  return [/(^|\.)y\.qq\.com$/,/(^|\.)(music\.163\.com|163cn\.tv)$/,/(^|\.)(douyin\.com|qishui\.com|qishui\.music|iesdouyin\.com)$/,/(^|\.)kuwo\.cn$/].findIndex(re=>re.test(host))+1;
}
function playlistCode(url,platform){
  const path=decodeURIComponent(url.pathname+url.search+url.hash).replaceAll('&amp;','&');
  const id=path.match(/\/(?:playlist(?:_detail|Detail)?|songlist|diss|taoge|toplist)(?:\/detail)?\/(\d{1,20})\b/i)?.[1]||
    path.match(/[?&#](?:disstid|dissid|playlist_?id|listid|songlistid|pid)=(\d{1,20})\b/i)?.[1];
  if(id)return id;
  if(/playlist|songlist|diss|taoge|toplist|playsquare/i.test(path)||platform===1&&/\/(?:base|n)\/yqq\/playsquare/.test(path))
    return path.match(/[?&#]id=(\d{1,20})\b/i)?.[1];
}
function importTask(){
  const button=$('[data-a=importLink]'),note=$('.sy-import-note');
  if(!button||button.disabled)return;
  const controls=$$('#sy-sheet input,.sy-platforms button,[data-a=importLink],[data-a=filelist]');
  controls.forEach(b=>b.disabled=true);
  button.textContent='正在导入…';note.classList.remove('sy-error');
  note.textContent='正在读取歌单…';
  return {
    live(){return button.isConnected},
    progress(n,total){note.textContent='正在读取曲目 · '+n+(total?' / '+total:'')+' 首'},
    error(msg){
      if(!button.isConnected)return;
      note.classList.add('sy-error');note.textContent=msg;
      controls.forEach(b=>b.disabled=false);button.textContent='一键导入';
    }
  };
}
const catalogText=s=>String(s??'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&apos;|&#39;/g,"'").replace(/&nbsp;/g,' ').trim().slice(0,144);
function artistText(a){
  return Array.isArray(a)?a.map(v=>catalogText(v?.name||v?.singerName||v?.simple_display_name||v)).filter(Boolean).join(' / '):catalogText(a);
}
function listTrack(site,s){
  if(!s)return;
  const id=String(s.songmid||s.mid||s.id||s.rid||'').replace(/^MUSIC_/,'');
  const title=catalogText(s.songname||s.name||s.title||s.songName);
  if(!title||!(site===1?/^[\da-z]{6,32}$/i:/^\d{1,20}$/).test(id))return;
  const artist=artistText(s.singer||s.ar||s.artists||s.artist);
  const album=catalogText(s.albumname||s.al?.name||s.album?.name||s.album);
  let cover='',time=Number(s.interval||s.dt||s.duration||s.time)||0;
  if((site===0||site===4)&&time>10000)time=Math.floor(time/1000);
  const mid=s.albummid||s.album?.mid;
  if(site===1&&/^[a-z0-9]{6,32}$/i.test(mid||''))cover='https://y.gtimg.cn/music/photo_new/T002R150x150M000'+mid+'.jpg';
  const pic=String(s.al?.picUrl||s.album?.picUrl||'').replace(/^http:/,'https:');
  if(site===0&&/^https:\/\/p\d+\.music\.126\.net\/[\w/=.-]+$/.test(pic))cover=pic+'?param=150y150';
  const art=s.album?.url_cover;
  if(site===4&&art?.uri&&art.urls?.[0])cover=art.urls[0]+art.uri+'~c5_800x800.jpg';
  if(site===2)cover=String(s.albumpic||s.artistPic||'').replace(/^http:/,'https:');
  return {site,id,title,artist,album,cover,time};
}
async function publicPlaylist(text,platform,task){
  const ref=['','https://y.qq.com/n/yqq/playlist','https://music.163.com/','https://music.douyin.com/','https://www.kuwo.cn/'][platform];
  async function read(url,redirect=false){
    if(!task.live())throw Error();
    const spec={url,playlist:true,timeout:8000,headers:{Referer:ref,'User-Agent':'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/124.0.0.0 Mobile Safari/537.36'}};
    let r=await requestLx(spec);
    if(task.live()&&(!r||r.statusCode>=500))r=await requestLx(spec);
    if(!task.live()||!r)throw Error();
    if(redirect)return r;
    if(r.statusCode!==200)throw Error();
    return JSON.parse(r.body);
  }
  let id=/^\d{1,20}$/.test(text)?text:null;
  if(!id){
    const url=shareUrl(text);
    id=playlistCode(url,platform);
    if(!id){
      const r=await read(url.href,true);
      if(recognizeLink(r.url||'')===platform)id=playlistCode(new URL(r.url),platform);
      if(!id&&platform===1)id=r.body.match(/(?:disstid|dissid|songlistid)["']?\s*[:=]\s*["']?(\d{5,20})\b/i)?.[1];
    }
    if(!id)throw new RangeError('请检查链接是否指向公开歌单，单曲和个人主页无法导入。');
  }
  const tracks=[];
  let name='',total=0;
  if(platform===2){
    const data=await read('https://music.163.com/api/v6/playlist/detail?id='+id+'&n=100&s=0');
    const list=data.playlist;
    if(!list)throw Error();
    name=list.name;
    const byId=new Map((list.tracks||[]).map(s=>[String(s.id),s]));
    const ids=list.trackIds?.length?list.trackIds.map(t=>String(t.id)).filter(v=>/^\d+$/.test(v)):[...byId.keys()];
    total=Math.max(list.trackCount||0,ids.length);
    const missing=ids.filter(k=>!byId.has(k));
    for(let i=0;i<missing.length;i+=100){
      task.progress(byId.size,total);
      const data=await read('https://music.163.com/api/song/detail/?ids='+encodeURIComponent('['+missing.slice(i,i+100).join(',')+']'));
      for(const s of data.songs||[])byId.set(String(s.id),s);
    }
    for(const key of ids)tracks.push(listTrack(0,byId.get(key)));
  }else if(platform===3){
    const cursors=new Set();
    let cursor='0';
    do{
      if(cursors.has(cursor)||!/^\d+$/.test(cursor)||cursors.size>=100)throw Error();
      cursors.add(cursor);
      const data=await read('https://beta-luna.douyin.com/luna/playlist/detail?playlist_id='+id+'&cursor='+cursor+'&count=100');
      if(!Array.isArray(data.media_resources))throw Error();
      name=name||data.playlist?.title;
      total=Number(data.playlist?.resource_cnt?.track_cnt||data.playlist?.count_tracks)||total;
      for(const v of data.media_resources)tracks.push(listTrack(4,v.entity?.track_wrapper?.track||v.entity?.track));
      task.progress(tracks.length,total);
      if(!data.has_more)break;
      cursor=String(data.next_cursor);
    }while(true);
  }else{
    const qq=platform===1;
    let offset=0;
    const seen=new Set();
    do{
      const data=await read(qq?'https://c.y.qq.com/qzone/fcg-bin/fcg_ucc_getcdinfo_byids_cp.fcg?type=1&utf8=1&disstid='+id+'&loginUin=0&format=json&song_begin='+offset+'&song_num=100':
        'https://nplserver.kuwo.cn/pl.svc?op=getlistinfo&pid='+id+'&pn='+offset/100+'&rn=100&encode=utf8&keyset=pl2012&vipver=MUSIC_9.1.1.2_BCS2&newver=1');
      const list=qq?data.cdlist?.[0]:data;
      if(!list)throw Error();
      const batch=qq?list.songlist:list.musiclist;
      name=name||list.dissname||list.title;
      total=Number(list.total_song_num||list.songnum||list.total)||0;
      if(!batch?.length)break;
      const first=String(batch[0].songmid||batch[0].id);
      if(seen.has(first)||offset>=10000)throw Error();
      seen.add(first);
      for(const s of batch)tracks.push(listTrack(qq?1:2,s));
      offset+=qq?batch.length:100;
      task.progress(tracks.length,total);
    }while(offset<total);
  }
  return {name,tracks,total,source:platforms[platform]};
}
function addImported(task,{name,tracks,total,source}){
  if(!task.live())return;
  const good=tracks.filter(t=>t!==undefined&&t!==null);
  if(!good.length){task.error('没有读到歌曲。请确认歌单公开、非空，或换一个分享链接。');return}
  const before=songs.length;
  const ids=[...new Set(good.map(t=>typeof t==='number'?t:registerTrack(t)))];
  const base=catalogText(name)||source+'歌单';
  let title=base,suffix=2;
  while(lists.some(l=>l[0]===title))title=base+' ('+(suffix++)+')';
  lists.push([title,ids[0],ids,source]);
  if(!storePlayer()){
    lists.pop();
    for(let id=before;id<songs.length;id++){
      const t=nativeSongs.get(id);idsByKey.delete(t.site+':'+t.id);nativeSongs.delete(id);savedIndex.delete(id);
    }
    songs.length=counts.length=before;catalogDirty=true;
    task.error('存储空间不足，歌单未导入。');return;
  }
  refreshPlaylistScope();
  currentList=lists.length-1;
  nav('library');nav('album');
  const missing=Math.max(total||0,tracks.length)-good.length;
  const duplicates=good.length-ids.length;
  const msg='已导入 '+ids.length+' 首'+(missing?'，未读到 '+missing+' 首':'')+(duplicates?'，跳过重复 '+duplicates+' 首':'');
  if(missing)panel('已加入我的歌单','<p class="sy-caption">'+msg+'。平台可能只开放了部分曲目。</p>'+tag('close','查看歌单','sy-action'));
  else notify(msg);
}
async function importLink(){
  const text=$('#sy-link').value.trim(),task=importTask();if(!task)return;
  const platform=/^\d{1,20}$/.test(text)?importing:recognizeLink(text);
  if(!platform){task.error('请粘贴支持的平台歌单链接，或选择平台后输入歌单 ID。');return}
  markPlatform(platform);$('#sy-link').blur();
  try{addImported(task,await publicPlaylist(text,platform,task))}
  catch(e){task.error(e instanceof RangeError?e.message:'无法读取'+platforms[platform]+'歌单，请检查网络和公开权限后重试。')}
}

function splitSongLine(line){
  if(!/[,\t，]/.test(line))return line.split(/\s+[-–—]\s+/,2);
  const fields=[];let quoted=false,value='';
  for(let i=0;i<line.length;i++){
    const c=line[i];
    if(c==='"'){
      if(quoted&&line[i+1]==='"'){value+='"';i++}
      else quoted=!quoted;
    }else if(!quoted&&/[,\t，]/.test(c)){fields.push(value.trim());value=''}
    else value+=c;
  }
  fields.push(value.trim());return fields;
}
async function loadSongfile(input){
  const file=input.files?.[0];input.value='';if(!file)return;
  const task=importTask();if(!task)return;
  if(file.size>3000000){task.error('请选择小于 3 MB 的歌单文件。');return}
  try{
    const text=(await file.text()).trim();
    let name=file.name.replace(/\.[^.]+$/,''),entries=[];
    if(/\.json$/i.test(file.name)){
      const data=JSON.parse(text),list=data.playlist||data.cdlist?.[0]||data.result||data;
      name=list.name||list.dissname||list.title||name;
      entries=list.tracks||list.songs||list.songlist||list.musiclist||list.musicList||list;
    }else{
      const lines=text.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
      const header=splitSongLine(lines[0]||'');
      const title=header.findIndex(k=>/^(歌曲名?称?|歌名|曲名|标题|title|name|song)$/i.test(k));
      const artist=header.findIndex(k=>/^(歌手|艺人|艺术家|artist|singer)$/i.test(k));
      if(title>=0&&artist>=0){
        entries=lines.slice(1).map(l=>{const row=splitSongLine(l);return {title:row[title],artist:row[artist]}});
      }else entries=lines;
    }
    if(!Array.isArray(entries)||entries.length>10000)throw Error();
    const known=new Map();
    for(const [id,t] of nativeSongs){
      for(const key of [t.title,t.title+'|'+t.artist,t.artist+'|'+t.title])known.set(folded(key),id);
    }
    const tracks=entries.map(raw=>{
      const s=typeof raw==='string'?splitSongLine(raw.trim().replace(/^\d+[.、)]\s*/,'')):raw;
      if(!s)return;
      const site=s.songmid?1:s.ar||s.artists&&s.album?.picUrl?0:s.MINFO?2:-1;
      if(site>=0){const item=listTrack(site,s);if(item)return item}
      const title=catalogText(s.title||s.name||s.songName||s.songname||s[0]);
      const artist=artistText(s.artist||s.artists||s.singers||s.singer||s.ar||s[1]);
      if(!title)return;
      const id=folded(title+'|'+artist),found=known.get(artist?id:folded(title));
      if(found!==undefined)return found;
      // Resolve a metadata-only record lazily when played. No requests for every row on import.
      return {site:5,id,title,artist,album:'',time:0};
    });
    addImported(task,{tracks,name,source:'文件歌单'});
  }catch{task.error('无法读取歌单文件，请检查 TXT、CSV 或 JSON 格式。')}
}

