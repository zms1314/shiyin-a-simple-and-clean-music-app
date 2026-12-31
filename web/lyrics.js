// Lyrics are independent of the audio URL. Keep the exact recording ID first,
// and do not let a late response change a different track's screen.
const lyricRequests=new Map(),lyricKey=t=>t.site+':'+t.id;
const savedLyricsKey='shiyin.downloaded.lyrics';
function readSavedLyrics(t){
  if(!t.download)return;
  try{
    const entry=JSON.parse(localStorage.getItem(savedLyricsKey)||'[]').find(x=>x.key===lyricKey(t));
    if(entry?.lines?.length)return entry.lines;
  }catch{}
}
function saveLyrics(t,lines){
  if(!t.download||!lines?.length)return;
  try{
    const key=lyricKey(t);
    const items=JSON.parse(localStorage.getItem(savedLyricsKey)||'[]').filter(x=>x.key!==key);
    // Separate from the library snapshot. Limit the offline cache to 400k characters.
    items.unshift({key,lines});
    let text=JSON.stringify(items);
    while(items.length&&text.length>400000){items.pop();text=JSON.stringify(items)}
    localStorage.setItem(savedLyricsKey,text);
  }catch{}
}
async function kugouLyrics(t){
  const duration=Math.round(t.time*1000);
  const hash=t.site===6?'&hash='+encodeURIComponent(t.id):'';
  const base='https://lyrics.kugou.com/';
  const info=await musicJson(base+'search?ver=1&man=yes&client=pc'+hash+'&duration='+duration+
    '&keyword='+encodeURIComponent(t.artist+' - '+t.title));
  const sameArtist=s=>folded(s).replace(/[、,&/，;；]/g,'');
  const candidate=info.candidates?.find(c=>c.id&&c.accesskey&&(!duration||Math.abs(c.duration-duration)<4500)&&
    (hash||folded(c.song)===folded(t.title)&&sameArtist(c.singer)===sameArtist(t.artist)));
  if(!candidate)return [];
  const data=await musicJson(base+'download?ver=1&client=pc&id='+encodeURIComponent(candidate.id)+
    '&accesskey='+encodeURIComponent(candidate.accesskey)+'&fmt=lrc&charset=utf8');
  if(!data.content||data.content.length>270000)return [];
  return readLrc(new TextDecoder().decode(Uint8Array.from(atob(data.content),ch=>ch.charCodeAt(0))));
}
async function platformLyrics(t){
  const id=encodeURIComponent(t.id);
  if(t.site===0){
    const data=await musicJson('https://music.163.com/api/song/lyric?id='+id+'&lv=-1&kv=-1&tv=-1','https://music.163.com/');
    return readLrc(data.lrc?.lyric||'');
  }
  if(t.site===1){
    const data=await musicJson('https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg?format=json&nobase64=1&songmid='+id,'https://y.qq.com/');
    return readLrc((data.lyric||'').replace(/&#(\d{1,5});/g,(_,n)=>String.fromCharCode(+n)).replaceAll('&amp;','&'));
  }
  if(t.site===6)return kugouLyrics(t);
  if(t.site===7&&/^https:\/\/d\.musicapp\.migu\.cn\//.test(t.lyricUrl)){
    const r=await requestLx({url:t.lyricUrl,timeout:6000});
    return readLrc(r?.body||'');
  }
  return [];
}
function requestLyrics(t){
  const key=lyricKey(t);
  if(lyricRequests.has(key))return lyricRequests.get(key);
  const task=(async()=>{
    let lines=await platformLyrics(t).catch(()=>[]);
    if(!lines.length&&!platformPlayback()&&displayActive()&&sourceMode==='lx'&&[0,1,2,4,5,7].includes(t.site)&&t.artist&&t.time>0)
      lines=await kugouLyrics(t).catch(()=>[]);
    return lines;
  })().finally(()=>lyricRequests.delete(key));
  lyricRequests.set(key,task);
  return task;
}
async function loadTrackLyrics(t,f){
  const cached=readSavedLyrics(t);
  if(cached){setStreamText('',cached);return}
  if((!platformPlayback()&&sourceMode==='off')||ShiYin.offline()){setStreamText('暂无离线歌词');return}
  setStreamText('正在获取歌词');
  const row=f.recording||t;
  let lines=await requestLyrics(row);
  if(!lines.length&&!displayActive()){f.lyricsDeferred=true;return}
  if(!lines.length&&row.site!==t.site&&audioFile===f&&[0,1,6,7].includes(t.site))lines=await requestLyrics(t);
  if(audioFile!==f||nativeSongs.get(idx)!==t||localLyrics.has(idx)||plainLyrics.has(idx)||t.attachedLyrics)return;
  setStreamText('暂无歌词',lines);
  saveLyrics(t,lines);
}
function keepDownloadedLyrics(id,t){
  const times=localLyrics.get(id);
  if(times){
    const text=songs[id][5].split('|');
    const marks=lyricAnchors.get(times);
    saveLyrics(t,times.map((v,i)=>marks?.[i]?[v,text[i],marks[i]]:[v,text[i]]));
  }else if(sourceMode!=='off')requestLyrics(t).then(lines=>saveLyrics(t,lines));
}
