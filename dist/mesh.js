// Mesh coordinates are in room units. Shapes use centers, including height.
// A face carries its base pigment. Lighting is evaluated after world rotation.
function meshBuilder(){
 const faces=[],tau=Math.PI*2
 function rings(color,rows){
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i]
   for(let j=0;j<a.length;j++){
    const k=(j+1)%a.length
    faces.push([color,a[j],a[k],b[k],b[j]])
   }
  }
 }
 function profile(x,y,z,c,sections,n=16){
  rings(c,sections.map(([h,w,d=w])=>Array.from({length:n},(_,i)=>{
   const a=tau*i/n
   return [x+w*Math.cos(a),y+d*Math.sin(a),z+h]
  })))
 }
 function egg(x,y,z,w,d,h,c,n=12){
  const m=Math.ceil(n*.6)
  profile(x,y,z,c,Array.from({length:m+1},(_,i)=>{
   const a=Math.PI*(i/m-.5)
   return [h*Math.sin(a),w*Math.cos(a),d*Math.cos(a)]
  }),n)
 }
 function disc(x,y,z,r,h,c,top=r,n=16){
  profile(x,y,z,c,[[-h/2,0],[-h/2,r],[h/2,top],[h/2,0]],n)
 }
 function box(x,y,z,w,d,h,c,r=0,a=0){
  r=Math.min(w/2,d/2,h/2,r)
  const cs=Math.cos(a),sn=Math.sin(a)
  function rim(lift,inset){
   const row=[]
   for(let i=0;i<4;i++)for(let j=0;j<=(r?3:0);j++){
    const t=tau*(i+j/3)/4
    const u=((i===0||i===3)?1:-1)*(w/2-r)+(r-inset)*Math.cos(t)
    const v=(i<2?1:-1)*(d/2-r)+(r-inset)*Math.sin(t)
    row.push([x+u*cs-v*sn,y+v*cs+u*sn,z+lift])
   }
   return row
  }
  const b=h/2
  const rows=r?[rim(-b,r),rim(-b+r*.3,r*.3),rim(-b+r,0),rim(b-r,0),rim(b-r*.3,r*.3),rim(b,r)]:[rim(-b,0),rim(b,0)]
  rings(c,rows)
  const cap=rows.at(-1)
  for(let i=1;i<cap.length-1;i++)faces.push([c,cap[0],cap[i],cap[i+1]])
 }
 function rod(x,y,z,X,Y,Z,r,c,n=8){
  const a=X-x,b=Y-y,h=Z-z,l=Math.hypot(a,b)||1,m=Math.hypot(a,b,h)
  if(!m)return
  const u=a||b?-b/l:1,v=a/l
  function loop(x,y,z,R){
   return Array.from({length:n},(_,i)=>{
    const s=R*Math.sin(tau*i/n)/m,t=R*Math.cos(tau*i/n)
    return [x+t*u-s*h*v,y+t*v+s*h*u,z+s*(a*v-b*u)]
   })
  }
  rings(c,[loop(x,y,z,0),loop(x,y,z,r),loop(X,Y,Z,r),loop(X,Y,Z,0)])
 }
 function hoop(x,y,z,w,h,r,c,axis='xy',arc=tau,start=0){
  // Sweep one continuous tube. Capped individual segments produced
  // radial seams, especially on icing, glasses and handle bends.
  const n=Math.max(4,Math.ceil(32*arc/tau)),rows=[]
  function ring(a,radius){
   const u=Math.cos(a),v=Math.sin(a)
   return Array.from({length:10},(_,i)=>{
    const t=tau*i/10,p=(w+radius*Math.cos(t))*u,q=(h+radius*Math.cos(t))*v,s=radius*Math.sin(t)
    return axis==='xy'?[x+p,y+q,z+s]:axis==='xz'?[x+p,y+s,z+q]:[x+s,y+p,z+q]
   })
  }
  if(arc<tau)rows.push(ring(start,0))
  for(let i=0;i<=n;i++)rows.push(ring(start+arc*i/n,r))
  if(arc<tau)rows.push(ring(start+arc,0))
  rings(c,rows)
 }
 function add(source,x,y,z,angle=0,scale=1,pitch=0){
  const c=Math.cos(angle)*scale,s=Math.sin(angle)*scale
  const cp=Math.cos(pitch),sp=Math.sin(pitch)
  const pt=([a,b,h])=>{
   const v=b*cp-h*sp
   return [x+a*c-v*s,y+v*c+a*s,z+(h*cp+b*sp)*scale]
  }
  for(const [color,a,b,d,e] of source)faces.push(e?[color,pt(a),pt(b),pt(d),pt(e)]:[color,pt(a),pt(b),pt(d)])
 }
 return {faces,box,rod,egg,disc,profile,hoop,add}
}

