// The play area always has the same world coordinates. Extend the walls
// and floor beyond it for wide windows and leave the HUD in screen space.
function roomCamera(type,w,h,top=0,bottom=h){
 const scale=Math.min(w/1040,Math.max(1,bottom-top)/1460)
 const width=w/scale,height=h/scale
 const left=720-width/2,upper=670-(top+bottom)/2/scale
 return {left,upper,width,height,scale,box:[left,upper,width,height].join(' ')}
}

// Distances are CSS pixels to the visible silhouette, never to the item's
// center. A second item can veto an uncertain tap even outside its own halo.
const touchMargin=4,maxTouchPadding=9,touchRadius=maxTouchPadding+touchMargin
function touchPadding(side,thin){
 // Aim for a 46px tap target along the narrow axis. Cap growth in
 // crowded piles and reduce assistance as the player zooms in.
 const narrowAxis=side*(thin ? .54 : .78)
 return Math.max(3,Math.min(thin?maxTouchPadding:6,(46-narrowAxis)/2))
}
function nearbyTouch(sample,padding){
 const distance=new Map()
 const r=touchRadius
 for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
  const d=dx*dx+dy*dy
  if(d>r*r)continue
  const id=sample(dx,dy)
  if(id>=0&&d<(distance.get(id)??Infinity))distance.set(id,d)
 }
 const sorted=[...distance].sort((a,b)=>a[1]-b[1])
 if(!sorted.length)return -1
 const [id,d]=sorted[0]
 if(Math.sqrt(d)>padding(id))return -1
 if(sorted[1]&&Math.sqrt(sorted[1][1])-Math.sqrt(d)<touchMargin)return -1
 return id
}
