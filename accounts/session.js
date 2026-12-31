// Never forward raw platform responses, session data or a login key to the player.
const sendAccount = packet => AccountHost.emit(JSON.stringify(packet));
const safeId = value => /^[\w.-]{1,128}$/.test(String(value??''))?String(value):'';
const label = value => typeof value==='string'?value.trim().slice(0,160):'';
function picture(value){
  try{
    const url=new URL(String(value||'').trim().replace(/^\/\//,'https://').replace(/(?:\{size\}|%7Bsize%7D)/ig,'240'));
    if(!/^https?:$/.test(url.protocol)||url.username||url.password||url.port)return '';
    url.protocol='https:';
    return url.href.length<=1500?url.href:'';
  }catch{return ''}
}
function profile(raw){
  if(!raw?.loggedIn)return null;
  const id=safeId(raw.userId||raw.uin||raw.userid);
  if(!id||id==='0')return null;
  return {id,nickname:label(raw.nickname),avatar:picture(raw.avatar||raw.avatarUrl)};
}
function shelfRows(rows){
  const out=[],seen=new Set();
  for(const row of rows){
    const id=safeId(row?.id||row?.listId);
    if(!id||seen.has(id)||row.type==='album')continue;
    seen.add(id);
    out.push({id,dirid:safeId(row.dirid),globalId:safeId(row.globalCollectionId),
      title:label(row.name)||'未命名歌单',count:Math.max(0,Number(row.trackCount)||0),
      cover:picture(row.cover)||picture(row.coverUrl)||picture(row.picUrl)||picture(row.logo)||picture(row.disslogo),saved:!!row.subscribed});
  }
  return out;
}
function accountTracks(rows,provider){
  const out=[],seen=new Set();
  for(const row of rows){
    if(!row)continue;
    let id=safeId(row.mid||row.hash||row.id);
    if(provider==='kugou')id=id.toUpperCase();
    if(!id||seen.has(id)||!label(row.name))continue;
    seen.add(id);
    out.push({id,title:label(row.name),artist:label(row.artist),album:label(row.album),
      albumId:safeId(row.albumId),mediaMid:safeId(row.mediaMid),albumAudioId:safeId(row.albumAudioId),
      hash320:safeId(row.hash320),hashSq:safeId(row.hashSq),
      time:Math.max(0,Math.round(Number(row.duration)/1000)||0),cover:picture(row.cover)||picture(row.picUrl)||
        picture(row.album?.picUrl)||picture(row.albumImg)||picture(row.imgurl)});
  }
  return out;
}

// One poll at a time, including when the Activity returns from the scanner.
let wakeAccountPoll=null,checkQueued=false,checkingQr=false,qqConfirming=false;
function checkAccountNow(){
  if(!checkingQr||qqConfirming)return;
  checkQueued=true;
  wakeAccountPoll?.();
}
function notifyQqConfirmation(){
  if(qqConfirming)return;
  qqConfirming=true;
  sendAccount({kind:'confirming'});
}
function waitForCheck(){
  if(checkQueued)return Promise.resolve();
  return new Promise(resolve=>{
    const done=()=>{clearTimeout(timer);wakeAccountPoll=null;resolve()};
    const timer=setTimeout(done,2000);
    wakeAccountPoll=done;
  });
}
async function authorize(provider){
  checkQueued=false;qqConfirming=false;
  const qr=await FoliaAccounts.startProviderLogin(provider);
  if(!qr.key||!/^data:image\/(?:png|svg\+xml);base64,[a-z0-9+/=]+$/i.test(qr.qrimg))throw Error('qr');
  checkingQr=true;
  sendAccount({kind:'qr',image:qr.qrimg});
  const deadline=Date.now()+175000;
  let failures=0,scanned=false,exchanges=0;
  while(Date.now()<deadline){
    await waitForCheck();
    const requested=checkQueued;checkQueued=false;
    let poll;
    try{poll=await FoliaAccounts.pollProviderLogin(provider,qr.key);failures=0}
    catch{
      if(++failures>=3)throw Error(qqConfirming?'qqExchange':'network');
      sendAccount({kind:'retrying'});continue;
    }
    if(poll.state==='confirmed')return poll.user;
    if(qqConfirming){
      if(poll.state==='expired'||poll.state==='error'||++exchanges>16)throw Error('qqExchange');
      continue;
    }
    if(poll.state==='expired')return null;
    if(poll.state==='scanned')scanned=true;
    if(poll.state==='error')throw Error(provider==='qq'?'network':'confirmation');
    if(scanned)sendAccount({kind:'scanned'});
    else if(requested||provider==='qq')sendAccount({kind:'waiting'});
  }
  if(qqConfirming)throw Error('qqExchange');
  return null;
}

async function startAccountTask(provider,op,input){
  const fail=reason=>sendAccount({kind:'error',reason});
  let known,phase=op==='login'?'login':'sync';
  try{
    if(op==='login'){
      try{known=await authorize(provider)}
      catch(error){return fail(['network','qqExchange'].includes(error.message)?error.message:'login')}
      finally{checkingQr=false;wakeAccountPoll=null}
      if(!known)return fail('expired');
      phase='profile';
      if(provider==='qq'){
        // Separate a confirmed login from the slower read-only playlist queries.
        const user=profile(known);
        if(!user)return fail('profile');
        accountState.uid=user.id;
        if(!AccountHost.store(JSON.stringify(accountState)))return fail('storage');
        sendAccount({kind:'connected',user});
        phase='sync';
      }else sendAccount({kind:'fetching'});
    }else{
      const saved=AccountHost.read();
      if(!saved)return fail('session');
      accountState=JSON.parse(saved);
      if(!accountState.uid||accountState.uid!==input.uid)return fail('session');
    }
    if(op==='stream'){
      phase='network';
      return sendAccount(await FoliaAccounts.resolvePlayback(provider,input));
    }
    if(op==='tracks'){
      const data=await FoliaAccounts.readTracks(provider,input);
      const rows=data?.tracks||data?.songs;
      if(!Array.isArray(rows)||!rows.length)return fail('empty');
      const tracks=accountTracks(rows,provider);
      if(!tracks.length)return fail('empty');
      AccountHost.store(JSON.stringify(accountState));
      return sendAccount({kind:'tracks',tracks,total:Math.max(Number(data.trackCount)||0,rows.length)});
    }
    const {user,result}=await FoliaAccounts.readLibrary(provider,known);
    if(!user?.loggedIn||result?.loggedIn===false)return fail(op==='login'?'profile':'session');
    const who=profile(user)||profile(known);
    if(!who||!Array.isArray(result?.playlists)||result.pendingProfile)return fail('profile');
    if(op!=='login'&&accountState.uid!==who.id)return fail('session');
    accountState.uid=who.id;
    const lists=shelfRows(result.playlists);
    if(!AccountHost.store(JSON.stringify(accountState)))return fail('storage');
    sendAccount({kind:'library',user:who,lists});
  }catch{return fail(phase)}
}
