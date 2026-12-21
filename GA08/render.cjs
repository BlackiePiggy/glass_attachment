const {chromium}=require('playwright'),fs=require('fs')
process.chdir(__dirname)
;(async()=>{let b=await chromium.launch({channel:'chrome'});try{
let p=await b.newPage({viewport:{width:1520,height:980}});p.on('pageerror',e=>console.log('ERROR',e));await p.goto('file://'+process.cwd()+'/GA08.html');await p.waitForTimeout(380);await p.click('#menu button:nth-of-type(5)');await p.screenshot({path:'preview.png',fullPage:true})
await p.addStyleTag({content:'#scene{position:fixed;inset:0;z-index:9;width:100vw;height:100vh;border-radius:0}'});await p.setViewportSize({width:1600,height:900})
for(let i=0;i<20;i++){
 let [id,src]=await p.evaluate(i=>{freeze(i);return [String(i+1).padStart(2,'0')+'-'+document.querySelector('h1').textContent,document.querySelector('canvas').toDataURL().split(',')[1]]},i)
 fs.writeFileSync('HUD/'+id+'.png',Buffer.from(src,'base64'))
 if(!process.env.QUICK||[0,1,2,4,5].includes(i))await p.screenshot({path:'POV/'+id+'.png'})
}
let ims=fs.readdirSync('HUD').filter(n=>n.endsWith('.png')).sort()
await p.setContent('<body style="background:#030a0c;margin:0;display:grid;grid-template-columns:repeat(4,1fr)">'+ims.map((f,i)=>'<div style="border:1px solid #263738;padding:10px 12px"><p style="font:600 18px system-ui;color:#c1ced3;margin:0 0 10px">'+f.slice(0,-4).replace('-','　')+'</p><img width=100% src="data:image/png;base64,'+fs.readFileSync('HUD/'+f).toString('base64')+'"></div>').join('')+'</body>');await p.setViewportSize({width:2000,height:1100});await p.screenshot({path:'overview.png',fullPage:true});await p.setViewportSize({width:1160,height:500});await p.screenshot({path:'../tmp/mini07.png',fullPage:true})
}finally{await b.close()}})()
