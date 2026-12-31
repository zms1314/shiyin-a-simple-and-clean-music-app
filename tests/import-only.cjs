// Synthetic fixtures. No account, network access or audio required.
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright-core');
const fixture="/**\n * @name 离线测试\n * @version 1.0\n */\nconst {EVENT_NAMES,on,send}=globalThis.lx;\non(EVENT_NAMES.request,()=>Promise.resolve('https://audio.invalid/offline'));\nsend(EVENT_NAMES.inited,{sources:{wy:{actions:['musicUrl'],qualitys:['128k']}}});";
(async()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'shiyin-import-'));
  execFileSync(process.execPath,[path.resolve(__dirname,'../prepare.cjs'),root]);
  const browser=await chromium.launch({headless:true});
  try{
    const js=fs.readFileSync(path.join(root,'player.js'),'utf8');
    assert.doesNotMatch(js,/bundledLX|lx-routes|juhe|xingchen|Dialen|星尘源|聚合源|离线测试/i);
    const p=await browser.newPage({viewport:{width:390,height:830},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    p.setDefaultTimeout(3800);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/*',r=>{
      const file=r.request().url().split('/').pop();
      if(!['index.html','player.js'].includes(file))return r.abort();
      return r.fulfill({path:path.join(root,file),contentType:file.endsWith('.js')?'application/javascript':'text/html'});
    });
    await p.addInitScript(text=>{
      window.calls=[];
      if(!localStorage.getItem('shiyin.android.refs')){
        localStorage.setItem('shiyin.android.refs',JSON.stringify([{site:0,id:'10000',title:'样本',artist:'离线',time:180}]));
        localStorage.setItem('shiyin.android.ui',JSON.stringify({settingsVersion:52,idx:-1,autoSwap:false,lists:[['测试',0,[0],'文件歌单']]}));
      }
      window.ShiYin=new Proxy({
        offline:()=>false,audioCached:()=>false,audioCacheBytes:()=>0,sharedMusic:()=>true,destination:()=>'',
        showNotice:()=>window.review=true,
        lxRequest:(id,json)=>{
          const spec=JSON.parse(json);
          window.calls.push(spec);
          setTimeout(()=>window.lxReply(id,{statusCode:200,body:text}),2);
        },
        startTrack:(ticket,json)=>{
          const plan=JSON.parse(json),first=plan.choices[0];
          window.plan=plan;
          setTimeout(()=>window.lxResolve(ticket,123,first.site,first.id,0),5);
        },
        lxResult:(run,url)=>window.resolved=url
      },{get:(o,k)=>o[k]||(()=>{})});
    },fixture.replace('离线测试','地址样本'));
    const by=a=>p.locator('[data-a="'+a+'"]:visible').first(),tap=a=>by(a).click();
    const sources=async()=>{await tap('nav:me');await tap('nav:sources')};
    const active=()=>p.locator('.sy-lx-name[aria-pressed=true]').allTextContents();
    const upload=code=>p.locator('#sy-file').setInputFiles({name:'mock.js',mimeType:'application/javascript',buffer:Buffer.from(code)});
    await p.goto('https://appassets.androidplatform.net/index.html');
    await sources();
    await p.locator('.sy-import-empty').waitFor();
    assert.deepEqual(await active(),[]);
    assert.deepEqual(await p.evaluate(()=>window.calls),[]);
    await tap('playback:platform');
    assert.match(await p.innerText('#sy-body'),/平台账号/);
    await tap('playback:sources');
    await upload('invalid');
    await p.locator('#sy-notice').filter({hasText:'仅支持洛雪'}).waitFor();
    assert.equal(await by('commitSrc').count(),0);
    await upload(fixture);
    await by('commitSrc').waitFor();
    assert.deepEqual(await active(),[]);
    await tap('commitSrc');
    assert.match((await active())[0],/离线测试/);
    await p.reload();await sources();
    assert.match((await active())[0],/离线测试/);
    await tap('nav:library');await tap('list:0');await tap('song:0');
    await p.waitForFunction(()=>window.resolved!==undefined);
    assert.equal(await p.evaluate(()=>window.resolved),'https://audio.invalid/offline');
    await p.reload();await sources();
    await tap('sourceAdd');
    await p.fill('#sy-link','http://fixture.invalid/mock.js');await tap('online');
    assert.deepEqual(await p.evaluate(()=>window.calls),[]);
    await p.fill('#sy-link','https://fixture.invalid/mock.js');await tap('online');
    await by('commitSrc').waitFor();
    assert.equal(await p.evaluate(()=>window.calls[0].sourceFile),true);
    await tap('commitSrc');
    assert.match((await active())[0],/地址样本/);
    await tap('lxRemove:1');
    assert.deepEqual(await active(),[]);
    await tap('toggleSource:0');
    assert.match((await active())[0],/离线测试/);
    await tap('toggleSource:0');
    assert.deepEqual(await active(),[]);
    await tap('lxRemove:0');
    await p.reload();await sources();
    await p.locator('.sy-import-empty').waitFor();
    assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('shiyin.lx.scripts'))),[]);
    await tap('return');await tap('nav:extra');await tap('notice');
    assert.equal(await p.evaluate(()=>window.review),true);
    assert.deepEqual(errors,[]);
    console.log('PASS clean startup, invalid file, manual import, offline worker, HTTPS mock, switch, disable, delete, restart, review');
  }finally{
    await browser.close();
    for(const file of fs.readdirSync(root))fs.unlinkSync(path.join(root,file));
    fs.rmdirSync(root);
  }
})().catch(e=>{console.error(e);process.exitCode=1});
