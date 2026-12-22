const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert')
const read=f=>fs.readFileSync('dist/'+f,'utf8')
let seed=2026
const random=()=>((seed= Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
// Classic scripts share global declarations, including on the standalone page.
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>m[1])
new vm.Script(scripts.map(read).join('\n;\n'))
const {deal,move,levels,rating,object,svg,room,scenery,names,catalog,piecePose,roomCamera}=vm.runInNewContext(['art','collectibles','catalog','rooms','scenes','rules'].map(k=>k+'.js').map(read).join('\n')+'\n;({deal,move,levels,rating,object,svg,room,scenery,names,catalog,piecePose,roomCamera})')
const ids=new Set()
function checkDrawing(markup){
 assert(!/undefined|NaN/.test(markup))
 const local=new Set()
 for(const [,id] of markup.matchAll(/ id="([^"]+)"/g)){
  assert(!ids.has(id),'Duplicate SVG id '+id)
  ids.add(id)
  local.add(id)
 }
 for(const [,id] of markup.matchAll(/url\(#([^)]+)\)/g))assert(local.has(id),'Unresolved paint '+id)
}
for(let k=0;k<names.length;k++)for(let v=0;v<8;v++)checkDrawing(svg(object(k,v)))
assert.equal(levels,60)
assert.equal(new Set(catalog.map(s=>s.title)).size,60)
assert.equal(new Set(catalog.map(s=>s.items.slice().sort().join(','))).size,60)
const views=[[390,844,142,763],[735,775,148,678],[1082,774,109,665],[844,390,64,319],[1920,1080,110,952]]
for(const view of views.slice(0,3)){
 const renders=catalog.map((s,i)=>{
  const camera=roomCamera(i,...view)
  const markup=i<3?room(i,0,camera):scenery(s,camera)
  assert(markup.includes('viewBox="'+camera.box+'"'))
  return markup
 })
 for(const s of renders)checkDrawing(s)
 assert.equal(new Set(renders.map(s=>s.replace(/pt\d+-/g,'pt-'))).size,60)
}
assert.deepEqual([300,301,420,421].map(rating),[3,2,2,1])
for(let level=1;level<=levels;level++){
 for(let j=0;j<20;j++){
 const s=deal(level,random),max=level>4?7:level>2?6:5
 const total=s.pieces.length
 const spec=catalog[level-1]
 assert.equal(spec.items.length,new Set(spec.items).size)
 assert.equal(s.room,level-1)
 for(const p of s.pieces){
   assert(spec.items.includes(p.k))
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
  const p=s.tray.length<max-1&&random()<.2?s.pieces[0]:s.pieces.findLast(o=>s.goals.includes(o.k))
  assert(p);move(s,p.id);check()
  assert(!s.tray.some(t=>s.goals.includes(t.k)))
 }
 assert.equal(s.tray.length,0);assert.equal(s.goals.filter(k=>k!==null).length,0)
 }
}
new vm.Script(read('sw.js'))
for(const m of read('sw.js').matchAll(/'\.\/([^']*)'/g))assert(fs.existsSync('dist/'+m[1]))
for(const item of JSON.parse(read('manifest.webmanifest')).icons)assert.equal(fs.readFileSync('dist/'+item.src).readUInt32BE(16),parseInt(item.sizes))
console.log('1200 runs passed. Counts, tray, category rotation, stars, SVG variants, camera bounds, icons and offline file list checked.')

