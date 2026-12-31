// Build directly from source. The Android package never reads the standalone prototype or demo media.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const out=process.argv[2],root=__dirname,ui=path.join(root,'ui');
const read=(file,dir=root)=>fs.readFileSync(path.join(dir,file),'utf8').replace(/\r\n/g,'\n');
const css=['stage','design','surfaces','styles','v3','lyrics','v4'].map(n=>read('src/'+n+'.css',ui));
css.push(read('android.css'),read('tablet.css'),read('controls.css'),read('accounts.css'));
const html=read('src/screen.html',ui)
 .replace('webkitdirectory multiple','multiple')
 .replace('.lrc,.flac','.lrc,.jpg,.jpeg,.png,.webp,.flac')
 .replace('.js,.json,application/json,text/javascript','.js,application/javascript,text/javascript')
 .replace(/    <div id="sy-status".*\n    <div id="sy-handle".*\n/,'');
const policy="default-src 'none'; script-src 'self'; worker-src blob:; child-src blob:; style-src 'unsafe-inline'; img-src 'self' data: blob:; font-src data:; media-src blob: data:; connect-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'";
const head='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="'+policy+'"><title>拾音</title><style>'+css.join('\n')+'</style></head>';
// This build accepts user imports only. No third-party source files are read or bundled.
const modules=['web/app','android','web/library','web/collection','web/ordering','web/sheets','web/playlists','web/local','web/files','web/sound','web/motion','web/wash','web/glints','web/immersive','web/restore','web/home','web/catalog','web/lyrics','web/imports','web/matching','web/preload','tracks','scan','web/suggestions','search','web/downloads','web/start'];
modules.splice(modules.indexOf('web/start'),0,'web/accounts');
const worker=read('lx-worker.js');
const setup='const icons='+read('assets/icons.json',ui)+',lxBootstrap='+JSON.stringify(worker)+';';
const script='(()=>{\n'+setup+'\n'+modules.map(n=>read(n+'.js')).join('\n;\n')+'\n})();';
// Fail the build on a syntax or duplicate declaration error, without executing any script.
new vm.Script(script,{filename:'player.js'});
new vm.Script(worker,{filename:'lx-worker.js'});
fs.mkdirSync(out,{recursive:true});
// On Windows aapt2 emits backslashes inside nested asset names. Keep APK entries flat.
for(const file of ['accounts.html','transport.js','folia-accounts.js','session.js','AGPL-3.0.txt','qrcode-LICENSE.txt','dijkstra-LICENSE.txt','crypto-LICENSE.txt','NOTICE.txt']){
  const source=path.join(root,'accounts',file);
  if(file.endsWith('.js'))new vm.Script(fs.readFileSync(source,'utf8'),{filename:file});
  fs.copyFileSync(source,path.join(out,'account-'+file));
}
fs.writeFileSync(path.join(out,'index.html'),head+'<body>'+html+'<script src="player.js"></script></body></html>');
fs.writeFileSync(path.join(out,'player.js'),script);
fs.copyFileSync(path.join(ui,'assets/Lucide-LICENSE.txt'),path.join(out,'Lucide-LICENSE.txt'));
