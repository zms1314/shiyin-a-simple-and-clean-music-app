// Limit Folia's playback handlers to the authenticated provider and read-only actions.
// Fail the build if the pinned upstream changes around an edit.
const fs=require('node:fs');
module.exports=build=>{
  build.onLoad({filter:/[\\/]api[\\/]netease\.js$/},({path})=>{
    const src=fs.readFileSync(path,'utf8');
    const line='const tracks = (Array.isArray(rawTracks) ? rawTracks : []).map(mapSongRecord).filter((s) => s.id);';
    if(!src.includes(line))throw Error('Review NetEase artwork adapter');
    return {contents:src.replace(line,'const tracks = await backfillSongCovers(Array.isArray(rawTracks) ? rawTracks : [], cookie);')};
  });
  build.onLoad({filter:/[\\/]api[\\/](?:qq|kugou)\.js$/},({path})=>{
    let contents=fs.readFileSync(path,'utf8').replace(/\r\n/g,'\n');
    function replaceSection(scope,from,to,replacement){
      const start=contents.indexOf(scope), a=contents.indexOf(from,start), b=contents.indexOf(to,a+1);
      if(start<0||a<0||b<0)throw Error('Review Folia playback adapter: '+scope);
      contents=contents.slice(0,a)+replacement+contents.slice(b);
    }
    if(path.endsWith('qq.js')){
      const scope='export async function handleQQSongUrl(';
      replaceSection(scope,'  const comm = { uin, format:', '  const vkeyPayload =', '  const comm = buildQQAuthComm(cookieHeader);\n');
      replaceSection(scope,'  if (!detailMeta) {','  const requestedQuality','');
      replaceSection(scope,'  // 现场：账号有会员','  if (purl) {\n    const sip',[
        '  const { data, info } = readVkey(await qqMusicRequest(vkeyPayload, cookieHeader));',
        '  const purl = info && !Number(info.result || info.code || 0) && !info.trial && !info.preview && info.purl;',
        ''
      ].join('\n'));
    }else{
      const scope='export async function handleKGSongUrl(';
      // Unlike a long-lived Folia tab, the player gets a fresh isolated WebView
      // per track. Reuse the existing login, never probe membership on every play.
      replaceSection(scope,'  const loginBeforeVip = await getKGPlayContext(', '  cookieHeader = auth.cookieHeader ||',
        '  const auth = await ensureKGAndroidAuth(cookieHeader, { requireAppToken: true });\n');
      replaceSection(scope,'  let login = await getKGPlayContext(', '  const hasVipToken =',[
        '  const userId=kgCookieUserId(cookieHeader);',
        '  const login={userId,loggedIn:!!(userId && kgCookieToken(cookieHeader)),vipType:kgCookieVipType(cookieHeader)};',
        '  if(!login.loggedIn)return { loggedIn:false, playable:false };',''
      ].join('\n'));
      // The original short deadline was followed by several alternative resolvers.
      contents=contents.replace('const KG_FAST_SONG_URL_DEADLINE_MS = 1500;', 'const KG_FAST_SONG_URL_DEADLINE_MS = 8500;');
      replaceSection('function extractKGCover(', '  return normalizeKGCover(', '\n}', [
        '  const album=item.album_info||item.albumInfo||{}, audio=item.audio_info||item.audioInfo||{};',
        '  for(const candidate of [item.Image,item.img,item.album_img,item.album_sizable_cover,item.albumimg,item.AlbumImage,',
        '    album.sizable_cover,album.album_sizable_cover,album.cover,album.imgurl,album.img,audio.album_img,audio.cover,',
        '    trans.union_cover,trans.unionCover,trans.album_img,trans.imgurl,item.cover,item.cover_url,item.imgurl,item.pic]){',
        '    const cover=normalizeKGCover(candidate,size||240);',
        '    if(/^https:\\/\\//i.test(cover))return cover;',
        '  }',
        '  return "";'
      ].join('\n'));
      replaceSection(scope,'    // One forced auth refresh then retry once','  } catch (_) {}\n  const blocked = trackerResult.blocked','');
      replaceSection('async function resolveKGSongPlayUrlUncached(','  // Keep the cheap v5','\n}\n\nasync function resolveKGSongPlayUrl(','  return null;');
      replaceSection('async function fetchKGAndroidFastSongUrl(','    return parseKGPlayUrl(body);','  } catch (error)', 
        '    if (!body || Number(body.status) !== 1 || Number(body.is_free_part) > 0 || Number(body.trial) > 0) return "";\n    return parseKGPlayUrl(body);\n');
    }
    return {contents,loader:'js'};
  });
};
