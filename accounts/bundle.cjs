// Optional regeneration only. build.ps1 packages the checked-in browser bundle.
const fs = require('node:fs'), path = require('node:path');
const vendor = path.join(__dirname,'vendor');
const bridge = path.join(vendor,'folia-android/src/nativeBridge');
const esbuild = require('esbuild');
(async()=>{
  const result = await esbuild.build({
    absWorkingDir:__dirname,
    stdin:{contents:fs.readFileSync(path.join(__dirname,'platforms.mjs'),'utf8'),resolveDir:bridge,sourcefile:'platforms.mjs'},
    outfile:path.join(__dirname,'folia-accounts.js'),format:'iife',globalName:'FoliaAccounts',platform:'browser',
    bundle:true,treeShaking:true,target:'chrome90',charset:'utf8',legalComments:'inline',drop:['console'],write:false,
    define:{chrome:'accountChrome',fetch:'accountFetch'},
    banner:{js:'// whycfawa/folia-android @ 384a217d62ffe736b513978547838f441247e83d (AGPL-3.0) · read-only subset for ShiYin. See NOTICE.txt.'},
    plugins:[{name:'account-and-playback',setup(build){
      require('./qq-adapter.cjs')(build);
      require('./playback-adapter.cjs')(build);
      build.onResolve({filter:/^qrcode\/lib\/core\/qrcode\.js$/},()=>({path:path.join(vendor,'qrcode/lib/core/qrcode.js')}));
      build.onResolve({filter:/^dijkstrajs$/},()=>({path:path.join(vendor,'dijkstrajs/dijkstra.js')}));
      // No lyric decoding or account mutation code is needed.
      build.onResolve({filter:/^@folia\/folium-source-kit$/},()=>({path:'unused',namespace:'unused'}));
      build.onLoad({filter:/.*/,namespace:'unused'},()=>({contents:'export const krcDecrypt=()=>{throw Error("not bundled")}'}));
      build.onLoad({filter:/[\\/]api[\\/](qrLoginTrace|libraryTrace)\.js$/},()=>({
        contents:'export function noteLibraryStep(){} export function resetQrLoginTrace(){} export function noteQrLoginStep(){}'
      }));
    }}],
  });
  const code=result.outputFiles[0].text
    .replace(/vendor\/folia-android\/src\/nativeBridge\//g, 'nativeBridge/')
    .replace(/vendor\/(qrcode|dijkstrajs)\//g, 'node_modules/$1/')
    .replace(/img = `https:\/\/api\.qrserver\.com.*;/g, 'throw Error("Local QR encoder unavailable");');
  if(/api\.qrserver|handlePlaylistCreate|(?:claim|upgrade)KGYouthDayVip|[A-Z]:\/Users\//.test(code)
    ||!['handleQQSongUrl','handleSongUrl','handleKGSongUrl'].every(name=>code.includes(name)))throw Error('Audit unexpected bundle content');
  const output=path.join(__dirname,'folia-accounts.js');
  if(process.argv.includes('--check')){
    if(fs.readFileSync(output,'utf8').replace(/\r\n/g,'\n')!==code)throw Error('Generated bundle differs from folia-accounts.js');
    console.log('Account bundle matches the checked-in file.');
  }else fs.writeFileSync(output,code);
})().catch(e=>{console.error(e);process.exitCode=1});
