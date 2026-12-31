// Adapt Folia's MQTT listener for the QQ Music app, including its long music IDs.
// The QR is displayed only after the subscription is ready. Never show a web QR as an app QR.
const fs=require('node:fs');
module.exports=build=>{
  build.onLoad({filter:/[\\/]api[\\/]qq-native-login\.js$/},({path})=>{
    let contents=fs.readFileSync(path,'utf8').replace(/\r\n/g,'\n');
    function replace(from,to){
      if(!contents.includes(from))throw Error('Review QQ Music app login adapter');
      contents=contents.replace(from,to);
    }
    replace('musicid: Number(musicid)', 'musicid: Number.isSafeInteger(Number(musicid)) ? Number(musicid) : musicid');
    replace('String(data.musicid || musicid)', 'String(data.str_musicid || (Number.isSafeInteger(Number(data.musicid)) && data.musicid) || musicid)');
    replace("    'login_type=1',",[
      "    'tmeLoginType=' + (Number(data.loginType ?? cookies.tmeLoginType?.value) === 1 ? 1 : 6),",
      "    'login_type=' + (Number(data.loginType ?? cookies.tmeLoginType?.value) === 1 ? 2 : 1),"
    ].join('\n'));
    replace("  if (type === 'waiting') return;",[
      "  if (type === 'waiting' || session.state === 'exchanging' || session.state === 'confirmed') return;",
    ].join('\n'));
    replace("    session.state = 'exchanging';", "    session.state = 'exchanging';\n    notifyQqConfirmation();");
    replace("  await listener.ready;",[
      '  try { await listener.ready; } catch (e) { dropSession(qrcodeId); throw e; }',
      "  listener.done.catch(()=>{ if (['waiting','scanned'].includes(session.state)) session.state='failed'; });"
    ].join('\n'));
    return {contents,loader:'js'};
  });
};
