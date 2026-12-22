function deal(level,random=Math.random){
 const room=level-1,chapter=Math.floor(room/12),spec=catalog[room]
 function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 const order=spec.items.slice(0,2).concat(shuffle(spec.items.slice(2)))
 const totals={},pieces=[]
 let id=0
 order.forEach((k,i)=>{
   totals[k]=level===1?[5,5,3,3,4,3][i]:3+Math.floor(chapter/2)+Math.floor(random()*(3+chapter%2))
   for(let v=0;v<totals[k];v++)pieces.push({id:id++,k,v:(v+chapter)%8,depth:i+random()*5})
 })
 pieces.sort((a,b)=>b.depth-a.depth)
 // Keep each layer spread out, with later goals buried under the first pair.
 const n=room<3?1:surfaces(spec.layout).length
 const dense=room>=3&&n===1&&pieces.length>36
 const columns=n===3?3:n===2?4:dense?8:5,rows=n===1?(dense?5:4):3
 const cells=Array.from({length:columns*rows*n},(_,i)=>i)
 let deck=shuffle([...cells])
 pieces.forEach((p,i)=>{
    if(i>0&&i%cells.length===0)deck=shuffle([...cells])
    const cell=deck[i%cells.length],local=cell%(columns*rows)
    p.zone=Math.floor(cell/(columns*rows))
    const jitter=room<3?.38:n===1?.96:.63
    p.u=Math.max(-.55,Math.min(.55,(local%columns+(random()-.5)*jitter)/(columns-1)-.5))
    p.row=(Math.floor(local/columns)+(random()-.5)*.38)/(rows-1)-.5
    p.a=(random()-.5)*([4,5,9,12,16].includes(p.k)?34:59)
    p.size=.91+random()*.23
 })
 return {edition:3,level,room,chapter,totals,pieces,goals:order.slice(0,2),queue:order.slice(2),tray:[],counts:Array(names.length).fill(0),time:0}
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
