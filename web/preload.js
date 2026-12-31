// Warm only short-lived addresses. The audio engine alone owns the single
// gapless decoder. No polling or automatic refresh of an idle results page.
const warmJobs=new Map();
let warmTimer=0,albumIds=[],albumScrollTimer,albumStart=0,searchStart=0,upcoming=[];
let visibleTimer=0,lastScroll=-Infinity;
const warmKey=t=>[sourceMode,lxCurrent,quality,autoSwap,cacheActive,t.site,t.id].join(':');
// Browsing a local playlist must not change how a playing platform queue advances.
const browseWithSources=()=>!opened&&displayActive()&&(
  page==='search'?!platformSearch():page==='album'&&!platformPlayback(originOfList(currentList)));
const warmQueue=()=>!platformPlayback()&&playing&&audioFile?.ready&&upcoming.length>0;
// Never execute user-provided scripts during browsing or prefetch.
const canWarm=()=>false;
// Moving a long list should never walk the entire playlist or start lookups
// for every row that flashes past the screen.
function updateAlbumStart(){
  albumStart=0;
  if(!body.scrollTop||albumIds.length<=5)return;
  const first=body.querySelector('.sy-song-block,.sy-row');
  if(!first)return;
  const bounds=first.getBoundingClientRect();
  const height=bounds.height/(first.classList.contains('sy-song-block')?blockSize:1);
  if(height>0)albumStart=clamp(Math.floor((body.getBoundingClientRect().top-bounds.top)/height),0,albumIds.length-1);
}
body.addEventListener('scroll',()=>{
  if(opened||!(page==='album'&&albumIds.length>5||page==='search'&&orderedHits.length>5))return;
  lastScroll=performance.now();
  clearTimeout(visibleTimer);
  clearTimeout(albumScrollTimer);
  albumScrollTimer=setTimeout(()=>{
    if(opened)return;
    const prior=page==='search'?searchStart:albumStart;
    if(page==='album')updateAlbumStart();
    else if(page==='search'){
      const rows=$('#sy-song-hits')?.children;
      if(!rows?.length)return;
      const top=body.getBoundingClientRect().top;
      let low=0,high=rows.length-1;
      while(low<high){
        const mid=(low+high)>>1;
        if(rows[mid].getBoundingClientRect().bottom<=top)low=mid+1;
        else high=mid;
      }
      searchStart=low;
    }else return;
    if(canWarm()){
      if(prior!==(page==='search'?searchStart:albumStart))refreshWarm(0);
      else extendVisible();
    }
  },180);
},{passive:true});
function cancelPreview(owner){
  for(const [key,task] of pendingMatches)if(task.owner===owner)cancelMatch(key,task);
  for(const entry of streamLookups.values())if(entry.owner===owner&&!entry.done)forgetLookup(entry);
}

