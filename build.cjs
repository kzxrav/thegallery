const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8')
let html=read('page').replace('SCRIPT',()=>read('audio.js')+'\n'+read('scene.js')).replace(/@(home|clean|flowers|[0-6])@/g,(_,i)=>'data:image/webp;base64,'+fs.readFileSync(i+'.webp').toString('base64'))
fs.writeFileSync('index.html',html)
