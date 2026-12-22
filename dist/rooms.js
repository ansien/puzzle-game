function room(type,chapter,portrait=false){
const wood='#efb97a',rim='#ce8852',light='#ffdd9e',outline='#a96e46',linen='#fff4d8',wall=['#ffebc9','#f9d9c4','#fbe5be','#d5ecdd','#ffdfca','#ffefbc'][type]
const bed=type===1||type===5, study=type===0||type===4, lounge=!bed&&!study
const fabrics=[['#ffd596','#a4cc9d','#f1ae76','#85c6bc','#f9cf81','#b8b8dc'],['#eec593','#edabb9','#9dc6bd','#f2ca8b','#e2ab83','#93c7de'],['#ecc191','#a8c9ea','#d8afcc','#a4c88b','#e2ac84','#ffccaa']]
const fabric=fabrics[chapter%3][type]
const shade='fill-opacity=".18" stroke="none"', shadow=(x,y,w,h)=>oval(x,y,w,h,'#794421',shade)
const woodline='stroke="#b67647" opacity=".24" stroke-width="1.6"'
const sprig=(angle,len,color,width)=>at(0,0,1,
 path('M0 0Q-'+width+' -'+len*.72+' 0 -'+len+'Q'+width+' -'+len*.75+' 0 0Z',color,'stroke="#557944" stroke-width="1.9"')+
 path('M0 2V-'+len*.78,'none','stroke="#5c8145" stroke-width="1.5"'),angle)
function plant(style=0){
 const pot=['#fff2d6','#e89168','#86bdb0'][style]
 return shadow(5,1,51,13)+path('M-46 -71L-35 -7Q0 10 35 -7L46 -71Z',pot)+
 path('M-43 -51Q0 -32 43 -51L41 -41Q0 -22 -41 -41Z',style?linen:'#76bba0',bare)+
 path('M-45 -65L-35 -7Q-24 -2 -17 -2L-25 -60Z','#723929','opacity=".12" stroke="none"')+
 oval(0,-72,51,17,linen)+oval(0,-72,44,12,'#8e5c40')+
 at(0,-72,1,sprig(-45,91,'#77a55f',30)+sprig(16,119,'#8eb45b',34)+sprig(-13,99,'#619956',34)+sprig(56,102,'#79a45f',31)+sprig(-67,81,'#a4bf60',32)+sprig(33,81,'#a7c663',31)+sprig(-24,71,'#bfce69',29))+
 path('M-51 -72C-51 -50 51 -50 51 -72L50 -61C50 -39 -50 -39 -50 -61Z',pot)
}
const books=repeat(6,i=>{
 const h=94-(i*13)%31
 return g('translate('+i*24+' '+(-h)+')',rect(0,0,24,h,3,palette[(i+chapter)%8])+rect(2,10,20,6,0,linen,bare)+rect(7,23,10,29,2,linen,fine)+rect(2,h-12,20,4,0,linen,bare))
})
// Draw the back wall and floor first. Floor seams stay inside the floor plane.
let bg=rect(-500,-600,2500,2220,0,wall)+
 path('M850 -700V112L-400 737V-650Z',white,'opacity=".36"')+
 path('M-400 750L850 125 2050 725V1550H-400Z','#f4c888')+
 repeat(20,i=>path('M'+(850+76*i)+' '+(125+38*i)+'l-1850 925','none','stroke="#e1ae70"'))+
 repeat(15,i=>path('M'+(330+(i*389)%960)+' '+(510+i*40)+'l76 38','none','stroke="#e4b575"'))+
 path('M-400 698L850 73 2050 673V725L850 125 -400 750Z',wood)+path('M850 -500V125M-350 681L850 81 2000 656')
const windowArt=rect(0,0,530,430,4,wood)+rect(16,16,498,395,0,'#bae4ed')+path('M17 320Q53 256 106 293Q123 240 173 293Q268 212 330 286Q412 211 513 280V409H17Z','#b5d893',bare)+repeat(18,i=>oval(40+i*26,353+25*Math.sin(i),23,18,i%2?'#8fbd71':'#92c67e',bare))+path('M80 408L290 16H386L176 408ZM220 408L430 16H465L255 408Z',white,'opacity=".35" stroke="none"')+rect(232,15,20,395,0,light)+rect(16,220,498,18,0,light)+rect(-19,410,573,29,2,wood)+path('M-19 410L-62 372H512L554 410Z',light)
bg+=g('matrix(1 -.5 0 1 32 -106)',windowArt)
const poster=rect(0,0,152,188,2,wood)+rect(8,8,136,172,1,white)+rect(17,17,118,129,0,'#b4d7ce',bare)+oval(92,59,25,25,'#ffe596',bare)+path('M17 145V112L49 68 90 115 115 88 135 120V145Z','#77aa83',bare)+rect(52,158,48,5,2,rim,bare)
bg+=g('matrix(1 .5 0 1 1004 -163)',poster)
if(!lounge)bg+=g('matrix(1 .5 0 1 1188 24)',rect(-13,0,207,18,2,wood)+at(9,0,1,books))
const rug=['#9dd1bd','#ffd085','#f5a595','#85c6bc','#a8cbd7','#a7c68c'][type]
const flower=daisy
bg+=g('translate(705 708) scale(1 .51)',oval(0,0,668,550,rug)+oval(0,0,639,523,'none','stroke="#fff0ca" stroke-width="8"')+oval(0,0,611,493,'none','stroke="#fff0ca" stroke-width="4" stroke-dasharray="14 12"')+repeat(32,i=>at(590*Math.cos(i*.19635),468*Math.sin(i*.19635),1.25,flower)))
// Side tables and their decorations share a single local baseline.
const cabinet=path('M0 0L175 87.5V348L0 260Z',rim)+
 g('matrix(1 -.5 0 1 175 87.5)',rect(0,0,212,260,1,wood)+rect(13,17,186,113,1,'#995b3d')+at(27,129,1.08,books)+rect(13,145,186,101,4,light)+oval(106,174,12,11,gold))+
 path('M-5 -14L211 -122 392 -31 392 -15 175 94 -5 3Z',wood)+path('M-5 -14L211 -122 392 -31 175 78Z',light)
if(!portrait){
 if(!lounge)bg+=at(-189,426,.77,cabinet+at(263,-33,.93,plant(1)))
 if(study)bg+=at(1252,266,.77,cabinet+at(157,-10,.9,plant(2)))
}
const pillow=(x,y,r,c)=>at(x,y,1,path('M-115 -45Q-139 -78 -108 -76Q-34 -58 96 -78Q127 -81 115 -50Q106 -18 119 45Q131 83 92 69Q0 57 -83 73Q-125 86 -117 52Q-103 -16 -115 -45Z',c)+path('M-107 -61L-95 -46M-99 54L-84 39M105 -58L92 -39M106 52L91 41','none','opacity=".6"')+at(0,0,2.4,flower),r)
if(portrait)bg=g('translate(-250 128) scale(.8)',bg)
function sofa(){
 const [dark,side,top,piping]=type===2?['#6fa28c','#93bea1','#b5d8ab','#537d63']:['#c77d52','#ebaa73','#ffd299','#ac6946']
 const cloth='stroke="'+piping+'" stroke-width="2.2"'
 // Local coordinates run along the back, toward the viewer, then down.
 const project=(u,v,z)=>[u-v,(u+v)/2+z]
 const block=(u,v,z,w,l,h,r,front=side,face=top)=>{
   const [x,y]=project(u,v,z)
   const far=w-r,near=l-r
   const shape=path('M0 '+r+'Q0 0 '+r+' 0H'+far+'Q'+w+' 0 '+w+' '+r+'V'+near+'Q'+w+' '+l+' '+far+' '+l+'H'+r+'Q0 '+l+' 0 '+near+'Z',face,cloth)
   // Rounded corners turn from the top into two shaded upright faces.
   const left=-l+r*.5,right=w-r*.5,join=w-l,base=(w+l)/2
   const edge='M'+left+' '+(l/2)+' L'+right+' '+(w/2)+'v'+h+' Q'+right+' '+(w/2+h+r*.25)+' '+(w-r)+' '+(w/2+h+r*.5)+' L'+(join+r)+' '+(base+h-r*.5)+' Q'+join+' '+(base+h)+' '+(join-r)+' '+(base+h-r*.5)+' L'+(-l+r)+' '+(l/2+h+r*.5)+' Q'+left+' '+(l/2+h+r*.25)+' '+left+' '+(l/2+h)+'Z'
   return g('translate('+x+' '+y+')',path(edge,front,cloth)+
    path('M'+join+' '+(base-r/4)+'L'+right+' '+(w/2)+'v'+h+' Q'+right+' '+(w/2+h+r*.25)+' '+(w-r)+' '+(w/2+h+r*.5)+' L'+(join+r)+' '+(base+h-r*.5)+' Q'+join+' '+(base+h)+' '+join+' '+(base+h-r*.25)+'Z','#532817','opacity=".14" stroke="none"')+
    g('matrix(1 .5 -1 .5 0 0)',shape)+path('M'+join+' '+(base-r*.25)+'v'+h,'none',cloth))
 }
 let body=g('matrix(1 .5 -1 .5 0 317)',rect(-6,-6,566,270,30,'#774b29',shade))
 for(const u of [23,530])for(const v of [19,231]){
   const [x,y]=project(u,v,243)
   body+=at(x,y,1,shadow(0,74,25,11)+path('M-16 0H16L12 72Q0 81 -12 72Z','#ac7047'))
 }
 body+=block(0,0,196,550,246,61,23,dark,side)
 body+=block(0,0,0,550,63,202,25,dark,side)
 body+=block(0,41,90,68,212,162,28)
 for(let i=0;i<2;i++){
   const u=68+i*207
   body+=block(u,52,18,206,55,135,22,side,top)
   body+=block(u,95,148,206,158,51,24)
   body+=g('matrix(1 .5 -1 .5 '+(u-95)+' '+((u+95)/2+148)+')',rect(9,8,188,140,17,'none','stroke="'+piping+'" opacity=".65" stroke-width="1.6"'))
 }
 for(const [u,angle,color] of [[162,-6,'#ffe7a4'],[388,7,'#ffecb4']]){
  const [x,y]=project(u,145,116)
  body+=g('translate('+(x-19)+' '+(y+51)+') rotate(22)',shadow(0,0,96,18))+g('matrix(1 .5 -.26 .87 '+x+' '+y+')',at(5,9,.77,pillow(0,0,angle,'#d7a065'))+at(0,0,.77,pillow(0,0,angle,color)) + at(0,0,.5,star,angle))
 }
 body+=block(482,42,90,68,212,162,28)
 return g(portrait?'matrix(-1 0 0 .74 463 -4)':'translate(874 -118)',body)
}
if(lounge)bg+=sofa()
// Project the same rounded top at multiple vertical offsets, keeping the edges vertical.
const matrix=portrait?(bed?[.99,.31,-.32,.82,108,201]:[.98,-.31,.32,.82,-146,lounge?467:365]):lounge?[.79,.395,-.75,.375,687,239]:[.88,.44,-.84,.42,808,130]
const [a,b,c,d,tx,ty]=matrix
const point=(u,v)=>[tx+a*u+c*v,ty+b*u+d*v]
const plane=(body,z=0)=>g('matrix('+[a,b,c,d,tx,ty+z].join(' ')+')',body)
const slab=(color,depth,y=0,r=20)=>{
 const body=rect(0,0,660,870,r,color)
 const angle=Math.atan2(c,a)
 const edge=(u,v,t)=>point(u+r*Math.cos(t),v+r*Math.sin(t))
 const [x0,y0]=edge(r,c<0?870-r:r,angle+Math.PI)
 const [x1,y1]=edge(660-r,c<0?r:870-r,angle)
 const middle=path('M'+x0+' '+(y0+y)+'L'+x1+' '+(y1+y)+'v'+depth+'L'+x0+' '+(y0+y+depth)+'Z',color,bare)
 const sides=path('M'+x0+' '+(y0+y)+'v'+depth+'M'+x1+' '+(y1+y)+'v'+depth)
 return plane(body,y+depth)+middle+sides+plane(body,y)
}
const height=bed?145:lounge?125:235
bg+=plane(rect(-15,-12,700,905,40,'#71361b',shade),height)
if(bed){
 bg+=g('matrix('+[a,b,0,1,tx,ty].join(' ')+')',rect(0,-125,660,242,31,wood)+rect(19,-103,622,181,20,light)+repeat(8,i=>rect(36+i*74,-86,65,136,17,wood)))
 bg+=slab(rim,47,94,29)+slab(linen,94,0,32)
 const quilt=rect(0,0,660,870,32,fabric)+repeat(8,i=>path('M1 '+(235+i*78)+'h658','none','opacity=".16" stroke-width="10" stroke="#fff"'))+rect(0,0,660,205,20,linen)+rect(0,141,660,80,14,white)+rect(0,196,660,10,2,fabric)+pillow(166,84,-4,'#f9d8a8')+pillow(481,83,4,'#f9d8a8')
 bg+=plane(quilt)
}else{
 for(const [u,v] of [[53,52],[607,52],[53,818],[607,818]]){
  const [x,y]=point(u,v)
  const leg=path('M-33 0H33L25 '+height+' 0 '+(height+12)+' -25 '+height+'Z',wood)+path('M-33 0H0V'+(height+12)+'L-25 '+height+'Z',rim)
  bg+=at(x,y,1,shadow(4,height+3,41,16)+leg)
 }
 bg+=slab('#bb7848',31)+slab(wood,15)
 bg+=plane(rect(0,0,660,870,20,fabric)+repeat(7,i=>path('M'+(45+i*92)+' 1v868','none',woodline))+repeat(24,i=>path('M'+(14+i*129%623)+' '+(10+i*377%690)+'q-4 42 0 90m4 -63v42','none',woodline))+rect(10,10,640,850,14,'none','stroke="#fff0c8" stroke-width="4" opacity=".65"'))
}
if(study){
 const lamp=shadow(5,5,91,40)+path('M-80 -13V1C-80 46 80 46 80 1V-13Z','#478b83')+oval(0,-13,80,34,'#88cfc0')+
 oval(0,-13,25,12,'#4e9a94')+path('M0 -18L-58 -145 64 -236','none','stroke-width="17" stroke="#497b76" stroke-linecap="round"')+path('M0 -18L-58 -145 64 -236','none','stroke-width="9" stroke="#95d7bd" stroke-linecap="round"')+
 oval(0,-17,13,10,'#72b7ae')+oval(-58,-145,17,17,gold)+oval(-58,-145,6,6,light)+
 g('translate(80 -208) rotate(-30)',rect(-23,-46,46,56,11,'#69b1a6')+path('M-82 69L-40 -5Q0 -32 40 -5L82 69Z','#6fc4b7')+oval(0,69,82,24,light)+oval(0,70,37,17,white)+path('M-55 44L-33 10','none','stroke="white" stroke-width="6" stroke-linecap="round"'))
 bg+=portrait?at(74,362,.62,lamp)+at(509,285,.72,plant()):at(254,451,.79,lamp)+at(1182,397,.92,plant())
 if(!portrait)bg+=g('matrix(1 .5 0 1 -42 616)',rect(0,0,377,245,68,wood)+rect(11,8,355,222,58,'#9ccab7')+rect(29,25,320,180,51,'none',seam))
}
bg+=portrait?at(23,1105,1.02,plant(2)):at(1400,963,1.45,plant())
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(portrait?'600 1100':'1440 960')+'" preserveAspectRatio="'+(portrait?'none':'xMidYMid slice')+'" fill="none" stroke="'+outline+'" stroke-width="2.4" stroke-linejoin="round">'+bg+'</svg>'
}
