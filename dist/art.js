const ink='#452d32',white='#fff9e6',gold='#ffb82c'
// Warm window light and cooler reflected light on the shaded edges.
const tint=(color,amount)=>{
 const target=amount>0?[255,251,222]:[53,26,63]
 return '#'+target.map((t,i)=>{
  const n=parseInt(color.slice(1+i*2,3+i*2),16)
  return Math.round(n+(t-n)*Math.abs(amount)).toString(16).padStart(2,'0')
 }).join('')
}
const materials={
 round:['cx=".32" cy=".23" r=".79"',[[0,.46],[.42,.07],[.68,-.06],[.91,-.36],[1,-.24]]],
 cloth:['x2=".26" y2="1"',[[0,.32],[.27,.05],[.7,-.04],[.94,-.24],[1,-.12]]],
 panel:['x2=".34" y2="1"',[[0,.3],[.08,.1],[.63,0],[1,-.2]]],
 tube:['x2="1" y2="0"',[[0,-.17],[.17,.23],[.33,.08],[.57,0],[.89,-.34],[1,-.18]]],
 metal:['x2=".9" y2=".3"',[[0,-.29],[.21,.48],[.34,.1],[.58,-.24],[.8,.22],[1,-.32]]],
 floor:['cx=".24" cy=".22" r=".95"',[[0,.38],[.53,.1],[1,-.14]]],
 shade:['cx=".5" cy=".5" r=".5"',[[0,0,.54],[.6,0,.32],[1,0,0]]]
}
// Only interface symbols use SVG paint servers.
let drawingId=0
const paint=(color,material,attrs='')=>/^#[0-9a-f]{6}$/i.test(color)&&color!==ink&&!attrs.includes('opacity')
 ? 'url(#'+material+'-'+color.slice(1)+')' : color
function lightDrawing(body){
 const prefix='pt'+(++drawingId)+'-',defs=new Map()
 const shapes=body.replace(/url\(#([a-z]+)-([a-f0-9]{6})\)/gi,(ref,kind,hex)=>{
  const id=prefix+kind+hex
  if(!defs.has(id)){
   const [coords,stops]=materials[kind],tag=coords.startsWith('cx')?'radialGradient':'linearGradient'
   const colors=stops.map(([offset,t,alpha=1])=>'<stop offset="'+offset+'" stop-color="'+tint('#'+hex,t)+'" stop-opacity="'+alpha+'"/>').join('')
   defs.set(id,'<'+tag+' id="'+id+'" '+coords+'>'+colors+'</'+tag+'>')
  }
  return 'url(#'+id+')'
 })
 return (defs.size?'<defs>'+[...defs.values()].join('')+'</defs>':'')+shapes
}
const path=(d,c='none',attr='')=>'<path d="'+d+'" fill="'+paint(c,'cloth',attr)+'" '+attr+'/>'
const rect=(x,y,w,h,r,c,a='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+paint(c,h>2*w?'tube':'panel',a)+'" '+a+'/>'
const oval=(x,y,w,h,c,a='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+paint(c,'round',a)+'" '+a+'/>'
const g=(t,body,a='')=>'<g transform="'+t+'" '+a+'>'+body+'</g>'
const at=(x,y,s,b,r=0)=>g('translate('+x+' '+y+') rotate('+r+') scale('+s+')',b)
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const bare='stroke="none"', fine='stroke-width="1"', seam='stroke-width="1" stroke-dasharray="2 2"', soft='stroke="none" opacity=".16"'
const star=path('M0 -12 3.8 -4 13 -3 6 3 8 12 0 7 -8 12 -6 3 -13 -3 -4 -4Z',gold)
const palette=['#fa6043','#20bca5','#ffae22','#529af4','#92c743','#a575e4','#fa759a','#4061ab']
function svg(body,box='0 0 100 100',w=1.65){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'" fill="none" stroke="'+ink+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round">'+lightDrawing(body)+'</svg>'}
