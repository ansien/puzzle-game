const fs=require('node:fs'),vm=require('node:vm'),{Resvg}=require('@resvg/resvg-js')
const read=f=>fs.readFileSync('dist/'+f,'utf8')
// Ship the pinned Three.js subset in both offline builds.
require('esbuild').buildSync({
 stdin:{contents:"export {WebGLRenderer,WebGLRenderTarget,ShaderMaterial,PlaneGeometry,SRGBColorSpace,Scene,OrthographicCamera,BufferGeometry,Float32BufferAttribute,Mesh,MeshLambertMaterial,Color,DoubleSide,HemisphereLight,DirectionalLight,PCFShadowMap,Raycaster,Vector2} from 'three'",resolveDir:__dirname},
 bundle:true,format:'iife',globalName:'THREE',minify:true,outfile:'dist/three.js',
 banner:{js:'/*!\n'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'*/'}
})
for(const [file,size] of Object.entries({icon:512,apple:180,small:192,mask:512})){
 const tile=require('./preview.cjs').thumbnail(0,0,size)
 const inset=Math.round(size*(file==='mask'?.19:.06))
 const graphic='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'"><rect width="100%" height="100%" fill="#86ddc7"/>'+tile.replace('<svg ','<svg x="'+inset+'" y="'+inset+'" width="'+(size-2*inset)+'" height="'+(size-2*inset)+'" ')+'</svg>'
 fs.writeFileSync('dist/'+file+'.png',new Resvg(graphic,{fitTo:{mode:'width',value:size}}).render().asPng())
}
let page=read('index.html').replace(/<link [^>]+>/g,'').replace('</head>',()=>'<style>'+read('style.css').replace(/(title|text).woff2/g,f=>'data:font/woff2;base64,'+fs.readFileSync('dist/'+f).toString('base64'))+'</style></head>')
const embedded=f=>read(f).replace(/install-(share|more|home|add)\.png/g,name=>'data:image/png;base64,'+fs.readFileSync('dist/'+name).toString('base64')).replace(/'track[123]\.mp3'/g,m=>"'data:audio/mpeg;base64,"+fs.readFileSync('dist/'+m.slice(1,-1)).toString('base64')+"'")
page=page.replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>'<script>'+embedded(f).replace("if('serviceWorker' in navigator","if(false")+'</script>')
fs.writeFileSync('Pocket Tidy.html',page+'\n<!--\n'+read('baloo-2-license.txt')+'\n'+read('nunito-license.txt')+'\n-->')
