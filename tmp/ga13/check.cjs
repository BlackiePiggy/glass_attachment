const {chromium}=require('playwright'),assert=require('assert'),fs=require('fs');
(async()=>{const chrome=await chromium.launch({channel:'chrome'});try{
const page=await chrome.newPage({viewport:{width:1350,height:930}});let err=[];page.on('pageerror',e=>err.push(String(e)));
await page.goto('file://'+process.cwd()+'/GA13/GA13.html');assert.equal(await page.locator('#board option').count(),17);await page.screenshot({path:'tmp/ga13/preview.png'});for(let i=0;i<17;i++)await page.locator('#board').selectOption(String(i));for(const text of ['姿态','闪存','显示驱动','单目排线','相机','马达']){await page.getByRole('button',{name:text,exact:true}).click();console.log(text,(await page.locator('#spec').innerText()).slice(0,65));await page.locator('#pins button').first().click()}
await page.locator('#q').fill('DRV-OUT');await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.body.scrollWidth<=window.innerWidth));console.log(err);assert(!err.length)
for(let l of await page.locator('a').evaluateAll(ll=>ll.map(x=>x.href).filter(x=>x.startsWith('file:'))))assert(fs.existsSync(new URL(l)))
}finally{await chrome.close()}})()
