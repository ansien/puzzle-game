// Share the browser's rasterizer with the headless checks and contact sheets.
const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib')
const scripts=['art','collectibles','catalog','isometric','rooms','scenes','rules','mesh','models','interior','previews']
const api='deal,move,hintPiece,levels,rating,modelPreview,svg,names,catalog,piecePose,roomCamera,roomGeometry,surfaceAt,projectPoint,contactRadius,upgradeDeal,itemMesh,roomRenderer,fitsSupport,separate,footprint'
const source=scripts.map(k=>fs.readFileSync('dist/'+k+'.js','utf8')).join('\n')
const game=vm.runInThisContext('(()=>{'+source+'\nreturn {'+api+'}})()')
function preview(index,camera,filled=false,item=false,size=144){
 let frame
 const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(f){frame=f}}
 const {W,H}=item?game.modelPreview({getContext:()=>ctx},index,camera,size):game.roomRenderer({getContext:()=>ctx},camera,game.catalog[index],filled?game.deal(index+1).pieces:[],Math.min(1,camera.scale*1.6))
 const bytes=Buffer.from(frame.data.buffer)
 const rows=Buffer.alloc(H*(4*W+1))
 for(let i=0;i<H;i++)bytes.copy(rows,i*(4*W+1)+1,i*4*W,(i+1)*4*W)
 function number(x){const b=Buffer.alloc(4);b.writeUInt32BE(x);return b}
 function chunk(name,data){
  const payload=Buffer.concat([Buffer.from(name),data])
  return Buffer.concat([number(data.length),payload,number(zlib.crc32(payload))])
 }
 const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
  chunk('IHDR',Buffer.concat([number(W),number(H),Buffer.from([8,6,0,0,0])])),
  chunk('IDAT',zlib.deflateSync(rows)),chunk('IEND',Buffer.alloc(0))])
 return '<svg viewBox="0 0 '+W+' '+H+'"><image width="'+W+'" height="'+H+'" href="data:image/png;base64,'+png.toString('base64')+'"/></svg>'
}
module.exports={...game,preview,thumbnail:(k,v,size)=>preview(k,v,false,true,size)}
