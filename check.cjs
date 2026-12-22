const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert')
const read=f=>fs.readFileSync('dist/'+f,'utf8')
let seed=2026
const random=()=>((seed= Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const {deal,move,levels,rating,object,room}=vm.runInNewContext(['art.js','rooms.js','rules.js'].map(read).join('\n')+'\n;({deal,move,levels,rating,object,room})')
for(let k=0;k<18;k++)for(let v=0;v<8;v++)assert(!/undefined|NaN/.test(object(k,v)))
for(let r=0;r<6;r++)for(let portrait of [true,false])assert(!/undefined|NaN/.test(room(r,0,portrait)))
assert.deepEqual([300,301,420,421].map(rating),[3,2,2,1])
for(let level=1;level<=levels;level++){
 for(let j=0;j<20;j++){
 const s=deal(level,random),max=level>4?7:level>2?6:5
 const total=s.pieces.length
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
for(const f of ['play.js','sw.js'])new vm.Script(read(f))
for(const m of read('sw.js').matchAll(/'\.\/([^']*)'/g))assert(fs.existsSync('dist/'+m[1]))
for(const item of JSON.parse(read('manifest.webmanifest')).icons)assert.equal(fs.readFileSync('dist/'+item.src).readUInt32BE(16),parseInt(item.sizes))
console.log('1200 runs passed. Counts, tray, category rotation, stars, SVG variants, icons and offline file list checked.')

