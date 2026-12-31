window.setPlayerInsets=(top,bottom,left,right)=>{
  for(const [key,value] of Object.entries({top,bottom,left,right}))
    document.documentElement.style.setProperty('--native-'+key,value+'px');
  refreshStage();
};
window.shiyinBack=()=>{
  if(immersive)leaveImmersive();
  else if(!modal.hidden)close();
  else if(songSelection)endSelection();
  else if(stackOpen)hideStack();
  else if(opened&&cover.hidden)run('lyric');
  else if(opened)togglePlayer(false);
  else if(route.length)run('return');
  else if(page!=='home')nav('home');
  else return false;
  save();return true;
};
function readDestination(){
  const name=ShiYin.destination();
  return name?{name}:null;
}
const defaultPath=ShiYin.sharedMusic()?'Music/拾音':'首次下载时选择文件夹';
let folderTrack=null;
function pathOptions(){
  panel('下载路径',item('systemPath','Download',defaultPath,!targetDir)+item('folder','FolderOpen','选择本地文件夹',targetDir?.name||''));
}
function pickFolder(){ShiYin.selectDestination()}
window.onDestination=ok=>{
  const job=folderTrack;folderTrack=null;
  if(ok){targetDir=readDestination();close();drawPage(false);notify('下载路径已更改')}
  if(ok&&job)enqueueDownload(job);
};
