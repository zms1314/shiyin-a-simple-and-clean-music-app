// Exercise both WebViews with packaged scripts, synthetic HTTP data and no external traffic.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {chromium}=require('playwright-core');
async function main(){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'shiyin-accounts-'));
  execFileSync(process.execPath,[path.resolve(__dirname,'../prepare.cjs'),dir]);
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined});
  try{
    const context=await browser.newContext({viewport:{width:390,height:824},reducedMotion:'reduce'});
    const errors=[];
    context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
    context.setDefaultTimeout(4500);
    await context.route('**/*',r=>{
      const {hostname,pathname}=new URL(r.request().url());
      if(pathname==='/cover')return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><circle r="80" fill="red"/></svg>'});
      const file=(hostname==='accounts.shiyin.invalid'?'account-':'')+pathname.slice(1);
      if(!/^(?:account-(?:accounts.html|transport.js|folia-accounts.js|session.js)|index.html|player.js)$/.test(file))return r.abort();
      return r.fulfill({path:path.join(dir,file),contentType:file.endsWith('.js')?'application/javascript':'text/html'});
    });
    const account=await context.newPage();
    await account.addInitScript(()=>{
      window.events=[];
      let state='';
      window.AccountHost={
        store:s=>{state=s;return true},read:()=>state,emit:s=>events.push(JSON.parse(s)),abort(){},
        http(ticket,spec){
          const path=new URL(JSON.parse(spec).url).pathname;
          const profile={userId:123456,nickname:'测试账号',avatarUrl:'https://p1.music.126.net/avatar.jpg'};
          const body={code:200};
          if(path.endsWith('/login/qrcode/unikey'))body.unikey='offline-test-key';
          else if(path.endsWith('/login/qrcode/client/login'))Object.assign(body,{code:803,cookie:'MUSIC_U=test-only;',profile});
          else if(path.endsWith('/nuser/account/get'))body.profile=profile;
          else if(path.endsWith('/user/playlist'))body.playlist=[{id:222,name:'同步测试',trackCount:2}];
          else if(path.endsWith('/song/detail'))body.songs=[{id:1,al:{picUrl:'https://p1.music.126.net/fixture.jpg'}}];
          else if(path.includes('/player/url'))body.data=[{url:'https://m7.music.126.net/mock',freeTrialInfo:window.trial?{end:30}:null}];
          else if(path.endsWith('/playlist/detail'))body.playlist={id:222,tracks:[1,2].map(id=>({id,name:'曲目'+id,ar:[{name:'测试作者'}],dt:90000}))};
          queueMicrotask(()=>httpDone(ticket,{status:200,cookies:[],body:btoa(unescape(encodeURIComponent(JSON.stringify(body))))}));
        }
      };
    });
    await account.goto('https://accounts.shiyin.invalid/accounts.html');
    const task=async(op,data={})=>account.evaluate(async([op,input])=>{
      events.length=0;
      await startAccountTask('netease',op,input);
      return events;
    },[op,data]);
    const events=await task('login');
    assert.deepEqual(events.map(x=>x.kind),['qr','fetching','library']);
    assert.doesNotMatch(JSON.stringify(events),/MUSIC_U|test-only|offline-test-key/);
    const [qr,fetching,library]=events;
    assert.equal(library.user.nickname,'测试账号');
    assert.equal(library.lists[0].title,'同步测试');
    assert.equal((await task('sync',{uid:'999'}))[0].reason,'session');
    assert.deepEqual(await task('stream',{uid:'123456',id:'1',quality:0}),[{kind:'stream',url:'https://m7.music.126.net/mock'}]);
    await account.evaluate(()=>window.trial=true);
    assert.deepEqual(await task('stream',{uid:'123456',id:'1',quality:0}),[{kind:'error',reason:'restricted'}]);
    console.log('PASS mock QR confirmation, profile, playlist metadata and user isolation');

    const page=await context.newPage();
    await page.addInitScript(()=>{
      window.calls=[];
      window.ShiYin=new Proxy({
        destination:()=>'',sharedMusic:()=>true,offline:()=>!!window.disconnected,
        platformAccount:(id,p,op,data)=>calls.push({id,p,op,data:JSON.parse(data)})
      },{get:(o,k)=>o[k]||(()=>{})});
    });
    await page.goto('https://appassets.androidplatform.net/index.html');
    const tap=a=>page.locator('[data-a="'+a+'"]:visible').first().click();
    const last=()=>page.evaluate(()=>calls.at(-1));
    const send=async(packet,ticket)=>
      page.evaluate(([event,id])=>onPlatformEvent(id??calls.at(-1).id,event),[packet,ticket]);
    const close=()=>page.locator('#sy-sheet [data-a=close]').first().click();
    await tap('nav:me');
    assert.equal((await page.locator('.sy-profile .sy-account-avatar').boundingBox()).width,42);
    await page.locator('.sy-favorites [data-a=accounts]').click();
    await page.evaluate(()=>window.disconnected=true);
    await tap('account:manage-netease');
    assert.match(await page.innerText('#sy-sheet'),/网络不可用/);
    assert.equal(await last(),undefined);
    await page.evaluate(()=>window.disconnected=false);
    await tap('account:retry');
    const previous=await last();
    await close();
    assert.equal((await last()).op,'cancel');
    await tap('accounts');await tap('account:manage-netease');
    await send(library,previous.id);
    assert.match(await page.innerText('#sy-sheet'),/正在获取二维码/);
    await send(qr);
    await page.locator('.sy-signin img').evaluate(img=>img.decode());
    await tap('account:login-netease');
    await send({kind:'qr',image:'broken'});
    await tap('account:retry');await send(qr);await send({kind:'scanned'});
    assert.match(await page.innerText('#sy-sheet'),/已扫码/);
    await send(fetching);await send(library);
    assert.match(await page.innerText('#sy-sheet'),/同步完成/);
    assert.match(await page.textContent('.sy-account-heading'),/测试账号/);
    await page.locator('.sy-profile img').evaluate(img=>img.decode());
    await tap('nav:playlists');
    await page.locator('[data-a="cloudList:0"] strong',{hasText:'同步测试'}).waitFor({state:'visible'});
    await tap('cloudList:0');
    const req=await last();
    assert.equal(req.op,'tracks');assert.equal(req.data.uid,'123456');
    const [response]=await task(req.op,req.data);
    assert.equal(response.tracks.length,2);
    assert.equal(response.tracks[0].cover,'https://p1.music.126.net/fixture.jpg');
    await send(response);
    assert.equal(await page.locator('.sy-album-tracks .sy-row').count(),2);
    await page.locator('.sy-album-tracks strong',{hasText:'曲目1'}).first().waitFor({state:'visible'});
    await page.reload();await tap('nav:library');await tap('cloudList:0');
    assert.equal(await page.locator('.sy-album-tracks .sy-row').count(),2);
    assert.equal(await last(),undefined);
    await tap('return');await tap('account:sync-netease');
    await send({...library,lists:[]});
    assert.match(await page.innerText('#sy-sheet'),/保持不变/);
    await close();await tap('nav:me');await tap('accounts');await tap('account:manage-netease');
    await tap('account:confirm-netease');await tap('account:forget-netease');
    assert.equal((await last()).op,'forget');
    await send({kind:'forgotten'});await close();await tap('nav:library');
    assert.equal(await page.locator('[data-a="cloudList:0"]').count(),0);
    await tap('nav:me');await tap('accounts');
    await page.clock.install();
    await tap('account:manage-qq');
    await page.clock.fastForward(30500);
    assert.match(await page.innerText('#sy-sheet'),/获取二维码超时/);
    assert.equal((await last()).op,'cancel');
    await tap('account:retry');
    assert.equal((await last()).op,'login');
    await send(qr);
    const current=await last();
    await tap('account:check');
    assert.equal((await last()).op,'check');
    assert.equal((await last()).id,current.id);
    await send({kind:'confirming'});
    assert.equal(await page.locator('.sy-signin img').count(),0);
    await send({kind:'connected',user:{id:'123456',nickname:'测试账号'}});
    await send({kind:'error',reason:'sync'});
    assert.match(await page.innerText('#sy-sheet'),/无需再次扫码/);
    await tap('account:retry');
    assert.equal((await last()).op,'sync');
    assert.equal((await last()).data.uid,'123456');
    await close();
    await require('./qq-login.cjs').checkQqLogin(context);
    assert.deepEqual(errors,[]);
    console.log('PASS offline, retry, cancel, stale replies, QR display, avatar, tracks, persistence and disconnect');
  }finally{
    await browser.close();
    for(const file of fs.readdirSync(dir))fs.unlinkSync(path.join(dir,file));
    fs.rmdirSync(dir);
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
