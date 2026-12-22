const $=id=>document.getElementById(id)
const icons={
 note:path('M30 66V21L87 8V69H78V31L39 40V78H30Z',ink)+oval(23,78,16,12,ink)+oval(71,69,16,12,ink),
 slash:path('M10 10L90 90','none','stroke="#fff7de" stroke-width="18"')+path('M10 10L90 90','none','stroke-width="9"'),
 pause:rect(23,14,19,72,6,ink)+rect(58,14,19,72,6,ink),
 install:path('M50 8V62M25 38L50 63L75 38M10 65V87H90V65','none','stroke-width="11"'),
 sound:path('M9 35H29L57 11V89L29 65H9Z',ink)+path('M69 32Q84 50 69 68M80 18Q104 50 80 82','none','stroke-width="8"'),
 mute:path('M9 35H29L57 11V89L29 65H9Z',ink)+path('M68 39L92 63M68 63L92 39','none','stroke-width="7"'),
 timer:rect(41,2,18,17,3,ink)+oval(50,56,39,39,gold,'stroke-width="7"')+path('M50 32V56L65 67','none','stroke-width="7"'),
 undo:path('M43 7 6 39 43 70V50Q77 46 86 83Q103 27 43 27Z',white,'stroke-width="6"'),
 hint:path('M37 68C34 57 19 53 19 34A31 31 0 0 1 81 34C81 53 66 57 63 68Z',white,'stroke-width="5"')+path('M40 77H60M44 87H56M49 66V47L39 37M49 47L60 37','none','stroke-width="6"')+oval(35,25,5,7,gold,bare),
 lock:path('M27 48V32A23 23 0 0 1 73 32V48','none','stroke-width="10"')+rect(14,42,72,51,9,'#ffecbc','stroke-width="5"')+path('M50 62v12','none','stroke-width="11"')
}
const ico=k=>svg(icons[k])

