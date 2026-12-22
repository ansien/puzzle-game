// Package a complete Pages release without changing the editable game in dist.
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const assert=require('node:assert/strict')
const read=name=>fs.readFileSync('dist/'+name)
const names=fs.readdirSync('dist').sort()
const hash=createHash('sha256').update(fs.readFileSync(__filename))
for(const name of names)hash.update(name).update(read(name))
const release=hash.digest('hex').slice(0,16)
const dir='assets/'+release+'/'
const worker='sw-'+release+'.js'
fs.mkdirSync('site/'+dir,{recursive:true})
const write=(name,body)=>fs.writeFileSync('site/'+name,body)
const files=names.filter(name=>name!=='sw.js')
for(const name of files){
 let body=read(name)
 if(name==='index.html'){
  body=body.toString().replace(/(src|href)="([^"]+)"/g,(_,attr,file)=>{
   assert(files.includes(file),file)
   return attr+'="'+dir+file+'"'
  })
  write('index.html',body)
  // An entry point outside the original cache-first worker's URL list.
  write('play.html',body)
 }else if(name==='manifest.webmanifest'){
  const manifest=JSON.parse(body)
  manifest.start_url=manifest.scope='../../'
  body=JSON.stringify(manifest,null,2)
 }else if(name==='music.js'||name==='play.js'){
  // URLs created by the game resolve against the document, unlike CSS fonts.
  body=body.toString().replace(/(track\d+\.mp3|install-\w+\.png)/g,file=>{
   assert(files.includes(file),file)
   return dir+file
  })
  if(name==='play.js'){
   body=body.replace("register('./sw.js')","register('./"+worker+"',{updateViaCache:'none'})")
   assert(body.includes(worker))
  }
 }
 write(dir+name,body)
}
const paths=files.map(name=>'./'+dir+name)
const source=read('sw.js').toString()
 .replace("const release='local'","const release='"+release+"'")
 .replace(/^const files=.*$/m,'const files='+JSON.stringify(paths))
assert(source.includes(dir))
write(worker,source)
write('sw.js',source)
console.log('Packaged',release,files.length,'files')