// Software rasterization keeps the standalone game independent of GPU support.
// For a fixed pixel the ray is (u0+t,v0+t,t), so interpolated height is depth.
function roomRenderer(canvas,camera,spec,pieces,density,samples=2){
 // A null canvas requests only visible IDs for a tiny touch region.
 const ctx=canvas?.getContext('2d',{alpha:!!spec.preview})
 // Four independent color, depth and object samples per output pixel.
 // Resolve only after shading and outlining, including on partial redraws.
 const W=Math.ceil(camera.width*density),H=Math.ceil(camera.height*density)
 if(canvas){canvas.width=W;canvas.height=H}
 density*=samples
 const stride=W*samples,rows=H*samples
 const frame=ctx?.createImageData(W,H),pixels=frame&&new Uint32Array(frame.data.buffer)
 const depth=new Float32Array(stride*rows).fill(-1e6),color=new Uint32Array(stride*rows),ids=new Int16Array(stride*rows)
 const X=x=>(x-camera.left)*density,Y=y=>(y-camera.upper)*density
 const clamp=v=>Math.min(255,Math.max(0,v))|0
 const rgb=(r,g,b)=>0xff000000|clamp(b)<<16|clamp(g)<<8|clamp(r)
 function light(p,f,k=0){return rgb((p&255)*f+k,(p>>8&255)*f+k*.7,(p>>16&255)*f+k*.5)}
 function pigment(hex){return rgb(parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16))}
 let left=0,right=stride,top=0,bottom=rows,id=0,casting=false
 const shade=new Uint8Array(stride*rows)
 function triangle(ax,ay,az,bx,by,bz,cx,cy,cz,paint){
  const x0=Math.max(left,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(right-1,Math.floor(Math.max(ax,bx,cx)))
  const y0=Math.max(top,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(bottom-1,Math.floor(Math.max(ay,by,cy)))
  if(x1<x0||y1<y0)return
  bx-=ax;by-=ay;cx-=ax;cy-=ay
  const det=bx*cy-cx*by
  if(Math.abs(det)<1e-7)return
  const ux=cy/det,uy=-cx/det,vx=-by/det,vy=bx/det
  for(let y=y0;y<=y1;y++){
   let u=(x0-ax)*ux+(y-ay)*uy,v=(x0-ax)*vx+(y-ay)*vy,i=y*stride+x0
   for(let x=x0;x<=x1;x++,i++,u+=ux,v+=vx){
    if(u<-.00001||v<-.00001||u+v>1.00001)continue
    const z=az+(bz-az)*u+(cz-az)*v
    if(casting){
     if(!shade[i]&&Math.abs(z-depth[i])<.51){
      shade[i]=1
      color[i]=light(color[i],.78,4)
     }
     continue
    }
    if(Math.fround(z)<depth[i])continue
    color[i]=paint;depth[i]=z;ids[i]=id
   }
  }
 }
 function mesh(faces){
  for(const [hex,a,b,c,d] of faces){
   let paint=0
   if(canvas){
    const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2]
    const j=c[0]-a[0],k=c[1]-a[1],l=c[2]-a[2]
    let nx=v*l-w*k,ny=w*j-u*l,nz=u*k-v*j
    // Collapsed profile rings at poles are single triangles.
    if(!nx&&!ny&&!nz&&d){
     nx=k*(d[2]-a[2])-l*(d[1]-a[1]);ny=l*(d[0]-a[0])-j*(d[2]-a[2]);nz=j*(d[1]-a[1])-k*(d[0]-a[0])
    }
    const norm=Math.hypot(nx,ny,nz)
    if(!norm)continue
    const dir=Math.sign(nx+ny+nz)/norm
    const sun=(-nx*.19+ny*.46+nz*.83)*dir
    paint=light(pigment(hex),.82+.29*sun,6+Math.max(0,sun-.74)*39)
   }
   const ax=X(720+a[0]-a[1]),ay=Y((a[0]+a[1])/2-a[2])
   const cx=X(720+c[0]-c[1]),cy=Y((c[0]+c[1])/2-c[2])
   triangle(ax,ay,a[2],X(720+b[0]-b[1]),Y((b[0]+b[1])/2-b[2]),b[2],cx,cy,c[2],paint)
   if(d)triangle(ax,ay,a[2],cx,cy,c[2],X(720+d[0]-d[1]),Y((d[0]+d[1])/2-d[2]),d[2],paint)
  }
 }
 function shadow(u,v,z,w,d,strength){
  const x=X(720+u-v),y=Y((u+v)/2-z),r=(w+d)*density
  for(let j=Math.max(top,Math.floor(y-r/2));j<Math.min(bottom,y+r/2);j++){
   for(let i=Math.max(left,Math.floor(x-r));i<Math.min(right,x+r);i++){
    const n=j*stride+i
    if(Math.abs(depth[n]-z)>1)continue
    const a=(j-y)/density,b=(i-x)/density/2
    const t=1-((a+b)/w)**2-((a-b)/d)**2
    if(t>0)color[n]=light(color[n],1-strength*t*t)
   }
  }
 }
 if(!canvas){
  mesh(spec.faces)
  for(const p of pieces){
   id=p.id+1
   mesh(makeModel(p).faces)
  }
  return ids
 }
 const room=spec.preview?{faces:spec.preview,shadows:[]}:buildInterior(spec)
 if(spec.preview)id=1
 mesh(room.faces)
 for(const args of room.shadows)shadow(...args)
 const base=color.slice(),ground=depth.slice()
 function makeModel(p){
  const {u,v,z}=p.position,[x,y]=projectPoint(u,v,z)
  const model=meshBuilder(),r=contactRadius(p)
  model.add(itemMesh(names[p.k],p.v),u,v,z,p.a*Math.PI/180,r)
  return {id:p.id+1,x:X(x),y:Y(y),faces:model.faces,shadow:[u,v,z,1.18*r,1.17*r,.29]}
 }
 const models=pieces.map(makeModel)
 function render(removed,added){
  const index=models.findIndex(m=>m.id===removed+1)
  const pad=Math.ceil(245*density)
  if(index>=0||added){
   const m=added||models.splice(index,1)[0]
   if(added)models.push(m)
   left=Math.max(0,Math.floor((m.x-pad)/samples)*samples);right=Math.min(stride,Math.ceil((m.x+pad)/samples)*samples)
   top=Math.max(0,Math.floor((m.y-pad)/samples)*samples);bottom=Math.min(rows,Math.ceil((m.y+pad)/samples)*samples)
   for(let y=top;y<bottom;y++){
    const a=y*stride+left,b=y*stride+right
    color.set(base.subarray(a,b),a);depth.set(ground.subarray(a,b),a);ids.fill(0,a,b)
   }
  }
  shade.fill(0)
  for(const m of models){
   if(m.x+pad<left||m.x-pad>right||m.y+pad<top||m.y-pad>bottom)continue
   id=m.id;shadow(...m.shadow)
   // Project each face along the light ray onto its supporting plane.
   const z=m.shadow[2]
   function cast([x,y,h]){
    const t=h-z
    return [X(720+x-y+t*.52),Y((x+y)/2-z+t*.06),z]
   }
   casting=true
   for(const [,a,b,c,d] of m.faces){
    const p=cast(a),q=cast(c)
    triangle(...p,...cast(b),...q,0)
    if(d)triangle(...p,...q,...cast(d),0)
   }
   casting=false
   mesh(m.faces)
  }
  const edge=Math.max(1,Math.round(density*1.6)),ink=rgb(72,40,37)
  function outlined(i){
   const z=depth[i],p=color[i],item=ids[i]
   const r=item?edge:Math.max(1,Math.round(density))
   const step=r*stride
   const boundary=item&&(ids[i-r]!==item||ids[i+r]!==item||ids[i-step]!==item||ids[i+step]!==item)
   const jump=Math.max(z-depth[i-r],z-depth[i+r],z-depth[i-step],z-depth[i+step])
   if(spec.preview&&!item)return 0
   return boundary?ink:jump>4?light(p,.39,23):p
  }
  for(let y=top;y<bottom;y+=samples)for(let x=left;x<right;x+=samples){
   const i=y*stride+x,n=(y*W+x)/samples
   if(samples===1){pixels[n]=outlined(i);continue}
   const a=outlined(i),b=outlined(i+1),c=outlined(i+stride),d=outlined(i+stride+1)
   if(spec.preview&&(!a||!b||!c||!d)){
    const count=Number(!!a)+Number(!!b)+Number(!!c)+Number(!!d)
    if(!count){pixels[n]=0;continue}
    const ch=t=>((a>>t&255)+(b>>t&255)+(c>>t&255)+(d>>t&255))/count
    pixels[n]=(rgb(ch(0),ch(8),ch(16))&0xffffff)|(Math.round(255*count/4)<<24)
    continue
   }
   const rb=((a&0xff00ff)+(b&0xff00ff)+(c&0xff00ff)+(d&0xff00ff)+0x20002)>>>2
   const green=((a&0xff00)+(b&0xff00)+(c&0xff00)+(d&0xff00)+512)>>>2
   pixels[n]=0xff000000|(rb&0xff00ff)|(green&0xff00)
  }
  ctx.putImageData(frame,0,0,left/samples,top/samples,(right-left)/samples,(bottom-top)/samples)
 }
 render()
 function pick(x,y,b=canvas.getBoundingClientRect()){
  const i=Math.floor((x-b.left)*stride/b.width),j=Math.floor((y-b.top)*rows/b.height)
  return i>=0&&i<stride&&j>=0&&j<rows?ids[j*stride+i]-1:-1
 }
 function touchPatch(x,y){
  const b=canvas.getBoundingClientRect()
  return (dx,dy)=>pick(x+dx,y+dy,b)
 }
 return {pick,touchPatch,render,ids,W,H,restore(p){render(undefined,makeModel(p))}}
}
