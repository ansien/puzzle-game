// A single streaming player keeps memory use steady across song changes.
const songs=['Window Seat','Pear Blossom Waltz','Amber Evenings']
const sources=['track1.mp3','track2.mp3','track3.mp3']
const player=new Audio()
player.preload='none'
player.volume=.42
let musicStarted=false,loadingSong=false
function audioLabels(){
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
 musicStarted=true
 if(!player.getAttribute('src'))player.src=sources[data.track]
 loadingSong=true
 player.play().catch(err=>{
  if(err.name!=='AbortError'&&data.music&&!document.hidden) say('Tap the music note to retry')
 }).finally(()=>loadingSong=false)
}
function changeSong(){
 data.track=(data.track+1)%songs.length
 data.music=true
 player.src=sources[data.track]
 loadingSong=false
 playMusic();audioLabels();save()
}
function toggleAudio(key){
 data[key]=!data[key]
 if(key==='music'){
  if(data.music)playMusic()
  else player.pause()
 }else if(data.sound)chime(680)
 audioLabels();save()
}
function musicControls(){
 return '<div class="mix"><div class="line"><button id="mix-music" data-cmd="music"></button><button id="mix-sound" data-cmd="sound"></button></div><div class="line"><span id="songName" aria-live="polite"></span><button data-cmd="track">Next song</button></div></div>'
}
function setupAudio(){
 data.music??=true
 data.track??=0
 $('music').onclick=()=>toggleAudio('music')
 $('sound').onclick=()=>toggleAudio('sound')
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