// One set of speculative lookups per playback ticket. A native retry takes
// over the same match/URL instead of restarting the request on the new site.
function stopFallback(f){
  if(!f)return;
  clearTimeout(f.fallbackTimer);
  delete f.checkConnection;
  if(f.probes){cancelPreview(f.probes);f.probes.clear()}
}
function watchConnection(f,t,run){
  if(!quickStart||!f.plan.fastFallback||!audioSites.includes(f.site))return;
  const picks=f.plan.choices.filter(p=>audioSites.includes(p.site)&&!f.triedSites.has(p.site));
  if(!picks.length)return;
  const probes=f.probes??=new Map();
  const start=performance.now();
  const kugou=f.site===6;
  function probe(pick){
    const job={done:false};
    probes.set(pick.site,job);
    const live=()=>audioFile===f&&!f.ready&&quickStart&&probes.get(pick.site)===job;
    prepareRecording(t,[pick],live,probes,f.plan.script).catch(()=>null).then(result=>{
      if(!live())return;
      job.done=true;job.ready=!!result;
      f.checkConnection?.();
    });
  }
  function check(){
    if(audioFile!==f||lxRun!==run||f.ready||!quickStart||f.checkConnection!==check)return;
    clearTimeout(f.fallbackTimer);
    const fast=displayActive()&&!conservePower,now=performance.now();
    const schedule=at=>{f.fallbackTimer=setTimeout(check,Math.max(0,at-now))};
    if(f.connectingAt&&!fast)return;
    const ready=picks.find(p=>probes.get(p.site)?.ready);
    if(ready){
      // Allow a separate grace period for the actual media connection.
      // Native code rechecks ownership and readiness on the audio thread.
      // A normal Kugou reply can take longer than another site's lookup.
      // Only allow a backup to overtake it after a real stall.
      const until=f.connectingAt?f.connectingAt+2400:start+(kugou?1800:fast?620:1600);
      if(now<until){schedule(until);return}
      delete f.checkConnection;
      ShiYin.preferReady(run,ready.site);
      return;
    }
    const running=picks.filter(p=>probes.has(p.site)&&!probes.get(p.site).done).length;
    const available=picks.filter(p=>!probes.has(p.site));
    if(!available.length||running>=(fast?2:1))return;
    // Stagger the two backups. When the next catalog also stalls, prefer
    // a known ID (often the original playlist entry) over another search.
    const delay=kugou?(running?850:550):fast?(running?360:140):400;
    const when=f.connectingAt?f.connectingAt+(running?900:600):start+delay;
    if(now<when){schedule(when);return}
    probe((running&&available.find(p=>p.id))||available[0]);
    if(fast&&!running&&available.length>1)schedule(when+220);
  }
  f.checkConnection=check;
  check();
}
function retireWarm(job,keep=false){
  clearTimeout(job.deadline);
  if(job.requests)cancelRequests(job);
  job.running=false;
  if(warmJobs.get(job.key)===job)warmJobs.delete(job.key);
  if(!keep)cancelPreview(job);
}
function stopWarming(selected){
  clearTimeout(visibleTimer);
  clearTimeout(pressTimer);
  pressed=null;
  clearTimeout(warmTimer);warmTimer=0;
  const key=selected&&warmKey(selected);
  for(const job of warmJobs.values())retireWarm(job,job.key===key);
}
function warmTargets(count=5){
  const visible=!browseWithSources()?[]:page==='search'?orderedHits.slice(searchStart,searchStart+count):page==='album'?
    albumIds.slice(albumStart,albumStart+count).map(id=>nativeSongs.get(id)):[];
  const next=warmQueue()?upcoming.map(id=>nativeSongs.get(id)):[];
  const current=playing&&nativeSongs.get(idx);
  const targets=new Map();
  for(const t of [...next,...visible]){
    if(!t?.id||t.site<0||t.download||t.site===current?.site&&t.id===current.id||
       downloads.has(idsByKey.get(t.site+':'+t.id)))continue;
    targets.set(warmKey(t),t);
  }
  return targets;
}
// Fill extra visible rows on taller screens within the same two-job limit.
function extendVisible(){
  if(!canWarm()||!displayActive()||opened||!['search','album'].includes(page))return;
  const bounds=body.getBoundingClientRect();
  let count=5;
  for(;count<8;count++){
    const row=page==='search'?$('#sy-song-hits')?.children[searchStart+count]:
      body.querySelector('[data-a="song:'+albumIds[albumStart+count]+'"]');
    if(!row)break;
    const rect=row.getBoundingClientRect();
    if(!rect.height||rect.top+rect.height/2>bounds.bottom||rect.bottom<bounds.top)break;
  }
  if(count===5)return;
  for(const [key,t] of warmTargets(count)){
    if(!warmJobs.has(key)&&(autoSwap||t.site===6))warmJobs.set(key,{key,t});
  }
  if(!warmTimer)pumpWarm();
}
function primeQueueConnection(job){
  const entry=job.lookup;
  if(!job.priority||!entry?.url||entry.primed||streamLookups.get(entry.key)!==entry)return;
  // A HEAD request warms DNS and TLS without fetching any audio. A host may
  // refuse HEAD while still allowing playback, so never reject the URL here.
  entry.primed=true;job.requests??=new Set();
  requestLx({url:entry.url,method:'HEAD',timeout:2200},job).catch(()=>{});
}
function refreshWarm(delay=55,keepFor=0){
  if(!canWarm()){stopWarming();return}
  clearTimeout(visibleTimer);
  if(displayActive()&&!opened&&(page==='search'||page==='album'))visibleTimer=setTimeout(extendVisible,260);
  const targets=warmTargets();
  const priority=new Set(warmQueue()?upcoming.map(id=>nativeSongs.get(id)).filter(Boolean).map(warmKey):[]);
  for(const job of warmJobs.values()){
    if(!targets.has(job.key)){retireWarm(job);continue}
    if(priority.has(job.key)&&job.started&&!job.running){
      const entry=job.lookup;
      const stale=entry&&(streamLookups.get(entry.key)!==entry||entry.expires<=Date.now()+keepFor);
      if(stale||(!job.ready&&(keepFor||!job.priority))){
        if(stale&&entry!==transfer?.lookup&&entry!==audioFile?.lookup)forgetLookup(entry);
        retireWarm(job);
      }
    }
  }
  clearTimeout(warmTimer);warmTimer=0;
  for(const [key,t] of targets){
    const job=warmJobs.get(key)||{key,t};
    job.priority=priority.has(key);
    warmJobs.set(key,job);
    if(job.ready)primeQueueConnection(job);
  }
  // Free both slots when the queue changes while visible rows are being searched.
  let needed=[...warmJobs.values()].filter(j=>j.priority&&(!j.started||j.running)).length;
  for(const job of [...warmJobs.values()]){
    if(job.running&&!job.priority&&++needed>2){retireWarm(job);warmJobs.set(job.key,{key:job.key,t:job.t})}
  }
  if(!warmJobs.size)return;
  if(delay===0)pumpWarm();
  else warmTimer=setTimeout(pumpWarm,delay);
}
function pumpWarm(){
  warmTimer=0;
  if(!canWarm()||ShiYin.offline()){stopWarming();return}
  const jobs=[...warmJobs.values()];
  const job=jobs.find(j=>j.priority&&!j.started)||jobs.find(j=>!j.started);
  if(!job||jobs.filter(j=>j.running).length>=2){
    // Compile one unused worker during idle time, before a cold tap.
    if(displayActive()&&!opened&&jobs.length&&(autoSwap||jobs.some(j=>j.t.site===6)))primeResolver();
    return;
  }
  // Separate the synchronous metadata/cache checks across UI frames.
  warmTimer=setTimeout(pumpWarm,32);
  runWarm(job);
}
function runWarm(job,pressedOnly=false){
  job.started=job.running=true;
  const live=()=>warmJobs.get(job.key)===job&&job.running&&canWarm();
  const done=result=>{
    if(!job.running)return;
    job.lookup=result?.lookup;job.ready=!!result;
    primeQueueConnection(job);
    clearTimeout(job.deadline);job.running=false;
    cancelPreview(job);
    if(warmJobs.get(job.key)===job&&!warmTimer)warmTimer=setTimeout(pumpWarm,24);
  };
  job.deadline=setTimeout(done,job.priority?9500:6000);
  const plan=nativePlan(job.t,-1,lxCurrent,false);
  const choices=plan.choices.slice(0,pressedOnly?1:job.priority?5:3);
  if(pressedOnly&&choices[0]?.site!==6){done();return}
  prepareRecording(job.t,choices,live,job).then(done,()=>done());
}

