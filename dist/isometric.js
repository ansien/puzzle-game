// Oblique orthographic projection. U and V run along the floorboards,
// Z measures height above the floor. All distances are in room units.
function projectPoint(u,v,z=0){
 return [720+u-v,(u+v)/2-z]
}
function floorPoint(x,y,z=0){
 return [y+z+(x-720)/2,y+z-(x-720)/2]
}

const flatItems=new Set('Notebooks Photos Letters Books Envelopes Cards Stamps Maps Tickets Shirts Shorts Socks Towels Scarves'.split(' '))
const uprightItems=new Set('Cameras Bags Mugs Teddies Plants Bottles Jars Milk Cans Perfume Candles Robots Lanterns Paintbrushes'.split(' '))
const softItems=new Set('Shirts Shorts Socks Towels Scarves Teddies Mittens Hats Bags Bows'.split(' '))
const groundLayouts=new Set(['court','mat','floor','stage','boardwalk','cloud'])
const fragileItems=new Set('Mugs Plants Cans Bottles Candles Jars Milk Flasks Jam Perfume Bowls Tea'.split(' '))
const smallItems=new Set('Keys Cookies Remotes Watches Buttons Coins Glasses Bolts Seeds'.split(' '))
// Fruit fills its disc, while the can's spout and handle span half of it.
const itemRadii={Apples:29,Limes:25,Cherries:29,Cans:70,Bottles:32,Flowers:44}
// Each record describes a physical footprint in U,V. Its upper face is
// the only playable support unless explicitly blocked.
function roomGeometry(spec){
 const i=spec.index,boxes=[]
 const add=(id,u,v,w,d,z,kind)=>{const b={id,u,v,w,d,z,kind};boxes.push(b);return b}
 const block=(id,u,v,w,d,z)=>add(id,u,v,w,d,z,'blocked')
 if(i===2){
  add('sofa',431,233,524,202,124,'seat')
  block('sofa-back',431,94,604,76,281)
  for(const sign of [-1,1])block('sofa-arm',431+282*sign,233,40,202,190)
  add('main',480,686,348,408,108,'table')
 }else if(i===1){
  add('main',465,535,456,622,147,'bed')
  block('pillows',465,147,456,154,202)
 }else if(i===0){
  add('main',489,629,398,515,164,'table')
 }else{
  const floor=groundLayouts.has(spec.layout)
  surfaces(spec.layout).forEach(({x,y,w,h,kind},j)=>{
   const [u,v]=floorPoint(x,y,floor?4:136)
   add('surface'+j,u,v,kind==='shelf'?w-44:w,h,floor?4:136,floor?'mat':kind==='desk'?'table':kind)
  })
 }
 if(i!==1&&(i<3||(!groundLayouts.has(spec.layout)&&surfaces(spec.layout).length===1))){
  const b=boxes.find(b=>b.kind==='table'||b.kind==='round')
  const u=b.u+b.w/2+142,v=b.v
  add('chair',u,v,168,158,103,'seat')
  block('chair-back',u+97,v,26,202,251)
  for(const s of [-1,1])block('chair-arm',u,v+s*90,168,22,171)
 }
 // The cabinet tops nearest the play area can hold loose items.
 add('left',102,i===2?552:480,180,339,203,'cabinet')
 const corner=i===2||i===1
 add('right',i===2?907:i===1?882:492,102,330,180,203,corner?'blocked':'cabinet')
 if(i!==1&&i!==2)block('hero',186,166,224,225,291)
 return boxes
}

