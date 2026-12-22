// A single streaming player keeps memory use steady across song changes.
const songs=['Window Seat','Pear Blossom Waltz','Amber Evenings']
const sources=['track1.mp3','track2.mp3','track3.mp3']
const player=new Audio()
player.preload='none'
const volumeDefaults={music:30,sound:100}
let musicGain
function applyMusicVolume(){
 const level=data.musicVolume/100
 if(musicGain)musicGain.gain.value=level
 else player.volume=level
}
let musicStarted=false,loadingSong=false
function songTime(){
 const display=$('songTime')
 if(display)display.textContent=timeText(player.currentTime)+' / '+timeText([201,188,230][data.track])
}
function audioLabels(){
 songTime()
 for(const id of ['music','sound']){
   const label=id==='music'?'Music':'Sound effects'
   const icon=id==='music'?'note':data.sound?'sound':'mute'
   $(id).innerHTML=svg(icons[icon]+(id==='music'&&!data.music?icons.slash:''))
   $(id).setAttribute('aria-pressed',String(data[id]))
   $(id).title=(data[id]?'Mute ':'Enable ')+label.toLowerCase()
   const toggle=$('mix-'+id)
   if(toggle){
     toggle.textContent=(id==='music'?'Music':'SFX')+(data[id]?' on':' off')
     toggle.setAttribute('aria-pressed',String(data[id]))
   }
 }
 if($('songName'))$('songName').textContent=songs[data.track]
}
function playMusic(){
 if(!data.music||document.hidden||loadingSong||!player.paused)return
 // Some mobile browsers ignore the media element volume.
 if(!musicGain&&player.volume===1&&data.musicVolume!==100&&window.AudioContext){
  audio??=new AudioContext()
  musicGain=audio.createGain()
  audio.createMediaElementSource(player).connect(musicGain)
  musicGain.connect(audio.destination)
  applyMusicVolume()
 }
 if(musicGain)audio.resume()
 musicStarted=true
 if(!player.getAttribute('src'))player.src=sources[data.track]
 loadingSong=true
 player.play().catch(err=>{
  if(err.name!=='AbortError'&&data.music&&!document.hidden) say('Tap the music note to retry')
 }).finally(()=>loadingSong=false)
}
function changeSong(){
 data.track=(data.track+1)%songs.length
 player.src=sources[data.track]
 loadingSong=false
 playMusic();audioLabels();save()
}
function toggleAudio(key){
 data[key]=!data[key]
 if(data[key]&&!data[key+'Volume']){
  data[key+'Volume']=volumeDefaults[key]
  if(key==='music')applyMusicVolume()
 }
 syncSliders()
 if(key==='music'){
  if(data.music)playMusic()
  else player.pause()
 }else if(data.sound)chime(680)
 audioLabels();save()
}
function syncSliders(){
 for(const slider of document.querySelectorAll('.mix input')){
  const key=slider.dataset.channel
  slider.value=data[key]?data[key+'Volume']:0
  $(key+'Percent').textContent=slider.value+'%'
 }
}
function settings(){
 const rows=Object.keys(volumeDefaults).map(key=>
  '<div class="channel"><div class="line"><button id="mix-'+key+'" data-cmd="'+key+'"></button>'+
  '<output id="'+key+'Percent" for="'+key+'Volume"></output></div>'+
  '<input type="range" min="0" max="100" id="'+key+'Volume" data-channel="'+key+'" aria-label="'+
  (key==='music'?'Music':'Sound effects')+' volume"></div>').join('')
 panel('settings','Settings','<div class="mix">'+rows+
  '<div class="line"><div><span id="songName" aria-live="polite"></span><small id="songTime"></small></div>'+
  '<button data-cmd="track">Next song</button></div></div>'+
  action('Back','pause')+action('Reset audio','resetAudio',true),'pause')
 syncSliders()
 audioLabels()
 for(const slider of document.querySelectorAll('.mix input')){
  const key=slider.dataset.channel
  slider.oninput=()=>{
   data[key+'Volume']=slider.valueAsNumber
   data[key]=slider.valueAsNumber>0
   if(key==='music'){
    applyMusicVolume()
    if(data.music)playMusic()
    else player.pause()
   }
   $(key+'Percent').textContent=slider.value+'%'
   audioLabels()
  }
  slider.onchange=()=>{save();if(key==='sound')chime(680)}
 }
}
function resetAudio(){
 data.music=data.sound=true
 data.musicVolume=volumeDefaults.music
 data.soundVolume=volumeDefaults.sound
 applyMusicVolume();playMusic();syncSliders();audioLabels();save();chime(680)
}
function setupAudio(){
 for(const [key,level] of Object.entries(volumeDefaults)){
  const value=data[key+'Volume']
  if(!Number.isInteger(value)||value<0||value>100)data[key+'Volume']=level
 }
 data.music??=true
 data.track??=0
 applyMusicVolume()
 $('music').onclick=()=>toggleAudio('music')
 $('sound').onclick=()=>toggleAudio('sound')
 player.ontimeupdate=songTime
 player.onended=()=>{if(data.music)changeSong()}
 function unlock(e){
  if(e.target.closest('#music,#sound,[data-cmd="music"],[data-cmd="sound"],[data-cmd="track"]'))return
  playMusic()
 }
 document.addEventListener('pointerup',unlock,true)
 document.addEventListener('keydown',unlock,true)
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden)player.pause()
   else if(musicStarted)playMusic()
 })
 window.addEventListener('pagehide',()=>player.pause())
 window.addEventListener('pageshow',()=>{if(musicStarted)playMusic()})
}
