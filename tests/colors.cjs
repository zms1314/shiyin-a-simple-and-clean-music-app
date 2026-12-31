// Offline WebView equivalent. Generated covers only, no network or audio.
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright-core');
const out=process.argv[2];
async function main(){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'shiyin-colors-'));
  execFileSync(process.execPath,[path.resolve(__dirname,'../prepare.cjs'),root]);
  if(out)fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({headless:true});
  try{
    const p=await browser.newPage({viewport:{width:392,height:832},hasTouch:true,isMobile:true});
    p.setDefaultTimeout(4000);
    const errors=[],requests=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
    await p.route('**/*',async r=>{
      const url=new URL(r.request().url()),file=url.pathname.slice(1);
      if(file==='cover'){
        const src=url.searchParams.get('src'),id=Number(src.split(':')[1])-100;
        const sample=url.searchParams.has('sample'),size=sample?24:512;
        if(sample)requests.push(id);
        if(sample&&id===2)await new Promise(resolve=>setTimeout(resolve,400));
        if(id===4)return r.abort();
        const colors=['#00bbaa','#dd3377','#dd9900','#4466cc'];
        return r.fulfill({contentType:'image/svg+xml',body:`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="100%" height="100%" fill="${colors[id%4]}"/></svg>`});
      }
      if(!['index.html','player.js'].includes(file))return r.abort();
      return r.fulfill({path:path.join(root,file),contentType:file.endsWith('.js')?'application/javascript':'text/html'});
    });
    await p.addInitScript(()=>{
      const tracks=Array.from({length:140},(_,i)=>({site:-1,id:String(i+100),file:'sample.flac',
        title:['青色屋顶','山间晚风','晚霞','海岸来信'][i%4],artist:'本地测试',time:240}));
      const ids=tracks.map((_,i)=>i);
      localStorage.setItem('shiyin.android.refs',JSON.stringify(tracks));
      localStorage.setItem('shiyin.android.ui',JSON.stringify({settingsVersion:52,idx:0,queue:ids,pick:true,
        playerStyle:1,elapsed:40,recent:[0,1,2,3],daily:1,lists:[['测试',0,ids,'本地歌单']]}));
      window.bars=[];window.sizes=[];
      const draw=CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
        if(image.src?.includes('&sample=1'))sizes.push([image.naturalWidth,this.canvas.width]);
        return draw.call(this,image,...args);
      };
      window.ShiYin=new Proxy({
        offline:()=>true,audioCached:()=>false,audioCacheBytes:()=>0,sharedMusic:()=>true,destination:()=>'',
        lightBars:day=>bars.push(day),playback:s=>{if(s)window.card=JSON.parse(s)},
        startTrack:t=>setTimeout(()=>window.trackEvent(t,'ready',[-1,240000,0]),15)
      },{get:(o,k)=>o[k]||(()=>{})});
    });
    const finger=await p.context().newCDPSession(p);
    const swipe=async(selector,dx,dy=0)=>{
      const rect=await p.locator(selector).first().boundingBox();
      const send=(type,f)=>finger.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[
        {x:rect.x+rect.width*.45+dx*f,y:rect.y+rect.height*.5+dy*f,id:0}]});
      await send('touchStart',0);
      for(let n=1;n<=6;n++){await p.waitForTimeout(26);await send('touchMove',n/6)}
      await p.waitForTimeout(110);await send('touchEnd',1);
    };
    const current=async id=>p.waitForFunction(id=>document.querySelector('#sy-mini strong')?.textContent===
      JSON.parse(localStorage.getItem('shiyin.android.refs'))[id].title,id);
    const tap=a=>p.locator('[data-a="'+a+'"]:visible').first().tap();
    const hue=()=>p.locator('#sy-phone').evaluate(e=>Number(e.style.getPropertyValue('--h')));
    const shot=async name=>{if(out)await p.screenshot({path:path.join(out,name+'.png')})};
    await p.goto('https://appassets.androidplatform.net/index.html');
    await p.evaluate(()=>window.setPlayerInsets(24,32,0,0));
    await p.waitForSelector('.sy-tinted');
    await current(0);
    assert.deepEqual(await p.evaluate(()=>sizes),[[24,24]]);
    assert.equal(await hue(),175);
    assert.equal(await p.locator('#sy-wave i').count(),0);
    assert.match(await p.locator('.sy-mini-progress').evaluate(e=>e.style.transform),/scaleX\(0\.16/);
    await p.evaluate(()=>{
      window.barCount=bars.length;window.cardFlashes=0;window.maxPosters=0;
      new MutationObserver(ms=>{
        for(const mutation of ms)for(const child of mutation.addedNodes)if(child.classList?.contains('sy-record-art'))cardFlashes++;
        maxPosters=Math.max(maxPosters,document.querySelectorAll('#sy-panorama .sy-pic').length);
      }).observe(document.querySelector('#sy-player'),{childList:true,subtree:true});
    });
    await shot('home');
    assert.equal(await p.locator('#sy-mini,#sy-tabs,.sy-glass,.sy-round').evaluateAll(els=>els.every(e=>getComputedStyle(e).backdropFilter==='none')),true);
    await swipe('#sy-mini',-110);await current(1);
    await p.waitForFunction(()=>sizes.length===2);
    assert.equal(await hue(),336);
    assert.equal(await p.locator('#sy-player.sy-open').count(),0);
    assert.equal(await p.evaluate(()=>document.querySelector('#sy-phone').classList.contains('sy-audible')),false);
    await swipe('#sy-mini',110);await current(0);
    assert.equal(await hue(),175);
    await p.waitForTimeout(260);
    await tap('open');await p.waitForSelector('#sy-player.sy-open');await p.waitForTimeout(620);
    await swipe('#sy-controls',-110);await current(1);
    await shot('poster');
    await swipe('#sy-controls',110);await current(0);
    await swipe('#sy-seek',95);
    await current(0);
    assert.ok(+await p.locator('#sy-seek').inputValue()>120);
    await p.evaluate(()=>{mediaCommand('next');mediaCommand('next')});
    await p.waitForTimeout(170);
    assert.ok(requests.includes(2));
    await p.evaluate(()=>mediaCommand('next'));
    await p.waitForTimeout(480);
    assert.equal(await hue(),225);
    assert.equal(await p.evaluate(()=>bars.length-barCount),0);
    assert.equal(await p.locator('#sy-atmos > div').count(),1);
    assert.equal(await p.locator('#sy-atmos .sy-pic').count(),0);
    assert.deepEqual(requests,[0,1,2,3]);
    await p.evaluate(()=>{for(let i=0;i<40;i++)mediaCommand(i%2?'prev':'next')});
    await p.waitForTimeout(320);
    assert.deepEqual(requests,[0,1,2,3]);
    assert.equal(await p.evaluate(()=>cardFlashes),0);
    assert.ok(await p.evaluate(()=>maxPosters<=2));
    assert.equal(await p.locator('#sy-panorama .sy-pic').count(),1);
    await p.locator('#sy-cover').tap();await p.waitForSelector('#sy-lyrics');
    await p.locator('[data-a=back]').tap();await p.waitForTimeout(500);
    await tap('nav:library');await tap('list:0');
    await p.evaluate(()=>window.summaryRow=document.querySelector('.sy-album-summary'));
    await swipe('#sy-mini',110);await current(2);
    assert.equal(await p.evaluate(()=>summaryRow.isConnected),true);
    assert.equal(await p.locator('.sy-album-tracks .sy-playing').getAttribute('data-a'),'song:2');
    await swipe('#sy-mini',-110);await current(3);
    await p.waitForTimeout(620);
    await p.locator('#sy-mini [data-a=play]').tap();
    await p.waitForFunction(()=>window.card?.playing);
    await swipe('#sy-mini',-110);await current(4);
    await p.waitForSelector('.sy-day');
    assert.equal(await p.evaluate(()=>card.playing),true);
    await swipe('#sy-mini',110);await current(3);
    await p.waitForSelector('.sy-tinted');
    await p.evaluate(()=>{playbackVisibility(false,false);mediaCommand('next');mediaCommand('next')});
    await p.waitForTimeout(150);
    assert.ok(!requests.includes(5));
    await p.evaluate(()=>playbackVisibility(true,false));
    await p.waitForFunction(()=>window.card?.id===5);
    await p.waitForFunction(()=>Number(document.querySelector('#sy-phone').style.getPropertyValue('--h'))===336);
    assert.equal(requests.filter(i=>i===5).length,1);
    assert.deepEqual(errors,[]);
    console.log('PASS 24px samples, stale loads, 40 skips, poster, touch controls, seek, list and fallback');
  }finally{await browser.close();fs.rmSync(root,{recursive:true,force:true})}
}
main().catch(e=>{console.error(e);process.exitCode=1});
