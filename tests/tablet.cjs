// Layout-only checks with an offline library. No tracks or audio are loaded.
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright-core');
const out=process.argv[2];
function fixture(){
  const titles=['海岸来信','窗边的光','月亮小站','青色屋顶','慢慢醒来','山间晚风','旅途的第七页','冬日回声'];
  const artists=['南岛','林沐','北辰','浅湾','川禾','小屿','夏桥','岸边'];
  const tracks=Array.from({length:256},(_,i)=>({site:-1,id:String(i+100),file:'sample.flac',
    title:titles[i%8]+(i>7?' · '+i:''),artist:artists[i%8],time:210+i*7%80}));
  const ids=tracks.map((_,i)=>i),shelves=['沿海公路','安静的午后','落日晚风','城市夜行','专注时刻','咖啡与清晨','周末散步','漫长旅途中反复循环的旋律和那些未读完的故事'];
  const state={settingsVersion:52,idx:0,queue:ids,elapsed:54,liked:ids.slice(0,25),counts:ids.map(i=>i<8?8-i:0),
    daily:0,dailyDate:new Date().toLocaleDateString('sv-SE'),recent:ids.slice(0,8),
    lists:shelves.map((name,i)=>[name,i,ids.slice(i,i===0?256:i+23+i*9),'本地歌单'])};
  localStorage.setItem('shiyin.android.refs',JSON.stringify(tracks));
  localStorage.setItem('shiyin.android.ui',JSON.stringify(state));
}
async function main(){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'shiyin-tablet-'));
  execFileSync(process.execPath,[path.resolve(__dirname,'../prepare.cjs'),root]);
  if(out)fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({headless:true});
  try{
    const p=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true,reducedMotion:'reduce'});
    p.setDefaultTimeout(3200);
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
    await p.route('**/*',r=>{
      const file=r.request().url().split('/').pop();
      if(!['index.html','player.js'].includes(file))return r.abort();
      return r.fulfill({path:path.join(root,file),contentType:file.endsWith('.js')?'application/javascript':'text/html'});
    });
    await p.addInitScript(()=>{
      window.ShiYin=new Proxy({
        offline:()=>true,audioCached:()=>false,audioCacheBytes:()=>0,sharedMusic:()=>true,destination:()=>'',
        readLocalLyrics:(id,key)=>{
          const lines=['路口的蓝灯','映着白色的帆','我把写好的信','放在旧窗台','海风翻过一页','又悄悄停下来','远处有人挥手','潮汐正好归来'];
          setTimeout(()=>window.localLyricResult(id,key,lines.map((s,i)=>'[00:'+String(i*7).padStart(2,'0')+'.00]'+s).join('\n')),15);
        }
      },{get:(o,k)=>o[k]||(()=>{})});
    });
    const tap=a=>p.locator('[data-a="'+a+'"]:visible').first().tap();
    const box=s=>p.locator(s).first().boundingBox();
    const finger=await p.context().newCDPSession(p);
    const swipe=async(selector,dy,dx=0)=>{
      const rect=await box(selector);
      const send=async(type,f)=>finger.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[
        {x:rect.x+rect.width*.42+dx*f,y:rect.y+Math.min(28,rect.height*.5)+dy*f,id:1}]});
      await send('touchStart',0);
      for(let n=1;n<=7;n++)await send('touchMove',n/7);
      await send('touchEnd',1);
      await p.waitForTimeout(240);
    };
    const fillsArt=async frame=>{
      const outer=await box(frame),art=await box(frame+' .sy-face');
      for(const k of ['x','y','width','height'])assert.ok(Math.abs(art[k]-outer[k])<1,
        frame+' '+k+' '+JSON.stringify({outer,art}));
      console.log('PASS cover',frame,Math.round(art.width)+'px',p.viewportSize());
    };
    const shot=async name=>{
      if(!out)return;
      await p.waitForTimeout(105);
      await p.screenshot({path:path.join(out,name+'.png')});
    };
    const size=async(width,height)=>{
      await p.setViewportSize({width,height});
      await p.waitForTimeout(100);
    };
    const check=async selector=>{
      const missed=await p.locator(selector).evaluateAll(nodes=>nodes.filter(e=>{
        const r=e.getBoundingClientRect();
        return !r.width||!r.height||r.left<0||r.top<0||r.bottom>innerHeight||r.right>innerWidth||
          !e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      }).map(e=>[e.id,e.dataset.a,e.getBoundingClientRect().toJSON()]));
      assert.deepEqual(missed,[],selector+' '+JSON.stringify(missed));
    };
    await p.goto('https://appassets.androidplatform.net/index.html');
    await p.evaluate(()=>window.setPlayerInsets(24,48,0,0));
    await shot('empty');
    await p.evaluate(fixture);
    await p.reload();
    await p.evaluate(()=>window.setPlayerInsets(24,48,0,0));
    await shot('home');
    await check('#sy-tabs button,#sy-mini button');
    await tap('nav:library');await shot('library');await tap('list:0');await shot('album');
    const before=await box('.sy-album-summary');
    await p.locator('#sy-body').evaluate(e=>e.scrollTop=e.scrollHeight);
    await p.waitForSelector('[data-a="song:255"]');
    const after=await box('.sy-album-summary');
    assert.ok(after.y>=24&&after.y<before.y);
    await check('[data-a="song:255"],[data-a="feature:0"]');
    await tap('open');
    await p.waitForSelector('#sy-lyrics .sy-here');
    const controls='#sy-controls button,#sy-player .sy-tools button,#sy-seek,.sy-info button,.sy-phead button';
    for(const [width,height] of [[1280,800],[960,600],[800,500],[1440,900]]){
      await size(width,height);
      await shot('player'+width);
      const art=await box('#sy-cover'),lines=await box('#sy-lyrics'),desk=await box('#sy-desk');
      await fillsArt('#sy-cover');
      assert.ok(art.x+art.width<=lines.x&&lines.y+lines.height<=desk.y+1&&desk.y+desk.height<=height-48);
      await check(controls);
      console.log('PASS landscape',width,height);
    }
    await size(1280,800);
    await tap('lyric');await shot('queue');
    await check('#sy-stack [data-a=unstack],#sy-cover,#sy-stack .sy-playing');
    await size(800,1280);await shot('portrait-queue');
    await check('#sy-stack [data-a=unstack],#sy-stack .sy-playing');
    await tap('unstack');await p.waitForTimeout(260);await shot('portrait');
    await check(controls);
    await tap('lyric');await p.waitForSelector('#sy-lyrics .sy-here');
    await size(1280,800);await check('#sy-cover,#sy-lyrics .sy-here');
    await tap('more');await shot('sheet');
    await tap('typeset');await check('#sy-sheet .sy-shead button,#sy-letter-size');
    await p.locator('#sy-sheet .sy-shead button').tap();
    await tap('style');await tap('look:1');await shot('poster');
    await tap('style');await tap('look:0');await tap('back');
    await tap('nav:me');await shot('me');await tap('nav:extra');await shot('settings');
    await tap('nav:library');await tap('nav:search');await size(1280,365);
    await check('#sy-search,.sy-search-submit,.sy-source-picker');
    await size(390,824);await tap('return');await tap('open');await shot('phone');
    await check(controls);
    await fillsArt('#sy-cover');
    await tap('style');await tap('look:3');
    const fullDisc=await box('#sy-cover .sy-platter');
    await tap('more');await tap('smallPlayer');
    assert.equal(await p.locator('#sy-verse.sy-three>span').count(),3);
    const compact=await box('#sy-cover .sy-platter');
    const zone=await box('#sy-art-zone');
    assert.ok(compact.width<Math.min(zone.width,zone.height)*.72);
    assert.ok(compact.width>fullDisc.width*.75);
    const activeLine=p.locator('#sy-verse.sy-three>span:nth-child(2)[aria-current]');
    assert.equal(await activeLine.count(),1);
    assert.equal(await activeLine.textContent(),'潮汐正好归来');
    assert.equal(await p.locator('#sy-verse.sy-three>span:last-child').textContent(),'');
    const verse=await box('#sy-verse'),desk=await box('#sy-desk');
    assert.ok(verse.y+verse.height+16<desk.y&&compact.y+compact.height+12<verse.y);
    await shot('three-lines');
    const scrub=async seconds=>p.locator('#sy-seek').evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))},seconds);
    await scrub(0);
    assert.equal(await activeLine.textContent(),'路口的蓝灯');
    assert.equal(await p.locator('#sy-verse.sy-three>span:first-child').textContent(),'');
    await scrub(24);
    assert.deepEqual(await p.locator('#sy-verse.sy-three>span').allTextContents(),['我把写好的信','放在旧窗台','海风翻过一页']);
    await shot('three-rolling');
    assert.ok(desk.y-verse.y-verse.height>=36);
    await tap('more');await tap('style');await tap('look:0');
    const floating=await box('#sy-cover');
    assert.ok(floating.width<260&&floating.y+floating.height<verse.y);
    await shot('compact-light');
    await tap('more');await swipe('.sy-shead',17);
    assert.ok(await p.locator('#sy-modal').isVisible());
    await swipe('.sy-shead',8,95);assert.ok(await p.locator('#sy-modal').isVisible());
    await swipe('.sy-shead',128);assert.ok(await p.locator('#sy-modal').isHidden());
    assert.ok(await p.locator('#sy-player.sy-open').isVisible());
    await tap('more');await tap('style');await tap('look:3');
    await tap('queue');
    await p.locator('.sy-stack-tracks').evaluate(el=>el.scrollTop=440);
    await swipe('.sy-stack-tracks',100);
    assert.ok(await p.locator('#sy-stack').isVisible());
    await swipe('.sy-stack-title',150);assert.ok(await p.locator('#sy-stack').isHidden());
    assert.ok(await p.locator('#sy-player.sy-open').isVisible());
    await tap('more');await tap('smallPlayer');
    assert.equal(await p.locator('#sy-verse.sy-three').count(),0);
    await shot('phone-vinyl');await fillsArt('#sy-cover .sy-vinyl-label');
    await tap('back');await tap('nav:home');await tap('settings');await tap('covers');
    for(const [n,style] of [[0,'jade'],[1,'amber'],[2,'frost'],[3,'night'],[6,'aurora'],[5,'rose']]){
      await tap('default:'+n);
      assert.equal(await p.locator('#sy-cover .sy-vinyl').last().getAttribute('data-finish'),style);
    }
    await tap('default:3');await p.locator('#sy-sheet [data-a=close]').tap();await tap('open');
    await shot('night-vinyl');
    await tap('source');await p.locator('#sy-sheet [data-a="playback:platform"]').waitFor();
    await swipe('#sy-sheet [data-a="playback:platform"]',100);
    assert.ok(await p.locator('#sy-modal').isHidden());
    assert.equal(await p.evaluate(()=>localStorage.getItem('shiyin.playback')),'default');
    await size(1280,800);await fillsArt('#sy-cover .sy-vinyl-label');
    await size(390,824);await tap('style');await tap('look:0');
    await fillsArt('#sy-cover');
    assert.equal(await p.locator('#sy-lyrics').isVisible(),false);
    await tap('lyric');await p.waitForSelector('#sy-lyrics .sy-here');
    assert.equal(await p.locator('#sy-cover').isVisible(),false);
    assert.deepEqual(errors,[]);
    console.log('PASS library, scrolling, rotation, lyrics, queue, sheets, keyboard, compact phone');
  }finally{
    await browser.close();
    for(const f of fs.readdirSync(root))fs.unlinkSync(path.join(root,f));
    fs.rmdirSync(root);
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