// Intersect a viewing ray with the furniture. Moving one unit up the
// ray adds one to U, V and Z. A side hit conceals the floor behind it.
function surfaceAt(boxes,x,y){
 const [u,v]=floorPoint(x,y)
 let nearest=0,hit=null
 for(const box of boxes){
  const a=box.u-u,b=box.v-v
  let enter,exit
  if(box.kind==='round'){
   const rx=4/box.w**2,ry=4/box.d**2
   const middle=(a*rx+b*ry)/(rx+ry)
   const r2=(1-rx*(middle-a)**2-ry*(middle-b)**2)/(rx+ry)
   if(r2<0)continue
   enter=middle-Math.sqrt(r2);exit=middle+Math.sqrt(r2)
  }else{
   enter=Math.max(a-box.w/2,b-box.d/2)
   exit=Math.min(a+box.w/2,b+box.d/2)
  }
  const z=Math.min(exit,box.z)
  if(z>nearest&&z>=enter){nearest=z;hit=box}
 }
 if(hit&&(nearest<hit.z||hit.kind==='blocked'))return null
 return {u:u+nearest,v:v+nearest,z:nearest,support:hit?.id||'floor',kind:hit?.kind||'floor'}
}

const availableSpots=new Map()
function roomSpots(spec){
 if(availableSpots.has(spec.index))return availableSpots.get(spec.index)
 const boxes=roomGeometry(spec),floor=[],tops=[]
 for(let y=43;y<=1320;y+=13)for(let x=270;x<=1170;x+=13){
  const spot=surfaceAt(boxes,x,y)
  if(!spot)continue
  if(!spot.z&&y<95+Math.abs(x-720)*.5)continue
  if(spot.z){
   const b=boxes.find(b=>b.id===spot.support)
   if(Math.abs(spot.u-b.u)>b.w/2-19||Math.abs(spot.v-b.v)>b.d/2-19)continue
  }
  if(spot.z)tops.push(spot)
  else floor.push(spot)
 }
 if(availableSpots.size>=3)availableSpots.delete(availableSpots.keys().next().value)
 availableSpots.set(spec.index,{floor,tops})
 return {floor,tops}
}

