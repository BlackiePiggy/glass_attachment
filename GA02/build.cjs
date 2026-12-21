const fs=require('fs');process.chdir(__dirname)
let js=require('esbuild').buildSync({entryPoints:['wear.js'],bundle:true,write:false,minify:true,loader:{'.obj':'text'},nodePaths:[process.env.NODE_PATH]}).outputFiles[0].text
fs.writeFileSync('GA02.html',fs.readFileSync('layout.html','utf8')+'<script>'+js.replaceAll('</script','<\\/script>')+'</script><!-- MediaPipe canonical face model / Google, adapted as fitting reference. '+fs.readFileSync('Apache.txt')+fs.readFileSync('../tmp/node_modules/three/LICENSE')+' -->')
