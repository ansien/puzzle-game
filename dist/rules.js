const titles=['Sunny Study','Mint Bedroom','Cozy Lounge','Garden Nook','Art Studio','Lilac Loft']
const levels=60
function deal(level,random=Math.random){
 const room=(level-1)%6,chapter=Math.floor((level-1)/6)
 function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 const first=[[0,1,2,4,11,10],[8,6,3,5,12,13,2,7],[5,9,15,12,16,14,17,7,10,3]][level-1]
 const order=first||shuffle([...Array(18).keys()]).slice(0,8+Math.min(10,chapter+room%3))
 const totals={},pieces=[]
 let id=0
 order.forEach((k,i)=>{
   totals[k]=level===1?[5,5,3,3,4,3][i]:3+Math.floor(random()*(3+Math.min(3,chapter)))
   for(let v=0;v<totals[k];v++)pieces.push({id:id++,k,v:(v+chapter)%8,depth:i+random()*5})
 })
 pieces.sort((a,b)=>b.depth-a.depth)
 // Keep each layer spread out, with later goals buried under the first pair.
 const cells=Array.from({length:20},(_,i)=>i),offset=Math.floor(random()*20)
 let deck=shuffle([...cells])
 pieces.forEach((p,i)=>{
    if(i>0&&i%20===0)deck=shuffle([...cells])
    const cell=deck[(i+offset)%20]
    p.u=(cell%5-2+(random()-.5)*.49)/4
    p.row=(Math.floor(cell/5)-1.5+(random()-.5)*.53)/3
    p.a=random()*78-39
    p.size=.91+random()*.23
 })
 return {level,room,chapter,totals,pieces,goals:order.slice(0,2),queue:order.slice(2),tray:[],counts:Array(18).fill(0),time:0}
}
function move(s,id){
 const i=s.pieces.findIndex(o=>o.id===id)
 if(i<0)return
 const p=s.pieces.splice(i,1)[0],idx=s.goals.indexOf(p.k)
 if(idx===-1)s.tray.push(p)
 else{
  s.counts[p.k]++
  while(s.goals[idx]!=null&&s.counts[s.goals[idx]]===s.totals[s.goals[idx]]){
   const next=s.queue.shift()??null
   s.goals[idx]=next
   if(next!==null)s.tray=s.tray.filter(o=>{if(o.k!==next)return true;s.counts[next]++;return false})
  }
 }
}
function rating(seconds){return seconds<=300?3:seconds<=420?2:1}
function timeText(seconds){return [Math.floor(seconds/60),Math.floor(seconds%60)].map(n=>String(n).padStart(2,'0')).join(':')}
