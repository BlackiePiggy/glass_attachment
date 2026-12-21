const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
process.chdir(__dirname)
;(async()=>{let b=await chromium.launch({channel:'chrome'});try{
let p=await b.newPage({viewport:{width:1500,height:1030}})
const errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto('file://'+process.cwd()+'/GA09.html')
await p.screenshot({path:'overview.png',fullPage:true})
await p.locator('#cards button').nth(2).click()
await p.screenshot({path:'preview.png',fullPage:true})
for(let i=0;i<6;i++){
 await p.locator('#menu button').nth(i).click()
 let src=await p.evaluate(()=>C.toDataURL())
 fs.writeFileSync('HUD/'+'ABCDEF'[i]+'.png',Buffer.from(src.split(',')[1],'base64'))
 if(i!==3){await p.click('#left');await p.click('#right')}
 await p.click('#team');assert.notEqual(await p.evaluate(()=>C.toDataURL()),src);await p.click('#reset')
 assert.equal(await p.evaluate(()=>C.toDataURL()),src)
}
await p.click('#pair');await p.click('[data-pos=LB]');assert.equal(await p.evaluate(()=>C.parentNode.id),'L')
await p.click('#raw');assert(await p.locator('#scene.raw').isVisible());await p.click('#scenes button:first-child')
await p.click('#pair');await p.click('[data-pos=RT]')
await p.click('#back')
for(const width of [390,780,1180,1440]){
 await p.setViewportSize({width,height:860})
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 await p.locator('#cards button').nth(3).click()
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 await p.click('#back')
}
await p.evaluate(()=>openPage(0))
await p.addStyleTag({content:'#scene{position:fixed;inset:0;z-index:9;width:100vw;height:100vh;border-radius:0}'})
await p.setViewportSize({width:1600,height:900})
for(let i=0;i<6;i++){await p.evaluate(i=>openPage(i),i);await p.waitForTimeout(120);await p.screenshot({path:'POV/'+'ABCDEF'[i]+'.png'})}
assert.deepEqual(errors,[]);console.log('6 views / HUD / POV / controls / responsive checks passed')
}finally{await b.close()}})()
