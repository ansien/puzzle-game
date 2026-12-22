// The play area always has the same world coordinates. Extend the walls
// and floor beyond it for wide windows and leave the HUD in screen space.
function roomCamera(type,w,h,top=0,bottom=h){
 const scale=Math.min(w/1040,Math.max(1,bottom-top)/1460)
 const width=w/scale,height=h/scale
 const left=720-width/2,upper=670-(top+bottom)/2/scale
 return {left,upper,width,height,scale,box:[left,upper,width,height].join(' ')}
}
