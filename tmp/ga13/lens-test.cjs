const {chromium}=require('playwright'), assert=require('assert')
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{const p=await b.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e))
await p.goto('file://'+process.cwd()+'/GA13/GA13.html')
for(let label of ['内托','拆解','右眼裸片']){await p.getByRole('button',{name:label,exact:true}).click();await p.locator('#wave').evaluate(i=>i.decode());console.log(await p.locator('#waveCaption').innerText());assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))}
await p.getByText('旋转查看').click();await p.waitForSelector('#views button.sel',{timeout:5000});assert.equal(await p.innerText('#views button.sel'),'只看镜片')
await p.getByText('只看外挂',{exact:true}).click();await p.uncheck('#plain');await p.getByText('镜片拆解',{exact:true}).click();await p.getByText('只看镜片',{exact:true}).click();assert(!errors.length);console.log('WebGL OK')
}finally{await b.close()}})()
