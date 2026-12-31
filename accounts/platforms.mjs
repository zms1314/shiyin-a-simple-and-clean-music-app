// Adapted from whycfawa/folia-android, AGPL-3.0. Only QR sign-in and read operations.
import { startProviderLogin as startOther, pollProviderLogin as checkOther } from './api/login.js';
import { qqNativeCreateLoginQr, qqNativeCheckLoginQr } from './api/qq-native-login.js';
import { qqCookiePlaybackKey, qqCookieUin } from './api/cookies.js';
import { getNeteaseCookie, handleUserPlaylists, handlePlaylistTracks, handleSongUrl } from './api/netease.js';
import { getQQCookie, getQQLoginStatus, handleQQUserPlaylists, handleQQPlaylistTracks, handleQQSongUrl, qqSongDetailsBatch } from './api/qq.js';
import { ensureKGCookie, getKGLoginStatus, handleKGUserPlaylists, handleKGPlaylistTracks, handleKGSongUrl } from './api/kugou.js';

// Only the native player consumes the transient result. Never return upstream diagnostics.
export async function resolvePlayback(provider,input){
  const quality=['standard','exhigh','lossless','hires'][input.quality]||'standard';
  const error=reason=>({kind:'error',reason});
  let result;
  if(!input.id||!input.uid)return error('session');
  if(provider==='qq'&&/^[a-zA-Z0-9]+$/.test(input.id)){
    const cookie=await getQQCookie();
    if(!qqCookiePlaybackKey(cookie)||qqCookieUin(cookie)!==input.uid)return error('session');
    result=await handleQQSongUrl(input.id,input.mediaMid,quality,cookie);
  }else if(provider==='netease'&&/^\d+$/.test(input.id)){
    const cookie=await getNeteaseCookie();
    if(!cookie)return error('session');
    result=await handleSongUrl(input.id,cookie,quality);
  }else if(provider==='kugou'&&/^[a-f0-9]{32}$/i.test(input.id)){
    const cookie=await ensureKGCookie();
    if(!cookie)return error('session');
    result=await handleKGSongUrl(input.id,input.albumId,input.albumAudioId,quality==='hires'?'lossless':quality,cookie,
      {hash320:input.hash320,hashSq:input.hashSq});
  }else return error('unavailable');
  if(result?.loggedIn===false||result?.reason==='login_required')return error('session');
  if(result?.trial||result?.preview||result?.restriction||result?.reason==='vip_required')return error('restricted');
  if(result?.loggedIn!==true||result?.playable!==true||!result.url)return error('unavailable');
  return {kind:'stream',url:result.url};
}

export async function startProviderLogin(provider){
  if(provider!=='qq')return startOther(provider);
  const {qrcodeId,qrimg}=await qqNativeCreateLoginQr();
  return {key:qrcodeId,qrimg};
}
export async function pollProviderLogin(provider,key){
  if(provider!=='qq')return checkOther(provider,key);
  const reply=await qqNativeCheckLoginQr(key);
  if(reply.refresh)return {state:'expired'};
  if(reply.status==='error')return {state:'error'};
  if(!reply.loggedIn)return {state:reply.status==='scanned'?'scanned':'waiting'};
  const session=await getQQCookie();
  if(!qqCookiePlaybackKey(session)||!qqCookieUin(session))return {state:'error'};
  const user=await getQQLoginStatus(session);
  if(!user?.loggedIn||String(user.userId||user.uin)!==qqCookieUin(session))return {state:'error'};
  return {state:'confirmed',user};
}
export async function readLibrary(provider, known) {
  let user, result;
  if (provider === 'netease') {
    const session = await getNeteaseCookie();
    result = await handleUserPlaylists(session, 1000);
    user = result;
  } else if (provider === 'qq') {
    const session = await getQQCookie();
    user = known || await getQQLoginStatus(session);
    if (user.loggedIn) result = await handleQQUserPlaylists(session);
  } else if (provider === 'kugou') {
    const session = await ensureKGCookie();
    user = known || await getKGLoginStatus(session);
    if (user.loggedIn) result = await handleKGUserPlaylists(session);
  }
  return { user, result };
}
export async function readTracks(provider, list) {
  if (provider === 'netease') return handlePlaylistTracks(list.id, await getNeteaseCookie());
  if (provider === 'qq') {
    const cookie=await getQQCookie();
    const result=await handleQQPlaylistTracks(list.id,cookie,{dirid:list.dirid});
    const missing=(result?.tracks||result?.songs||[]).filter(t=>t?.mid&&!t.cover);
    if(missing.length)await qqSongDetailsBatch(missing.slice(0,200),cookie).catch(()=>{});
    return result;
  }
  if (provider === 'kugou') return handleKGPlaylistTracks(list.id, await ensureKGCookie(), list.globalId);
  throw Error('unknown platform');
}
