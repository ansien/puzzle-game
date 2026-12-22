// Open the printed test URL in a browser. Use a disposable origin for saves.
const fs=require('node:fs')
const assert=require('node:assert')
const source=fs.readFileSync('dist/index.html','utf8')
async function exercise(){
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 const wait=()=>new Promise(resolve=>setTimeout(resolve,400))
 data.sound=false
 start(1)
 const camera=s.pieces.find(o=>names[o.k]==='Cameras')
 const key=s.pieces.find(o=>names[o.k]==='Keys')
 const floor=(y)=>({u:y,v:y,z:0,kind:'floor',support:'floor'})
 camera.position=floor(1100)
 camera.a=-45
 camera.size=1
 key.position=floor(1055)
 key.a=-45
 s.pieces=[key,camera]
 draw()
 const rect=$('p'+camera.id).getBoundingClientRect()
 const x=rect.x+rect.width/2,y=rect.y+rect.height/2
 space.setPointerCapture=()=>{}
 const event=(type,dx=0,dy=0,id=1)=>space.dispatchEvent(new PointerEvent('pointer'+type,{clientX:x+dx,clientY:y+dy,pointerId:id}))
 check(renderer.pick(x,y)===camera.id,'camera hit')
 event('down')
 await new Promise(resolve=>setTimeout(resolve,180))
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  check(!held&&pendingLift?.image.className==='prelift','wiggle before lift')
 }
 event('move',20);await wait()
 check(!pendingLift&&renderer.pick(x,y)===camera.id,'cancel wiggle')
 check(!held,'pan');event('up',20)
 event('down');await wait()
 check(held?.p===camera,'lift')
 check(!pendingLift&&held.image.className==='lifted','steady after pickup')
 event('down',55,0,2)
 check(!held&&renderer.pick(x,y)===camera.id,'pinch restores')
 event('cancel')
 event('down');await wait();event('up',0,-innerHeight)
 check(!undo.length&&renderer.pick(x,y)===camera.id,'invalid drop')
 event('down');await wait()
 const d=Math.round(held.unit*245)
 event('move',d)
 check(held.target,'clear drop')
 event('up',d)
 check(camera.position.u!==1100&&!s.tray.length&&!s.counts.some(Boolean),'move only')
 check(JSON.parse(localStorage.getItem(storeKey)).run.pieces[1].position.u===camera.position.u,'save')
 const at=$('p'+camera.id).getBoundingClientRect()
 check(renderer.pick(at.x+at.width/2,at.y+at.height/2)===camera.id,'new hit')
 const kr=$('p'+key.id).getBoundingClientRect()
 let exposed=false
 for(let i=kr.x;i<kr.right&&!exposed;i+=3)for(let j=kr.y;j<kr.bottom;j+=3){
  if(renderer.pick(i,j)===key.id){exposed=true;break}
 }
 check(exposed,'expose key')
 back()
 check(renderer.pick(x,y)===camera.id,'undo')
 event('down');event('up')
 check(s.tray.length===1,'quick tap')
 document.body.textContent='PASS '+(gpu?'WebGL':'software')+' drag, key, save, undo, tap, pan, pinch and invalid drop'
}
const server=require('node:http').createServer((req,res)=>{
 const path=req.url.split('?')[0]
 if(path==='/'){
  const software=req.url.includes('software')
  const page=source
   .replace('<script src="play.js">','<script>'+(software?'gameRenderer=roomRenderer':'')+'</script><script src="play.js">')
   .replace('</body>','<script>('+exercise+')().catch(e=>document.body.textContent=e.stack)</script></body>')
  res.setHeader('Content-Type','text/html')
  return res.end(page)
 }
 if(!/^\/[\w.-]+$/.test(path)||!fs.readdirSync('dist').includes(path.slice(1)))return res.writeHead(404).end()
 const body=fs.readFileSync('dist'+path)
 if(path==='/play.js')return res.end(body.toString().replace("pocket-tidy-v2","drag-test").replace("if('serviceWorker' in navigator","if(false"))
 res.end(body)
})
server.listen(0,'127.0.0.1',()=>{
 assert(server.address().port)
 console.log('http://127.0.0.1:'+server.address().port+'/ and ?software')
})
