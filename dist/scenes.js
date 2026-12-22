const schemes={
 butter:'fff0c1 f2bb52 b0c993',sea:'ccefe7 4dbabb f8cd76',leaf:'e1efd1 81b276 f3a873',candy:'ffe2d6 f28a94 85cdd3',rose:'ffe2dd d98593 edb670',sky:'d8eff8 71afd3 f8ca7c',peach:'ffe3ca ed9569 93bea7',plum:'ddd6ed 8975aa f0af97',honey:'ffebc5 d59a51 84b7ac',coral:'ffe0cb f57d6a 76beb5',red:'ffe3bc cc6154 f1b757',walnut:'f7dfb9 ad6848 e5ad53',clay:'fbe3c2 d58358 bdc680',steel:'d7e7ec 6387aa e3a45e',lilac:'eee0fa b599cd f5af95',mint:'d7f0db 65b28c ffd481',ice:'eff7ff 77bee1 f68375',grape:'e4d7f2 9664b7 74cfcd'
}
// Furniture is centered on its floor contact. Each prop has a local drawing space.
function scenery(spec,camera=roomCamera(spec.index,1440,960)){
const [wall,c,d]=schemes[spec.tone].split(' ').map(h=>'#'+h)

const {index,layout,view,left,hero,right}=spec
// Extend the scenery past the fixed play area without distorting any props.
const padX=Math.max(0,-camera.left),padY=Math.max(0,-camera.upper)
const W=1440+2*padX,H=padY+Math.max(960,camera.upper+camera.height)
const P=path,R=rect,E=oval,A=at,F=repeat,N=bare,G=gold,I=ink,D='#465675',M='#a4522b',L='#ffb957',B='#d57b36',Y='#fff6d8',V='#51af63',sky='#7bd4f5',glass='#d9f3f5'
const SILVER='#c4d2d6',redPaint='#b9493c'
const stroke=(s,w)=>'stroke="'+s+'" stroke-width="'+w+'"'
const item=(name,x,y,size,v=0,r=0)=>A(x,y,size,g('translate(-50 -50)',object(names.indexOf(name),v)),r)
const row=(list,y,w,size)=>list.split(' ').map((name,i,a)=>item(name,(i-(a.length-1)/2)*w,y,size,(index+i)%8)).join('')
const glow=(x,y,r)=>E(x,y,r,r,paint('#ffdf46','shade'),N)
const crop=(w,h)=>'<svg width="'+w+'" height="'+h+'" overflow="hidden">'+skyline(w,h)+'</svg>'
const night='dark stars night space theatre grid'.split(' ').includes(view)
const outside='garden street meadow hills ocean pines pool runway snow reef dusk sea space cloud night'.split(' ').includes(view)
const ground=view==='snow'?'#f4fcff':view==='reef'?'#eec78d':['ocean','sea'].includes(view)?'#ffdfac':view==='pool'?'#82d2db':['meadow','garden','pines','hills'].includes(view)?'#b4d893':night?'#8f768b':'#efc18d'
const skyline=(width,h)=>{
 let s=R(0,0,width,h,0,night?'#394778':view==='dusk'?'#ffbf90':view==='reef'?'#66c6d6':sky,N)
 if(night)s+=F(42,i=>A((i*149)%width,13+i*97%(h-25),.15+i%3*.15,star))+item('Moons',width*.77,h*.3,1)
 else if(view!=='reef')s+=E(width*.22,h*.27,h*.17,h*.17,'#ffe49b',N)+F(6,i=>A(40+i*width/6,h*(.12+i%3*.09),.8,P('M-65 0Q-69 -20 -35 -20C-29 -59 17 -54 23 -26Q63 -30 67 0Z',white,N)))
 if(view==='space')return s+E(width*.24,h*.65,89,89,'#ac91d5')+A(width*.24,h*.65,1,E(0,0,144,25,'none',stroke('#f3d9a1',13)),-18)
 if(view==='cloud')return s+F(24,i=>E(i*width/22,h,78,50+i%4*21,white,N))
 if(view==='reef')return s+F(28,i=>E((i*123)%width,(i*73)%h,i%9+3,i%9+3,'none',stroke('#b8f4eb',2)))+F(5,i=>item('Fish',80+width*i/5,h*.62-i%3*48,.66,i))
 if(['sea','pool','ocean'].includes(view))return s+R(0,h*.49,width,h*.51,0,'#61c2cc',N)+F(38,i=>R(i*167%width,h*(.53+i%9*.05),32+i%5*11,4,2,'#aae5e0',N))+P('M0 '+h*.62+'Q80 '+h*.3+' 210 '+h*.62,'#78bb99',N)
 if(['city','street','runway','night'].includes(view))s+=F(Math.ceil(width/87),i=>A(i*88,h,1,R(0,-95-i%4*35,88,240,2,night?'#555385':palette[i%7],N)+F(6,j=>R(11+j%3*25,-73-i%4*35+Math.floor(j/3)*40,13,22,2,night?G:glass,N))))
 else s+=F(5,i=>E(i*width/4,h, width*.28,65+i%3*h*.11,view==='snow'?'#e9f9ff':i%2?'#9bc789':'#abd59a',N))
 if(['pines','snow','hills','garden'].includes(view))s+=F(13,i=>A(i*width/12,h,.6+i%4*.19,P('M-48 0L-18 -59H-36L0 -156 36 -59H18L48 0Z',i%2?'#659977':'#78ad84',N)+(view==='snow'?P('M-24 -95L0 -156 24 -95 6 -105 -7 -92Z',white,N):'')))
 return s
}
const base=383+padY
let bg=R(0,0,W,H,0,paint(ground,'floor'),N)
if(outside)bg+=crop(W,base)
else{
 bg+=R(0,0,W,base,0,night?'#685982':wall,N)
 const brick=['tiles','brick','grid','castle'].includes(view)
 if(brick)bg+=F(Math.ceil(base/73),j=>F(Math.ceil(W/90)+1,i=>R(i*90-((view==='brick'||view==='castle')?j%2*45:0),j*73,90,73,3,'none','stroke="'+(night?d:M)+'" opacity=".22"')))
 else bg+=F(Math.ceil(W/64),i=>R(i*64,0,view==='stripe'?24:4,base,1,c,'stroke="none" opacity=".2"'))
 if(view==='stars')bg+=F(32,i=>A(i*157%W,19+i*113%base,.26+i%4*.22,star))
 if(['day','city','gym','loft','shop'].includes(view)){
 const wx=W/2-420,ww=840
 const wy=Math.max(0,padY-290),wh=238+padY-wy
 bg+=g('translate('+wx+' '+wy+')',R(-12,-28,ww+24,wh+54,11,L)+crop(ww,wh)+
  F(5,i=>R(ww*i/4-5,-10,10,wh+10,1,L))+R(0,wh*.42,ww,10,1,L)+R(-25,wh,ww+50,30,4,B))
 }
 if(view==='theatre')bg+=F(2,i=>g(i?'translate('+W+' 0) scale(-1 1)':'',P('M0 0H330Q275 196 85 260L180 380H0Z','#b84c60')+P('M2 255H105V275H2Z',G)))
 if(!night)bg+=P('M'+W*.21+' 0h'+W*.22+'l'+(-W*.28)+' '+base+'h'+(-W*.22)+'ZM'+W*.48+' 0h'+W*.055+'l'+(-W*.28)+' '+base+'h'+(-W*.055)+'Z','#fffce1','opacity=".34" stroke="none"')
 bg+=R(-4,base-29,W+8,32,1,night?D:B)+R(-4,base-34,W+8,10,2,night?c:L)
 bg+=R(0,base+3,W,9,0,'#622234','opacity=".13" stroke="none"')
}
if(['street','shop','city','runway','night'].includes(view))bg+=R(0,base-8,W,12,0,B)
if(!outside||['street','runway','night'].includes(view)){
 bg+=F(2*Math.ceil(W/166)+2,i=>P('M'+(W/2+(i-Math.ceil(W/166))*83)+' '+(base+4)+'l'+((i-Math.ceil(W/166))*208)+' 1900','none','opacity=".23"'))
 bg+=F(15,i=>P('M0 '+(base+42+i*79+i*i*8)+'h'+W,'none','opacity=".17"'))
}
if(['garden','meadow','pines','hills'].includes(view))bg+=F(Math.ceil(H/14),i=>A((i*167)%W,base+23+i*131%(H-base),.6+i%2*.31,daisy))
// Cabinet fronts sit in front of a darker side and a sunlit top.
const carcass=(x,y,w,h,color,dx)=>{
 const X=x+w,side=dx>0?X:x
 return P('M'+x+' '+y+'l'+dx+' -30h'+w+'l'+(-dx)+' 30Z',tint(color,.26))+
  P('M'+side+' '+y+'l'+dx+' -30v'+h+'l'+(-dx)+' 30Z',tint(color,-.34))+
  R(x,y,w,h,7,color)
}
const top=(x,y,w,h,color)=>R(x,y+11,w,h,7,M)+R(x,y,w,h,7,color)+R(x+3,y+2,w-6,4,2,Y,'opacity=".57" stroke="none"')
const casework=(side=1)=>carcass(-132,-211,264,210,c,side*36)+R(-117,-198,234,178,4,'#81402d')+
 F(2,i=>A(0,i*94,1,R(-110,-187,221,68,1,'#ae623a')+
  P('M-110 -130H110L117 -115H-117Z',L)+R(-118,-116,236,10,2,B)+
  R(-115,-116,230,3,1,Y,N)))+top(-143,-223,286,13,L)
const legs=()=>R(-118,-110,23,110,5,M)+R(95,-110,23,110,5,M)
const table=()=>legs()+top(-140,-116,280,22,L)
const shadow=(x,y,w)=>E(x+18,y+3,w*1.46,36,paint('#52223a','shade'),N)
const button=(x,y,color=G)=>E(x+3,y+5,10,9,recess,shadowInk)+E(x,y,9,9,color)+E(x-3,y-3,3,2,Y,N)
const wheel=(x,y,r)=>E(x,y,r,r,D)+E(x,y,r*.64,r*.64,glass)+E(x,y,r*.23,r*.23,M)
const screen=(x,y,w,h)=>R(x,y,w,h,11,D)+R(x+9,y+9,w-18,h-18,6,'#80c6d2')+P('M'+(x+17)+' '+(y+30)+'l12 -12m-10 33 32 -32','none',stroke(glass,5))
const frame=(body,color=L)=>R(-128,-225,256,217,14,color)+body
const dial=(x,y,r)=>E(x,y,r,r,Y)+F(12,i=>A(x,y,1,P('M0 '+(-r+4)+'v6'),30*i))+P('M'+x+' '+(y-r*.6)+'v'+r*.6+'l'+r*.45+' '+r*.26,'none',stroke(I,5))+E(x,y,4,4,c)
const curtain=()=>P('M-172 -166L-135 -233H135L172 -166Z',c)+F(9,i=>R(-171+i*38,-172,38,30,12,i%2?Y:c))
const leaf=(x,y,size)=>A(x,y,size,F(7,i=>A(0,0,1,P('M0 0Q-41 -69 0 -109Q38 -55 0 0Z',i%2?'#6da77c':'#a3c96b')+P('M0 0V-87'),-78+i*26)))
const wardrobe=()=>R(-127,-225,254,12,4,B)+F(2,i=>R(i*232-122,-220,13,219,3,B))
const trio=(itemName,count=3)=>F(count,i=>item(itemName,(i-(count-1)/2)*77,-62,.83,i+index))
function fixture(key,direction=1){
 const big=(name,size=2.35)=>item(name,0,-118,size,index)
 const shelfGoods={dock:'Ropes Fish Shells',paints:'Paint Paintbrushes Tubes',shelf:'Plants Jars Books',pantry:'Milk Jam Jars',toys:'Teddies Trucks Blocks',pots:'Plants Flowers Cans',films:'Film Film Cameras',records:'Records Tapes Records',sweets:'Treats Cookies Jars',jars:'Jars Jam Jars',tools:'Hammers Bolts Wrenches',buckets:'Flowers Plants Flowers',books:'Books Books Notebooks',gifts:'Gifts Gifts Gifts',clocks:'Watches Watches Watches',cloth:'Rolls Yarn Spools',towels:'Towels Towels Soap',cubbies:'Letters Envelopes Stamps',blocks:'Blocks Blocks Trucks',herbs:'Leaves Jars Flasks',crates:'Apples Carrots Mushrooms',lumber:'Hammers Rolls Pencils'}
 if(shelfGoods[key])return g('skewY('+(direction*4)+')',casework(direction)+
  row(shelfGoods[key],-156,75,.8)+row(shelfGoods[key].split(' ').reverse().join(' '),-63,76,.84))
 switch(key){
 case 'easel':return P('M-108 -6L0 -246 107 -6M0 -240V-3','none',stroke(M,14))+R(-127,-233,254,175,5,Y)+R(-111,-218,222,140,1,sky)+E(57,-174,28,28,G)+P('M-110 -94L-56 -164 17 -96 54 -133 111 -92V-79H-110Z',V)+R(-146,-60,292,15,3,L)
 case 'loftbed':return R(-162,-239,324,237,19,M)+R(-144,-220,288,143,5,'#8a6caa')+P('M-150 -226Q-91 -132 -152 -54H-159V-226ZM150 -226Q91 -132 152 -54H159V-226Z',d)+R(-145,-98,290,74,14,c)+R(-116,-128,118,52,21,Y)+item('Teddies',61,-130,1.08)+F(6,i=>A(i*48-120,-203+i%2*14,.94,star))
 case 'plant':return P('M-87 -116H87L60 -12Q0 10 -60 -12Z',paint(Y,'tube'))+
  E(0,-117,97,25,c)+E(0,-117,86,18,M)+leaf(0,-117,1.27)+leaf(0,-113,.62)+
  P('M-97 -117C-97 -84 97 -84 97 -117V-95C97 -62 -97 -62 -97 -95Z',paint(c,'tube'))+A(0,-43,1.75,daisy)
 case 'freezer':return frame(item('Snowflakes',0,-110,1.31),glass)+top(-140,-232,280,25,c)
 case 'fridge':return R(-87,-258,174,257,17,c)+P('M-87 -165H87')+R(51,-221,12,34,5,Y)+R(51,-148,12,68,6,Y)+item('Photos',-28,-118,.79,3,-8)+button(-30,-146)
 case 'oven':case 'cooker':return frame(R(-105,-161,210,130,13,D)+R(-83,-144,166,86,8,'#805754')+row('Bread Bread',-105,70,.73)+R(-91,-169,182,14,6,SILVER)+F(4,i=>button(i*51-75,-195)))+R(-143,-238,286,18,4,D)
 case 'washer':return frame(E(0,-98,78,78,glass)+E(0,-98,63,63,D)+item('Shirts',0,-93,1.19,3,14)+R(-103,-209,86,26,2,glass)+button(80,-195)+button(50,-195,d),Y)
 case 'kennel':return R(-113,-170,226,170,7,B)+P('M-155 -148L0 -260 155 -148 139 -129 0 -224 -139 -129Z',c)+P('M-62 0V-82A62 62 0 0 1 62 -82V0Z','#6e4542')+item('Bones',0,-174,1.1)
 case 'tent':return P('M-151 0L-15 -253H74L164 -4Z',d)+P('M-151 0L-15 -253 114 0Z',c)+P('M-80 0L-15 -162 49 0Z',D)+P('M-36 -279L-5 -230M7 -279L-26 -230','none',stroke(M,9))+item('Teddies',-15,-43,.92)
 case 'mirror':case 'bulbs':return R(-138,-252,276,234,62,c)+R(-111,-231,222,184,45,glass)+P('M-88 -122L-12 -201M-90 -79L29 -200','none',stroke('#ffffff',11))+top(-154,-37,308,29,L)+(key==='bulbs'?F(5,i=>button(-123,-186+31*i)+button(123,-186+31*i)):'')
 case 'tub':return P('M-107 -109V-201Q-64 -244 -58 -189','none',stroke(D,14))+R(-149,-117,298,109,54,Y)+E(0,-115,153,36,glass)+F(9,i=>E(-120+i*29,-130+i%3*12,22,21,Y))+item('Ducks',54,-156,.97)+P('M-153 -115C-153 -67 153 -67 153 -115V-92C153 -44 -153 -44 -153 -92Z',Y)
 case 'breadcase':return R(-160,-209,320,192,42,L)+R(-148,-195,296,151,31,'#b3d6d3')+row('Bread Bread Bread',-154,88,1)+R(-147,-111,294,12,4,B)+row('Breadsticks Cakes Cookies',-69,80,.72)+top(-164,-45,328,32,B)
 case 'teapot':return P('M61 -159Q201 -201 120 -81L67 -48','none',stroke(M,22))+P('M-69 -128L-152 -175Q-120 -63 -60 -51Z',d)+E(0,-93,97,83,c)+E(0,-162,70,22,d)+E(0,-181,22,19,G)+A(0,-86,2.7,daisy)
 case 'cart':case 'stand':case 'canopy':return wardrobe()+R(-150,-104,300,85,6,L)+curtain()+row(key==='cart'?'Flowers Flowers Plants Flowers':key==='canopy'?'Carrots Limes Apples Cherries':'Mushrooms Apples Jam Leaves',-112,72,.92)+R(-156,-87,312,15,4,B)+wheel(-105,-30,32)+wheel(105,-30,32)
 case 'deck':return top(-154,-113,308,84,B)+R(-145,-237,290,126,16,D)+E(-25,-109,99,47,D)+E(-25,-109,28,14,d)+P('M118 -153L65 -69 38 -68','none',stroke(SILVER,10))+button(114,-57)
 case 'dispenser':return R(-86,-117,172,111,25,c)+E(0,-157,98,93,glass)+F(15,i=>E((i%5-2)*30,-192+Math.floor(i/5)*35,18,18,palette[i%8]))+R(-72,-243,144,19,9,c)+R(-48,-53,96,39,13,D)+button(0,-76)
 case 'postbox':return R(-95,-232,190,228,41,'#e26453')+R(-108,-182,216,19,9,redPaint)+R(-66,-151,132,22,8,I)+item('Envelopes',0,-82,1.13)
 case 'ladder':return casework()+row('Books Books Books',-156,76,.85)+row('Books Books Books',-65,76,.85)+g('translate(-32 0) skewX(-12)',R(-52,-261,15,261,5,L)+R(37,-261,15,261,5,L)+F(6,i=>R(-41,-238+i*42,81,12,3,L)))
 case 'cones':return R(-158,-88,316,85,20,glass)+F(4,i=>item('Cones',-112+i*75,-153,1.58,i+1))+R(-155,-95,310,25,11,c)
 case 'bowtree':return P('M0 0V-208','none',stroke(B,23))+F(6,i=>item('Bows',[-94,0,94,-45,45,0][i],-68-Math.floor((i+1)/2)*49,1.16,i))+top(-78,-25,156,15,L)
 case 'kitchen':return wardrobe()+curtain()+table()+row('Bowls Sushi Bowls',-136,89,.94)
 case 'pendulum':return R(-83,-250,166,248,14,M)+R(-57,-163,114,142,8,L)+P('M0 -155V-60','none',stroke(I,8))+E(0,-60,26,26,G)+dial(0,-190,73)
 case 'sewing':return top(-147,-51,294,40,c)+P('M45 -44V-148H-76V-98H-121V-206H104V-44Z',Y)+E(89,-170,27,27,d)+P('M-99 -97V-48','none',stroke(D,6))+item('Spools',24,-230,.68)+A(-23,-174,1.39,daisy)
 case 'wheel':return R(-38,-86,76,80,10,B)+E(0,-21,111,25,M)+E(0,-95,146,34,L)+P('M-55 -100Q-104 -166 -46 -181L-53 -234H53L46 -181Q104 -166 55 -100Q0 -77 -55 -100Z','#c77c59')+E(0,-234,54,13,M)+P('M-72 -152Q0 -124 72 -152','none',stroke(Y,12))
 case 'auto':return R(-127,-71,50,71,16,D)+R(78,-71,50,71,16,D)+P('M-116 -94L-74 -201H74L116 -94Z',d)+P('M-88 -121L-64 -182H64L88 -121Z',glass)+R(-152,-118,304,89,32,c)+E(-100,-79,22,22,Y)+E(100,-79,22,22,Y)+R(-57,-80,114,30,10,D)
 case 'enlarger':return top(-124,-27,248,19,D)+R(66,-232,23,208,3,D)+R(-67,-218,152,88,11,c)+R(-40,-132,75,47,5,D)+item('Photos',0,-49,.82)
 case 'drums':return F(2,i=>A(i*226-113,0,1,P('M0 0V-178','none',stroke(D,8))+E(0,-186,54,12,G)+R(-48,-144,96,79,14,c)+E(0,-144,48,13,Y)))+E(0,-80,83,83,c)+E(0,-80,69,69,Y)+A(0,-80,3,star)
 case 'scissors':return frame(F(7,i=>F(9,j=>E(j*26-104,i*27-195,3,3,B,N))),Y)+item('Scissors',-51,-130,1.52,2,-14)+button(-79,-178)+item('Rolls',62,-156,.97)+item('Pencils',59,-77,.94,5,21)+top(-143,-25,286,13,c)
 case 'saw':return legs()+E(0,-117,98,98,SILVER)+F(20,i=>A(0,-117,1,P('M-9 -94L-2 -111 10 -94Z',SILVER),i*18))+R(-153,-115,306,81,6,B)+R(-162,-121,324,20,4,D)
 case 'barre':return R(-141,-251,282,248,8,glass)+P('M-98 -100L7 -213M-80 -79L42 -215','none',stroke(white,15))+R(-108,-116,13,116,3,D)+R(95,-116,13,116,3,D)+R(-169,-127,338,22,7,L)
 case 'chemistry':return table()+F(5,i=>R(-112+49*i,-231,28,125,13,glass)+R(-109+49*i,-197+i*9,22,79-i*9,10,palette[i],N))+R(-124,-156,248,14,3,L)
 case 'knit':return R(-128,-141,256,127,28,L)+row('Yarn Yarn Yarn',-144,82,.98)+P('M-69 -138L-11 -252M-92 -136L-108 -247','none',stroke(M,9))+F(4,i=>R(-126,-111+24*i,252,11,5,B))
 case 'robot':return big('Robots',2.67)
 case 'hamper':return A(0,-95,1,E(0,-6,105,107,'none',stroke(M,15)))+row('Bread Apples Bottles',-136,72,1.15)+P('M-144 -124H144L116 -4H-116Z',L)+F(5,i=>R(-113+i*51,-113,23,105,2,B,N))+R(-151,-133,302,21,5,B)+R(-133,-74,266,16,5,M)
 case 'rail':return R(-162,-239,324,239,35,c)+R(-146,-213,292,146,22,glass)+F(2,i=>R(-134+i*141,-199,126,113,19,sky)+P('M-91 -101L-36 -155','none',stroke(Y,9)))+R(-165,-61,330,51,9,d)+button(-130,-37)+button(130,-37)
 case 'sailboat':return P('M-155 -68H162L109 -8H-107Z',Y)+P('M-144 -53H148L133 -36H-132Z',redPaint)+P('M-15 -68V-283','none',stroke(M,9))+P('M-24 -261L-132 -83H-24Z',c)+P('M-5 -230Q91 -181 123 -83H-5Z',Y)+P('M-10 -283L65 -264 -10 -244Z',redPaint)+F(4,i=>E(i*88-126,-5,57,9,'#a9eeeb',N))
 case 'surf':return F(3,i=>A((i-1)*76,-117,1,E(0,0,42,131,palette[i+1])+R(-5,-129,10,258,5,Y,N)+A(0,-37,1.55,daisy),i*14-14))
 case 'campfire':return glow(0,-107,149)+A(0,-39,1,R(-126,-19,252,38,18,M),14)+A(0,-40,1,R(-126,-19,252,38,18,B),-14)+P('M-39 -47Q-116 -84 -62 -176L-40 -138Q-36 -203 -4 -245Q6 -189 46 -141L65 -177Q111 -102 43 -47Z','#fc8152')+P('M-21 -48Q-59 -97 1 -150Q49 -94 19 -48Z',G)
 case 'ladderpool':return R(-152,-128,304,120,10,'#4ab6c2')+F(2,i=>P('M'+(-121+i*139)+' -103v-89a49 49 0 0 1 98 0V-8','none',stroke(D,16)))+F(3,i=>R(-22,-104+i*39,137,11,5,SILVER))
 case 'hoop':return R(-18,-201,36,201,3,D)+R(-141,-248,282,140,11,Y)+R(-57,-199,114,80,2,'none',stroke(redPaint,7))+F(6,i=>P('M'+(i*22-55)+' -119l'+(25-i*10)+' 80','none',stroke('#67768c',4)))+E(0,-119,65,16,'none',stroke(redPaint,9))+E(0,-39,34,8,'none',stroke(D,4))
 case 'net':return F(2,i=>R(-170+i*320,-172,20,172,3,D))+F(15,i=>P('M'+(i*21-142)+' -144v129','none',stroke(Y,4)))+F(6,i=>P('M-151 '+(-134+i*22)+'h302','none',stroke(Y,4)))+R(-164,-160,327,16,4,Y)
 case 'jet':return item('Planes',0,-123,2.77,index,54)+F(3,i=>E(-113+i*100,-15,43,13,white,N))
 case 'feeder':return R(-16,-126,32,126,4,M)+R(-68,-206,136,129,4,L)+E(0,-141,31,31,I)+P('M-99 -191L0 -262 99 -191Z',c)+R(-97,-94,194,16,4,B)+item('Feathers',61,-135,.8,1,16)
 case 'hearth':return R(-155,-208,310,209,6,'#ba7458')+R(-117,-168,234,167,42,I)+A(0,0,.62,fixture('campfire'))+top(-169,-229,338,24,L)
 case 'sub':return P('M-92 -110L-165 -160V-60Z',G)+R(-37,-224,30,85,11,G)+R(-38,-228,70,30,8,G)+R(-66,-193,137,72,19,G)+R(-142,-162,293,131,66,G)+F(3,i=>E(-67+70*i,-103,28,28,D)+E(-67+70*i,-103,21,21,glass))+P('M-62 -40L-49 -9H42L58 -40Z',D)
 case 'screen':return legs()+screen(-181,-243,362,202)+P('M-24 -199V-87L63 -143Z',Y)+F(7,i=>R(-144+i*46,-66,18,10,2,Y))
 case 'pinball':return R(-115,-238,230,233,12,c)+screen(-93,-216,186,154)+F(5,i=>item(i%2?'Stars':'Balls',-54+i*27,-159+i%2*53,.54,i))+R(-135,-56,270,37,8,L)+button(87,-39,redPaint)
 case 'chess':return F(5,i=>F(7,j=>R(-140+j*40,-223+i*40,40,40,0,(i+j)%2?M:Y)))+item('Crowns',0,-125,1.8)
 case 'pavilion':return R(-114,-190,25,190,3,redPaint)+R(89,-190,25,190,3,redPaint)+P('M-176 -211Q-98 -181 0 -265Q105 -181 176 -211L135 -172H-135Z',D)+F(3,i=>item('Lanterns',i*65-65,-130,.88,i))
 case 'throne':return R(-114,-235,228,214,44,G)+R(-93,-211,186,174,35,redPaint)+item('Crowns',0,-224,1.08)+F(2,i=>R(-149+246*i,-118,52,118,15,G))+R(-118,-86,236,64,16,'#bd5e65')
 case 'cauldron':return glow(0,-150,131)+P('M-106 -147Q-157 11 0 -8Q157 11 106 -147Z',D)+E(0,-147,112,35,I)+E(0,-144,98,24,'#8edba3')+F(6,i=>E(-67+i*27,-169-i%3*31,9+i*2,9+i*2,'#b7ed9f'))+A(0,-76,2,star)
 case 'treasure':return R(-127,-216,254,151,35,B)+R(-109,-199,218,122,26,M)+row('Coins Gems Crowns',-111,69,1.21)+R(-136,-104,272,99,10,L)+F(2,i=>R(-100+i*170,-104,30,99,3,M))+R(-23,-112,46,54,4,G)+button(0,-85,I)
 case 'telescope':return P('M-100 -8L0 -132 100 -8M0 -132V-9','none',stroke(M,17))+A(0,-165,1,R(-134,-17,244,34,5,G)+R(-71,-33,191,66,8,D)+R(94,-42,33,84,5,G)+E(125,0,16,39,glass),-24)+button(0,-133)
 case 'moon':return E(0,-127,118,118,'#e6e2d2')+F(6,i=>A(0,-127,1,E(0,-75,18+i%3*6,17+i%3*6,'#c7c4c6'),i*60))+item('Rockets',8,-127,1.33,1,23)
 case 'balloon':return P('M-57 -115L-30 -41H30L57 -115','none',stroke(M,6))+R(-42,-53,84,53,8,L)+E(0,-170,109,99,c)+E(0,-170,70,99,Y)+E(0,-170,30,99,d)+A(0,-160,1.8,star)
 case 'chandelier':return P('M0 -443V-55M-127 -163Q-123 -18 0 -91Q123 -18 127 -163M-68 -209Q-63 -85 0 -141Q63 -85 68 -209','none',stroke(G,10))+F(5,i=>A((i-2)*63,-181-i%2*42,1,glow(0,0,48)+E(0,0,14,24,Y)+R(-19,18,38,11,4,G)))+item('Gems',0,-44,.96,2)
 case 'clothes':case 'rack':case 'costume':return wardrobe()+row(key==='costume'?'Masks Crowns Fans':'Shirts Shirts Shirts',-161,80,1.17)+row('Shoes Shoes Shoes',-39,78,.75)
 case 'mannequin':return R(-10,-175,20,166,2,B)+R(-84,-23,168,21,7,L)+E(0,-226,27,27,B)+item('Shirts',0,-151,1.99,5)
 case 'plantation':case 'tree':case 'palm':return R(-27,-203,54,203,17,M)+(key==='palm'?A(0,-166,1.45,leaf(0,0,1)):E(0,-180,112,108,V)+E(-63,-151,68,67,'#91c679')+item('Apples',40,-143,.64))
 case 'chair':case 'seat':return legs()+R(-120,-208,240,153,39,c)+
  R(-102,-191,204,120,31,paint(c,'round'))+R(-127,-86,254,72,25,tint(c,-.2))+
  R(-103,-98,206,62,20,d)+F(2,i=>R(-141+i*226,-124,56,110,15,paint(c,'tube'))+E(-113+i*226,-117,28,15,c))
 case 'arcade':return R(-109,-252,218,248,14,c)+screen(-92,-204,184,96)+R(-133,-96,266,48,9,D)+button(75,-72)+button(37,-72,d)+item('Stars',0,-155,.62)
 case 'console':return table()+screen(-109,-247,218,127)+F(5,i=>R(-95+i*40,-92,25,12,2,palette[i]))
 case 'speaker':return frame(E(0,-79,61,61,D)+E(0,-79,34,34,I)+E(0,-178,31,31,D),M)
 case 'drawers':case 'vanity':return frame(F(3,i=>R(-112,-207+i*65,224,55,7,Y)+button(0,-179+i*65)),c)
 case 'basket':case 'hay':return F(4,i=>R(-124,-44-i*41,248,43,10,L)+P('M-95 '+(-26-i*41)+'h190','none',seam))+R(-80,-166,26,163,3,B)+R(52,-166,26,163,3,B)
 case 'bench':return legs()+R(-126,-154,252,62,7,B)+top(-145,-93,290,29,L)
 case 'mixer':return R(-77,-211,149,48,17,c)+R(37,-195,41,151,9,c)+R(-91,-45,182,32,13,c)+P('M-29 -162V-83','none',stroke(D,9))+item('Bowls',-29,-95,1.17)
 case 'scale':return table()+dial(0,-151,48)+R(-88,-216,176,19,5,SILVER)
 case 'parasol':return P('M0 -200V-5','none',stroke(M,10))+P('M-162 -137Q0 -345 162 -137Z',c)+P('M-67 -137Q0 -345 67 -137Z',Y)
 case 'lockers':return F(3,i=>A(-98+i*94,0,1,R(-45,-218,90,218,4,c)+R(-33,-136,12,30,4,D)+F(3,j=>R(-29,-198+j*13,57,6,2,D))))
 case 'guitar':return A(0,-112,1,E(0,50,64,57,B)+E(0,4,50,42,B)+R(-12,-130,24,144,5,M)+E(0,25,20,20,I)+P('M0 -115V62','none',stroke(Y,4)),18)
 case 'coral':return F(4,i=>A((i-2)*37,-6,1,P('M0 0V-156M0 -48Q-48 -48 -42 -117M0 -83Q31 -83 33 -126','none','stroke-linecap="round" '+stroke(palette[i],20)),i*18-27))
 case 'fence':return R(-155,-98,310,34,3,B)+F(5,i=>R(-139+i*58,-139,38,139,14,L))
 case 'tires':return wheel(-42,-84,83)+wheel(68,-58,54)
 case 'luggage':return R(-35,-238,70,87,9,D)+R(-110,-174,220,157,24,c)+F(2,i=>R(-76+i*122,-174,28,158,3,Y)+wheel(-73+i*150,-16,16))
 case 'buoy':case 'float':return E(0,-114,109,109,redPaint)+E(0,-114,71,71,sky)+F(4,i=>A(0,-114,1,R(-19,-108,38,37,3,Y),90*i))
 case 'cave':return P('M-149 0L-91 -159 -28 -246 71 -214 144 -8Z','#766775')+E(0,-76,73,74,D)+item('Gems',82,-53,1.05,3)
 case 'tower':return R(-82,-194,164,188,11,Y)+P('M-111 -188L0 -290 111 -188Z',d)+R(-26,-137,52,79,20,sky)
 case 'piano':return frame(F(12,i=>R(-120+i*20,-116,20,72,2,Y))+F(11,i=>i%4?R(-107+i*20,-116,14,38,1,I):''),D)+item('Notes',0,-168,.93)
 case 'rainbow':return F(5,i=>P('M'+(-125+i*22)+' -21A'+(125-i*22)+' '+(125-i*22)+' 0 0 1 '+(125-i*22)+' -21','none',stroke(palette[i],24)))
 case 'microscope':return P('M-51 -19Q138 -65 21 -167','none',stroke(D,32))+R(-103,-40,206,27,6,c)+R(-78,-106,104,17,5,D)+A(-25,-174,1,R(-22,-76,44,138,4,D)+R(-31,-66,62,66,4,c),-31)
 case 'banner':return P('M-93 -251H93V-66L0 -8 -93 -66Z',c)+item('Crowns',0,-148,1.65)
 case 'rover':return fixture('auto')+item('Robots',0,-217,.86)
 case 'kite':return P('M0 -54Q-61 -38 -28 -5')+P('M0 -231L92 -147 0 -54 -92 -147Z',c)+P('M0 -54V-231L92 -147H-92Z',d)
 case 'skis':return F(2,i=>A(i*56-28,-118,1,R(-18,-129,36,250,18,c)+R(-20,-14,40,42,4,D),i*29-15))
 case 'pins':case 'charts':case 'photos':return frame(row(key==='charts'?'Stars Maps Moons':'Photos Letters Photos',-146,75,.82)+row('Photos Photos',-62,93,.83),B)
 case 'scoreboard':case 'sign':return legs()+screen(-132,-233,264,151)+row(key==='sign'?'Planes Tickets':'Rackets Balls',-160,101,1)
 case 'pumpkins':return F(3,i=>A(i*79-79,-52-i%2*48,1,R(-11,-89,22,53,6,V)+E(0,0,68,55,'#f59643')+E(0,0,35,55,'#ffb255')))
 case 'binocular':return P('M-71 0L0 -142 77 0M0 -142V-5','none',stroke(M,14))+R(-95,-187,190,57,15,D)+F(2,i=>E(110*i-55,-178,54,54,D)+E(110*i-55,-178,41,41,sky)+E(110*i-68,-193,12,10,Y,N))
 case 'lantern':return big('Lanterns')
 case 'popcorn':return R(-111,-200,222,193,7,glass)+F(33,i=>E(i%11*18-90,-70-Math.floor(i/11)*25-i%4*7,16,16,i%2?Y:G))+R(-127,-70,254,64,5,redPaint)+button(94,-38)+A(0,-23,.82,curtain())
 case 'bouquets':return trio('Flowers')+R(-124,-48,248,48,10,c)
 default:throw Error('Missing fixture '+key)
 }
}
// The same zones position the artwork and the interactive pile.
const zones=surfaces(layout,camera.board)
const {narrow}=camera.board
const heroX=720+(1-narrow)*1440*[-.211,.211,-.193,.193][index%4]
const prop=(key,x,y,sz)=>{
 const box=({fridge:[-87,-258,174,257,c],washer:[-128,-225,256,217,Y],cooker:[-128,-225,256,217,L],oven:[-128,-225,256,217,L],
  freezer:[-128,-225,256,217,glass],drawers:[-128,-225,256,217,c],vanity:[-128,-225,256,217,c],speaker:[-128,-225,256,217,M],
  piano:[-128,-225,256,217,D],lockers:[-143,-218,278,218,c],arcade:[-109,-252,218,248,c],pinball:[-115,-238,230,233,c]})[key]
 const direction=x<720?1:-1
 const volume=box?carcass(...box,direction*43):''
 const front=fixture(key,direction)
 const art=volume?g('skewY('+(direction*4)+')',volume+front):front
 return A(x,y,1,shadow(0,0,sz*133)+A(0,0,sz,art))
}
if(view==='space')bg+=F(16,i=>E(i*197%W,base+65+i*173%(H-base),49,16,'#766683','opacity=".6"'))
if(['sea','ocean','reef'].includes(view))bg+=F(90,i=>E(i*127%W,base+25+i*137%(H-base),i%4+3,2,'#d99d62',N))
if(view==='cloud')bg+=F(17,i=>E(i*111%W,H-10-i%4*20,129,87,white,N))
bg=g('translate('+(-padX)+' '+(-padY)+')',bg)
if(!outside){
 bg+=E(720,795,688,386,c)+E(720,795,659,354,'none',stroke(Y,7))+
  E(720,795,644,341,'none',stroke(Y,3)+' stroke-dasharray="14 12"')
}
if(hero==='chandelier')bg+=P('M'+heroX+' -'+(padY+140)+'V-80','none',stroke(G,10))
if(padY>0){
 if(night||view==='dusk'){
  bg+=P('M-80 -406Q720 -49 1520 -406','none',stroke(I,6))
  bg+=F(15,i=>{
   const x=(i-7)*100,y=-227.5-178.5*(x/800)**2
   return A(x+720,y,1,P('M0 0v30','none',stroke(I,5))+glow(0,40,67)+E(0,40,12,17,i%3?Y:G))
  })
 }else if(!outside){
  bg+=F(2,i=>A(i?1225:215,-175-i*93,1,
   P('M0 -'+(padY+100)+'V0','none',stroke(I,8))+glow(0,63,149)+E(0,65,41,38,Y)+
   P('M-97 65Q-72 -12 0 -12Q72 -12 97 65Z',paint(c,'round'))+R(-101,61,202,15,7,L)))
 }
}
bg+=prop(left,137+310*narrow,399,1.04-.43*narrow)+prop(right,1303-310*narrow,412,1.04-.43*narrow)+prop(hero,heroX,hero==='chandelier'?343:393,1.06-.22*narrow)
function surface(z,i){
 const {x,y,w,h,kind}=z
 const round=kind==='round',floor=['mat','floor','court','cloud','boardwalk','stage'].includes(layout)
 const depth=floor?10:kind==='bin'?57:28
 const edge=floor?c:layout==='bench'?D:M
 const color=({floor:d,mat:'#ffebbf',court:'#86cbae',boardwalk:'#e0a977',stage:'#d9a271',cloud:Y,bench:'#abc8cc',vanity:'#ffeccf',island:wall,bins:L,tiers:wall,counter:'#efc88b',steps:wall})[layout]||[wall,'#ffdea6','#f5c993'][index%3]
 const radius=kind==='bin'?23:layout==='curve'?h*.42:kind==='shelf'?12:45
 const shape=(offset,inset,fill,attr='')=>round?E(0,offset,w/2-inset,h/2-inset,fill,attr):R(-w/2+inset,offset-h/2+inset,w-2*inset,h-2*inset,Math.max(3,radius-inset),fill,attr)
 let furniture=shape(depth+22,0,'#614133',soft)+shape(depth+9,0,'#522438','opacity=".12" stroke="none"')
 if(!floor){
  if(round)furniture+=E(0,h/2+92,w*.19,36,M)+R(-48,h/2-40,96,132,15,B)
  else if(['counter','island','tiers','steps','bench','vanity','bins'].includes(layout)){
   furniture+=R(-w/2+11,0,w-22,h/2+176,9,c)+F(3,j=>R(-w/2+23+j*(w-46)/3,h/2+43,(w-46)/3-6,104,11,d)+button(-w/2+20+(j+.5)*(w-46)/3,h/2+66))
  }else furniture+=F(2,j=>R((j-.5)*(layout==='curve'?w*.55:w-133)-29,h/2-61,58,224,10,B)+R((j-.5)*(layout==='curve'?w*.55:w-133)-28,h/2+24,15,137,5,M,N))
 }
 furniture+=shape(depth,0,edge)
 if(!floor)furniture+=shape(depth*.61,0,tint(edge,.23))+shape(depth*.4,0,edge)
 furniture+=shape(0,0,paint(color,'floor'))
 if(kind==='bin')furniture+=shape(0,18,'#b36333')+shape(9,29,paint('#ffda8b','floor'))
 if(layout==='boardwalk'||layout==='stage')furniture+=F(6,j=>A(0,-h/2+(j+1)*h/7,1,
  P('M'+(-w/2+35)+' 0h'+(w-70),'none','opacity=".33"')+P('M'+(-w/2+35)+' 4h'+(w-70),'none',edgeLight)+
  P('M'+((j%3-1)*w*.23)+' 0v'+h/7,'none','opacity=".27"')))
 if(layout==='mat')furniture+=F(9,j=>R(-w/2+32+j*(w-78)/9,-h/2+14,21,h-28,2,c,'opacity=".32" stroke="none"'))+F(7,j=>R(-w/2+14,-h/2+21+j*(h-62)/7,w-28,22,2,c,'opacity=".28" stroke="none"'))
 if(layout==='court')furniture+=P('M0 '+(-h/2+30)+'v'+(h-60)+'M'+(-w/2+30)+' 0h'+(w-60),'none',stroke(Y,8))+E(0,0,93,93,'none',stroke(Y,8))
 if(layout==='floor')furniture+=F(12,j=>A((j-5.5)*(w-112)/12,-h/2+34,1.3,star)+A((j-5.5)*(w-112)/12,h/2-34,1.3,star))
 if(layout==='bench')furniture+=F(4,j=>E((j%2-.5)*(w-70),(Math.floor(j/2)-.5)*(h-70),10,10,D))
 if(round)furniture+=shape(0,27,'none',stroke(c,5)+' stroke-dasharray="4 14"')+shape(0,39,'none',stroke(c,2))
 if(['counter','split','corner','island','vanity','steps','tiers'].includes(layout)){
  furniture+=F(18,j=>R(-w*.39+(j*139+index*71)%(w*.68),-h*.36+(j*61)%(h*.72),w*(.04+j%4*.018),3,1,M,'stroke="none" opacity=".14"'))
  furniture+=shape(0,23,'none',stroke(M,2)+' opacity=".36"')
 }
 if(hero==='easel')furniture+=F(12,j=>A((j%2-.5)*(w-178-j*6),j*27-155,1,E(0,0,19,14,palette[j%7],N)+E(19,-17,6,6,palette[j%7],N),j*31))
 if(hero==='sewing'||hero==='saw')furniture+=F(Math.floor((w-94)/12),j=>R(-w/2+49+j*12,h/2-39,2,j%5?10:21,1,M,N))
 if(hero==='moon'||hero==='robot')furniture+=F(2,j=>A((j-.5)*(w-180),0,1,P('M-50 -111H-9L36 -65V120','none',stroke(D,7))+E(-50,-111,10,10,G)+E(36,120,10,10,G),180*j))
 if(!floor&&kind!=='bin')furniture+=shape(0,6,'none',stroke(white,7)+' opacity=".42"')
 furniture+=shape(0,12,'none',stroke(floor?Y:'#ffffff',4)+' opacity=".65"')
 return g('translate('+x+' '+y+') rotate('+z.tilt+')',furniture)
}
bg+=zones.map(surface).join('')
// Foreground details occupy the additional floor visible on tall screens.
if(camera.upper+camera.height>1320&&!narrow){
 if(view==='space'||view==='cloud'||view==='snow'){
  bg+=F(6,i=>E(i*320,1440+i%3*110,274,127,view==='space'?D:white,N))
 }else if(view==='reef'){
  bg+=prop('coral',135,1550,2.1)+prop('coral',1180,1660,2.4)
 }else if(outside&&view!=='night'){
  bg+=leaf(0,1480,3.8)+leaf(1280,1680,4.7)+leaf(960,1750,2.9)
 }else{
  bg+=prop('plant',154,1530,1.88)+prop('chair',1160,1590,1.85)
 }
}
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+camera.box+'" stroke="#79482f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">'+lightDrawing(bg)+'</svg>'
}

