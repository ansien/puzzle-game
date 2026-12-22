const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert')
const read=f=>fs.readFileSync('dist/'+f,'utf8')
let seed=2026
const random=()=>((seed= Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
// Classic scripts share global declarations, including on the standalone page.
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>m[1])
new vm.Script(scripts.map(read).join('\n;\n'))
const {nearbyTouch,touchPadding}=vm.runInNewContext(read('rooms.js')+'\n;({nearbyTouch,touchPadding})')
const gap=(left,right,thin=true)=>nearbyTouch(
 (x,y)=>x===-left?0:x===right?1:-1,()=>touchPadding(40,thin))
assert.equal(gap(8,50),0,'small target near miss')
assert.equal(gap(8,50,false),-1,'large target has less padding')
assert.equal(gap(10,50),-1,'outside the touch radius')
assert.equal(gap(5,5),-1,'equidistant')
assert.equal(gap(6,3),-1,'ambiguous gap')
assert.equal(gap(11,8),-1,'nearby item beyond the halo still vetoes')
assert.equal(gap(9,4),1,'clear closest edge')
assert.equal(touchPadding(120,true),3,'zoomed in')
assert.equal(nearbyTouch((x,y)=>Math.abs(x)===5?0:-1,()=>9),0,'two edges of the same item')
const {deal,move,hintPiece,levels,rating,modelPreview,names,catalog,piecePose,roomCamera,roomGeometry,surfaceAt,projectPoint,contactRadius,upgradeDeal,itemMesh,roomRenderer,fitsSupport,separate,footprint}=require('./preview.cjs')
const radiusFor=name=>contactRadius({k:names.indexOf(name),size:1})
assert(radiusFor('Cans')>=2*radiusFor('Apples'))
assert(radiusFor('Cans')>radiusFor('Bottles'))
assert(radiusFor('Apples')>radiusFor('Limes'))
const key={k:0},glasses={k:1}
const hintState={goals:[0,1],pieces:[key,glasses,{k:2}],totals:[9,9],counts:[8,0]}
assert.equal(hintPiece(hintState),key)
assert.equal(hintPiece({...hintState,counts:[0,0]}),glasses)
assert.equal(hintPiece({...hintState,totals:[9,7],counts:[7,6]}),glasses)
assert.equal(hintPiece({...hintState,totals:[9,7],counts:[7,5]}),key)
assert.equal(hintPiece({...hintState,goals:[null,1]}),glasses)
assert.equal(hintPiece({...hintState,goals:[null,null]}),undefined)
for(let k=0;k<names.length;k++){
 let data
 const canvas={getContext:()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:f=>data=f.data})}
 modelPreview(canvas,k,k%8,48)
 const pixels=new Uint32Array(data.buffer)
 assert(pixels.some(p=>p>>>24===255)&&pixels[0]===0,names[k])
}
assert.equal(levels,60)
assert.equal(new Set(catalog.map(s=>s.title)).size,60)
assert.equal(new Set(catalog.map(s=>s.items.slice().sort().join(','))).size,60)
const views=[[390,844,142,763],[735,775,148,678],[1082,774,109,665],[844,390,64,319],[1920,1080,110,952],[473,1028,153,944],[540,780,150,690]]
const portraitLounge=roomCamera(2,473,1028,153,944)
assert(portraitLounge.width>=1040)
assert(roomCamera(2,1082,774,109,665).height>1140)
const testBox={id:'desk',kind:'table',u:300,v:300,w:200,d:200,z:120}
assert.equal(surfaceAt([testBox],720,180).support,'desk')
assert.equal(surfaceAt([testBox],720,349),null)
assert.equal(surfaceAt([testBox],720,420).support,'floor')
for(const name of names){
 const mesh=itemMesh(name,0)
 let bottom=Infinity
 for(const [color,...points] of mesh){
  assert(/^#[a-f0-9]{6}$/i.test(color),name)
  for(const [x,y,z] of points){
   assert(Math.hypot(x,y)<=1.00001&&Number.isFinite(z),name)
   bottom=Math.min(bottom,z)
  }
 }
 assert(Math.abs(bottom)<.00001,name)
}
const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}}
for(const spec of catalog){
 const boxes=roomGeometry(spec)
 for(const [i,b] of boxes.entries())for(const t of boxes.slice(0,i)){
  assert(Math.abs(t.u-b.u)>=(t.w+b.w)/2||Math.abs(t.v-b.v)>=(t.d+b.d)/2,spec.title)
 }
 const {pieces}=deal(spec.index+1,random)
 const camera=roomCamera(spec.index,390,844,140,720)
 const view=roomRenderer({getContext:()=>ctx},camera,spec,pieces,.32,spec.index===0?2:1)
 const visible=new Set(view.ids)
 assert(visible.size>pieces.length*.88,spec.title)
 if(spec.index===0){
  const first=pieces[0].id
  view.render(first)
  assert(!view.ids.includes(first+1))
 }
}
assert.deepEqual([300,301,420,421].map(rating),[3,2,2,1])
for(let level=1;level<=levels;level++){
 const boxes=roomGeometry(catalog[level-1])
 for(let j=0;j<20;j++){
 const s=deal(level,random),max=level>4?7:level>2?6:5
 const total=s.pieces.length
 assert(total>=65)
 if(!j){
  const legacy=JSON.parse(JSON.stringify(s))
  legacy.edition=3
  for(const p of legacy.pieces)delete p.position
  const before=JSON.parse(JSON.stringify(legacy))
  legacy.pieces.shift()
  legacy.tray.push(legacy.pieces.shift())
  const restored=upgradeDeal(legacy,[before])
  assert.equal(restored.edition,7)
  assert.equal(restored.pieces.length,total-2)
  assert.equal(before.edition,7)
  for(const p of restored.pieces.concat(restored.tray)){
   assert.deepEqual(p,before.pieces.find(q=>q.id===p.id))
  }
  assert(restored.pieces.every(p=>p.position))
 }
 const placed=[]
 const spec=catalog[level-1]
 assert.equal(spec.items.length,new Set(spec.items).size)
 assert.equal(s.room,level-1)
 for(const p of s.pieces){
   assert(spec.items.includes(p.k))
   assert(Number.isInteger(p.v)&&p.v>=0&&p.v<8)
   const {u,v,z,support}=p.position
   const hit=surfaceAt(boxes,...projectPoint(u,v,z))
   assert.equal(hit?.support,support)
   assert.equal(hit.z,z)
   const r=contactRadius(p),shape=footprint(p)
   assert(fitsSupport(boxes,p.position,r))
   for(const q of placed){
    if(q.z===z)assert(separate(shape,q.shape,u-q.u,v-q.v),spec.title)
   }
   placed.push({u,v,z,shape})
   for(const [w,h,top,bottom] of views){
    const cam=roomCamera(s.room,w,h,top,bottom)
    const [x,y,side]=piecePose(spec,p,total,cam)
    const px=(x-cam.left)*cam.scale,py=(y-cam.upper)*cam.scale,r=side*cam.scale/2
    assert(px>=r&&px<=w-r&&py>=top+r&&py<=bottom-r,spec.title+' '+w+'x'+h)
    assert(Math.abs(cam.width/w-cam.height/h)<1e-8)
   }
 }
 const check=()=>assert.equal(s.counts.reduce((a,b)=>a+b,0)+s.tray.length+s.pieces.length,total)
 const snapshot=JSON.stringify(s)
 for(let i=0;i<max;i++){
   const p=s.pieces.find(o=>!s.goals.includes(o.k));move(s,p.id);check()
 }
 assert.equal(s.tray.length,max)
 Object.assign(s,JSON.parse(snapshot))
 for(let i=0;i<total;i++){
  const p=s.tray.length<max-1&&random()<.2?s.pieces[0]:hintPiece(s)
  assert(p);move(s,p.id);check()
  assert(!s.tray.some(t=>s.goals.includes(t.k)))
 }
 assert.equal(s.tray.length,0);assert.equal(s.goals.filter(k=>k!==null).length,0)
 }
}
new vm.Script(read('sw.js'))
for(const m of read('sw.js').matchAll(/'\.\/([^']*)'/g))assert(fs.existsSync('dist/'+m[1]))
for(const item of JSON.parse(read('manifest.webmanifest')).icons)assert.equal(fs.readFileSync('dist/'+item.src).readUInt32BE(16),parseInt(item.sizes))
console.log('1200 runs passed. Counts, tray, category rotation, stars, 3D meshes, previews, depth buffers, camera bounds, icons and offline file list checked.')

