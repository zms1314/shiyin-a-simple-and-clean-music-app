// Entirely synthetic QQ Music App session. No external network or account is used.
function mockQqApp(){
  const run=window.run={paths:[],state:'',events:[],subscribed:false,writes:0};
  const later=window.setTimeout.bind(window);
  window.setTimeout=(fn,ms,...args)=>later(fn,ms===2000?18:ms,...args);
  const reply=data=>({status:200,cookies:[],body:btoa(unescape(encodeURIComponent(JSON.stringify(data))))});
  const music=data=>reply({code:0,req_0:{code:0,data}});
  const bytes=s=>Array.from(new TextEncoder().encode(s));
  const field=s=>[0,bytes(s).length,...bytes(s)];
  const packet=(type,payload={})=>{
    const props=[38,...field('type'),...field(type)];
    const data=[...field('fixture'),props.length,...props,...bytes(JSON.stringify(payload))];
    return [48,...(data.length>127?[128+data.length%128,Math.floor(data.length/128)]:[data.length]),...data];
  };
  window.WebSocket=class {
    constructor(url,protocol){
      if(url!=='wss://mu.y.qq.com/ws/handshake'||protocol!=='mqtt')throw Error('unexpected session');
      later(()=>this.onopen(),0);
    }
    send(data){
      const emit=raw=>this.onmessage({data:Uint8Array.from(raw).buffer});
      if(data[0]===16)return later(()=>emit([32,3,0,0,0]),0);
      if(data[0]!==130)return;
      later(()=>{
        if(run.mode==='network')return this.onerror();
        run.subscribed=true;
        emit([144,4,0,1,0,0]);
        later(()=>emit(packet('scanned')),2);
        later(()=>{
          if(run.mode==='expired')return emit(packet('timeout'));
          if(run.mode==='closed')return this.onclose();
          emit(packet('cookies',{cookies:{qqmusic_uin:{value:run.uid},qqmusic_key:{value:'fixture-auth'},tmeLoginType:{value:run.mode==='long'?'1':'6'}}}));
        },32);
      },0);
    }
    close(){run.closed=true}
  };
  window.AccountHost={
    store:s=>{run.state=s;run.writes++;return true},read:()=>run.state,
    emit:s=>{
      const e=JSON.parse(s);run.events.push(e);
      if(e.kind==='qr'){run.qrAfterSubscribe=run.subscribed;checkAccountNow()}
    },abort(){},
    http(ticket,raw){
      const spec=JSON.parse(raw),path=new URL(spec.url).pathname;
      run.paths.push(path);
      let r=reply({code:0,data:{}});
      if(path==='/cgi-bin/musicu.fcg'){
        const data=JSON.parse(spec.body),req=data.req_0||{};
        if(req.method==='CreateQRCode')r=music({qrcodeID:'fixture-id',qrcode:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='});
        if(req.method==='Login'){
          run.exchanged=String(req.param.musicid)===run.uid&&req.param.token==='fixture-auth'&&req.param.qrCodeID==='fixture-id';
          r=music(run.mode==='exchange'?{}:{musicid:run.uid,musickey:'fixture-music'});
        }
        if(req.method==='GetPlaylistByUin')r=music({v_playlist:[{tid:1234,dirName:'测试歌单',songNum:2}]});
        if(req.method==='CgiGetVkey'){
          run.auth=spec.headers.cookie?.includes('qm_keyst=fixture-music')&&data.comm.authst==='fixture-music';
          r=music({sip:['https://ws.stream.qqmusic.qq.com/'],midurlinfo:[run.deny?{result:1}:{result:0,purl:'synthetic-only'}]});
        }
      }
      if(path.endsWith('/fcg_get_profile_homepage.fcg'))r=reply({code:0,data:{creator:{nick:'扫码测试账号'}}});
      queueMicrotask(()=>httpDone(ticket,r));
    }
  };
}
async function checkQqLogin(context){
  const assert=require('node:assert/strict');
  for(const mode of ['ok','long','exchange','expired','network','closed']){
    const page=await context.newPage();
    await page.addInitScript(mockQqApp);
    await page.goto('https://accounts.shiyin.invalid/accounts.html');
    const result=await page.evaluate(async mode=>{
      run.mode=mode;run.uid=mode==='long'?'90071992547409939':'123456';
      await startAccountTask('qq','login',{});
      if(['ok','long'].includes(mode)){
        const input={uid:run.uid,id:'MOCKQQ',mediaMid:'MOCKMEDIA',quality:0};
        await startAccountTask('qq','stream',input);
        run.deny=true;await startAccountTask('qq','stream',input);
        await startAccountTask('qq','stream',{...input,uid:'1'});
      }
      const {state,...result}=run;return result;
    },mode);
    const kinds=result.events.map(e=>e.kind);
    assert.doesNotMatch(JSON.stringify(result.events),/fixture-|qm_keyst|p_skey|qrsig/);
    assert.ok(!result.paths.some(p=>p.includes('ptqr')));
    if(mode!=='network')assert.equal(result.qrAfterSubscribe,true);
    if(mode==='ok'||mode==='long'){
      assert.ok(result.exchanged&&result.auth,JSON.stringify([kinds,result.paths,result.events.at(-1)]));
      assert.equal(result.events.find(e=>e.kind==='connected')?.user.id,result.uid);
      assert.ok(kinds.includes('confirming')&&kinds.includes('library'));
      assert.deepEqual(result.events.slice(-3),[{kind:'stream',url:'https://ws.stream.qqmusic.qq.com/synthetic-only'},
        {kind:'error',reason:'restricted'},{kind:'error',reason:'session'}]);
      assert.equal(result.writes,2);
    }else{
      assert.equal(kinds.at(-1),'error');assert.equal(result.writes,0);
      if(mode==='network')assert.ok(!kinds.includes('qr'));
    }
    console.log('PASS QQ Music App',mode,kinds.join(' → '));
    await page.close();
  }
}
module.exports={checkQqLogin};