function surfaces(layout,board){
 const z=(x,y,w,h,kind='desk',tilt=0)=>({x,y,w,h,kind,tilt})
 if(board){
  const {width:w,height:h}=board
  const zones=surfaces(layout)
  const stack=w<1050||layout==='steps'||layout==='tiers'
  const n=zones.length,gap=44
  return zones.map(({kind,tilt},i)=>{
   const width=stack?w:(w-gap*(n-1))/n,height=stack?(h-gap*(n-1))/n:h
   const x=stack?720:720+(i-(n-1)/2)*(width+gap)
   const y=383+height/2+(stack?i*(height+gap):0)
   return z(x,y,width,height,kind,tilt*.45)
  })
 }
 const twin=(k)=>[z(406,537,593,405,k,-4),z(1034,557,598,414,k,4)]
 switch(layout){
 case 'split':return twin('desk')
 case 'pods':return twin('round')
 case 'bins':return [z(327,538,374,418,'bin'),z(720,504,374,418,'bin'),z(1113,538,374,418,'bin')]
 case 'steps':case 'tiers':return [z(layout==='steps'?653:720,383,939,203,'shelf'),z(layout==='steps'?785:720,643,1100,222,'shelf')]
 case 'corner':return [z(426,492,557,468),z(984,581,534,376)]
 case 'round':case 'oval':case 'cloud':return [z(720,533,layout==='round'?995:1240,544,'round')]
 case 'floor':case 'mat':case 'court':return [z(720,568,1090,442,'desk',layout==='court'?0:4)]
 case 'vanity':case 'curve':return [z(720,557,1180,444)]
 case 'boardwalk':case 'stage':return [z(720,561,1620,428)]
 case 'island':return [z(720,545,1070,436,'desk',-4)]
 default:return [z(720,540,1146,457)]
 }
}
function placement(spec,p,board){
 const zones=surfaces(spec.layout,board),z=zones[p.zone%zones.length]
 // Keep the jitter from pushing edge items off the furniture.
 const bound=n=>Math.max(-1,Math.min(1,2*n))
 const vertical=zones.length===1&&z.h>z.w
 const x0=bound(vertical?p.row:p.u),y0=bound(vertical?p.u:p.row)
 const round=z.kind==='round',width=z.w
 let x=x0*(width*.5-104),y=y0*(z.h*.5-82)
 if(z.h<280)y=y0*z.h*.236
 if(z.w<400)x=x0*z.w*.26
 if(round){x*=Math.sqrt(1-Math.min(.71,.48*y0*y0));y*=Math.sqrt(1-Math.min(.71,.48*x0*x0))}
 const theta=z.tilt*Math.PI/180
 const px=z.x+x*Math.cos(theta)-y*Math.sin(theta)
 const py=z.y+x*Math.sin(theta)+y*Math.cos(theta)
 return [Math.max(720-board.width/2+85,Math.min(720+board.width/2-85,px)),Math.min(383+board.height-89,py)]
}
