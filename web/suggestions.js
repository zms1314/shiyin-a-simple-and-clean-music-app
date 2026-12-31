// Use the platforms' typeahead results. Catalog search ranks recordings,
// including many versions of one song, so it is only a fallback here.
const hintCache=new Map();
let hintJob=null,hints=[];
function resetHints(){
  if(hintJob)cancelRequests(hintJob);
  hintJob=null;hints=[];
}
const hintList=a=>Array.isArray(a)?a.slice(0,12):[];
const hintText=s=>typeof s==='string'?catalogText(s.replace(/<[^>]*>/g,'')).trim().replace(/\s+/g,' '):'';
function rankedHints(term,{kg,qq,wy,words,catalog}){
  const q=folded(term),groups=new Map(),artists=new Map(),songs=[],keywords=[];
  if(!q)return [];
  const variant=/伴奏|翻唱|翻弹|铃声|纯音乐|钢琴|抖音|歌单|合集|串烧|现场|粤语版|尾奏|热播|完整版|[+]|dj版|dj$|\b(dj|live|remix|cover|demo|piano|instrumental)\b/i;
  const filterVariants=!variant.test(q);
  // Only one vote per platform per title. Reissues, live versions and covers
  // cannot boost a title by occupying several places in the same response.
  function add(type,title,artist,site,points){
    title=hintText(title);artist=hintText(artist);
    const k=folded(title),a=folded(artist);
    if(!k||title.length>60)return;
    const direct=k.includes(q);
    if(!direct&&!(a&&(a.includes(q)||(a+k).includes(q)||(k+a).includes(q))))return;
    if(filterVariants&&variant.test(title))return;
    if(!direct)points*=.68;
    const row=groups.get(k)||{title,artist,type,top:0,votes:new Map()};
    // A typed song beats an identically named artist. Require supporting
    // evidence before treating an untyped search phrase as a person.
    const score=type==='song'?300+points:type==='artist'?150+points:points;
    if(score>row.top){
      Object.assign(row,{title,artist,type,top:score});
    }
    row.votes.set(site,Math.max(row.votes.get(site)||0,points));
    groups.set(k,row);
  }
  const rememberArtist=name=>{
    name=hintText(name);
    if(name&&name.length<=60)artists.set(folded(name),name);
  };
  function artist(name,site,i){add('artist',name,'',site,34/(1+i*.65))}
  function song(title,name,site,i){
    title=hintText(title);name=hintText(name);
    if(!title)return;
    name.split(/\s*[/、,&，]\s*/).forEach(rememberArtist);
    songs.push({title,name,site,i});
    add('song',title,name,site,(site==='qq'?67:49)/(1+i*.38));
  }
  hintList(qq?.data?.singer?.itemlist).forEach((r,i)=>artist(r?.name,'qq',i));
  hintList(qq?.data?.song?.itemlist).forEach((r,i)=>song(r?.name,r?.singer,'qq',i));
  hintList(wy?.result?.artists).forEach((r,i)=>artist(r?.name,'wy',i));
  hintList(wy?.result?.songs).forEach((r,i)=>song(r?.name,hintList(r?.artists).map(a=>a?.name).join(' / '),'wy',i));
  if(catalog)for(const [site,rows] of catalog)hintList(rows).forEach((r,i)=>song(r.title,r.artist,site,i));
  for(const {name,site,i} of songs)for(const person of name.split(/\s*[/、,&，]\s*/)){
    if(folded(person).startsWith(q))add('artist',person,'',site,46/(1+i*.45));
  }
  hintList(kg?.data?.[0]?.RecordDatas).forEach((r,i)=>{
    // Promotional insertions can report much larger counters than organic
    // queries. Only a capped log of the ordinary hot count influences rank.
    if(r?.recall_stage&&!['original','normal'].includes(r.recall_stage))return;
    const heat=Math.min(14,Math.log10(1+Math.max(0,Number(r?.Hot)||0))*3.5);
    keywords.push({text:hintText(r?.HintInfo),site:'kg',points:105/(1+i*.52)+heat});
  });
  hintList(words?.result?.allMatch).forEach((r,i)=>keywords.push({text:hintText(r?.keyword),site:'wy',points:65/(1+i*.42)}));
  // Some keyword lists supply artist + title pairs with no type field.
  // A repeated leading name also works when the typed catalog is unavailable.
  const first=keywords[0]?.text;
  if(first&&!/\s/.test(first)&&groups.get(folded(first))?.type!=='song'&&
    keywords.filter(r=>r.text.startsWith(first+' ')&&!variant.test(r.text)).length>=2)rememberArtist(first);
  for(const {text,site,points} of keywords){
    const key=folded(text);
    if(!key.includes(q)||!key||text.length>60||(filterVariants&&variant.test(text)))continue;
    const known=groups.get(key);
    if(known?.type==='song'||artists.has(key)){
      add(known?.type==='song'?'song':'artist',known?.title||artists.get(key),known?.artist,site,points);
      continue;
    }
    let paired=false;
    for(const [a,person] of artists){
      if(a.length<2||key.length<=a.length)continue;
      const atStart=key.startsWith(a),atEnd=key.endsWith(a);
      if(!atStart&&!atEnd)continue;
      const raw=atStart?text.slice(person.length):text.slice(0,-person.length);
      const title=raw.trim().replace(/^[-·]\s*|\s*[-·]$/g,'');
      if(!title||folded(title)!==(atStart?key.slice(a.length):key.slice(0,-a.length)))continue;
      const prior=groups.get(folded(title));
      add('song',prior?.title||title,prior?.artist||person,site,points*.9);
      paired=true;break;
    }
    if(paired)continue;
    if(/[\u3400-\u9fff]\s/.test(text))continue;
    if(songs.some(s=>folded(s.title).length>=3&&key.startsWith(folded(s.title))&&key!==folded(s.title)))continue;
    add('keyword',text,'',site,points);
  }
  const rows=[];
  for(const [key,row] of groups){
    const {title,artist,type,votes}=row;
    if(type==='artist'&&!artists.has(key)){
      if(votes.size===1)continue;
      if(!votes.has('qq')&&!votes.has('kg'))continue;
      if(!votes.has('qq')&&title.length>4)row.type='keyword';
    }
    const main=folded(title.split(/[（(【\[]/)[0]);
    if(main!==key&&groups.has(main)&&!q.includes('('))continue;
    const scores=[...votes.values()].sort((a,b)=>b-a);
    // A prefix is a small bonus, not a hard tier above a popular completion.
    const score=scores[0]+scores.slice(1).reduce((n,v)=>n+v*.65+12,0)
      +(key.startsWith(q)?6:0)+(type==='song'?8:0)-(type==='keyword'&&votes.size===1?12:0);
    const search=type==='song'&&!key.includes(q)&&artist?artist+' '+title:title;
    if(search.length<=60&&score>=31)rows.push({title,artist,type:row.type,score,search});
  }
  rows.sort((a,b)=>b.score-a.score);
  return rows.slice(0,7);
}
function fetchHints(seq,term){
  if(!suggesting||seq!==searchSeq)return;
  const cached=hintCache.get(term);
  if(cached&&Date.now()-cached.at<180000){
    hints=cached.rows;waiting.clear();updateSearch(true);return;
  }
  const q=encodeURIComponent(term),job=hintJob={requests:new Set()},data={};
  const endpoints=[
    ['kg','https://searchtip.kugou.com/getSearchTip?keyword='+q+'&MusicTipCount=8&MVTipCount=0&albumcount=0&artistcount=4','https://www.kugou.com/'],
    ['qq','https://c.y.qq.com/splcloud/fcgi-bin/smartbox_new.fcg?key='+q+'&format=json&inCharset=utf-8&outCharset=utf-8','https://y.qq.com/'],
    ['words','https://music.163.com/api/search/suggest/keyword?s='+q,'https://music.163.com/'],
    ['wy','https://music.163.com/api/search/suggest/web?s='+q,'https://music.163.com/']
  ];
  let pending=endpoints.length;
  function render(done){
    if(hintJob!==job||seq!==searchSeq||page!=='search'||!suggesting)return;
    clearTimeout(partialTimer);partialTimer=null;
    hints=rankedHints(term,data);
    if(done){
      clearTimeout(searchTimer);hintJob=null;cancelRequests(job);
      if(!hints.length){requestBatch(remainingSites,1);return}
      if(Object.keys(data).length>=2){
        hintCache.set(term,{rows:hints,at:Date.now()});
        if(hintCache.size>40)hintCache.delete(hintCache.keys().next().value);
      }
      waiting.clear();
    }
    updateSearch(true);
  }
  searchTimer=setTimeout(()=>render(true),2200);
  for(const [key,url,ref] of endpoints)musicJson(url,ref,null,2000,job).then(value=>{
    if(value)data[key]=value;
  }).catch(()=>{}).finally(()=>{
    if(hintJob!==job)return;
    if(!--pending)render(true);
    else if(!partialTimer)partialTimer=setTimeout(()=>render(false),110);
  });
}
function catalogHints(){
  hints=rankedHints(query.trim(),{catalog:results});
}
function suggestionView(){
  const term=query.trim();
  if(!hints.length)return waiting.size?'<div class="sy-wait" role="status">正在查找歌曲和歌手…</div>':'';
  const rows=hints.map(({title,type,search})=>{
    const i=title.toLowerCase().indexOf(term.toLowerCase());
    const name=i<0?esc(title):esc(title.slice(0,i))+'<mark>'+esc(title.slice(i,i+term.length))+'</mark>'+esc(title.slice(i+term.length));
    return '<button class="sy-hint sy-hint-'+type+'" data-a="searchHint" data-title="'+esc(search)+'" aria-label="搜索'+
      (type==='artist'?'歌手 ':type==='song'?'歌曲 ':' ')+esc(search)+'">'+name+'</button>';
  });
  return '<div class="sy-glass sy-hints" role="group" aria-label="歌曲和歌手联想">'+rows.join('')+'</div>';
}
