const fs=require('fs'),vm=require('vm'),{Resvg}=require('@resvg/resvg-js')
const {room,roomCamera,svg,object,at}=vm.runInNewContext(['art.js','rooms.js'].map(f=>fs.readFileSync('dist/'+f,'utf8')).join('\n')+'\n;({room,roomCamera,svg,object,at})')
fs.mkdirSync('review',{recursive:true})
function render(key,w,h,s){fs.writeFileSync('review/'+key+'.png',new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><rect width="100%" height="100%" fill="#fff3db"/>'+s+'</svg>').render().asPng())}
for(let c=0;c<3;c++){
 let rows=''
 for(let i=0;i<6;i++)for(let m=0;m<2;m++){
 let w=m?218:600,h=400
 let src=room(i,c,roomCamera(i,w,h))
 if(/undefined|NaN/.test(src))throw Error(i)
 rows+=src.replace('<svg ','<svg x="'+((i%2)*830+m*605)+'" y="'+(Math.floor(i/2)*405)+'" width="'+w+'" height="'+h+'" ')
 }
 render('rooms'+c,1660,1215,rows)
}
fs.writeFileSync('review/lounge.png',new Resvg(room(2,0).replace('0 0 1440 960','640 0 792 565')).render().asPng())
let items=''
for(let k=0;k<18;k++)for(let j=0;j<8;j++){
 const i=k*8+j
 items+=svg(object(k,j)).replace('<svg ','<svg x="'+(i%16*88)+'" y="'+(Math.floor(i/16)*88)+'" width="86" height="86" ')
}
render('items',1408,792,items)
