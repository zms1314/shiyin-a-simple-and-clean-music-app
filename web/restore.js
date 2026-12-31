function restorePrefs(s){
  if(Number.isInteger(s.eqPreset)&&eqProfiles[s.eqPreset]){
    eqPreset=s.eqPreset;eqEnabled=s.eqEnabled===true;
  }
  if(soundLevels[s.quality])quality=+s.quality;
  if([0,1,3].includes(s.playerStyle))playerStyle=+s.playerStyle;
  smallPlayer=s.smallPlayer===true;
  if(presets[s.coverChoice])coverChoice=+s.coverChoice;
  theme.pick=s.pick===true;
  // 0.5.1 persisted its defaults even when the controls had never been touched.
  const upgraded=!(s.settingsVersion>=52);
  if(haptics[s.haptic]&&!(upgraded&&+s.haptic===2))haptic=+s.haptic;
  if(s.sortBy&&typeof s.sortBy==='object'){
    for(const [key,value] of Object.entries(s.sortBy)){
      if(key==='shelf'?[0,1,2,3,6].includes(value):/^-?\d+$/.test(key)&&[0,1,3,4,6].includes(value))sortBy[key]=value;
    }
  }
  if(s.listening?.days&&s.listening.artists&&s.listening.tracks)listening=s.listening;
  if(Array.isArray(s.searchedSongs))searchedSongs=s.searchedSongs.filter(i=>songs[i]).slice(0,10);
  if(Array.isArray(s.historyItems))historyItems=s.historyItems.slice(0,8);
  cacheActive=s.smartCache!==false;mixAudio=s.mixAudio!==false;
  lockControls=s.lockControls!==false;compactCard=!upgraded&&s.compactCard===true;gapless=s.gapless!==false;
  if(Array.isArray(s.counts)&&s.counts.length===songs.length)counts=s.counts;
  if(songs[s.daily]){daily=s.daily;dailyDate=s.dailyDate}
  if(Array.isArray(s.recent))recent=s.recent.filter(i=>songs[i]);
  downloads=new Set([...nativeSongs].filter(([,t])=>t.download).map(([id])=>id));

}
