const fs=require('fs');process.chdir(__dirname)
let file=fs.readFileSync('index.in','utf8').replace('__JS__',()=>fs.readFileSync('screen.js','utf8'))
for(let [slot,n] of [['DAY','alps'],['NIGHT','night']])file=file.replace('__'+slot+'__','data:image/png;base64,'+fs.readFileSync('scene/'+n+'.png').toString('base64'))
fs.writeFileSync('GA07.html',file)