function piecePose(spec,p,total){
 const {u,v,z}=p.position
 const [x,y]=projectPoint(u,v,z)
 const r=contactRadius(p)
 return [x,y-(uprightItems.has(names[p.k])?.76:.27)*r,3*r]
}
function contactRadius(p){
 const name=names[p.k]
 return p.size*(itemRadii[name]??(smallItems.has(name)?41:uprightItems.has(name)?46:54))
}
// Tight local bounds of a normalized mesh. The broad phase uses the
// enclosing disc. Thin objects can use the gaps between those discs.
const modelBounds=new Map()
function footprint(p){
 const name=names[p.k]
 if(!modelBounds.has(name)){
  let w=0,d=0
  for(const [, ...points] of itemMesh(name,0))for(const [x,y] of points){
   w=Math.max(w,Math.abs(x));d=Math.max(d,Math.abs(y))
  }
  modelBounds.set(name,{w,d})
 }
 const {w,d}=modelBounds.get(name),r=contactRadius(p),a=p.a*Math.PI/180
 return {w:w*r,d:d*r,x:Math.cos(a),y:Math.sin(a),r}
}
function separate(a,b,u,v){
 if(u*u+v*v>=(a.r+b.r)**2)return true
 const c=Math.abs(a.x*b.x+a.y*b.y),s=Math.abs(a.x*b.y-a.y*b.x)
 return Math.abs(a.x*u+a.y*v)>=a.w+b.w*c+b.d*s||
  Math.abs(a.x*v-a.y*u)>=a.d+b.d*c+b.w*s||
  Math.abs(b.x*u+b.y*v)>=b.w+a.w*c+a.d*s||
  Math.abs(b.x*v-b.y*u)>=b.d+a.d*c+a.w*s
}
function fitsSupport(boxes,spot,r){
 for(const b of boxes){
  const u=Math.abs(spot.u-b.u),v=Math.abs(spot.v-b.v)
  if(spot.support===b.id){
   if(b.kind==='round'){
    if((u/(b.w/2-r))**2+(v/(b.d/2-r))**2>1)return false
   }else if(u+r>b.w/2||v+r>b.d/2)return false
  }else if(b.z>spot.z&&Math.max(0,u-b.w/2)**2+Math.max(0,v-b.d/2)**2<r*r)return false
 }
 return true
}
function inPlayArea(x,y,size){
 return y-size/2>=-58&&y+size/2<=1398&&x-size/2>=202&&x+size/2<=1238
}
// Compute once per pickup. A clear footprint alone can still hide a key
// behind an upright object, so leave space between projected centers too.
function dropTargets(spec,pieces,p){
 const {floor,tops}=roomSpots(spec),boxes=roomGeometry(spec)
 const shape=footprint(p),fragile=fragileItems.has(names[p.k])
 const others=pieces.filter(q=>q!==p).map(q=>{
  const [x,y,size]=piecePose(spec,q)
  return {x,y,size,shape:footprint(q),spot:q.position}
 })
 const targets=[]
 for(const spot of floor.concat(tops)){
  if(fragile&&(spot.kind==='seat'||spot.kind==='bed'))continue
  const [x,y,size]=piecePose(spec,{...p,position:spot})
  if(!inPlayArea(x,y,size)||!fitsSupport(boxes,spot,shape.r))continue
  if(others.some(q=>(x-q.x)**2+(y-q.y)**2<((size+q.size)*.29)**2||
   (spot.z===q.spot.z&&!separate(shape,q.shape,spot.u-q.spot.u,spot.v-q.spot.v))))continue
  targets.push({x,y,spot})
 }
 return targets
}
function furnish(spec,pieces,random){
 const {floor,tops}=roomSpots(spec),boxes=roomGeometry(spec)
 // Place the widest objects before the little ones fill the gaps.
 const placed=[]
 pieces.sort((a,b)=>contactRadius({...b,size:1})-contactRadius({...a,size:1}))
 for(const p of pieces){
  const name=names[p.k],upright=uprightItems.has(name)

  p.a=-45+(random()-.5)*(upright?77:144)
  p.size=(.94+random()*.2)*Math.min(1,Math.sqrt(81/pieces.length))
  let radius=contactRadius(p)
  let best=-1,selected
  for(let attempt=0;attempt<6&&!selected;attempt++){
   if(attempt){p.size*=.87;radius=contactRadius(p)}
   const shape=footprint(p)
   for(let trial=0;trial<48||(!selected&&trial<48+floor.length+tops.length);trial++){
    const pool=trial%3===0&&tops.length?tops:floor
    const spot=trial<48?pool[Math.floor(random()*pool.length)]:floor[trial-48]||tops[trial-48-floor.length]
    if(!fitsSupport(boxes,spot,radius))continue
    if((spot.kind==='seat'||spot.kind==='bed')&&fragileItems.has(name))continue
    const [x,y,size]=piecePose(spec,{position:spot,k:p.k,size:p.size},pieces.length)
    if(!inPlayArea(x,y,size))continue
    let clearance=1.5
    for(const q of placed){
     if(spot.z===q.spot.z&&!separate(shape,q.shape,spot.u-q.spot.u,spot.v-q.spot.v)){
      clearance=0
      break
     }
     const dist=((x-q.x)**2+(y-q.y)**2)/((size+q.size)*.5)**2
     if(dist<clearance)clearance=dist
    }
    if(!clearance)continue
    const priority=spot.kind==='cabinet'?2.8:spot.kind==='seat'&&softItems.has(name)?2.4:
     spot.z>8&&(fragileItems.has(name)||flatItems.has(name))?1.8:spot.z>8?1.18:1
    const score=clearance*priority*(.8+random()*.4)
    if(score>best){best=score;selected={spot,x,y,size,shape}}
   }
  }
  if(!selected)throw Error('No clear support in '+spec.title)
  p.position=selected.spot
  placed.push(selected)
 }
 // Keep a stable order for keyboard traversal and hints.
 const depth=({u,v,z})=>u+v+z
 pieces.sort((a,b)=>depth(a.position)-depth(b.position))
}
