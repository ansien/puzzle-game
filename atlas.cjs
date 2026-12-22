const fs=require('fs'),vm=require('vm'),{Resvg}=require('@resvg/resvg-js')
const {room,scenery,object,svg,catalog,deal,roomCamera,piecePose,names}=vm.runInNewContext(['art','collectibles','catalog','rooms','scenes','rules'].map(f=>fs.readFileSync('dist/'+f+'.js','utf8')).join('\n')+'\n;({room,scenery,object,svg,catalog,deal,roomCamera,piecePose,names})')
fs.mkdirSync('review',{recursive:true})
function render(key,w,h,s){fs.writeFileSync('review/'+key+'.png',new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><rect width="100%" height="100%" fill="#fff3db"/>'+s+'</svg>').render().asPng())}
const place=(s,x,y,w,h)=>s.replace('<svg ','<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" ')
for(const mobile of [false,true])for(const filled of [false,true]){
 for(let j=0;j<3;j++){
  const w=mobile?154:308,h=mobile?265:205,cols=mobile?10:5
  let sheet=''
  for(let i=0;i<20;i++){
   let k=i+j*20,spec=catalog[k]
   const camera=roomCamera(k,w,h,h*.15,h*.89)
   const s=k<3?room(k,0,camera):scenery(spec,camera)
   const x=(i%cols)*(w+5),y=Math.floor(i/cols)*(h+6)
   sheet+=place(s,x,y,w,h)
   if(filled){
    const game=deal(k+1)
    for(let p of game.pieces){
     const [u,v,size]=piecePose(spec,p,game.pieces.length,camera)
     const a=(u-camera.left)/camera.width,b=(v-camera.upper)/camera.height
     const side=size*camera.scale
     sheet+='<g transform="translate('+(x+a*w)+' '+(y+b*h)+') rotate('+p.a+')">'+place(svg(object(p.k,p.v)),-side/2,-side/2,side,side)+'</g>'
    }
   }
  }
  render((mobile?'phone':'desktop')+(filled?'full':'')+j,cols*(w+5),20/cols*(h+6),sheet)
 }
}
let pieces=''
names.forEach((name,k)=>pieces+=place(svg(object(k,k%8)),k%12*96,Math.floor(k/12)*96,93,93))
render('new-items',1152,864,pieces)
const gallery=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Pocket Tidy · Room gallery</title>
<style>body{background:#ffefd6;color:#523428;font:600 16px system-ui;margin:3vw}h1{margin-bottom:6px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(345px,100%),1fr));gap:22px}article{border:2px solid #865333;border-radius:20px;background:#fff9e9;overflow:hidden}article>svg{width:100%;display:block}h2{font-size:19px;margin:12px 14px 5px}p{display:flex;flex-wrap:wrap;margin:0 12px 14px}span{width:16%}span svg{width:100%}button{background:#94dfc7;border:2px solid #63432c;padding:9px 18px;font:inherit;color:inherit;border-radius:16px;margin:10px 0 20px}</style>
<h1>Pocket Tidy · 60 rooms</h1><button onclick="showRooms(!portrait)">Switch between desktop and phone</button><main></main><script>`+
['art','collectibles','catalog','rooms','scenes'].map(f=>fs.readFileSync('dist/'+f+'.js','utf8')).join('\n')+`
let portrait=false
function showRooms(m){
 portrait=m
 document.querySelector('main').innerHTML=catalog.map((s,i)=>{
  const camera=m?roomCamera(i,390,844,140,770):roomCamera(i,1440,960,108,840)
  return '<article>'+(i<3?room(i,0,camera):scenery(s,camera))+'<h2>'+(i+1)+' · '+s.title+'</h2><p>'+s.items.map(k=>'<span title="'+names[k]+'">'+svg(object(k,Math.floor(i/12)))+'</span>').join('')+'</p></article>'}).join('')
}
showRooms(false)</script>`
fs.writeFileSync('review/Room Gallery.html',gallery)