const storeKey='pocket-tidy-v2'
let data={best:{},sound:true},s,undo=[],audio,started=false,tick=performance.now(),messageTimer,glint,scale=1,dx=0,dy=0,modal='',hintCount=3
try{data=JSON.parse(localStorage.getItem(storeKey))||data}catch{}
const maxZoom=3
scale=Math.max(1,Math.min(maxZoom,Number(data.zoom)||1))
dx=(Number(data.panX)||0)*innerWidth
dy=(Number(data.panY)||0)*innerHeight
let zoomSave
function saveView(){
 clearTimeout(zoomSave)
 zoomSave=setTimeout(save,180)
}
function save(){try{localStorage.setItem(storeKey,JSON.stringify({...data,zoom:scale,panX:dx/innerWidth,panY:dy/innerHeight,run:s.pieces.length?s:null,undo:undo.slice(-4),hintCount}))}catch{}}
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
let renderer,backdrop=''
function layout(){
 cancelGesture()
 const w=innerWidth,h=innerHeight,spec=catalog[s.room]
 const lowerEdge=installed?$('slots'):installButton
 const camera=roomCamera(s.room,w,h,$('goals').getBoundingClientRect().bottom+6,lowerEdge.getBoundingClientRect().top-6)
 const scene=[s.room,camera.box].join('|')
 if(scene!==backdrop){
  const density=Math.min(Math.max(.76,camera.scale*Math.max(1.25,devicePixelRatio)),Math.sqrt(1450000/(camera.width*camera.height)))
  renderer?.dispose?.()
  renderer=gameRenderer($('room'),camera,spec,s.pieces,density)
  backdrop=scene
 }
 const total=Object.values(s.totals).reduce((a,b)=>a+b,0)
 for(const p of s.pieces){
  const el=$('p'+p.id)
  if(!el)continue
  const [x,y,side]=piecePose(spec,p,total)
  const px=(x-camera.left)*camera.scale,py=(y-camera.upper)*camera.scale
  el.style.cssText='left:'+px+'px;top:'+py+'px;--size:'+side*camera.scale+'px;--angle:0deg'
 }
 transform()
}
function visibleItem(x,y){
 const id=renderer.pick(x,y)
 return id<0?null:$('p'+id)
}
function assistedTap(x,y){
 const nearby=[],padding=new Map()
 for(const p of s.pieces){
  const rect=$('p'+p.id).getBoundingClientRect()
  const side=rect.width
  if(Math.abs(x-rect.left-side/2)>side+touchRadius||Math.abs(y-rect.top-side/2)>side*1.5+touchRadius)continue
  nearby.push(p)
  const name=names[p.k]
  const thin=smallItems.has(name)||flatItems.has(name)
  padding.set(p.id,touchPadding(side,thin))
 }
 if(!nearby.length)return null
 const sample=renderer.touchPatch(x,y,touchRadius,nearby)
 const id=nearbyTouch((dx,dy)=>{
  if(x+dx<0||x+dx>=innerWidth||y+dy<0||y+dy>=innerHeight)return -1
  return sample(dx,dy)
 },id=>padding.get(id)??0)
 return id<0?null:$('p'+id)
}
function transform(){
 const X=(scale-1)*innerWidth/2,Y=(scale-1)*innerHeight/2
 dx=Math.max(-X,Math.min(dx,X));dy=Math.max(-Y,Math.min(dy,Y))
 $('world').style.transform='translate('+dx+'px,'+dy+'px) scale('+scale+')'
}
function zoom(next,x=innerWidth/2,y=innerHeight/2){
 next=Math.max(1,Math.min(maxZoom,next))
 dx+=(x-innerWidth/2-dx)*(1-next/scale)
 dy+=(y-innerHeight/2-dy)*(1-next/scale)
 scale=next;transform();saveView()
}
function hud(){
 $('level').innerHTML='<small>Level '+s.level+'</small>'+titles[s.room]
 $('timer').innerHTML=ico('timer')+timeText(s.time)
 audioLabels()
 $('goals').innerHTML=s.goals.map((k,i)=>'<div id="target'+i+'" class="goal">'+(k===null?art({k:names.indexOf('Stars'),v:2})+'<b>Sorted!</b>':art({k,v:s.chapter%8})+'<div><b class="'+(names[k].length>9?'long':'')+'">'+names[k]+'</b><div class="progress"><i style="width:'+100*s.counts[k]/s.totals[k]+'%"></i><span>'+s.counts[k]+' / '+s.totals[k]+'</span></div></div>')+'</div>').join('')
 $('slots').innerHTML=repeat(7,i=>i>=capacity()?'<div class="extra" aria-label="Locked slot">'+ico('lock')+'</div>':'<div id="slot'+i+'">'+(s.tray[i]?art(s.tray[i]):'')+'</div>')
 renderPreviews($('goals'));renderPreviews($('slots'))
 $('undo').style.opacity=undo.length?'1':'.76'
 $('hint').innerHTML=ico('hint')+'<em>'+hintCount+'</em>'
}
function draw(){
 backdrop=''
 $('pile').innerHTML=s.pieces.map(p=>'<button class="item" id="p'+p.id+'" data-id="'+p.id+'" aria-label="Collect '+names[p.k]+'"></button>').join('')
 hud();layout()
}
function start(level,resume=false){
 closePanel();started=false;tick=performance.now()
 if(!resume)dx=dy=0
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
 // The moving icon uses the same art as the goal and tray.
 f.innerHTML=art(s.pieces.find(p=>p.id===+el.dataset.id));renderPreviews(f);document.body.append(f)
 let x=to.x+to.width/2-b.x-b.width/2,y=to.y+to.height/2-b.y-b.height/2
 f.animate([{transform:'scale(1)'},{transform:'scale(1.12)',offset:.22},{transform:'translate('+x+'px,'+y+'px) scale(.27)',opacity:.3}],{duration:340,easing:'ease-in-out'}).onfinish=()=>f.remove()
}
function rememberMove(){
 undo.push(JSON.stringify(s));if(undo.length>16)undo.shift()
}
function collect(el){
 if(modal||!el||!el.isConnected)return
 const id=+el.dataset.id,p=s.pieces.find(o=>o.id===id)
 if(!p)return
 started=true;say('');glint?.classList.remove('glow')
 const idx=s.goals.indexOf(p.k)
 rememberMove()
 fly(el,idx>=0?$('target'+idx):$('slot'+s.tray.length))
 move(s,id);el.remove();renderer.render(id)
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
function highlightMatch(){
 const p=hintPiece(s)
 if(!p)return false
 glint?.classList.remove('glow')
 glint=$('p'+p.id)
 if(scale>1){
  const r=glint.getBoundingClientRect()
  dx+=innerWidth/2-r.left-r.width/2
  dy+=innerHeight/2-r.top-r.height/2
  transform()
 }
 glint.classList.add('glow')
 say('Tap the glowing item')
 return true
}
function hint(){
 if(!hintCount){panel('rescue','Need a hand?','<p>Highlight one match for 15 extra seconds on your timer.</p>'+action('Reveal a match · +15s','rescue')+action('Keep looking','resume',true));return}
 if(highlightMatch()){hintCount--;started=true;hud();save();chime(830)}
}
const action=(text,cmd,secondary=false)=>'<button data-cmd="'+cmd+'" class="action '+(secondary?'secondary':'')+'">'+text+'</button>'
function panel(id,title,content,escape='resume'){
 cancelGesture()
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
 save();chime(780);setTimeout(()=>chime(1040),200)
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
function help(){panel('help','How to play','<p>Tap items matching either label. Other items wait in the tray until matched.</p><p>Hold an item until it lifts, then drag it aside. Release over a green ring to put it down. Undo reverses a move.</p><p>Keep one space free. Clear levels 2 and 4 for extra slots. Pinch or scroll to zoom, then swipe to pan. The bulb reveals a match.</p><p>★ Finish · ★★ Within 7 min<br>★★★ Within 5 min</p>'+action('Got it','resume'),'pause')}
let installer
// Allow the browser's install banner alongside the in-game shortcuts.
window.addEventListener('beforeinstallprompt',e=>{
 installer=e
 e.userChoice?.then(()=>{if(installer===e)installer=null})
})
let installed=navigator.standalone||matchMedia('(display-mode: standalone)').matches
const installButton=$('installGame')
installButton.insertAdjacentHTML('afterbegin',ico('install'))
installButton.onclick=install
installButton.hidden=installed
window.addEventListener('appinstalled',()=>{
 installer=null
 installed=true
 installButton.hidden=true
 layout()
 if(modal==='pause')pause()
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
const commands={settings,resetAudio,music:()=>toggleAudio('music'),sound:()=>toggleAudio('sound'),track:changeSong,rescue:()=>{s.time+=15;started=true;closePanel();highlightMatch();save()},resume:closePanel,undo:back,pause,help,install,prompt:()=>{installer?.prompt();installer=null;closePanel()},restart:()=>start(s.level),next:()=>start(s.level+1),levels:()=>levelList(Math.floor((s.level-1)/12)),more:()=>levelList(page+1),prev:()=>levelList(page-1),won:win}
// A touch that opens a dialog on pointerup can send its synthesized click
// to the newly exposed button. Only accept presses begun in the dialog.
let panelPress=false
$('panel').onpointerdown=()=>{panelPress=true}
$('panel').onpointercancel=()=>{panelPress=false}
$('panel').onclick=e=>{
 if(e.detail&&!panelPress)return
 panelPress=false
 const c=e.target.closest('button')?.dataset.cmd
 if(c?.startsWith('go'))start(+c.slice(2));else commands[c]?.()
}
$('panel').oncancel=e=>{e.preventDefault();$('panel').querySelector('.close')?.click()}
$('pause').innerHTML=ico('pause');$('pause').onclick=pause
$('undo').innerHTML=ico('undo');$('undo').onclick=back
$('level').onclick=commands.levels;$('hint').onclick=hint
setupAudio()
$('slots').onclick=e=>{if(e.target.closest('.extra'))say('Clear levels 2 and 4 to unlock slots')}
const space=$('space'),points=new Map()
const holdDelay=330
let drag=false,selected,holdTimer,wiggleTimer,pendingLift,held
function prepareLift(){
 if(modal||drag||!selected?.isConnected||points.size!==1)return
 const p=s.pieces.find(o=>o.id===+selected.dataset.id)
 if(!p)return
 const spec=catalog[s.room],r=contactRadius(p)
 const [x,y,size]=piecePose(spec,p),rect=selected.getBoundingClientRect()
 const unit=parseFloat(selected.style.getPropertyValue('--size'))*scale/size
 const image=document.createElement('canvas'),ring=document.createElement('div')
 const model=meshBuilder()
 model.add(itemMesh(names[p.k],p.v),0,0,0,p.a*Math.PI/180,r)
 const side=4*r
 roomRenderer(image,{width:side,height:side,left:720-side/2,upper:y-projectPoint(p.position.u,p.position.v,p.position.z)[1]-side/2},{preview:model.faces},[],240/side)
 image.className='prelift'
 ring.className='landing'
 image.style.width=side*unit+'px'
 ring.style.width=2.3*r*unit+'px'
 const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2
 image.style.left=cx+'px'
 image.style.top=cy+'px'
 pendingLift={p,image,ring,x,y,unit,cx,cy}
 renderer.render(p.id)
 space.append(image)
}
function cancelHold(){
 clearTimeout(wiggleTimer)
 clearTimeout(holdTimer)
 if(!pendingLift)return
 pendingLift.image.remove()
 renderer.restore(pendingLift.p)
 pendingLift=null
}
function liftItem(pointer){
 if(!pointer||modal||drag||!selected?.isConnected||points.size!==1)return cancelHold()
 if(!pendingLift)prepareLift()
 if(!pendingLift)return
 held=pendingLift
 pendingLift=null
 held.targets=dropTargets(catalog[s.room],s.pieces,held.p)
 glint?.classList.remove('glow')
 held.image.className='lifted'
 space.insertBefore(held.ring,held.image)
 space.classList.add('carrying')
 drag=true
 started=true
 say('Drag to a clear spot',1400)
 carry(pointer)
}
function carry(pointer){
 const {image,ring,x,y,unit,cx,cy,targets}=held
 const mx=pointer.x-pointer.ox,my=pointer.y-pointer.oy
 image.style.left=cx+mx+'px'
 image.style.top=cy+my+'px'
 let best=Math.min(118,64/unit)**2
 held.target=null
 if(Math.hypot(mx,my)>8){
  for(const t of targets){
   const d=(t.x-x-mx/unit)**2+(t.y-y-my/unit)**2
   if(d<best){best=d;held.target=t}
  }
 }
 const t=held.target
 ring.classList.toggle('clear',!!t)
 ring.style.left=cx+(t?(t.x-x)*unit:mx)+'px'
 ring.style.top=cy+(t?(t.y-y)*unit:my)+'px'
}
function putDown(commit){
 if(!held)return
 const {p,image,ring,target}=held
 held=null
 image.remove();ring.remove();space.classList.remove('carrying')
 if(commit&&target){
  rememberMove()
  p.position=target.spot
  save()
  chime(320)
 }
 renderer.restore(p)
 say('')
 if(commit&&target)layout()
}
function cancelGesture(){
 cancelHold()
 points.clear()
 selected=null
 putDown(false)
}
space.oncontextmenu=e=>e.preventDefault()
window.addEventListener('blur',cancelGesture)
function span(){const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)}
space.onpointerdown=e=>{
 if(e.button)return
 panelPress=false
 if(points.size===0){
  selected=visibleItem(e.clientX,e.clientY)
  if(!selected&&glint?.isConnected&&glint.classList.contains('glow')){
   const b=glint.getBoundingClientRect()
   if(Math.hypot(e.clientX-b.x-b.width/2,e.clientY-b.y-b.height/2)<b.width/2)selected=glint
  }
  drag=false
  if(selected){
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)wiggleTimer=setTimeout(prepareLift,100)
   holdTimer=setTimeout(()=>liftItem(points.get(e.pointerId)),holdDelay)
  }
 }
 else{cancelHold();putDown(false);drag=true}
 points.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,start:e.timeStamp})
 space.setPointerCapture(e.pointerId)
}
space.onpointermove=e=>{
 const p=points.get(e.pointerId);if(!p)return
 const a=points.size===2?span():0,tx=e.clientX-p.x,ty=e.clientY-p.y
 p.x=e.clientX;p.y=e.clientY
 if(held){carry(p);return}
 if(Math.hypot(p.x-p.ox,p.y-p.oy)>8){drag=true;cancelHold()}
 if(a){
  // Move the old midpoint to the new one before scaling around it.
  const [u,v]=points.values()
  dx+=tx/2;dy+=ty/2
  zoom(scale*span()/a,(u.x+v.x)/2,(u.y+v.y)/2)
 }
 else if(drag){dx+=tx;dy+=ty;transform()}
}
space.onpointerup=e=>{
 const p=points.get(e.pointerId)
 if(!points.delete(e.pointerId))return
 cancelHold()
 if(held){carry({...p,x:e.clientX,y:e.clientY});putDown(true)}
 else if(drag)saveView()
 else if(selected)collect(selected)
 else if(e.pointerType==='touch'&&e.timeStamp-p.start<holdDelay&&Math.hypot(e.clientX-p.ox,e.clientY-p.oy)<=8){
  collect(assistedTap(p.ox,p.oy))
 }
}
space.onpointercancel=cancelGesture
space.onlostpointercapture=e=>{if(points.has(e.pointerId))cancelGesture()}
space.onclick=e=>{if(e.detail===0)collect(e.target.closest('.item'))}
space.onwheel=e=>{e.preventDefault();cancelGesture();zoom(scale*Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)}
window.addEventListener('pagehide',save)
window.onresize=layout
window.onkeydown=e=>{if(e.key==='Escape'&&!modal){e.preventDefault();pause()}}
document.onvisibilitychange=()=>{if(document.hidden){save();if(!modal&&started)pause()}tick=performance.now()}
setInterval(()=>{let now=performance.now()
 if(started&&!modal&&!document.hidden){let t=s.time;s.time+=(now-tick)/1000;if(Math.floor(t)!==Math.floor(s.time))$('timer').innerHTML=ico('timer')+timeText(s.time)}
 tick=now
},200)
// Preserve earned stars and unlocks when a saved board predates themed rooms.
if([3,4,5,6].includes(data.run?.edition)){
 const history=(data.undo||[]).map(entry=>JSON.parse(entry))
 upgradeDeal(data.run,history)
 data.undo=history.map(entry=>JSON.stringify(entry))
}
start(data.run?.level||Math.min(levels,Object.keys(data.best).length+1),data.run?.edition===7)
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>say('Online play only in this browser'))

