const ink='#503b33',white='#fffae8',gold='#ffd063'
const path=(d,c='none',attr='')=>'<path d="'+d+'" fill="'+c+'" '+attr+'/>'
const rect=(x,y,w,h,r,c,a='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" '+a+'/>'
const oval=(x,y,w,h,c,a='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" '+a+'/>'
const g=(t,body,a='')=>'<g transform="'+t+'" '+a+'>'+body+'</g>'
const at=(x,y,s,b,r=0)=>g('translate('+x+' '+y+') rotate('+r+') scale('+s+')',b)
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const bare='stroke="none"', fine='stroke-width="1"', seam='stroke-width="1" stroke-dasharray="2 2"', soft='stroke="none" opacity=".16"'
const star=path('M0 -12 3.8 -4 13 -3 6 3 8 12 0 7 -8 12 -6 3 -13 -3 -4 -4Z',gold)
const daisy=repeat(6,i=>g('rotate('+60*i+')',oval(0,-7,4.2,6,white,'stroke="#e9b86d" stroke-width=".55"')))+oval(0,0,4,4,'#ffb932',bare)
const cat=path('M-16 -4 -15 -17 -6 -11 Q0 -13 6 -11 L15 -17 16 -4 C24 18 -24 18 -16 -4Z',white)+path('M-8 -2v3M8 -2v3M-3 3q2 3 3 0q1 3 3 0')+oval(-11,3,3,2,'#ffb2a1',bare)+oval(11,3,3,2,'#ffb2a1',bare)
const palette=['#ed7e64','#62bbb2','#ffbd4e','#8bacdf','#a6c472','#c797cc','#f5a1aa','#7087ae']
const names=['Notebooks','Photos','Glasses','Socks','Cameras','Bags','Shorts','Keys','Hats','Mugs','Headsets','Pencils','Teddies','Watches','Envelopes','Donuts','Plants','Balls']
function object(k,v=0){
 const c=palette[(v+k*3)%8],d=palette[(v+k*3+3)%8],mark=[daisy,cat,star][v%3], shade='#582c20'
 if(k>=18)return extraArt[names[k]](c,d,mark,v)
 switch(k){
 case 0:return rect(18,9,67,84,5,c)+rect(19,10,65,80,4,white)+path('M25 84H82M24 87H81','none',fine)+rect(18,6,67,75,5,c)+path('M29 7V80','none',fine)+rect(36,16,41,53,3,white)+rect(39,19,35,31,2,d,bare)+at(56,35,.89,mark)+path('M44 56H69M48 61H65')+repeat(7,i=>oval(24,14+i*10,2.7,2.7,ink,fine)+rect(12,12+i*10,13,4,2,'#ede7d7','stroke-width="1.3"'))
 case 1:return rect(7,15,86,71,1,white)+rect(13,21,74,51,0,['#f7b983','#ace3ef','#bacafb'][v%3],fine)+oval(70,33,8,8,white,bare)+path('M14 56L33 33 51 51 62 43 86 65V71H14Z','#7cb3a6',bare)+path('M14 66Q32 47 54 62Q72 54 86 61V71H14Z','#b7d780',bare)+(v%2?at(45,53,.95,cat):at(43,54,1.1,daisy))+path('M57 80Q63 76 68 79T80 78','none',fine)
 case 2:return path('M7 43L70 21Q84 16 84 30M94 41L34 21Q20 18 19 29','none','stroke-width="4"')+path('M4 40Q26 34 43 40Q50 44 57 40Q72 34 96 40V48L92 49Q88 76 68 74Q55 74 53 53Q50 49 47 53Q43 77 25 74Q10 73 8 49L4 48Z',v%2?c:'#663b3e')+repeat(2,i=>g('translate('+i*44+' 0)',path('M14 45Q28 40 41 45Q42 68 28 68Q13 68 14 45Z',v%3?'#45516a':'#d7f0ef')+path('M18 56L28 46M21 61L35 47','none','stroke="#fff" opacity=".55" stroke-width="3"')))
 case 3:return path('M33 8H77V55Q80 66 66 76L36 91C15 100 3 74 21 65L37 55Z',v%2?'#f8e6bf':c)+path('M34 22H76L77 31H35ZM36 36H76V40H36Z',d,bare)+path('M17 69Q35 66 38 90C12 103 7 76 17 69ZM77 53Q51 56 65 76Q81 69 77 53Z',d,fine)+rect(31,7,48,13,3,c)+repeat(7,i=>path('M'+(36+i*6)+' 10v7','none',fine))+at(54,49,.55,mark)
 case 4:return rect(16,19,17,9,2,ink)+path('M33 29 40 15H65L72 30Z',white)+rect(6,25,88,57,9,c)+rect(6,26,88,17,5,white)+rect(74,30,13,8,2,'#93bfc2')+oval(49,56,24,24,white)+oval(49,56,19,19,'#38455e')+oval(49,56,13,13,'#6180a0')+oval(44,50,5,5,white,bare)+oval(56,60,2,2,white,bare)+oval(17,51,4,4,gold)
 case 5:return path('M31 49V26C31 0 68 0 68 26V50','none','stroke-width="8"')+path('M31 49V26C31 0 68 0 68 26V50','none','stroke="#ae7550" stroke-width="4"')+path('M15 34H83L92 85Q50 97 8 85Z',c)+path('M15 35 19 77 8 85M83 35 78 78 92 85M19 77Q46 84 78 78','none',seam)+rect(26,35,10,13,3,'#b0754b')+rect(63,35,10,13,3,'#b0754b')+at(50,62,1,mark)
 case 6:return path('M17 12Q50 19 83 12L96 79 56 87 49 56 42 87 4 79Z',c)+path('M17 12Q50 18 83 12L84 23Q47 29 15 23Z',c)+path('M14 40Q28 39 30 26M86 40Q71 39 70 26M49 25V52M50 46Q56 46 56 26','none',fine)+path('M6 73L42 80M56 80L94 73','none',seam)+at(73,61,.8,mark)
 case 7:return oval(43,28,21,21,'none','stroke-width="6"')+oval(43,28,21,21,'none','stroke="#ffdc86" stroke-width="3"')+path('M28 52L10 82 14 89 21 87 22 80 28 80 27 73 40 57Z',gold)+oval(36,49,14,14,gold)+oval(36,44,4,4,white)+path('M57 50 72 88 82 85 81 77 75 76 76 69 71 68 67 48Z','#b6c4ca')+rect(48,33,26,23,6,c)+at(61,44,.53,star)
 case 8:return oval(50,64,47,21,c)+path('M19 60C16 1 82 1 81 60Q48 78 19 60Z',c)+path('M19 49Q50 64 81 49V60Q52 78 19 60Z',white)+at(68,56,.8,daisy)
 case 9:return path('M68 35C105 21 104 70 69 69','none','stroke-width="13"')+path('M68 35C105 21 104 70 69 69','none','stroke="'+c+'" stroke-width="9"')+path('M9 29L15 76Q39 93 71 76L77 29Z',c)+oval(43,29,34,13,white)+oval(43,30,28,8,'#945535')+at(43,62,1.03,mark)
 case 10:return path('M14 66C-4 -1 104 -1 86 66','none','stroke-width="15"')+path('M14 66C-4 -1 104 -1 86 66','none','stroke="'+c+'" stroke-width="11"')+repeat(2,i=>g(i?'translate(100 0) scale(-1 1)':'',rect(7,49,21,32,9,c)+rect(19,44,16,42,7,'#465064')+rect(21,46,8,36,4,'#71798d',bare)))
 case 11:return repeat(3,i=>at(28+i*21,50,1,rect(-8,-43,16,69,2,palette[(v+i*2)%8])+path('M-8 26 0 45 8 26Z',white)+path('M-3 38 0 45 3 38Z',ink)+rect(-8,-35,16,8,1,'#c7cdcf')+path('M-3 -26V26','none','stroke="white" opacity=".6" stroke-width="3"'),i*10-10))
 case 12:return repeat(2,i=>oval(25+i*50,22,12,12,c)+oval(23+i*54,63,12,10,c))+oval(50,67,25,24,c)+oval(50,70,14,17,white)+repeat(2,i=>oval(29+42*i,81,12,13,c))+oval(50,38,31,26,c)+oval(50,46,14,11,white)+oval(50,42,5,3,ink)+path('M36 35v2M64 35v2M50 45v4m-5 -1q5 5 10 0','none','stroke-width="3"')
 case 13:return rect(34,4,32,92,9,c)+repeat(3,i=>oval(50,80+i*5,1,1,ink))+oval(50,46,29,29,gold)+oval(50,46,24,24,white)+path('M50 29V46L64 54','none','stroke-width="4"')+oval(50,46,3,3,c)
 case 14:return rect(5,20,90,60,4,white)+path('M6 77 48 43 94 77M6 22 50 56 94 22')+oval(50,54,12,12,c)+at(50,54,.63,star)
 case 15:return path('M7 54a43 36 0 1 0 86 0a43 36 0 1 0 -86 0M37 49a13 8 0 1 1 26 0a13 8 0 1 1 -26 0','#d58c4c','fill-rule="evenodd"')+path('M9 47a41 33 0 1 0 82 0a41 33 0 1 0 -82 0M36 46a14 11 0 1 1 28 0a14 11 0 1 1 -28 0',c,'fill-rule="evenodd"')+repeat(12,i=>at(50,46,.95,g('rotate('+30*i+')',path('M0 -22l5 4','none','stroke-width="4" stroke="'+palette[i%8]+'"'))))
 case 16:return repeat(5,i=>at(50,60,1,oval(0,-23,10,25,i%2?'#66ac77':'#a3c96f'),i*35-70))+path('M20 50H80L71 88Q50 96 29 88Z',c)+rect(17,45,66,14,5,c)+at(50,74,.9,daisy)
 case 17:return oval(50,50,42,42,white)+path('M15 73Q25 37 63 26Q33 22 23 18Q-2 42 15 73M63 26Q80 56 45 91Q78 96 91 61Q80 36 63 26M63 26L66 11Q83 17 88 33Z',c)+oval(62,26,8,6,gold)
 }}
function svg(body,box='0 0 100 100',w=1.8){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'" fill="none" stroke="'+ink+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>'}

