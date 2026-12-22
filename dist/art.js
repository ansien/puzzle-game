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
// Build only the paint servers used by this SVG. IDs must be unique across
// the board, the tray, and any items still in flight.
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
const daisy=repeat(6,i=>g('rotate('+60*i+')',oval(0,-7,4.2,6,white,'stroke="#e9b86d" stroke-width=".55"')))+oval(0,0,4,4,'#ffb932',bare)
const cat=path('M-16 -4 -15 -17 -6 -11 Q0 -13 6 -11 L15 -17 16 -4 C24 18 -24 18 -16 -4Z',white)+path('M-8 -2v3M8 -2v3M-3 3q2 3 3 0q1 3 3 0')+oval(-11,3,3,2,'#ffb2a1',bare)+oval(11,3,3,2,'#ffb2a1',bare)
const palette=['#fa6043','#20bca5','#ffae22','#529af4','#92c743','#a575e4','#fa759a','#4061ab']
const names=['Notebooks','Photos','Glasses','Socks','Cameras','Bags','Shorts','Keys','Hats','Mugs','Headsets','Pencils','Teddies','Watches','Envelopes','Donuts','Plants','Balls']
const edgeLight='stroke="#fff9cd" opacity=".72" stroke-width="2.2"'
const crease='stroke="#431e3b" opacity=".26" stroke-width="1.25"'
const shadowInk='stroke="none" opacity=".23"'
const recess='#421932'
function plush(c,d){
 const ear=oval(0,0,12,12,c)+oval(0,1,7,7,'#ffb48e',fine)
 const foot=oval(0,0,13,15,c)+oval(0,3,8,7,'#ffe0ab',fine)+
  repeat(3,i=>oval(-5+5*i,-5-(i%2)*2,1.65,2,'#ffe1bd',bare))
 const eye=oval(0,0,2.5,3.8,ink,bare)+oval(-.6,-1.2,.95,1.25,white,bare)
 return at(25,20,1,ear)+at(73,18,1,ear)+
  oval(51,66,25,26,c)+oval(48,72,16,16,white,fine)+
  at(22,62,1,oval(0,0,11,16,c),34)+at(78,61,1,oval(0,0,11,17,c),-32)+
  oval(49,58,22,10,recess,shadowInk)+
  at(29,81,1,foot,-21)+at(70,80,1,foot,19)+
  path('M48 61Q26 47 33 70L47 65Q67 76 63 55Z',d)+oval(47,63,5,5,d)+
  oval(49,34,32,26,c)+path('M28 20Q33 14 43 13','none',edgeLight)+
  path('M48 9Q44 19 46 24','none',seam)+
  at(30,33,1,eye)+at(58,31,1,eye)+
  oval(27,40,5,2.6,'#fa7061',bare)+oval(65,38,5,2.6,'#fa7061',bare)+
  oval(44,45,15,11,white,fine)+oval(43,41,5,3.6,ink)+oval(42,40,2,.8,white,bare)+
  path('M43 44v4m-5 -1q3 4 5 1q2 3 6 -1')
}
function sunhat(c,d){
 return oval(50,66,46,21,tint(c,-.38))+
  oval(50,62,46,21,paint(c,'floor'))+
  oval(50,62,42,18,'none',seam)+
  oval(54,58,36,17,recess,shadowInk)+
  path('M18 57C17 28 30 14 48 13C68 12 81 30 80 57Q52 75 18 57Z',paint(c,'round'))+
  path('M26 38Q30 23 43 20','none',edgeLight)+
  path('M49 14Q65 22 64 49M48 14Q35 23 34 47','none',crease)+
  path('M18 44Q46 58 79 44L80 57Q52 75 18 57Z',paint(white,'tube'))+
  path('M19 54Q48 69 79 54','none',seam)+
  path('M68 54Q54 40 77 40Q76 51 68 54Z',d,fine)+
  at(68,56,.85,daisy,-20)
}
function summerShorts(c,mark){
 const dark=tint(c,-.46)
 return path('M15 14Q51 2 82 14L95 77Q78 88 57 88L49 61L42 87Q21 87 5 78Z',c)+
  path('M15 14Q49 3 82 14Q56 28 15 14Z',dark)+
  path('M16 19L6 76Q12 82 19 81L21 48L31 30ZM82 17L94 76L82 81L80 46L69 31ZM49 50L60 66L61 83L57 86L49 61L42 86L35 84L40 61Z',recess,shadowInk)+
  path('M14 13Q44 22 83 13L85 26Q47 35 13 25Z',paint(c,'tube'))+
  path('M16 16Q44 24 79 17M20 49L16 68M65 33L72 43','none',edgeLight)+
  path('M11 45Q28 44 31 29M88 45Q72 44 68 29M47 30V53Q56 49 55 31M37 18v10M64 18v10','none',fine)+
  oval(49,24,3.2,3.2,gold,fine)+
  path('M6 72Q23 80 43 80L42 87Q21 88 5 78ZM56 81Q77 80 94 71L95 78Q78 89 57 88Z',tint(c,.18),fine)+
  path('M8 75Q21 82 40 83M60 84Q77 83 92 75','none',seam)+at(72,59,.76,mark,5)
}
function object(k,v=0){
 const c=palette[(v+k*3)%8],d=palette[(v+k*3+3)%8],mark=[daisy,cat,star][v%3]
 if(k>=18)return extraArt[names[k]](c,d,mark,v)
 switch(k){
 case 0:return g('matrix(.97 .12 -.14 .87 12 0)',
  rect(17,17,68,81,5,tint(c,-.29))+rect(17,12,66,82,5,white)+
  path('M24 86H81M25 90H81','none',crease)+rect(15,6,68,76,5,c)+
  path('M31 9H77Q80 9 80 13M19 11L19 76','none',edgeLight)+
  path('M27 7V81','none',fine)+rect(34,15,41,53,3,white)+rect(37,18,35,31,2,d,bare)+
  at(54,34,.91,mark)+path('M42 55H67M46 60H63')+
  path('M68 74L77 74V96L72 92L68 96Z',d,fine)+
  repeat(7,i=>at(21,15+i*10,1,oval(0,0,2.7,2.7,ink,fine)+
   path('M0 0Q-16 -5 -12 7','none','stroke-width="5"')+
   path('M0 0Q-16 -5 -12 7','none','stroke="#fff2cb" stroke-width="2.6"'))))
 case 1:return g('matrix(.95 -.08 .1 .91 -2 9)',rect(7,18,86,71,2,'#b49579')+rect(7,15,86,71,1,white)+rect(13,21,74,51,0,['#ff9358','#6ed3ef','#9295e9'][v%3],fine)+oval(70,33,8,8,white,bare)+path('M14 56L33 33 51 51 62 43 86 65V71H14Z','#468387',bare)+path('M14 66Q32 47 54 62Q72 54 86 61V71H14Z','#94c74d',bare)+(v%2?at(45,53,.95,cat):at(43,54,1.1,daisy))+path('M57 80Q63 76 68 79T80 78','none',fine)+path('M15 22H47L24 71H15ZM52 22H58L35 71H29Z',white,'opacity=".24" stroke="none"'))
 case 2:return path('M7 43L70 21Q84 16 84 30M94 41L34 21Q20 18 19 29','none','stroke-width="4"')+path('M4 40Q26 34 43 40Q50 44 57 40Q72 34 96 40V48L92 49Q88 76 68 74Q55 74 53 53Q50 49 47 53Q43 77 25 74Q10 73 8 49L4 48Z',v%2?c:'#663b3e')+repeat(2,i=>g('translate('+i*44+' 0)',path('M14 45Q28 40 41 45Q42 68 28 68Q13 68 14 45Z',v%3?'#45516a':'#d7f0ef')+path('M18 56L28 46M21 61L35 47','none','stroke="#fff" opacity=".55" stroke-width="3"')))
 case 3:return path('M32 11H77L78 51Q83 68 67 77L35 91C12 100 3 73 21 64L36 54Z',paint(v%2?'#ffde98':c,'tube'))+
  path('M33 20Q56 26 77 20V30Q57 36 34 30ZM35 35Q55 40 77 35V39Q56 44 35 39Z',d,bare)+
  path('M17 68Q35 66 38 90C12 103 7 76 17 68ZM78 53Q51 56 65 78Q82 69 78 53Z',d,fine)+
  path('M18 85Q25 89 38 82L58 70L64 61Q67 66 77 62Q75 73 65 77L33 91Q23 94 18 85Z',recess,shadowInk)+
  path('M24 67L40 56L39 43M22 72L18 76','none',edgeLight)+
  rect(30,8,49,14,4,paint(c,'tube'))+oval(54,9,23,4,tint(c,-.45),fine)+
  repeat(7,i=>path('M'+(36+i*6)+' 14v5','none',fine))+at(54,50,.6,mark)
 case 4:return path('M6 39L16 22Q18 19 24 19H85Q95 19 95 27V67L85 81Z',tint(c,-.35))+
  path('M6 37L15 22Q18 18 24 18H86Q95 18 94 26L84 41Z',paint(white,'metal'))+
  rect(18,16,14,9,3,ink)+oval(25,17,7,2,c)+path('M32 29L40 12H65L70 30Z',white)+rect(44,15,17,7,1,'#6f92ac')+
  rect(5,29,81,54,9,c)+rect(5,29,81,17,6,white)+rect(68,33,12,8,2,'#6298b1')+
  oval(51,60,26,23,recess,shadowInk)+oval(46,56,24,24,'#52657c')+oval(41,60,24,24,paint(white,'metal'))+
  oval(41,60,19,19,'#283452')+oval(41,60,13,13,'#396797')+oval(41,60,8,8,ink)+
  oval(35,53,5,5,white,bare)+oval(48,64,2,2,white,bare)+oval(14,39,4,4,gold)
 case 5:return path('M31 49V26C31 0 68 0 68 26V50','none','stroke-width="8"')+path('M31 49V26C31 0 68 0 68 26V50','none','stroke="#ae7550" stroke-width="4"')+path('M15 33Q50 23 83 33L94 80L80 89L8 85Z',tint(c,-.42))+
  path('M15 33Q51 40 77 34L81 88Q46 96 8 85Z',paint(c,'tube'))+path('M77 34L83 33L94 80L81 88Z',tint(c,-.28))+path('M15 35 19 77 8 85M73 40 74 79M19 77Q46 84 78 78','none',seam)+rect(26,35,10,13,3,'#b0754b')+rect(63,35,10,13,3,'#b0754b')+at(46,62,1,mark)
 case 6:return summerShorts(c,mark)
 case 7:return oval(43,28,21,21,'none','stroke-width="6"')+oval(43,28,21,21,'none','stroke="#ffdc86" stroke-width="3"')+path('M28 52L10 82 14 89 21 87 22 80 28 80 27 73 40 57Z',gold)+oval(36,49,14,14,gold)+oval(36,44,4,4,white)+path('M57 50 72 88 82 85 81 77 75 76 76 69 71 68 67 48Z','#b6c4ca')+rect(48,33,26,23,6,c)+at(61,44,.53,star)
 case 8:return sunhat(c,d)
 case 9:return path('M68 35C105 21 104 70 69 69','none','stroke-width="13"')+path('M68 35C105 21 104 70 69 69','none','stroke="'+c+'" stroke-width="9"')+path('M9 29L15 76Q39 93 71 76L77 29Z',paint(c,'tube'))+oval(43,29,34,13,white)+oval(43,30,28,8,'#743426')+path('M23 32Q26 26 44 26M21 48L23 66M80 34Q87 33 90 38','none',edgeLight)+at(43,62,1.03,mark)
 case 10:return path('M14 66C-4 -1 104 -1 86 66','none','stroke-width="15"')+path('M14 66C-4 -1 104 -1 86 66','none','stroke="'+c+'" stroke-width="11"')+path('M13 44Q18 17 51 18','none',edgeLight)+repeat(2,i=>g(i?'translate(100 0) scale(-1 1)':'',rect(7,49,21,32,9,paint(c,'tube'))+rect(19,44,16,42,7,paint('#465064','tube'))+rect(21,46,8,36,4,'#71798d',bare)))
 case 11:return repeat(3,i=>at(28+i*21,50,1,rect(-8,-43,16,69,2,palette[(v+i*2)%8])+path('M-8 26 0 45 8 26Z',white)+path('M-3 38 0 45 3 38Z',ink)+rect(-8,-35,16,8,1,paint('#c7cdcf','metal'))+path('M-3 -26V26','none','stroke="white" opacity=".6" stroke-width="3"'),i*10-10))
 case 12:return plush(c,d)
 case 13:return rect(34,4,32,92,9,c)+repeat(3,i=>oval(50,80+i*5,1,1,ink))+oval(50,46,29,29,gold)+oval(50,46,24,24,white)+path('M50 29V46L64 54','none','stroke-width="4"')+oval(50,46,3,3,c)
 case 14:return rect(5,20,90,60,4,white)+path('M6 77 48 43 94 77M6 22 50 56 94 22')+oval(50,54,12,12,c)+at(50,54,.63,star)
 case 15:return path('M7 54a43 36 0 1 0 86 0a43 36 0 1 0 -86 0M37 49a13 8 0 1 1 26 0a13 8 0 1 1 -26 0','#d58c4c','fill-rule="evenodd"')+path('M9 47a41 33 0 1 0 82 0a41 33 0 1 0 -82 0M36 46a14 11 0 1 1 28 0a14 11 0 1 1 -28 0',c,'fill-rule="evenodd"')+repeat(12,i=>at(50,46,.95,g('rotate('+30*i+')',path('M0 -22l5 4','none','stroke-width="4" stroke="'+palette[i%8]+'"'))))
 case 16:{
  // Back rim, soil, rooted leaves, then the near lip.
  const sprout=(angle,size,color)=>at(50,53,size,
   path('M0 1C-11 -7 -15 -33 0 -45C15 -33 11 -7 0 1Z',color)+
   path('M0 0V-33','none',crease),angle)
  return path('M20 50H80L71 88Q50 96 29 88Z',paint(c,'tube'))+
   oval(50,50,33,10,c)+oval(50,50,28,7,'#74462d',fine)+
   sprout(-66,.98,'#96cc49')+sprout(64,1,'#73bc38')+sprout(0,1.04,'#8aca49')+
   sprout(-32,.92,'#239e6a')+sprout(33,.93,'#32a274')+sprout(-8,.62,'#badf58')+
   path('M17 50C17 63 83 63 83 50V59C83 72 17 72 17 59Z',paint(c,'tube'))+at(50,77,.81,daisy)
 }
 case 17:return oval(50,50,42,42,white)+path('M15 73Q25 37 63 26Q33 22 23 18Q-2 42 15 73M63 26Q80 56 45 91Q78 96 91 61Q80 36 63 26M63 26L66 11Q83 17 88 33Z',c)+oval(62,26,8,6,gold)
 }}
function svg(body,box='0 0 100 100',w=1.65){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'" fill="none" stroke="'+ink+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round">'+lightDrawing(body)+'</svg>'}

