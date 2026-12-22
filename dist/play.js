const $=id=>document.getElementById(id)
const icons={
 note:path('M30 66V21L87 8V69H78V31L39 40V78H30Z',ink)+oval(23,78,16,12,ink)+oval(71,69,16,12,ink),
 slash:path('M10 10L90 90','none','stroke="#fff7de" stroke-width="18"')+path('M10 10L90 90','none','stroke-width="9"'),
 pause:rect(23,14,19,72,6,ink)+rect(58,14,19,72,6,ink),
 sound:path('M9 35H29L57 11V89L29 65H9Z',ink)+path('M69 32Q84 50 69 68M80 18Q104 50 80 82','none','stroke-width="8"'),
 mute:path('M9 35H29L57 11V89L29 65H9Z',ink)+path('M68 39L92 63M68 63L92 39','none','stroke-width="7"'),
 timer:rect(41,2,18,17,3,ink)+oval(50,56,39,39,gold,'stroke-width="7"')+path('M50 32V56L65 67','none','stroke-width="7"'),
 undo:path('M43 7 6 39 43 70V50Q77 46 86 83Q103 27 43 27Z',white,'stroke-width="6"'),
 hint:path('M37 68C34 57 19 53 19 34A31 31 0 0 1 81 34C81 53 66 57 63 68Z',white,'stroke-width="5"')+path('M40 77H60M44 87H56M49 66V47L39 37M49 47L60 37','none','stroke-width="6"')+oval(35,25,5,7,gold,bare),
 lock:path('M27 48V32A23 23 0 0 1 73 32V48','none','stroke-width="10"')+rect(14,42,72,51,9,'#ffecbc','stroke-width="5"')+path('M50 62v12','none','stroke-width="11"')
}
const ico=k=>svg(icons[k]),art=(p)=>svg(object(p.k,p.v))
const storeKey='pocket-tidy-v2'
let data={best:{},sound:true},s,undo=[],audio,started=false,tick=performance.now(),messageTimer,glint,scale=1,dx=0,dy=0,modal='',hintCount=3
try{data=JSON.parse(localStorage.getItem(storeKey))||data}catch{}
function save(){try{localStorage.setItem(storeKey,JSON.stringify({...data,run:s.pieces.length?s:null,undo:undo.slice(-4),hintCount}))}catch{}}
function chime(n){
 if(!data.sound)return
 try{
 audio??=new AudioContext();audio.resume()
 const a=audio.createOscillator(),gain=audio.createGain()
 a.type='sine';a.frequency.value=n;a.frequency.exponentialRampToValueAtTime(n*1.35,audio.currentTime+.09)
 gain.gain.setValueAtTime(.09*data.soundVolume/100,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.21)
 a.connect(gain);gain.connect(audio.destination);a.start();a.stop(audio.currentTime+.22)
 }catch{}
}
function say(text,ms=2600){
 clearTimeout(messageTimer);$('message').textContent=text
 if(ms)messageTimer=setTimeout(()=>$('message').textContent='',ms)
}
const capacity=()=>data.best[4]?7:data.best[2]?6:5
let backdrop=''
function layout(){
 const w=innerWidth,h=innerHeight,mobile=w/h<.87,wide=w/h>1.85
 const themed=s.room>=3
 const scene=[mobile,s.room,s.chapter,themed?(w/h).toFixed(2):''].join('-')
 if(scene!==backdrop){
  $('room').innerHTML=themed?scenery(catalog[s.room],mobile,w/h):room(s.room,s.chapter,mobile)
  backdrop=scene
 }
 const width=Math.min(w*.93,h*1.51),height=mobile?Math.min(w*1.4,Math.max(200,h-340)):Math.min(h*.68,w*.61)
 const base=mobile?Math.min(w*.275,height*.335):Math.min(width*.14,height*.32)
 const lounge=s.room===2
 const center=mobile?h*(lounge?.567:.532):h*(lounge?.547:.466)
 for(const p of s.pieces){
  const el=$('p'+p.id)
  if(!el)continue
  let u=p.u,v=p.row
  const x=mobile?(.561*v+.026*u)*w:(.39*u+.249*v)*width*(lounge?.89:1)-(lounge?Math.min(w,h)*.085:0)
  const y=mobile?((lounge?-.6:-.688)*u+([1,5].includes(s.room) ? .08 : -.08)*v)*height:(-.31*u+.225*v)*height*(lounge?.89:1)
  let px=w/2+x,py=center+y
  let size=base*p.size*([2,7,13].includes(p.k)?.84:1)
  if(themed){
   const [rx,ry]=placement(catalog[s.room],p,mobile)
   const density=Math.max(.84,1-.004*(Object.values(s.totals).reduce((a,b)=>a+b,0)-36))
   size=(mobile?Math.min(w*.246,h*.13):Math.min(w*.116,h*.18))*p.size*Math.min(1,density)
   px=Math.max(size*.52,Math.min(w-size*.52,w*rx))
   py=Math.min(h-Math.min(h*.15,105)-size*.48,h*ry)
  }
  el.style.cssText='left:'+px+'px;top:'+py+'px;--size:'+size+'px;--angle:'+p.a+'deg;'
 }
 $('room').style.transform=wide&&!themed?'scaleY('+(1.65*h/w)+')':''
 $('room').style.inset=wide&&!themed?'-60% 0':'0'
 transform()
}
function transform(){
 const X=(scale-1)*innerWidth/2,Y=(scale-1)*innerHeight/2
 dx=Math.max(-X,Math.min(dx,X));dy=Math.max(-Y,Math.min(dy,Y))
 $('world').style.transform='translate('+dx+'px,'+dy+'px) scale('+scale+')'
}
function zoom(next,x=innerWidth/2,y=innerHeight/2){
 next=Math.max(1,Math.min(3,next))
 dx+=(x-innerWidth/2-dx)*(1-next/scale)
 dy+=(y-innerHeight/2-dy)*(1-next/scale)
 scale=next;transform()
}
function hud(){
 $('level').innerHTML='<small>Level '+s.level+'</small>'+titles[s.room]
 $('timer').innerHTML=ico('timer')+timeText(s.time)
 audioLabels()
 $('goals').innerHTML=s.goals.map((k,i)=>'<div id="target'+i+'" class="goal">'+(k===null?svg(star,'-18 -18 36 36')+'<b>Sorted!</b>':art({k,v:s.chapter%8})+'<div><b class="'+(names[k].length>9?'long':'')+'">'+names[k]+'</b><div class="progress"><i style="width:'+100*s.counts[k]/s.totals[k]+'%"></i><span>'+s.counts[k]+' / '+s.totals[k]+'</span></div></div>')+'</div>').join('')
 $('slots').innerHTML=repeat(7,i=>i>=capacity()?'<div class="extra" aria-label="Locked slot">'+ico('lock')+'</div>':'<div id="slot'+i+'">'+(s.tray[i]?art(s.tray[i]):'')+'</div>')
 $('undo').style.opacity=undo.length?'1':'.76'
 $('hint').innerHTML=ico('hint')+'<em>'+hintCount+'</em>'
}
function draw(){
 $('pile').innerHTML=s.pieces.map(p=>'<button class="item" id="p'+p.id+'" data-id="'+p.id+'" aria-label="Collect '+names[p.k]+'">'+art(p)+'</button>').join('')
 layout();hud()
}
function start(level,resume=false){
 closePanel();zoom(1);started=false;tick=performance.now()
 if(resume){s=data.run;undo=data.undo||[];hintCount=data.hintCount??3}
 else{s=deal(level);undo=[];hintCount=3}
 
 draw();save()
 say(s.level===1&&!resume?'Tap notebooks and photos':s.level===2?'Pinch to zoom. Drag to look around.':s.level===3?'Six tray slots available':'',s.level===1?0:3000)
 if(s.tray.length>=capacity())full()
}
function fly(el,target){
 if(!target||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const b=el.getBoundingClientRect(),to=target.getBoundingClientRect(),f=document.createElement('div')
 f.className='fly';f.style.cssText='width:'+b.width+'px;height:'+b.height+'px;left:'+b.left+'px;top:'+b.top+'px;rotate:'+el.style.getPropertyValue('--angle')
 f.innerHTML=el.innerHTML;document.body.append(f)
 let x=to.x+to.width/2-b.x-b.width/2,y=to.y+to.height/2-b.y-b.height/2
 f.animate([{transform:'scale(1)'},{transform:'scale(1.12)',offset:.22},{transform:'translate('+x+'px,'+y+'px) scale(.27)',opacity:.3}],{duration:340,easing:'ease-in-out'}).onfinish=()=>f.remove()
}
function collect(el){
 if(modal||!el||!el.isConnected)return
 const id=+el.dataset.id,p=s.pieces.find(o=>o.id===id)
 if(!p)return
 started=true;say('');glint?.classList.remove('glow')
 const idx=s.goals.indexOf(p.k)
 undo.push(JSON.stringify(s));if(undo.length>16)undo.shift()
 fly(el,idx>=0?$('target'+idx):$('slot'+s.tray.length))
 move(s,id);el.remove()
 if(idx<0){chime(210);say('Saved until '+names[p.k].toLowerCase()+' appear',1600)}
 else{
 chime(470+50*s.counts[p.k])
 if(s.goals[idx]!==p.k){setTimeout(()=>chime(950),120);say('Category cleared!',1050)}
 }
 hud();save()
 if(!s.pieces.length)win()
 else if(s.tray.length>=capacity())full()
}
function back(){
 if(!undo.length){say('Nothing to undo yet');return}
 closePanel();const time=s.time;s=JSON.parse(undo.pop());s.time=time;draw();save();say('Move undone',1100);chime(360)
}
function uncover(){
 // Rescue a blocked board without changing targets, tray contents or elapsed time.
 const next=s.pieces.findLast(p=>s.goals.includes(p.k))
 if(!next)return
 s.pieces.splice(s.pieces.indexOf(next),1);s.pieces.push(next)
 draw();closePanel();save()
 glint=$('p'+next.id);glint.classList.add('glow')
 say('A match is on top',1600)
}
function hint(){
 if(!hintCount){panel('rescue','Need a hand?','<p>Bring one matching item to the top for 15 extra seconds on your timer.</p>'+action('Reveal a match · +15s','rescue')+action('Keep looking','resume',true));return}
 zoom(1);glint?.classList.remove('glow')
 let p=s.pieces.findLast(o=>s.goals.includes(o.k))
 if(!p)return
 glint=$('p'+p.id);glint.classList.add('glow');hintCount--;started=true;hud();save();say('Tap the glowing item');chime(830)
}
const action=(text,cmd,secondary=false)=>'<button data-cmd="'+cmd+'" class="action '+(secondary?'secondary':'')+'">'+text+'</button>'
function panel(id,title,content,escape='resume'){
 modal=id;tick=performance.now()
 $('panel').innerHTML=(escape?'<button class="close" aria-label="Close" data-cmd="'+escape+'">×</button>':'')+'<small>Pocket Tidy</small><h1 id="heading">'+title+'</h1>'+content
 if(!$('panel').open)$('panel').showModal()
}
function closePanel(){modal='';$('panel').close();tick=performance.now()}
function pause(){
 panel('pause',titles[s.room],'<p>Level '+s.level+' · '+timeText(s.time)+' · '+s.pieces.length+' left</p>'+action('Resume','resume')+action('Settings','settings',true)+'<div class="line">'+action('Levels','levels',true)+action('New layout','restart',true)+'</div>'+action('How to play','help',true)+(installed?'':action('Install','install')))
 audioLabels()
}
function full(){panel('full','Tray full','<p>Undo a move and find a matching item to make space.</p>'+action('Undo last move','undo')+action('Try a new layout','restart',true),'')}
function celebrate(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 for(let i=0;i<32;i++){
   const piece=document.createElement('i')
   piece.style.cssText='position:fixed;pointer-events:none;left:'+Math.random()*100+'vw;top:-18px;width:10px;height:16px;border-radius:4px;background:'+palette[i%8]
   $('panel').append(piece)
   piece.animate([{transform:'rotate(0)'},{transform:'translate(40px,110vh) rotate(680deg)'}],{duration:1200+Math.random()*800,delay:Math.random()*280}).onfinish=()=>piece.remove()
 }
}
function win(){
 const stars=rating(s.time),old=data.best[s.level],before=capacity()
 data.best[s.level]=Math.min(old??Infinity,Math.max(.01,s.time))
 save();chime(780);setTimeout(()=>chime(1040),200);zoom(1)
 panel('won','All tidy!','<div class="stars">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div><p>'+titles[s.room]+' · '+timeText(s.time)+'<br>Best '+timeText(data.best[s.level])+'</p>'+(before<capacity()?'<p>You earned an extra tray slot!</p>':'')+action(s.level<levels?'Next level':'Play again',s.level<levels?'next':'restart')+'<div class="line">'+action('Replay','restart',true)+action('Levels','levels',true)+'</div>','')
 celebrate()
}
let page=0,fromWin=false
function levelList(n){
 fromWin=modal==='won'||(modal==='levels'&&fromWin)
 page=Math.max(0,Math.min(4,n))
 panel('levels','Choose a level','<div class="grid">'+repeat(12,i=>{
 const l=page*12+i+1,b=data.best[l]
 return '<button data-cmd="go'+l+'" '+(l>1&&!data.best[l-1]?'disabled':'')+' class="'+(l===s.level?'current':'')+'">'+l+'<strong>'+titles[l-1]+'</strong><span>'+(b?'★'.repeat(rating(b))+' '+timeText(b):l===1||data.best[l-1]?'Play':'Locked')+'</span></button>'
 })+'</div><p>'+chapterNames[page]+' · '+(page+1)+' / 5</p><div class="line">'+(page?action('Previous','prev',true):'')+(page<4?action('Next','more',true):'')+'</div>',fromWin?'won':'resume')
}
function help(){panel('help','How to play','<p>Tap items matching either label. Finish a set to reveal a new category. Other items wait in the tray and move automatically when matched.</p><p>Keep one space free. Clear levels 2 and 4 for extra slots. Pinch or scroll to zoom, then drag. The bulb reveals a match.</p><p>★ Finish · ★★ Within 7 min<br>★★★ Within 5 min</p>'+action('Got it','resume'),'pause')}
let installer
// Allow the browser's install banner alongside the pause menu shortcut.
window.addEventListener('beforeinstallprompt',e=>{
 installer=e
 e.userChoice?.then(()=>{if(installer===e)installer=null})
})
let installed=navigator.standalone||matchMedia('(display-mode: standalone)').matches
window.addEventListener('appinstalled',()=>{
 installer=null
 installed=true
 if(modal==='install')closePanel()
})
function install(){
 const back=modal==='pause'?'pause':'resume'
 panel('install','Install Pocket Tidy',
  (installer?action('Install on this device','prompt'):'')+
  '<div class="guide"><strong>iPhone &amp; iPad · Safari</strong>'+
  '<ol>'+
  '<li>Tap <b>Share</b> (the box with an up arrow).<img width="186" src="install-share.png" alt="Share is the leftmost toolbar icon."></li>'+
  '<li><img width="74" src="install-more.png" alt="Down arrow labeled View More.">Tap <b>View More</b> if the actions are hidden.</li>'+
  '<li>Choose <b>Add to Home Screen</b>.<img src="install-home.png" alt="Add to Home Screen has a plus in a square."></li>'+
  '<li>Turn on <b>Open as Web App</b> if shown, then tap <b>Add</b>.<img src="install-add.png" alt="The switch is on and Add is at the top right."></li>'+
  '</ol><details><summary>Android &amp; desktop</summary>Choose Install app or Add to Home screen in your browser menu if available.</details>'+
  '<p>Open the game from its new icon once while online to play offline.</p></div>'+
  action(back==='pause'?'Back':'Got it',back),back)
 $('panel').scrollTop=0
}
const commands={settings,resetAudio,music:()=>toggleAudio('music'),sound:()=>toggleAudio('sound'),track:changeSong,rescue:()=>{s.time+=15;started=true;zoom(1);uncover()},resume:closePanel,undo:back,pause,help,install,prompt:()=>{installer?.prompt();installer=null;closePanel()},restart:()=>start(s.level),next:()=>start(s.level+1),levels:()=>levelList(Math.floor((s.level-1)/12)),more:()=>levelList(page+1),prev:()=>levelList(page-1),won:win}
$('panel').onclick=e=>{const c=e.target.closest('button')?.dataset.cmd;if(c?.startsWith('go'))start(+c.slice(2));else commands[c]?.()}
$('panel').oncancel=e=>{e.preventDefault();$('panel').querySelector('.close')?.click()}
$('pause').innerHTML=ico('pause');$('pause').onclick=pause
$('undo').innerHTML=ico('undo');$('undo').onclick=back
$('level').onclick=commands.levels;$('hint').onclick=hint
setupAudio()
$('slots').onclick=e=>{if(e.target.closest('.extra'))say('Clear levels 2 and 4 to unlock slots')}
const space=$('space'),points=new Map()
let drag=false,selected
function span(){const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)}
space.onpointerdown=e=>{
 if(e.button)return
 if(points.size===0){selected=e.target.closest('.item');drag=false}
 else drag=true
 points.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY})
 space.setPointerCapture(e.pointerId)
}
space.onpointermove=e=>{
 const p=points.get(e.pointerId);if(!p)return
 const a=points.size===2?span():0,tx=e.clientX-p.x,ty=e.clientY-p.y
 p.x=e.clientX;p.y=e.clientY
 if(Math.hypot(p.x-p.ox,p.y-p.oy)>8)drag=true
 if(a){const [u,v]=points.values();zoom(scale*span()/a,(u.x+v.x)/2,(u.y+v.y)/2)}
 else if(drag){dx+=tx;dy+=ty;transform()}
}
space.onpointerup=e=>{if(points.delete(e.pointerId)&&!drag)collect(selected)}
space.onpointercancel=e=>{points.delete(e.pointerId);drag=true}
space.onclick=e=>{if(e.detail===0)collect(e.target.closest('.item'))}
space.onwheel=e=>{e.preventDefault();zoom(scale*Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)}
window.addEventListener('pagehide',save)
window.onresize=()=>{zoom(1);layout()}
window.onkeydown=e=>{if(e.key==='Escape'&&!modal){e.preventDefault();pause()}}
document.onvisibilitychange=()=>{if(document.hidden){save();if(!modal&&started)pause()}tick=performance.now()}
setInterval(()=>{let now=performance.now()
 if(started&&!modal&&!document.hidden){let t=s.time;s.time+=(now-tick)/1000;if(Math.floor(t)!==Math.floor(s.time))$('timer').innerHTML=ico('timer')+timeText(s.time)}
 tick=now
},200)
// Preserve earned stars and unlocks when a saved board predates themed rooms.
start(data.run?.level||Math.min(levels,Object.keys(data.best).length+1),data.run?.edition===3)
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>say('Online play only in this browser'))

