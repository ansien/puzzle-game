const fs=require('node:fs'),vm=require('node:vm'),{Resvg}=require('@resvg/resvg-js')
const read=f=>fs.readFileSync('dist/'+f,'utf8')
for(const [file,size] of Object.entries({icon:512,apple:180,small:192,mask:512})){
 const graphic=vm.runInNewContext(read('art.js')+'\nsvg(rect(-20,-20,140,140,0,"#85dbc4",bare)+at(52,52,'+(file==='mask'?.79:.96)+',g("translate(-50 -50)",object(0,0)),-7)+at(81,19,.78,star)+at(16,71,.52,star))')
 fs.writeFileSync('dist/'+file+'.png',new Resvg(graphic,{fitTo:{mode:'width',value:size}}).render().asPng())
}
let page=read('index.html').replace(/<link [^>]+>/g,'').replace('</head>',()=>'<style>'+read('style.css').replace(/(title|text).woff2/g,f=>'data:font/woff2;base64,'+fs.readFileSync('dist/'+f).toString('base64'))+'</style></head>')
const embedded=f=>read(f).replace(/install-(share|more|home|add)\.png/g,name=>'data:image/png;base64,'+fs.readFileSync('dist/'+name).toString('base64')).replace(/'track[123]\.mp3'/g,m=>"'data:audio/mpeg;base64,"+fs.readFileSync('dist/'+m.slice(1,-1)).toString('base64')+"'")
page=page.replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>'<script>'+embedded(f).replace("if('serviceWorker' in navigator","if(false")+'</script>')
fs.writeFileSync('Pocket Tidy.html',page+'\n<!--\n'+read('baloo-2-license.txt')+'\n'+read('nunito-license.txt')+'\n-->')