// Give a row outside the normal preview window the time between touch and
// click. A gesture may resolve an address only. Playback still needs a click.
let pressed,pressTimer;
function cancelPress(){
  clearTimeout(pressTimer);
  if(pressed?.job){
    retireWarm(pressed.job);
    refreshWarm();
  }
  pressed=null;
}
P.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  cancelPress();
  const action=e.target.closest('button[data-a]')?.dataset.a;
  const match=action?.match(/^(song:|catalog:open-)(\d+)$/);
  if(!match||!canWarm()||(opened?platformPlayback():!browseWithSources()))return;
  const t=match[1]==='song:'?nativeSongs.get(+match[2]):currentRows[+match[2]];
  if(!t?.id||t.site<0||t.download||(!autoSwap&&![4,5,6].includes(t.site))||
     downloads.has(idsByKey.get(t.site+':'+t.id)))return;
  const key=warmKey(t);
  if(warmJobs.get(key)?.started||ShiYin.offline()||performance.now()-lastScroll<90)return;
  // Android WebView may defer timers during a tap. Begin the lookup in
  // this event, without opening an audio stream or changing playback.
  const running=[...warmJobs.values()].filter(j=>j.running);
  if(running.length>=2)retireWarm(running.at(-1));
  const job={t,key};
  pressed={x:e.clientX,y:e.clientY,job};
  warmJobs.set(key,job);
  runWarm(job,true);
  pressTimer=setTimeout(cancelPress,1400);
},{passive:true});
P.addEventListener('pointermove',e=>{
  if(pressed&&Math.hypot(e.clientX-pressed.x,e.clientY-pressed.y)>10)cancelPress();
},{passive:true});
P.addEventListener('pointercancel',cancelPress);
window.addEventListener('blur',cancelPress);

// Sample a small shuffle window once. Manual Next and automatic advance both
// consume its head, so they cannot pick a different song from the warmed one.
let shuffleHead=-1;
function queuePreview(){
  const count=queue.length,at=queue.indexOf(idx);
  if(!count||repeat===2||at<0)return [];
  const limit=Math.min(2,count-1);
  if(repeat!==1){
    shuffleHead=-1;
    return Array.from({length:limit},(_,i)=>queue[(at+i+1)%count]);
  }
  const keep=shuffleHead===idx?upcoming:upcoming[0]===idx?upcoming.slice(1):[];
  const ids=keep.filter(id=>id!==idx&&queue.includes(id)).slice(0,limit);
  shuffleHead=idx;
  while(ids.length<limit){
    let start=Math.floor(Math.random()*count),found=false;
    for(let i=0;i<count;i++){
      const id=queue[(start+i)%count];
      if(id===idx||ids.includes(id))continue;
      ids.push(id);found=true;break;
    }
    if(!found)break;
  }
  return ids;
}
