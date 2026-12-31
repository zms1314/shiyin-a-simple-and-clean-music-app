// Catalog records and playable URLs have different lifetimes. Keep only
// confirmed recording metadata across restarts, never a signed URL.
const matchStorage='shiyin.recordings.v1',recordings=new Map(),pendingMatches=new Map();
const emptyMatches=new Map();
const audioSites=[6,0,1,2,7];
let matchEpoch=0;
try{
  for(const [key,row] of JSON.parse(localStorage.getItem(matchStorage)||'[]').slice(-160)){
    if(row?.confirmed&&typeof row.id==='string'&&/^[a-z0-9]{1,64}$/i.test(row.id))recordings.set(key,row);
  }
}catch{}
function matchKey(t,site){return JSON.stringify([sourceId(),t.site,t.id,site])}
function rememberRecording(t,row,confirmed=false){
  if(!row||!audioSites.includes(row.site)||row.site===t.site&&row.id===t.id)return;
  const key=matchKey(t,row.site),prior=recordings.get(key);
  if(prior?.id===row.id&&prior.confirmed)return;
  const {site,id,title,artist,time,album,albumId,copyrightId}=row;
  recordings.delete(key);
  recordings.set(key,{site,id,title,artist,time,album,albumId,copyrightId,confirmed});
  while(recordings.size>240)recordings.delete(recordings.keys().next().value);
  if(confirmed)try{
    localStorage.setItem(matchStorage,JSON.stringify([...recordings].filter(([,r])=>r.confirmed).slice(-160)));
  }catch{}
}
function cancelMatch(key,task){
  task.cancelled=true;
  pendingMatches.delete(key);
  cancelRequests(task);
}
function resetMatching(clear=false){
  for(const [key,task] of pendingMatches)cancelMatch(key,task);
  matchEpoch++;pendingMatches.clear();emptyMatches.clear();
  for(const [key,row] of recordings)if(clear||!row.confirmed)recordings.delete(key);
  if(clear)localStorage.removeItem(matchStorage);
}
// Keep version words (Live, 伴奏, Remix, 翻唱, …) significant. Only discard
// punctuation and a trailing film/TV credit, never arbitrary parentheses.
function songName(value){
  return folded(value).replace(/[(【\[][^()【】\[\]]*(?:主题曲|片头曲|片尾曲|插曲|推广曲)[)】\]]$/,'')
    .replace(/[“”"'‘’《》()【】\[\]_.·:：,，!！?？‐‑–—-]/g,'');
}
function singerNames(value){
  return String(value||'').normalize('NFKC').toLowerCase()
    .split(/\s+(?:feat\.?|ft\.?|featuring|with|x)\s+|[、,&/;|+]/i)
    .map(folded).filter(s=>s&&!/^(未知歌手|未知艺术家|unknown(artist)?)$/.test(s)).sort();
}
// Search rows are immutable. Reuse title normalization across the queue
// instead of parsing every singer on every page for each preview.
const normalizedTitles=new WeakMap();
function bestRecording(t,rows,exclude=''){
  const title=songName(t.title),singers=singerNames(t.artist);
  if(!title)return;
  const reversed=t.site===5?songName(t.artist):'';
  let best,score=-Infinity;
  for(const row of rows||[]){
    if(!row?.id||row.id===exclude||!/^[a-z0-9]{1,64}$/i.test(row.id))continue;
    const timed=t.time>0&&row.time>0,diff=timed?Math.abs(t.time-row.time):0;
    if(diff>7)continue;
    let name=normalizedTitles.get(row);
    if(name===undefined){name=songName(row.title);normalizedTitles.set(row,name)}
    if(name!==title&&(!reversed||name!==reversed))continue;
    const artists=singerNames(row.artist);
    const [few,many]=singers.length<artists.length?[singers,artists]:[artists,singers];
    let rank;
    if(name===title){
      if(!singers.length)rank=1;
      else if(singers.join('|')===artists.join('|'))rank=4;
      else if(timed&&diff<=3&&few.length&&few.length<many.length&&few.every(s=>many.includes(s)))rank=2;
      else continue;
    }else if(t.site===5&&name===reversed&&singerNames(t.title).join('|')===artists.join('|'))rank=3;
    else continue;
    const value=rank*100+(folded(t.title)===folded(row.title)?15:0)+(timed?10-diff:0)+
      (t.album&&folded(t.album)===folded(row.album)?20:0);
    if(value>score){best=row;score=value}
  }
  return best;
}
function matchingTrack(t,site,exclude=''){
  const saved=recordings.get(matchKey(t,site));
  if(saved?.site===site&&bestRecording(t,[saved],exclude))return saved;
  if(t.site===site&&t.id!==exclude)return t;
  // A bare title may refer to many artists. Use a fresh ranked catalog page
  // instead of picking an arbitrary copy from an unrelated previous search.
  if(!singerNames(t.artist).length)return;
  const current=bestRecording(t,results.get(site),exclude);
  if(current)return current;
  for(const page of [...recentPages.values()].reverse()){
    if(page.items[0]?.site!==site||Date.now()-page.at>90000)continue;
    const row=bestRecording(t,page.items,exclude);
    if(row)return row;
  }
}
function boundedResult(promise,ms){
  let timer;
  const limit=new Promise(done=>{timer=setTimeout(done,ms)});
  return Promise.race([promise,limit]).finally(()=>clearTimeout(timer));
}
async function findRecording(t,site,exclude='',owner=null,catalogOnly=false){
  const known=matchingTrack(t,site,exclude);
  if(known)return known;
  if(!audioSites.includes(site)||!catalogOnly&&!searchSites().includes(site)||ShiYin.offline())return;
  const key=matchKey(t,site)+':'+exclude,epoch=matchEpoch;
  const pending=pendingMatches.get(key);
  if(pending){
    if(pending.owner!==owner)pending.owner=null;
    return pending.promise;
  }
  if(emptyMatches.get(key)>Date.now())return;
  if(site===6&&!catalogOnly)primeResolver(owner?.plan?.script);
  const deadline=Date.now()+3600,task={owner,requests:new Set()};
  const live=()=>!task.cancelled&&epoch===matchEpoch&&Date.now()<deadline;
  const request=(async()=>{
    const title=t.title.trim(),artist=singerNames(t.artist).length?t.artist.trim():'';
    const terms=new Set([[title,artist].filter(Boolean).join(' '),title]);
    if(t.site===5&&artist)terms.add(artist);
    for(const term of terms){
      if(!term||!live())return;
      const text=term.slice(0,144);
      const rows=site<=2?await bridgeRequest(id=>ShiYin.lookupCatalog(id,site,text),3600,task):
        (await extraPage(site,text,1,true,task)).tracks;
      if(!rows||!live())return;
      const row=bestRecording(t,rows,exclude);
      if(row){rememberRecording(t,row);return row}
    }
    // Avoid repeating a successful but empty prefetch on tap. A network
    // failure or timeout is never remembered as a negative result.
    emptyMatches.set(key,Date.now()+12000);
    if(emptyMatches.size>64)emptyMatches.delete(emptyMatches.keys().next().value);
  })();
  task.promise=boundedResult(request,3600).catch(()=>null).finally(()=>{
    if(pendingMatches.get(key)===task)cancelMatch(key,task);
  });
  pendingMatches.set(key,task);
  return task.promise;
}
