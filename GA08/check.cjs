const {chromium}=require('playwright'),assert=require('assert'),fs=require('fs')
process.chdir(__dirname)
;(async()=>{const b=await chromium.launch({channel:'chrome'});try{let p=await b.newPage({viewport:{width:1720,height:1080}});let errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto('file://'+process.cwd()+'/GA08.html');await p.evaluate(()=>freeze(0));await p.waitForTimeout(200)
await p.click('#pair');await p.locator('#scene').screenshot({path:'eyes.png'})
for(let code of ['RT','RB','LT','LB']){
await p.click('[data-pos='+code+']')
assert(await p.evaluate(code=>{let a=document.querySelector('canvas'),eye=a.parentNode,b=a.getBoundingClientRect(),r=eye.getBoundingClientRect();return document.querySelectorAll('canvas').length===1&&eye.id===code[0]&&b.left>r.left&&b.right<r.right&&(code[0]==='R'?b.left>r.left+r.width/2:b.right<r.left+r.width/2)&&(code[1]==='T'?(b.top+b.bottom)/2<r.top+r.height/2:(b.top+b.bottom)/2>r.top+r.height/2)},code))
}
await p.click('#raw');assert(await p.locator('.eye:visible').count()===1);await p.click('#scenes button:first-child');await p.click('#pair')
await p.setViewportSize({width:390,height:844});await p.click('#pair');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=390));await p.click('#pair')
await p.setViewportSize({width:1350,height:920});await p.addStyleTag({content:'#preview{max-width:none}#scene{width:960px;height:540px}body{min-width:1440px}'})
let shots=[]
for(let j of [0,4])for(let code of ['RT','RB']){
 await p.evaluate(({j,code})=>{freeze(j);moveToPos(code)},{j,code})
 let buf=await p.locator('#scene').screenshot();shots.push('<div><div style="padding:14px;font:600 26px system-ui;color:white">右眼 · '+(code==='RT'?'上方':'下方')+'　<span style="color:#92fabc">'+(j?'雪道图':'滑行速览')+'</span></div><img width="100%" src="data:image/png;base64,'+buf.toString('base64')+'"></div>')
}
await p.goto("about:blank");await p.setContent('<body style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0;background:#0e1720">'+shots.join('')+'</body>')
await p.setViewportSize({width:1930,height:1100});await p.waitForTimeout(200);await p.screenshot({path:'compare.png',fullPage:true});await p.setViewportSize({width:1030,height:600});await p.waitForTimeout(250);await p.screenshot({path:'../tmp/small08.png',fullPage:true});console.log(errors)
}finally{await b.close()}})()
