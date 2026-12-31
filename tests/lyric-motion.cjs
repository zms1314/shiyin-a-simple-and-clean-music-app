// No media or remote requests. Timings and labels below are synthetic.
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright-core');
const out=process.argv[2];
async function main(){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'shiyin-lyric-'));
  execFileSync(process.execPath,[path.resolve(__dirname,'../prepare.cjs'),root]);
  if(out)fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({headless:true});
  try{
    const p=await browser.newPage({viewport:{width:392,height:830},hasTouch:true,isMobile:true});
    p.setDefaultTimeout(4000);
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
    await p.route('**/*',r=>{
      const file=new URL(r.request().url()).pathname.slice(1);
      if(!['index.html','player.js'].includes(file))return r.abort();
      return r.fulfill({path:path.join(root,file),contentType:file.endsWith('.js')?'application/javascript':'text/html'});
    });
    await p.addInitScript(()=>{
      const tracks=['逐字测试','逐行测试','纯文本测试'].map((title,id)=>({id:String(id+100),site:-1,title,artist:'测试',time:120,file:'offline.flac'}));
      if(!localStorage.getItem('shiyin.android.refs')){
        localStorage.setItem('shiyin.android.refs',JSON.stringify(tracks));
        localStorage.setItem('shiyin.android.ui',JSON.stringify({settingsVersion:52,idx:0,queue:[0,1,2],elapsed:1.15,
          stylePrefs:{size:24,tint:2},recent:[0,1,2]}));
      }
      const text=[
        '[offset:100]\n[00:01.10]<00:01.10>甲<00:01.20>乙<00:01.30>丙<00:01.50>丁<00:01.70>\n[00:02.10]快速切换\n[00:02.48]时间检查\n[00:04.10]结束',
        '[00:00.00]甲乙\n[00:12.00]第二句\n[00:12.65]第三句\n[00:13.05]第四句','文字样本'];
      window.ShiYin=new Proxy({
        offline:()=>true,audioCached:()=>false,audioCacheBytes:()=>0,sharedMusic:()=>true,destination:()=>'',
        readLocalLyrics:(id,key)=>setTimeout(()=>window.localLyricResult(id,key,text[id]),5)
      },{get:(o,k)=>o[k]||(()=>{})});
    });
    const finger=await p.context().newCDPSession(p);
    const swipe=async(selector,dx)=>{
      const r=await p.locator(selector).first().boundingBox();
      const send=(type,f)=>finger.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[
        {x:r.x+r.width*.47+dx*f,y:r.y+r.height*.5,id:0}]});
      await send('touchStart',0);
      for(let i=1;i<=6;i++){await p.waitForTimeout(26);await send('touchMove',i/6)}
      await p.waitForTimeout(105);await send('touchEnd',1);
    };
    const act=a=>p.locator('[data-a="'+a+'"]').first();
    const tap=a=>act(a).click();
    const seek=ms=>p.evaluate(ms=>window.mediaCommand('seek',ms),ms);
    const shot=async name=>{if(out)await p.screenshot({path:path.join(out,name+'.png')})};
    const sheet=async()=>{await tap('more');await tap('typeset')};
    const current=()=>p.locator('#sy-mini strong').textContent();
    const verse=p.locator('#sy-verse');
    await p.goto('https://appassets.androidplatform.net/index.html');
    await p.evaluate(()=>window.setPlayerInsets(24,32,0,0));
    await tap('open');await p.waitForTimeout(550);
    await seek(1150);
    assert.equal(await verse.textContent(),'甲乙丙丁');
    assert.equal(await verse.locator('.sy-sung').count(),1);
    assert.equal(await verse.locator('.sy-singing').textContent(),'乙');
    await seek(1650);assert.equal(await verse.locator('.sy-sung').count(),4);
    await seek(1150);
    await sheet();
    assert.equal(await p.locator('#sy-letter-size').inputValue(),'24');
    assert.equal(await act('lyricMotion:0').getAttribute('aria-pressed'),'true');
    await tap('lyricMotion:1');
    assert.match(await verse.locator('.sy-singing').getAttribute('style'),/word-lift/);
    await tap('lyricMotion:2');
    assert.ok(await verse.locator('[style*="translateY"]').count()>=2);
    await p.waitForTimeout(350);await shot('lyrics');
    await tap('lyricMotion:3');assert.ok(await verse.locator('[style*="opacity"]').count());
    await tap('lyricMotion:4');assert.equal(await verse.locator('.sy-sung').count(),4);
    await tap('lyricMotion:2');await tap('shiftLyric:1');await tap('shiftLyric:1');
    assert.equal(await p.locator('#sy-lyric-timing small').textContent(),'提前 0.2 秒');
    assert.equal(await verse.locator('.sy-singing').textContent(),'丙');
    assert.equal(await p.locator('#sy-motion-sample .sy-singing').textContent(),'丙');
    await p.locator('.sy-type-actions .sy-action').click();
    await seek(1820);assert.equal(await verse.textContent(),'快速切换');
    await verse.click();await tap('line:2');
    assert.ok(Math.abs(+await p.locator('#sy-seek').inputValue()-2.18)<.055);
    assert.equal(await p.locator('#sy-lyrics .sy-here').textContent(),'时间检查');
    await tap('back');await tap('nav:me');await tap('nav:extra');
    assert.match(await p.locator('.sy-line:has([data-a=reverseBar])').textContent(),/左滑下一首/);
    await tap('reverseBar');await p.waitForTimeout(400);await shot('reverse');
    await p.reload();await p.waitForTimeout(420);
    await swipe('#sy-mini',110);assert.equal(await current(),'逐行测试');
    await tap('open');await p.waitForTimeout(530);
    await seek(3800);assert.equal(await verse.locator('.sy-sung').count(),2);
    await seek(11950);assert.equal(await verse.textContent(),'第二句');
    await seek(12600);assert.equal(await verse.textContent(),'第三句');
    await sheet();
    assert.equal(await p.locator('#sy-lyric-timing small').textContent(),'原始时间');
    assert.equal(await act('lyricMotion:2').getAttribute('aria-pressed'),'true');
    await tap('shiftLyric:-1');await tap('shiftLyric:-1');
    assert.equal(await verse.textContent(),'第二句');
    await tap('shiftLyric:0');await p.locator('.sy-type-actions .sy-action').click();
    await swipe('#sy-controls',-100);assert.equal(await current(),'逐字测试');
    await seek(1150);await sheet();
    assert.equal(await p.locator('#sy-lyric-timing small').textContent(),'提前 0.2 秒');
    await tap('originalType');assert.equal(await act('lyricMotion:0').getAttribute('aria-pressed'),'true');
    await p.locator('.sy-type-actions .sy-action').click();
    await tap('more');await tap('smallPlayer');
    assert.equal(await verse.locator(':scope > span').count(),3);
    assert.equal(await verse.locator('[aria-current]').textContent(),'甲乙丙丁');
    await tap('prev');await sheet();
    assert.equal(await act('shiftLyric:1').isDisabled(),true);
    assert.deepEqual(errors,[]);
    console.log('PASS enhanced LRC, quick phrases, pauses, five effects, seek, per-track offsets, swipe reversal, reload and compact');
  }finally{await browser.close();fs.rmSync(root,{recursive:true,force:true})}
}
main().catch(e=>{console.error(e);process.exitCode=1});
