const $=s=>document.getElementById(s), C=$('hud'),c=C.getContext('2d'),G='#76ff88',tau=2*Math.PI
let pos='RT',paired=false,environment=0,page=0,angle=0,relief=1,team=true,scene=$('scene')
const pi=Math.PI,rad=d=>d*pi/180,cl=(x,l,h)=>Math.max(l,Math.min(h,x))
function alpha(a,f){c.save();c.globalAlpha*=a;f();c.restore()}
function tx(x,y,s,h=24,a='left',w=600){c.font=w+' '+h+'px "DIN Alternate","Arial","PingFang SC",sans-serif';c.textAlign=a;c.fillText(s,x,y)}
function path(p,w=2,d=[],fill=false){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=w;c.setLineDash(d);if(fill)c.fill();else c.stroke();c.setLineDash([])}
function ln(x,y,u,v,w=2,d=[]){path([[x,y],[u,v]],w,d)}
function arc(x,y,r,a=0,b=360,w=2,fill=false){c.beginPath();c.arc(x,y,r,rad(a),rad(b));c.lineWidth=w;fill?c.fill():c.stroke()}
function dot(x,y,r){arc(x,y,r,0,360,0,true)}
function box(x,y,w,h,r=5,l=2){c.beginPath();c.roundRect(x,y,w,h,r);c.lineWidth=l;c.stroke()}
function diamond(x,y,r=9){path([[x,y-r],[x+r,y],[x,y+r],[x-r,y],[x,y-r]],3)}
const routes=[[[.26,.07],[.36,.22],[.32,.32],[.47,.51],[.43,.61],[.56,.77],[.51,.93]],[[.26,.07],[.16,.28],[.19,.44],[.12,.6],[.27,.79],[.51,.93]],[[.26,.07],[.54,.18],[.68,.33],[.65,.56],[.76,.73],[.51,.93]],[[.32,.32],[.57,.37],[.68,.33]],[[.43,.61],[.27,.79]],[[.47,.51],[.65,.56]],[[.68,.33],[.86,.46],[.9,.64],[.76,.73]]]
const variants=[
 ['等高线沙盘','看山坡的陡缓和雪道分布','等高线越密，地形越陡。粗线跟随 07 号道，细线表示其他雪道。可左右旋转对照两侧山脊。'],
 ['山脊切片','从山脚看山脊与沟谷','每条横线对应一次地形采样，前排遮住后排。亮线叠加在地形上，方便查看分叉。'],
 ['立体雪道网','看岔路和雪道如何汇合','隐藏山体，把雪道投到基准面上。双线标记 07 号道，圆点是路口，竖线提示相对高度。'],
 ['顺坡前视','预览前方的岔口与转弯','从本人后上方朝山脚看。宽带是 07 号道，左支线通往小宇所在雪道。上坡队友用后方标记代替。此视图锁定朝向，未与真实雪景配准。'],
 ['队友高差','区分谁在上坡、谁在下坡','以本人海拔为零面，虚线把队友投到这个面上。正负值是相对海拔，环线表示水平距离。连线不表示可通行。'],
 ['单道剖面','看本趟还要下降多少','侧看 07 号道，竖线表示相对终点的高度。实线段是剩余路线，虚线段是已滑路线。队友位于其他雪道，仅标出相对位置。']
]
const me=routes[0][3],lin=routes[2][2],yu=routes[1][4],start=routes[0][0],end=routes[0][6]
const mix=(a,b,t)=>a+(b-a)*t, lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const samples=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
function dense(r,n=14){return r.slice(1).flatMap((b,i)=>samples(n,t=>lerp(r[i],b,t)).slice(i?1:0))}
function z(x,y){
 const peak=(a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((y-b)/h)**2))
 return 1-y+.34*peak(.27,.09,.145,.17)+.28*peak(.78,.18,.16,.15)+.17*peak(.05,.45,.13,.19)+.18*peak(.86,.57,.11,.15)-.11*peak(.42,.34,.14,.15)+.085*Math.cos(17*x-4*y)*Math.sin(6*y)*(1-y)
}
const elevation=p=>2368+Math.round(360*(z(...p)-z(...me)))
const delta=p=>(elevation(p)>2368?'+':'−')+Math.abs(elevation(p)-2368)+' m'
const shift=(p,x,y)=>[p[0]+x,p[1]+y]
function knockout(f){c.save();c.globalCompositeOperation='destination-out';f();c.restore()}
function pin(p,self=false,dir=0){
 c.save();c.translate(...p);c.rotate(rad(dir))
 knockout(()=>dot(0,0,self?22:15))
 if(self){path([[0,-17],[14,14],[0,8],[-14,14],[0,-17]],1,[],true);alpha(.75,()=>arc(0,0,23,24,156,3))}
 else{diamond(0,0,11);dot(0,0,3)}
 c.restore()
}
function tag(p,s,dx=0,dy=-34,h=24){
 let w=[...s].reduce((sum,k)=>sum+(k.charCodeAt(0)>255?1:.56)*h,0)+14
 let x=cl(p[0]+dx,12+w/2,628-w/2),y=cl(p[1]+dy,64+h/2,414-h/2)
 c.clearRect(x-w/2,y-h*.58,w,h*1.16)
 tx(x,y+h*.34,s,h,'center',650)
}
function people(P,dir=0){
 let a=P(lin),b=P(yu),m=P(me)
 if(team){tag(a,'阿林',page===5?0:49,page===5?-35:-17);tag(b,'小宇',page===5?0:-49,page===5?-35:-8);pin(a);pin(b)}
 pin(m,true,dir)
}
const mesh=samples(44,x=>samples(44,y=>[x,y,z(x,y)]))
const rims=[[[0,0],[1,0]],[[1,0],[1,1]],[[1,1],[0,1]],[[0,1],[0,0]]]
function mapper(fn,points,rect=[48,79,592,407]){
 let xy=points.map(fn),xs=xy.map(q=>q[0]),ys=xy.map(q=>q[1]),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys)
 return p=>{let [x,y]=fn(p);return [mix(rect[0],rect[2],(x-l)/(r-l)),mix(rect[1],rect[3],(y-t)/(b-t))]}
}
function projection(i){
 let a=rad([26,-10,-12][i]+angle*(i===2?.46:1)),cs=Math.cos(a),sn=Math.sin(a)
 let fn=([x,y,h=z(x,y)])=>[x*cs-y*sn,(x*sn+y*cs)*[.57,.44,.42][i]-h*[.73,.98,.8][i]*relief]
 let all=mesh.flat().concat(rims.map(([p])=>[...p,-.09]))
 return mapper(fn,all,i===1?[34,72,606,414]:[48,74,592,412])
}
function base(P,floor=-.09,grid=false){
 const flat=p=>P([...p,floor])
 alpha(.55,()=>rims.forEach(r=>path(r.map(flat),2)))
 if(grid)alpha(.24,()=>{for(let i=1;i<8;i++){path([[i/8,0],[i/8,1]].map(flat),1.4);path([[0,i/8],[1,i/8]].map(flat),1.4)}})
}
function contour(P){
 base(P)
 for(let r of rims){
  let edge=dense(r,44)
  alpha(.56,()=>path(edge.map(P),2.2))
  alpha(.18,()=>edge.forEach((p,i)=>{if(i%2===0)path([P(p),P([...p,-.09])],1.5)}))
 }
 for(let k=0;k<21;k++){
  let h=k/15;c.beginPath()
  for(let i=0;i<44;i++)for(let j=0;j<44;j++){
   let cell=[mesh[i][j],mesh[i+1][j],mesh[i+1][j+1],mesh[i][j+1]],v=[]
   cell.forEach((a,l)=>{let b=cell[(l+1)%4];if((a[2]>h)!=(b[2]>h))v.push(P([...lerp(a,b,(h-a[2])/(b[2]-a[2])),h]))})
   for(let l=0;l<v.length;l+=2){c.moveTo(...v[l]);c.lineTo(...v[l+1])}
  }
  alpha(k%3?.36:.65,()=>{c.lineWidth=k%3?1.55:2.25;c.stroke()})
 }
}
function ridges(P){
 for(let i=0;i<=28;i++){
  let y=i/28,ps=samples(90,x=>P([x,y]))
  let poly=ps.concat([P([1,y,-.09]),P([0,y,-.09])])
  knockout(()=>path(poly,1,[],true))
  alpha(.055,()=>path(poly,1,[],true))
  alpha(i%4?.48:.82,()=>path(ps,i%4?1.8:2.6))
 }
}
function network(P){
 base(P,-.09,true)
 routes.forEach((r,i)=>{
  alpha(i?.22:.46,()=>path(r.map(p=>P([...p,-.09])),i?1.8:3,[4,6]))
  for(let p of r)alpha(.43,()=>path([P(p),P([...p,-.09])],1.8,[5,5]))
 })
}
function trails(P,i){
 routes.slice(1).forEach(r=>{let pts=dense(r).map(P)
  knockout(()=>path(pts,8));alpha(i===2?.92:.75,()=>path(pts,i===2?4.7:3.8))
 })
 let pts=dense(routes[0]).map(P)
 knockout(()=>path(pts,16));path(pts,i===2?13:8)
 if(i===2)knockout(()=>path(pts,5))
 for(let p of [start,end,routes[0][2],routes[0][4],routes[2][3],routes[2][4]]){
  let q=P(p);knockout(()=>dot(...q,8));arc(...q,6,0,360,3)
 }
 if(i===2){tag(P(routes[1][2]),'03',-49,-7);tag(P(routes[2][3]),'12',36,-19);tag(P(routes[0][5]),'07',-42,14)}
 else{tag(P(start),elevation(start)+' m',64,1,21);tag(P(end),elevation(end)+' m',64,5,21)}
 people(P,Math.atan2(P(routes[0][4])[0]-P(me)[0],P(me)[1]-P(routes[0][4])[1])*180/pi)
}
function downhill(){
 const P=([x,y])=>{
  let d=1+7*(y-.51)
  return [320+1050*(x-.47)/d,62+(308-140*(z(x,y)-z(.47,.51))*relief)/d]
 }
 c.save();c.beginPath();c.rect(20,62,600,352);c.clip()
 for(let j=0;j<=20;j++){
  let y=.49+j*.028
  alpha(j%4?.24:.45,()=>path(samples(60,x=>P([x,y])),j%4?1.5:2.2))
 }
 for(let x=0;x<1.01;x+=.1)alpha(.22,()=>path(samples(28,t=>P([x,.49+.56*t])),1.5))
 for(let r of [routes[1].slice(3),routes[2].slice(3),routes[4],routes[5],routes[6].slice(1)]){
  let line=dense(r).map(P);knockout(()=>path(line,11));alpha(.87,()=>path(line,5))
 }
 let r=dense([[.477,.48],...routes[0].slice(3)])
 let sides=[-.047,.047].map(w=>r.map(([x,y])=>P([x+w,y])))
 let band=sides[0].concat(sides[1].slice().reverse())
 knockout(()=>path(band,1,[],true));alpha(.23,()=>path(band,1,[],true));sides.forEach(s=>path(s,4))
 path(r.map(P),3,[12,12])
 for(let v of [.54,.565,.59,.64,.69,.74,.83,.91]){
  let seg=routes[0].findIndex(p=>p[1]>=v),a=routes[0][seg-1],b=routes[0][seg],p=lerp(a,b,(v-a[1])/(b[1]-a[1]))
  for(let w of [-.054,.054]){let q=P(shift(p,w,0));path([q,shift(q,0,-27/(1+(v-.51)*7))],3)}
 }
 c.restore()
 let fin=P(end);path([fin,shift(fin,0,-44)],3)
 path([shift(fin,0,-44),shift(fin,29,-34),shift(fin,0,-24)],2,[],true)
 tag(fin,'山脚',64,-34,22)
 tag(P(routes[0][4]),'07',67,-4,26)
 if(team){pin(P(yu));tag(P(yu),'小宇',-48,-12);tag([27,100],'↓  阿林在后方',74,-3,23)}
 pin(P(me),true,-12)
}
function friends(){
 let a=rad(angle),cs=Math.cos(a),sn=Math.sin(a)
 function P([x,y,h=0]){
  let u=x-me[0],v=y-me[1]
  return [320+(u*cs-v*sn)*594,235+(u*sn+v*cs)*186-h*.68*relief]
 }
 for(let i=1;i<=3;i++){
  let ring=samples(96,t=>P(shift(me,.15*i*Math.cos(t*tau),.15*i*Math.sin(t*tau))))
  alpha(.7,()=>path(ring,2.2,i===3?[]:[5,6]))
 }
 for(let i=0;i<24;i++){
  let x=Math.cos(i*pi/12),y=Math.sin(i*pi/12)
  alpha(.55,()=>path([P(shift(me,.45*x,.45*y)),P(shift(me,(i%6?.47:.5)*x,(i%6?.47:.5)*y))],2))
 }
 c.save();c.beginPath();c.ellipse(320,235,268,92,0,0,tau);c.clip()
 for(let r of routes)alpha(r===routes[0]?.7:.32,()=>path(r.map(P),r===routes[0]?5:2.5))
 c.restore()
 if(team)for(let [p,name] of [[lin,'阿林'],[yu,'小宇']]){
  let q=P(p),m=P([...p,elevation(p)-2368])
  path([q,m],3,[6,6]);arc(...q,7,0,360,3)
  let side=m[0]>320?1:-1
  let edge=m[1]<112||m[1]>358;tag(m,name+'  '+delta(p),edge?side*104:side*48,edge?0:(p===lin?-36:36),25);pin(m)
 }
 pin(P(me),true,angle+180)
}
function profile(){
 let a=rad(-7+angle*.53),cs=Math.cos(a),sn=Math.sin(a)
 let fn=([x,y,h=z(x,y)])=>[y*cs+x*sn,.34*(x*cs-y*sn)-h*.92*relief]
 let P=mapper(fn,mesh.flat().concat(rims.map(([q])=>[...q,z(...end)])),[36,68,604,403])
 const ground=p=>P([...p,z(...end)])
 alpha(.26,()=>{for(let j=0;j<=5;j++)path([[j/5,0],[j/5,1]].map(ground),1.8);for(let j=0;j<=10;j++)path([[0,j/10],[1,j/10]].map(ground),1.6)})
 for(let r of routes.slice(1,3))alpha(.3,()=>path(dense(r).map(P),2.2,[5,5]))
 let r=dense(routes[0],12)
 alpha(.11,()=>path(r.map(P).concat(r.map(ground).reverse()),1,[],true))
 r.forEach((q,i)=>alpha(i%12?.35:.82,()=>path([P(q),ground(q)],i%12?1.6:3)))
 alpha(.65,()=>path(r.map(ground),2.4))
 path(dense(routes[0].slice(0,4)).map(P),5,[10,10]);path(dense(routes[0].slice(3)).map(P),8)
 for(let p of [start,end]){dot(...P(p),7);tag(P(p),elevation(p)+' m',p===start?62:-16,p===start?6:33,22)}
 if(team)for(let p of [lin,yu]){path([P(p),ground(p)],2,[3,6])}
 people(P,110+angle)
}
function render(){
 c.clearRect(0,0,640,480);c.lineCap=c.lineJoin='round';c.strokeStyle=c.fillStyle=G
 if(page<3){let P=projection(page);[contour,ridges,network][page](P);trails(P,page)}
 else [downhill,friends,profile][page-3]()
 const info=['地形总览','山脊视图','雪道分布','前方岔口','队友位置','剩余落差'][page]
 const right=['松岭','松岭','松岭','朝向山脚','相对海拔','07 号道'][page]
 path([[22,42],[36,17],[50,42],[22,42]],3);path([[43,29],[51,16],[66,42],[50,42]],3)
 tx(81,44,info,29);tx(616,44,right,25,'right')
 alpha(.44,()=>ln(25,59,615,59,2))
 alpha(.44,()=>ln(25,425,615,425,2))
 tx(24,461,page===4?'本人  2,368 m':page===5?'至山脚落差':'07  号道',26)
 tx(616,462,page===4?(team?'2 人在线':'队友隐藏'):page===5?(2368-elevation(end))+' m':'2,368 m',30,'right')
}
function layout(){
 let side=pos[0],right=side==='R',up=pos[1]==='T',dual=paired&&environment!==3
 scene.style.setProperty('--x',right?'73%':'27%')
 scene.style.setProperty('--y',up?'29%':'71%')
 scene.classList.toggle('dual',dual)
 for(let e of ['L','R']){
  let ob=$(e);ob.hidden=e!==side&&!dual
  if(e===side&&C.parentNode!==ob)ob.appendChild(C)
  ob.querySelector('span').textContent=(e==='L'?'左眼':'右眼')+(side===e?'  ·  HUD':'  ·  透视')
 }
 document.querySelectorAll('[data-pos]').forEach(el=>{el.classList.toggle('active',el.dataset.pos===pos);el.setAttribute('aria-pressed',el.dataset.pos===pos)})
 $('pair').classList.toggle('active',dual);$('pair').setAttribute('aria-pressed',dual)
 $('pair').textContent=dual?'返回单眼预览':'左右眼对照'
 $('flip').disabled=environment===3
 $('pair').disabled=environment===3

 render(performance.now())
}
function moveToPos(k){pos=k;if(environment===3)mode(0);else layout()}
document.querySelectorAll('[data-pos]').forEach(b=>b.onclick=()=>moveToPos(b.dataset.pos))
$('flip').onclick=()=>moveToPos(pos[0]+(pos[1]==='B'?'T':'B'))
$('pair').onclick=()=>{paired=!paired;layout()}
function mode(i){environment=i;scene.className=['','snow','night','raw'][i];[...$('scenes').children].forEach((el,k)=>el.classList.toggle('active',k===i));$('light').disabled=$('scale').disabled=i===3;layout()}
;[...$('scenes').children].forEach((b,i)=>b.onclick=()=>mode(i))
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else if(scene.requestFullscreen)scene.requestFullscreen();else window.scrollTo(0,scene.offsetTop)}
$('full').onclick=fullscreen;scene.ondblclick=fullscreen
const letter=n=>String.fromCharCode(n+65)
function openPage(i){
 page=(i+6)%6
 $('grid').hidden=true;$('detail').hidden=$('back').hidden=$('full').hidden=false
 $('select').value=page;$('title').textContent=variants[page][0];$('note').textContent=variants[page][2]
 $('count').textContent=letter(page)+' / 06'
 ;[...$('menu').children].forEach((b,n)=>b.classList.toggle('active',n===page))
 $('rot').hidden=page===3
 angle=0;adjust(0);layout()
}
function compare(){
 $('grid').hidden=false;$('detail').hidden=$('back').hidden=$('full').hidden=true;window.scrollTo(0,0)
}
$('back').onclick=compare
function adjust(d){
 angle=cl(angle+d,-30,30);render();$('left').disabled=angle<=-30;$('right').disabled=angle>=30
}
$('left').onclick=()=>adjust(-10);$('right').onclick=()=>adjust(10)
function update(){
 relief=+$('relief').value/100;$('gain').textContent=String(Math.round(relief*100))+'%'
 scene.style.setProperty('--size',$('scale').value+'%');scene.style.setProperty('--power',$('light').value/100)
 $('team').classList.toggle('active',team);$('team').setAttribute('aria-pressed',team);adjust(0)
}
for(let k of ['light','scale','relief'])$(k).oninput=update
$('team').onclick=()=>{team=!team;update()}
$('reset').onclick=()=>{angle=0;team=true;$('relief').value=$('light').value=100;$('scale').value=33;update()}
$('prev').onclick=()=>openPage(page-1);$('next').onclick=()=>openPage(page+1)
$('select').onchange=e=>openPage(+e.target.value)
variants.forEach(([title,sub],i)=>{
 let b=document.createElement('button');b.innerHTML='<span>'+letter(i)+'</span>'+title;b.onclick=()=>openPage(i);$('menu').append(b)
 $('select').add(new Option(letter(i)+' · '+title,i))
 let card=document.createElement('button');card.innerHTML='<canvas width="640" height="480"></canvas><b><em>↗</em><i>'+letter(i)+'</i>'+title+'</b><span>'+sub+'</span>'
 page=i;render();card.firstChild.getContext('2d').drawImage(C,0,0);card.onclick=()=>{openPage(i);window.scrollTo(0,0)};$('cards').append(card)
})
page=0;layout();update()
window.onkeydown=e=>{
 if(document.fullscreenElement&&e.key==='Escape')return
 if(e.key==='Escape'){compare();return}
 if(e.target.matches('input,select')||e.metaKey||e.altKey||e.ctrlKey)return
 if(!e.repeat&&/^[a-f]$/i.test(e.key)&&!$('grid').hidden){openPage(e.key.toUpperCase().charCodeAt(0)-65);return}
 if(!$('grid').hidden)return
 if(e.key.toLowerCase()==='e')moveToPos((pos[0]==='R'?'L':'R')+pos[1])
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();moveToPos(pos[0]+(e.key==='ArrowUp'?'T':'B'))}
 if(e.key==='ArrowLeft')openPage(page-1);if(e.key==='ArrowRight')openPage(page+1);if(e.key==='f')fullscreen()
}
let touch=0;scene.ontouchstart=e=>touch=e.touches[0].clientX;scene.ontouchend=e=>{let d=e.changedTouches[0].clientX-touch;if(Math.abs(d)>45)openPage(page+(d<0?1:-1))}
