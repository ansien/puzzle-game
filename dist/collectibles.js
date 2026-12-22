// All tokens share a square view box. Rigid items only rotate in the scene.
const extraArt=(()=>{
const R=rect,E=oval,P=path,A=at,W=white,G=gold,B=bare,H='#92bd6b',T='#c58551',S='#c3d5de',D='#4a5669',red='#f07356'
// The depth vector is shared by the lid, side face and any wrapping.
const box=(x,y,w,h,dx,dy,color)=>{
 const X=x+w,Y=y+h
 return P('M'+x+' '+y+'l'+dx+' '+(-dy)+'h'+w+'l'+(-dx)+' '+dy+'Z',tint(color,.32))+
  P('M'+X+' '+y+'l'+dx+' '+(-dy)+'v'+h+'l'+(-dx)+' '+dy+'Z',tint(color,-.34))+
  R(x,y,w,h,3,color)+P('M'+(x+3)+' '+(Y-5)+'V'+(y+3)+'h'+(w-6),'none',edgeLight)
}
const ring=(r,c,w=5)=>E(50,50,r,r,'none','stroke="'+c+'" stroke-width="'+w+'"')
const mirror=f=>f+g('translate(100 0) scale(-1 1)',f)
const label=(c,m)=>R(25,41,50,31,5,c)+A(50,56,.86,m)
const jar=(c,m)=>P('M25 21Q19 27 19 36V78Q19 94 50 94Q81 94 81 78V36Q81 27 75 21Z',paint('#cbe8ea','tube'))+
 P('M23 35H77V78Q77 90 50 90Q23 90 23 78Z',paint(c,'tube'),B)+E(50,36,27,6,c,fine)+
 P('M23 45Q50 51 77 45V74Q50 82 23 74Z',paint(W,'tube'),fine)+A(50,61,.87,m)+
 R(19,12,62,15,4,paint(T,'tube'))+E(50,12,30,6,'#edb75d')+P('M28 34v31M28 71v5','none',edgeLight)
const flower=(c)=>repeat(8,i=>A(0,0,1,E(0,-17,9,15,c),45*i))+E(0,0,10,10,G)
const bottle=(c,m)=>P('M37 18H63V33Q79 39 79 53V84Q79 92 70 92H30Q21 92 21 84V53Q21 39 37 33Z',paint(c,'tube'))+R(34,7,32,14,4,D)+R(27,52,46,26,4,W)+A(50,65,.72,m)+P('M30 48Q30 42 39 39','none','stroke="white" stroke-width="4"')
const ribbon=c=>mirror(
 P('M50 47L35 51Q32 61 10 76L26 75L30 88Q46 75 50 53Z',c)+
 P('M45 42Q9 2 7 28L10 58Q12 72 46 53Z',paint(c,'round'))+
 P('M43 47Q19 37 11 55Q13 68 45 52Z',tint(c,-.44),fine)+
 P('M44 47Q21 39 15 54Q31 50 43 51Z',c,bare)+
 P('M12 33Q10 15 29 30','none',edgeLight)+P('M25 35L44 46M30 73L39 61','none',crease)
)+R(38,34,24,24,8,paint(c,'tube'))+P('M44 39L43 52','none',edgeLight)
function shirt(c,m){
 return P('M32 13Q49 8 66 13L78 18Q88 23 96 37L85 52L74 46Q71 62 77 84Q52 94 23 85Q27 64 25 46L15 52L4 36Q16 18 32 13Z',c)+
  P('M24 28Q31 36 29 52L36 45L30 61L34 82L24 84Q28 62 25 45L15 51L9 43Q24 42 24 28ZM74 27L72 42L94 36L85 51L74 45Q71 60 76 83L62 85L68 76L61 70L70 72L65 50L60 42L69 48Z',recess,shadowInk)+
  P('M32 13Q50 7 66 13Q51 40 32 13Z',tint(c,-.55))+
  P('M32 12Q49 33 66 12L70 14Q50 43 28 14Z',tint(c,.22),fine)+
  P('M6 34L17 49M92 33L82 49M25 79Q50 87 75 78','none',seam)+
  P('M34 70L31 76Q44 72 54 78M16 28L24 22M72 21L81 26','none',edgeLight)+
  P('M27 27L34 37M65 39L71 28M35 69L48 71','none',crease)+A(49,51,1.08,m)
}
const scoop=(c,x,y)=>E(x,y,21,21,c)+E(x-6,y-9,6,3,W,B)
return {
 Apples:(c,d,m,v)=>P('M50 29C1 6 6 95 43 88Q50 85 57 88C94 95 99 6 50 29Z',paint([red,H,G][v%3],'round'))+P('M50 31Q51 16 42 9','none','stroke-width="5"')+P('M50 22Q51 3 77 9Q69 26 50 22Z',H)+E(30,40,6,8,'#fff6bd',B),
 Bread:()=>P('M18 45Q7 42 8 28C9 -1 91 -1 92 28Q93 42 82 45V82Q82 91 73 91H27Q18 91 18 82Z',T)+P('M24 39C-17 5 117 5 76 39V82H24Z','#ffdf9a',fine)+E(43,58,4,4,'#eeb574',B)+E(62,34,6,5,'#eeb574',B),
 Jam:(c,d,m,v)=>jar([red,'#b684be','#ffaa44'][v%3],daisy)+P('M19 11H81L87 29Q81 35 75 29Q68 35 61 29Q54 35 47 29Q40 35 33 29Q26 35 19 29L13 28Z',c)+P('M18 19H82'),
 Milk:(c,d,m)=>P('M18 29L32 10L64 6L83 24V84L62 94L18 86Z',W)+
 P('M62 36L83 24V84L62 94Z',tint(W,-.23))+P('M18 29L34 13L73 18L62 36Z',c)+
 P('M18 38L62 45L83 34V72L62 83L18 75Z',c,B)+P('M62 45L83 34V72L62 83Z',recess,shadowInk)+
 P('M32 6L73 11V19L32 14Z',W)+P('M39 45Q16 66 39 72Q60 72 39 45Z',W)+P('M66 48L78 41M66 53L78 46','none',fine),
 Tea:(c,d,m)=>P('M20 86V37L32 20H61L73 37V86Z','#fff2c3')+P('M20 39H73M28 80H65','none',seam)+P('M46 26Q57 -9 83 20V43')+R(72,35,22,25,4,c)+P('M33 53Q63 43 57 71Q36 75 33 53Z',H)+P('M34 54L59 73','none',fine),
 Cookies:(c,d,m,v)=>E(50,52,41,40,'#b57946')+E(50,48,41,40,'#f4c27b')+repeat(8,i=>A(50,48,1,E(0,-27+i%3*7,4,4,i%2?'#724533':c,fine),i*45))+E(50,48,6,6,'#744331'),
 Cakes:(c,d)=>P('M17 49H83L73 89H27Z',paint(d,'tube'))+repeat(4,i=>P('M'+(33+i*11)+' 59v24','none',fine))+P('M19 54C-2 53 13 32 25 32Q18 21 42 20L52 7Q75 18 69 29Q91 32 85 41Q99 59 65 54Q40 60 19 54Z',paint(c,'round'))+P('M26 32Q52 39 69 29M17 43Q46 51 84 41','none',fine)+E(52,12,8,8,red),
 Carrots:()=>P('M43 32Q12 4 33 7L45 23Q50 -17 55 23Q89 -5 61 33Z',H)+P('M26 40C21 19 79 19 74 40L54 91Q50 99 45 90Z','#ff9747')+P('M27 43H43M69 56H57M39 71H49'),
 Bowls:(c,d,m)=>P('M8 36Q10 77 50 80Q90 77 92 36Z',paint(c,'tube'))+R(32,76,36,7,3,c)+E(50,36,42,15,W)+E(50,36,34,10,d)+P('M17 51Q20 61 26 65','none',edgeLight)+A(50,63,.7,m),
 Bottles:(c,d,m)=>bottle(c,m),
 Bows:ribbon,
 Shirts:(c,d,m)=>shirt(c,m),
 Shoes:(c,d,m)=>P('M7 68Q8 56 33 50L54 26Q73 43 88 30L93 71 8 73Z',paint(c,'tube'))+P('M55 27Q71 22 87 30Q76 40 55 27Z',D)+P('M9 63Q24 49 40 67Z',W,fine)+R(6,66,88,13,5,W)+P('M13 74H85','none',crease)+P('M38 44L51 53M44 38L57 47M50 32L63 41','none','stroke="#fff8d8" stroke-width="4"')+A(75,51,.7,star),
 Towels:(c,d,m)=>R(9,24,80,61,8,tint(c,-.27))+R(13,22,80,60,8,c)+R(7,15,80,60,8,c)+P('M12 46V27Q12 20 19 20H39','none',edgeLight)+R(8,52,78,10,0,W,B)+P('M15 68H83M15 22H83','none',seam)+A(50,36,.87,m),
 Soap:(c,d,m)=>R(8,31,80,50,21,d)+R(8,23,80,50,21,paint(c,'round'))+R(16,30,64,36,14,'none',fine)+P('M15 43Q16 30 30 29','none',edgeLight)+A(48,48,1.16,daisy)+E(77,20,11,11,'#dcf7ff')+E(59,12,6,6,W),
 Brushes:(c,d)=>R(40,42,20,53,9,c)+R(20,6,60,60,23,c)+R(26,12,48,47,19,W)+repeat(12,i=>E(34+i%4*10,24+Math.floor(i/4)*11,2,3,d,fine)),
 Perfume:(c,d,m)=>R(34,9,32,19,6,d)+R(38,27,24,12,2,G)+R(15,35,70,55,14,'#dcf3fa')+R(20,44,60,41,10,paint(c,'tube'),B)+label(W,m)+P('M25 42H44','none','stroke="white" stroke-width="4"'),
 Candles:(c,d,m)=>P('M50 4C29 32 68 42 57 17Z',G)+P('M22 39V83Q50 99 78 83V39Z',paint(c,'tube'))+E(50,39,28,8,W)+P('M50 29V39')+A(50,66,1,m),
 Trucks:(c,d,m)=>box(6,23,54,44,10,8,c)+P('M60 36H81L94 55V68H60Z',d)+P('M66 41H78L86 54H66Z','#d4edf3')+P('M62 58H91M65 61h5M9 62H52','none',edgeLight)+A(33,45,1,m)+mirror(E(25,70,12,12,D)+E(25,70,6,6,S)),
 Blocks:(c,d,m)=>box(5,55,39,37,11,9,c)+box(44,55,39,37,11,9,d)+box(26,17,39,37,11,9,G)+
  A(46,36,.78,m)+E(25,74,10,10,W)+P('M54 83L64 63 76 83Z',W),
 Ducks:()=>P('M31 49C4 7 70 -6 66 37Q64 48 58 50L88 43Q94 91 39 87Q-2 82 17 54Z',paint(G,'round'))+P('M25 29Q-7 32 16 44L30 41Z',red)+E(36,26,3,4,ink)+P('M41 62Q51 54 73 58Q50 86 41 62Z','#ffe79b'),
 Bones:(c)=>P('M23 39C1 38 6 13 21 19Q35 21 32 36H68C64 8 99 16 91 34Q90 39 84 44C109 62 77 86 68 56H32C34 87 -5 65 14 48Z',W)+R(39,36,22,20,3,c),
 Fish:(c,d)=>P('M72 46L92 28V73L72 55Q36 96 6 50Q33 6 72 46Z',paint(c,'round'))+P('M35 29Q20 49 35 71M46 40L63 49 46 58Z',d)+E(21,47,4,4,ink),
 Yarn:(c)=>E(50,50,39,39,c)+P('M16 31Q47 27 80 74M13 40Q44 35 73 80M12 50Q37 44 66 84M28 18Q71 9 88 49M21 25Q59 14 88 60M25 79Q27 59 43 55M40 89Q41 71 56 67M74 81Q90 95 94 79'),
 Spools:c=>R(22,13,56,75,5,T)+E(50,13,28,7,T)+E(50,13,9,3,ink)+R(17,21,66,58,9,paint(c,'tube'))+repeat(7,i=>P('M20 '+(28+7*i)+'q30 6 60 0','none',fine))+P('M20 61Q3 75 26 89'),
 Scissors:c=>P('M28 9L63 66 52 70Q28 44 28 9Z',S)+P('M72 9L37 66 48 70Q72 44 72 9Z',S)+E(50,51,4,4,G)+mirror(E(32,75,15,16,c)+E(32,75,9,10,W)),
 Paint:(c,d)=>P('M52 10C-2 1 -11 86 41 91Q60 92 57 70Q51 53 79 57Q112 41 76 18Z','#e7ac75')+E(40,65,8,10,W)+[red,G,H,c,d].map((col,i)=>E(...[[16,49],[25,29],[46,21],[65,27],[79,41]][i],7,7,col,fine)).join(''),
 Tubes:c=>P('M19 9H81L65 77H35Z',W)+P('M23 24H77L69 60H31Z',c)+R(17,8,66,10,1,S)+R(36,77,28,16,3,D)+A(50,41,.93,daisy),
 Records:c=>E(50,50,43,43,D)+[26,31,36].map(r=>ring(r,'#687692',1)).join('')+E(50,50,19,19,c)+E(50,50,5,5,W)+P('M17 30L31 40M21 24L34 36','none','stroke="#99b4ca" stroke-width="3"'),
 Tapes:c=>R(5,20,90,60,6,c)+R(12,27,76,37,5,W)+R(21,36,58,20,10,D)+mirror(E(32,46,7,7,W)+E(32,46,2,2,D))+P('M19 79L25 68H75L81 79Z',S),
 Dice:(c,d,m,v)=>box(10,26,63,64,17,15,c)+
  [[25,40],[58,74],[25,74],[58,40],[41,57]].slice(0,2+v%4).map(([x,y])=>E(x,y,6,6,W)).join('')+
  E(50,18,6,3,W,fine)+repeat(3,i=>E(82,30+i*18,3.8,5.6,W,fine)),
 Cards:(c,d,m,v)=>R(19,8,62,84,6,W)+A(50,50,1.52,v%2?star:cat)+mirror(E(29,18,4,4,c))+P('M28 81H72','none',fine),
 Tickets:(c,d,m)=>P('M5 22H95V40Q76 50 95 60V78H5V60Q24 50 5 40Z',c)+P('M67 23V77','none',seam)+A(40,50,1.49,star),
 Gifts:(c,d)=>box(12,44,61,46,15,10,c)+box(8,33,69,15,15,10,c)+
  R(13,49,59,5,0,recess,shadowInk)+P('M36 33L51 23H65L50 33V90H36Z',paint(d,'tube'))+
  P('M77 48L92 38M36 48H50','none',fine)+A(48,26,.55,g('translate(-50 -50)',ribbon(d))),
 Balloons:(c,d,m)=>P('M50 71Q33 79 49 85T50 98')+P('M41 77L50 62 59 77Z',c)+E(50,37,31,33,c)+E(34,23,6,8,W,B)+A(53,42,1,m),
 Hammers:(c)=>R(41,22,18,71,6,T)+R(41,54,18,39,5,c)+P('M8 12H65Q87 12 93 37L66 29H8Z',D)+R(7,9,15,26,2,S),
 Bolts:()=>P('M37 29H63V81L50 91 37 81Z',S)+repeat(6,i=>P('M36 '+(42+i*7)+'l28 -6'))+R(19,12,62,23,5,'#acbac9')+R(38,12,24,23,1,S),
 Wrenches:(c)=>P('M39 43C15 26 30 9 41 8V28H59V8C74 11 80 34 61 43V78Q50 103 39 78Z',S)+R(44,42,12,24,6,c)+E(50,77,6,6,W),
 Flowers:(c)=>P('M50 32V93','none','stroke-width="5" stroke="#508256"')+P('M50 87Q24 87 18 63Q45 63 50 87M50 75Q73 75 82 53Q59 53 50 75',H)+A(50,34,.97,flower(c)),
 Seeds:c=>R(18,9,64,82,3,'#f3d9a4')+R(18,10,64,15,2,c)+P('M18 82H82','none',seam)+P('M50 72V53Q45 35 28 40Q30 56 50 54Q72 55 74 34Q50 34 50 55Z',H)+E(41,71,7,5,T),
 Cans:c=>P('M73 40C99 13 109 76 72 69','none','stroke-width="7"')+
  P('M29 60L8 30 8 45 34 77Z',c)+P('M27 34H75V78Q51 90 27 78Z',paint(c,'tube'))+
  E(51,34,24,7,c)+E(51,34,18,4,D)+P('M31 34C31 0 71 0 71 34','none','stroke-width="6"')+
  A(51,59,1,daisy)+A(10,33,1,E(0,0,9,4,c),-42),
 Shovels:c=>R(43,27,14,47,3,T)+R(31,7,38,26,10,c)+R(38,13,24,12,4,W)+P('M26 56H74Q73 84 50 95Q25 84 26 56Z',S)+P('M50 56V79'),
 Leaves:(c,d,m,v)=>P('M14 82Q4 19 88 8Q79 94 14 82Z',[H,'#5cbca1','#e6ac50'][v%3])+P('M8 92L72 28M28 72V42M43 55V31M28 72H51M45 54H68'),
 Shells:c=>P('M39 80Q-4 58 13 37Q8 23 30 23Q37 6 50 15Q64 6 70 23Q92 23 87 37Q104 58 61 80L64 88H36Z',c)+P('M13 37L41 76M30 23L45 75M50 15V75M70 23L55 75M87 37L59 76M36 80Q50 72 64 80','none',fine),
 Gems:c=>P('M5 38L26 14H74L95 38 50 89Z',c)+
  P('M5 38L26 14 33 38ZM33 38L50 14 67 38Z',tint(c,.57),B)+
  P('M67 38H95L50 89ZM26 14L33 38L50 14Z',tint(c,-.34),B)+
  P('M33 38H67L50 89Z',tint(c,.21),B)+P('M5 38H95M26 14L33 38 50 89 67 38 74 14M33 38L50 14 67 38','none',fine)+
  A(25,31,.64,P('M0 -14L3 -3L13 0L3 3L0 14L-3 3L-13 0L-3 -3Z',W,B)),
 Stars:()=>g('',A(52,52,3.3,star)+A(50,46,3.3,star),'stroke-width=".66"')+P('M20 39L40 36L49 16','none',edgeLight)+P('M38 43V49M62 43V49M46 54Q50 60 54 54','none','stroke-width="3"'),
 Moons:()=>P('M74 8C1 -6 -16 97 64 91Q85 86 91 72Q24 70 74 8Z',G)+A(73,40,1.1,star)+E(29,38,6,6,'#efac52',B),
 Rockets:(c,d)=>P('M35 61L16 77V55L33 41M65 61L84 77V55L67 41',c)+P('M41 63Q28 80 50 96Q72 80 59 63Z',G)+P('M50 5Q19 27 35 71H65Q81 27 50 5Z',paint(W,'tube'))+P('M50 5Q39 14 35 25H65Q61 14 50 5Z',c)+E(50,43,11,11,d)+R(36,67,28,8,2,D),
 Maps:(c)=>P('M6 22L36 12 65 23 94 12V79L65 89 36 78 6 89Z',W)+P('M7 56L36 38 65 54 93 31V49L65 69 36 54 7 76Z','#8fcfc6',B)+P('M36 12V78M65 23V89M15 39L78 62','none',seam)+P('M71 56L84 69M71 69L84 56','none','stroke="#bf5044" stroke-width="4"'),
 Compasses:c=>E(50,12,9,9,G)+E(50,55,39,39,G)+E(50,55,32,32,W)+P('M50 26V33M50 77V84M21 55H28M72 55H79')+P('M31 74L44 49 69 36 56 61Z',c)+P('M44 49L69 36 56 61Z',red),
 Lanterns:c=>P('M25 42C12 -5 88 -5 75 42','none','stroke-width="4"')+R(26,35,48,47,11,'#ffecac')+P('M38 72Q31 54 50 45Q69 61 60 72Z',G)+R(19,74,62,15,4,c)+P('M16 38L39 20H61L84 38Z',c)+P('M22 38L27 74M78 38L73 74'),
 Coins:(c,d,m)=>E(50,55,39,39,T)+E(50,49,39,39,G)+E(50,49,32,32,'#ffe79b')+A(50,48,1.8,star),
 Crowns:c=>P('M7 26L30 47 50 15 70 47 93 26 80 79H20Z',G)+R(18,68,64,15,4,G)+E(50,54,10,10,c)+E(7,26,5,5,c)+E(93,26,5,5,c)+E(50,15,5,5,c),
 Flasks:c=>P('M38 18V40L12 78Q8 89 21 89H79Q92 88 88 78L62 40V18Z','#e7f8ff')+P('M30 57Q45 50 70 57L85 81Q85 86 77 86H23Q15 86 15 81Z',c,B)+R(32,10,36,11,4,S)+E(41,72,5,5,W,B)+E(59,63,3,3,W,B),
 Feathers:c=>P('M21 79Q17 22 87 7L77 43 60 50 72 52Q57 81 21 79Z',c)+P('M9 92L70 27M30 71L33 46M30 71L53 64'),
 Treats:(c,d,m)=>mirror(P('M33 41L7 24 11 49 7 76 33 60Z',d))+E(50,50,27,27,c)+A(50,50,1,m),
 Cones:(c,d)=>P('M25 45L50 95 75 45Z','#e9b46b')+P('M35 60L56 80M44 49L64 69M36 66L55 48M45 79L64 61','none',fine)+scoop(c,35,40)+scoop(d,65,41)+scoop('#ffdfaa',50,27),
 Letters:(c,d,m)=>R(17,7,66,86,3,W)+R(25,15,50,13,1,c)+repeat(4,i=>P('M26 '+(37+i*9)+'h46','none',fine))+A(63,77,.9,m),
 Stamps:c=>R(19,11,62,78,4,W)+R(26,18,48,64,1,c)+A(50,47,1.1,cat)+P('M36 70H64')+R(22,14,56,72,3,'none',seam),
 Film:c=>R(25,13,50,78,7,paint(D,'tube'))+R(29,7,21,9,2,D)+R(25,25,50,52,1,paint(G,'tube'))+P('M75 41H91V85H75Z',T)+A(50,50,1.25,star)+P('M83 47V80','none',seam),
 Remotes:c=>R(30,8,46,89,12,'#293249')+R(25,4,46,89,12,D)+E(39,18,6,6,red)+E(48,40,13,13,S)+E(50,40,6,6,c)+P('M31 27V49M31 53v2','none',edgeLight)+repeat(9,i=>R(34+i%3*12,60+Math.floor(i/3)*10,8,6,2,W,B)),
 Flippers:c=>P('M29 91L14 17Q50 3 86 17L71 91Z',c)+P('M28 21L37 54M72 21L63 54')+E(50,65,14,20,D)+E(50,71,10,12,S),
 Goggles:c=>P('M10 49C13 0 87 0 90 49','none','stroke-width="6"')+R(32,45,36,10,2,c)+mirror(R(4,35,42,37,14,c)+R(10,41,30,25,9,'#a5e0eb')+P('M16 53L23 46M19 60L32 47','none','stroke="white" stroke-width="3"')),
 Rackets:c=>A(50,50,.92,g('translate(-50 -50)',R(45,52,10,41,4,T)+R(41,71,18,26,4,c)+E(50,33,30,32,c)+E(50,33,24,26,W)+repeat(5,i=>P('M'+(34+i*8)+' 16V50M33 '+(17+i*8)+'H67','none',fine))),23),
 Whistles:c=>P('M7 24H92V44H66C77 95 7 95 7 52Z',c)+E(36,51,19,19,W)+E(36,51,9,9,c)+R(54,24,14,9,1,D),
 Paws:c=>E(50,64,30,22,c)+mirror(E(19,40,10,14,c)+E(39,24,10,14,c)),
 Cherries:()=>P('M25 65L50 14 75 65','none','stroke-width="5"')+P('M50 14Q67 7 83 21Q61 32 50 14Z',H)+scoop(red,27,66)+scoop('#ce4c5a',72,66),
 Snowflakes:c=>E(50,50,43,43,'#81bacc')+repeat(6,i=>A(50,50,1,P('M0 0V-35M-9 -26L0 -17 9 -26','none','stroke="white" stroke-width="5"'),i*60)),
 Scarves:c=>P('M52 11L86 79 60 91 26 24Z',c)+P('M27 21Q59 3 77 18L41 90 13 76 42 29Z',paint(c,'tube'))+P('M19 66L46 79M57 78L79 67','none','stroke="#ffefc0" stroke-width="6"'),
 Mittens:c=>P('M29 76L9 43Q9 25 29 42V25C29 -2 79 0 79 26V57L71 76Z',paint(c,'round'))+R(24,73,53,17,5,W)+A(53,42,1.1,daisy),
 Rolls:c=>R(10,23,80,54,10,c)+E(76,50,16,27,W)+E(76,50,7,15,T)+R(23,23,23,54,2,W)+A(35,50,.7,star),
 Sushi:()=>P('M13 34H87V64C87 97 13 97 13 64Z',paint(D,'tube'))+E(50,34,37,24,W)+E(50,34,19,12,red)+P('M33 34Q45 18 55 39Z',H),
 Breadsticks:()=>repeat(2,i=>A(36+i*29,50,1,R(-12,-44,24,88,12,'#efbb68')+repeat(4,j=>P('M-8 '+(-25+j*17)+'l12 -7','none','stroke="#996044" stroke-width="3"')),i?12:-9)),
 Jars:c=>jar(c,star),
 Fans:c=>P('M50 84L6 36Q48 -8 94 36Z',c)+P('M13 32L50 83L23 24ZM33 19L50 83L44 16ZM55 16L50 83L66 19ZM77 24L50 83L87 32Z',recess,shadowInk)+repeat(7,i=>A(50,83,1,P('M0 0V-59','none',fine),-42+i*14))+E(50,81,6,6,G),
 Badges:c=>P('M34 47L16 86 35 81 44 93 58 49M58 48L82 87 65 82 56 93 43 47',c)+E(50,38,31,31,G)+E(50,38,23,23,W)+A(50,37,1.35,star),
 Planes:c=>P('M50 5Q59 8 59 36L95 55V66L59 57 56 76 69 86V93L50 87 31 93V86L44 76 41 57 5 66V55L41 36Q41 8 50 5Z',W)+R(44,23,12,16,6,c)+P('M21 48V61M79 48V61'),
 Boats:c=>P('M5 65H95L77 85H22Z',c)+P('M48 9V65M42 13L9 59H42ZM54 15V59H89Z',W)+P('M48 9L75 14 48 22Z',red),
 Notes:c=>P('M29 73V23L83 9V70H73V29L39 37V76Z',c)+E(23,77,16,12,c)+E(67,70,16,12,c),
 Masks:c=>P('M5 24Q30 25 50 42Q70 25 95 24Q95 76 64 74L50 62 36 74Q5 76 5 24Z',paint(c,'tube'))+mirror(P('M17 43L41 49Q30 67 17 43Z',W))+A(50,44,.65,star),
 Mushrooms:c=>R(35,37,30,51,10,W)+P('M8 52C10 -3 90 -3 92 52Q82 65 8 52Z',paint(red,'round'))+E(33,34,9,9,W,B)+E(64,26,6,6,W,B)+E(76,44,5,5,W,B),
 Limes:()=>E(50,50,39,39,H)+E(50,50,33,33,W)+repeat(8,i=>A(50,50,1,P('M1 -4L2 -30Q15 -29 20 -22Z','#b5d86d',B),i*45)),
 Popcorn:c=>R(22,29,56,59,3,W)+repeat(3,i=>R(27+i*17,34,10,53,1,red,B))+repeat(7,i=>E(23+9*i,29+i%2*4,11,12,'#ffdf95',fine))+R(20,36,60,8,3,W)+A(50,64,.78,star),
 Binoculars:c=>R(32,29,36,27,4,D)+mirror(P('M7 66L14 19H37L45 66Z',c)+E(26,66,20,19,D)+E(26,66,14,13,'#8dcad7')+E(21,62,5,4,W,B)),
 Buttons:c=>E(50,50,37,37,c)+E(50,50,29,29,'none')+mirror(E(42,42,4,4,W)+E(42,58,4,4,W)),
 Books:(c,d,m)=>box(14,17,63,76,8,7,c)+R(16,21,61,69,3,W)+P('M20 85H74M24 88H72','none',crease)+
  R(14,10,63,72,4,c)+R(15,10,12,72,3,paint(d,'tube'))+R(33,16,38,56,1,'none',fine)+A(52,43,1,m),
 Ropes:()=>repeat(4,i=>ring(18+i*7,ink,8)+ring(18+i*7,'#ebc273',5))+R(39,7,22,32,5,red),
 Boots:c=>P('M13 68Q11 55 43 50V12H81V82H13Z',c)+R(37,8,50,13,3,W)+R(9,72,76,13,4,D)+A(61,41,.9,star),
 Paintbrushes:(c,d)=>A(50,50,.95,R(-8,-5,16,63,8,c)+P('M-16 -23Q-18 -38 1 -58Q18 -44 16 -23Z',T)+P('M-15 -32Q-11 -46 1 -58Q13 -48 16 -35L5 -38 -3 -29Z',d)+R(-16,-23,32,21,4,S)+P('M-14 -10H14','none',fine),29),
 Robots:c=>P('M50 25V9M13 59V78M87 59V78','none','stroke-width="6"')+E(50,9,6,6,red)+
  box(20,54,51,37,9,6,c)+box(12,23,65,38,10,7,S)+R(19,31,51,21,9,D)+
  E(32,41,5,6,'#6bffff')+E(57,41,5,6,'#6bffff')+A(45,76,.86,star),
}
})()
names.push(...Object.keys(extraArt))
