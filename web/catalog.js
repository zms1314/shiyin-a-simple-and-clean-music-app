const webUA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
async function musicJson(url,ref='',body,timeout=8500,owner,catalogMatch=false){
  const headers={'User-Agent':webUA};
  if(ref)headers.Referer=ref;
  if(body)headers['Content-Type']='application/json';
  const res=await requestLx({url,headers,method:body?'POST':'GET',body:body?JSON.stringify(body):'',timeout,catalogMatch},owner);
  if(!res?.body)throw Error();
  return JSON.parse(res.body);
}
// Playlist lookups use the very same platform parsers as the search screen.
// They must not mutate its sequence, filters or visible rows.
async function extraPage(site,term,pageNo,matching=false,owner){
  const q=encodeURIComponent(term);
  const timeout=matching?2600:8500;
  let tracks=[],more=false;
  try{
    const add=(id,title,artist,album,seconds,extra={})=>{
      if(!id||!title||!/^[a-zA-Z0-9]{1,64}$/.test(String(id)))return;
      const clean=v=>catalogText(String(v||'').replace(/<[^>]*>/g,''));
      tracks.push({site,id:String(id),title:clean(title),artist:clean(artist),album:clean(album),time:Math.max(0,Number(seconds)||0),...extra});
    };
    if(site===6){
      const r=await musicJson('https://songsearch.kugou.com/song_search_v2?keyword='+q+'&page='+pageNo+'&pagesize=30&userid=0&platform=WebFilter&filter=2&iscorrection=1&privilege_filter=0&area_code=1','',null,timeout,owner,matching);
      more=r.data.total>pageNo*30;
      for(const t of r.data.lists)add(t.FileHash,t.SongName||t.OriSongName,t.SingerName,t.AlbumName,t.Duration,
        {albumId:String(t.AlbumID||''),albumAudioId:String(t.AlbumAudioID||t.Audioid||''),hash320:t.HQFileHash,hashSq:t.SQFileHash,
          cover:(t.Image||t.AlbumImage||t.album_sizable_cover||t.TransParam?.union_cover||'').replace('{size}','240')});
    }else if(site===7){
      const r=await musicJson('https://pd.musicapp.migu.cn/MIGUM3.0/v1.0/content/search_all.do?ua=Android_migu&version=5.0.1&text='+q+'&pageNo='+pageNo+'&pageSize=20&searchSwitch=%7B%22song%22%3A1%7D','https://music.migu.cn/',null,timeout,owner);
      const list=r.songResultData;
      more=Number(list.totalCount)>pageNo*20;
      if(list.isFromCache!=='1')for(const t of list.result)add(t.songId||t.id,t.name,artistText(t.singers),t.albums?.[0]?.name,0,
        {copyrightId:catalogText(t.copyrightId),cover:t.imgItems?.[0]?.img,lyricUrl:t.lyricUrl});
    }
  }catch{tracks=null}
  return {tracks,more};
}
async function extraSearch(seq,site,term,pageNo){
  const {tracks,more}=await extraPage(site,term,pageNo);
  window.catalogDone(seq,site,pageNo,tracks,more);
}


