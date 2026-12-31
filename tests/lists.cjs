// Exercise the packaged WebView with long playlists and paged mock catalogs.
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright-core');
(async()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'shiyin-lists-'));
  execFileSync(process.execPath,[path.resolve(__dirname,'../prepare.cjs'),root]);
  const browser=await chromium.launch({headless:true});
  try{
    const p=await browser.newPage({viewport:{width:390,height:826},reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(5000);
    await p.route('**/*',r=>{
      const file=r.request().url().split('/').pop();
      if(!['index.html','player.js'].includes(file))return r.abort();
      return r.fulfill({path:path.join(root,file),contentType:file.endsWith('.js')?'application/javascript':'text/html'});
    });
    await p.addInitScript(()=>{
      localStorage.setItem('shiyin.playback','sources');
      localStorage.setItem('shiyin.lx.scripts',JSON.stringify([{name:'样本',version:'1',code:'// offline test'}]));
      localStorage.setItem('shiyin.lx.selected','custom:样本');
      localStorage.setItem('shiyin.source.mode','lx');
      const rows=Array.from({length:2049},(_,i)=>({site:0,id:String(10000+i),title:'曲目'+i,artist:'测试',time:180}));
      const ids=rows.map((_,i)=>i);
      if(!localStorage.getItem('shiyin.android.refs')){
        localStorage.setItem('shiyin.android.refs',JSON.stringify(rows));
        localStorage.setItem('shiyin.android.ui',JSON.stringify({settingsVersion:52,idx:-1,autoSwap:false,
          lists:[['长歌单',0,ids,'文件歌单']],liked:ids.slice(0,98)}));
      }
      const log=window.log={jobs:[],pages:[],plays:[]};
      window.Worker=class {
        constructor(){setTimeout(()=>this.onmessage({data:{kind:'ready',sources:{wy:{actions:['musicUrl'],qualitys:['128k']}}}}),1)}
        postMessage({job,id}){
          const key=job.info.musicInfo.id;
          log.jobs.push(key);
          setTimeout(()=>this.onmessage({data:{kind:'answer',id,value:'https://fixture.invalid/'+key}}),12);
        }
        terminate(){}
      };
      window.ShiYin=new Proxy({
        offline:()=>false,audioCached:()=>false,audioCacheBytes:()=>0,sharedMusic:()=>true,destination:()=>'',
        startTrack:(ticket,raw)=>{
          const plan=JSON.parse(raw);
          log.plays.push(plan.title);
          setTimeout(()=>window.trackEvent(ticket,'ready',[0,180000,0]),2);
        },
        lxRequest:id=>setTimeout(()=>window.lxReply(id,null),1),
        search:(seq,text,flags,n)=>{
          if(!text)return;
          for(const site of [0,1,2])if(flags&(1<<site)){
            const hits=site===0?rows.slice((n-1)*30,n*30):[];
            if(site===0){
              log.pages.push(n);
              if(n===3&&!log.retried){log.retried=true;setTimeout(()=>window.catalogDone(seq,site,n,null),5);continue}
              if(n===4)hits.unshift(rows[0]);
            }
            setTimeout(()=>window.catalogDone(seq,site,n,hits,!!hits.length),5);
          }
        }
      },{get:(o,k)=>o[k]||(()=>{})});
    });
    const by=a=>p.locator('[data-a="'+a+'"]').first(),tap=a=>by(a).click();
    const main='#sy-body',stack='.sy-stack-tracks';
    const scroll=(selector,n=1)=>p.locator(selector).evaluate((e,n)=>e.scrollTop=(e.scrollHeight-e.clientHeight)*n,n);
    const song=(id,area=main)=>p.locator(area+' [data-a="song:'+id+'"]');
    const count=()=>p.locator('#sy-body [data-a^="song:"]').count();
    await p.goto('https://appassets.androidplatform.net/index.html');
    await tap('nav:library');await tap('list:-1');
    assert.equal(await count(),98);
    await tap('return');await tap('list:0');
    await p.waitForTimeout(220);
    assert.equal(await p.evaluate(()=>window.log.jobs.length),0,'no execution of imported scripts while browsing');
    assert.equal(await p.locator('[data-a^="moreRows:"]').count(),0);
    assert.match(await p.innerText('.sy-albumtop'),/2049 首/);
    for(const height of [700,916,826]){
      await p.setViewportSize({width:390,height});
      await scroll(main);
      await song(2048).waitFor();
      assert.ok(await song(2048).evaluate(e=>e.getBoundingClientRect().bottom<=document.querySelector('#sy-body').getBoundingClientRect().bottom+1));
      await scroll(main,0);await song(0).waitFor();
    }
    await scroll(main,.5);
    await p.waitForTimeout(220);
    assert.equal(await p.evaluate(()=>window.log.jobs.length),0,'no execution of imported scripts while browsing');
    assert.ok(await count()<=120);
    const middle=await p.locator('#sy-body [data-a^="song:"]').evaluateAll(nodes=>Number(nodes.find(e=>{
      const r=e.getBoundingClientRect();return r.top>200&&r.top<350;
    }).dataset.a.slice(5)));
    await song(middle).click();
    await p.locator('#sy-controls [data-a=queue]').click();
    await song(middle,stack).waitFor();
    assert.equal(await song(middle,stack).getAttribute('class'),'sy-playing');
    await p.waitForTimeout(480);
    const pos=await song(middle,stack).evaluate(e=>{
      const r=e.getBoundingClientRect(),list=document.querySelector('.sy-stack-tracks');
      return {top:r.top,bottom:r.bottom,start:list.getBoundingClientRect().top,end:document.querySelector('#sy-desk').getBoundingClientRect().top,scroll:list.scrollTop};
    });
    assert.ok(pos.top>=pos.start-1&&pos.bottom<=pos.end+1,JSON.stringify(pos));
    await scroll(stack);
    await song(2048,stack).waitFor();
    await tap('remove:2047');
    await song(2048,stack).waitFor();
    assert.equal(await song(2047,stack).count(),0);
    await scroll(stack,0);await song(0,stack).waitFor();
    await tap('unstack');await tap('back');
    await song(middle).waitFor();
    assert.ok(await song(middle).evaluate(e=>Math.abs(e.getBoundingClientRect().top-275)<80));
    await scroll(main);await tap('item:2047');await tap('dropSong:2047');await tap('deleteEntry');
    await song(2048).waitFor();
    assert.equal(await song(2047).count(),0);
    await song(2048).click();
    assert.deepEqual(await p.evaluate(()=>window.log.plays),['曲目'+middle,'曲目2048']);
    await tap('back');await scroll(main,0);await tap('sort');await tap('order:1');
    await song(2048).waitFor();
    assert.equal(await p.locator('#sy-body [data-a^="song:"]').first().getAttribute('data-a'),'song:2048');
    await p.reload();await tap('nav:library');await tap('list:0');
    assert.match(await p.innerText('.sy-albumtop'),/2048 首/);
    await tap('nav:search');await p.fill('#sy-search','曲目');await p.press('#sy-search','Enter');
    await tap('catalog:scope-0');
    const hits=n=>p.waitForFunction(n=>document.querySelectorAll('#sy-song-hits .sy-row').length===n,n);
    await hits(30);
    assert.equal(await by('catalog:more').count(),0);
    await scroll(main);await hits(60);
    await scroll(main);await tap('catalog:retry');await hits(90);
    await scroll(main);await hits(120);
    await scroll(main);
    await p.waitForTimeout(220);
    assert.equal(await p.evaluate(()=>window.log.jobs.length),0,'no execution of imported scripts while browsing');
    assert.deepEqual(await p.evaluate(()=>window.log.pages.slice(-4)),[2,3,3,4]);
    assert.match(await by('catalog:open-119').innerText(),/曲目119/);
    assert.deepEqual(errors,[]);
    console.log('PASS 2049 songs, three screen sizes, no speculative script execution, queue jump/removal, scroll restoration, delete, sort, reload, search auto-append, retry, deduplication');
  }finally{
    await browser.close();
    for(const file of fs.readdirSync(root))fs.unlinkSync(path.join(root,file));
    fs.rmdirSync(root);
  }
})().catch(e=>{console.error(e);process.exitCode=1});
