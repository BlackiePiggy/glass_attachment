import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import face from './face.obj'
const $=x=>document.getElementById(x),v=(...p)=>new T.Vector3(...p),s=new T.Scene(),cam=new T.OrthographicCamera(-150,150,150,-150,1,1500),r=new T.WebGLRenderer({antialias:true})
r.setPixelRatio(Math.min(2,devicePixelRatio));$('canvas').appendChild(r.domElement)
let ctl=new OrbitControls(cam,r.domElement);ctl.minZoom=.45;ctl.maxZoom=6
s.background=new T.Color(0xeef3f7)
s.add(new T.HemisphereLight(0xf4fbff,0xc1c7ce,1.62))
for(let [x,y,z,i] of [[-100,150,100,1.9],[150,80,-120,1.1],[10,-20,200,.35]]){let d=new T.DirectionalLight(0xfff8ef,i);d.position.set(x,y,z);s.add(d)}
let head=new T.Group(),glasses=new T.Group(),unit=new T.Group(),ray=new T.Group();s.add(head,glasses,unit,ray)
let g=head,skin=0xb6c5d1,gray=0x23384c,teal=0x008979,ink=0x101f2b,gold=0xdb7937
function part(geo,p,col,alpha=1){let m=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,side:T.DoubleSide,roughness:.56,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1}));m.position.set(...p);g.add(m);return m}
function ball(p,d,col){let m=part(new T.SphereGeometry(1,40,28),p,col);m.scale.set(...d);return m}
function block(p,d,col,rad=1,a=1){return part(new RoundedBoxGeometry(...d,3,rad),p,col,a)}
function tube(p,t,col,closed=false){return part(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>v(...q)),closed),80,t,10,closed),[0,0,0],col)}
let verts=[],ind=[]
for(let l of face.split('\n')){let [key,...a]=l.trim().split(/\s+/);if(key==='v')verts.push(...a.map(x=>x*10));if(key==='f')ind.push(...a.map(x=>parseInt(x)-1))}
let rim=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
let prev=rim
for(let j=1;j<=16;j++){
 let cur=rim.map(i=>{let [x,y,z]=verts.slice(i*3,i*3+3),t=j/16, a=Math.max(0,y/83),b=Math.max(0,-y/95)
 let n=verts.length/3;verts.push(x*(1-.27*t*t),y+Math.sin(Math.PI*t)*24*a*a+6*t*a+29*t*t*b,z*(1-t)-t*55);return n})
 cur.forEach((i,k)=>{let l=(k+1)%cur.length;ind.push(prev[k],prev[l],cur[k],cur[k],prev[l],cur[l])});prev=cur
}
let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setIndex(ind);geom.computeVertexNormals();part(geom,[0,0,0],skin)
ball([0,16,-43],[76,99,84],skin);ball([0,-12,-23],[69,77,57],skin);ball([0,-112,-40],[49,83,47],skin)
for(let a of [-1,1]){
 ball([a*76,-1,-39],[11,30,14],skin);ball([a*83,0,-39],[5,20,9],0x94a9bc)
 ball([a*31.7,26,32],[12,6,8],0xe3eaf0);ball([a*31.7,26,39.2],[4.1,4.1,1.1],0x658095);ball([a*31.7,26,40],[2.2,2.2,.8],ink)
}
g=glasses
for(let a of [-1,1]){
 let p=[[10,37],[15,43],[37,45],[61,43],[66,39],[65,17],[59,10],[38,8],[21,10],[16,15]].map(([x,y])=>[a*x,y,61-x*.058])
 tube(p,1.45,ink,true)
 let shape=new T.Shape(p.map(([x,y])=>new T.Vector2(x,y)))
 part(new T.ShapeGeometry(shape),[0,0,61],0x75bad5,.12).rotation.y=a*.058
 tube([[a*65,37,57],[a*74,37,54],[a*79,37,42],[a*81,36,21],[a*81,34,-21],[a*81,31,-44],[a*80,20,-65],[a*78,3,-73]],2.45,ink)
 block([a*77,37,48],[6,6,9],gray)
}
tube([[-10,36,60],[0,39,61],[10,36,60]],1.7,ink)
g=unit
block([-81,36,29],[11,13,14],teal,2)
block([-87,36,29],[1.5,7,8],gray)
let old=new T.Group(),wave=new T.Group(),r1=new T.Group(),r2=new T.Group();s.add(old,wave);ray.add(r1,r2)
g=old
tube([[-84,32,30],[-84,25,49],[-83,21,68],[-76,21,73]],2.2,gray)
g=unit;block([-87,34,-3],[9,13,39],gray,2.8)
for(let z of [-14,-3,8])block([-92,34,z],[2.4,5,6.5],z===-3?teal:ink,1)
for(let z of [-16,10])block([-81,35,z],[7,8,5],gray)
g=old;tube([[-87,32,16],[-89,27,22],[-89,22,38],[-87,20,58],[-82,21,71],[-75,21,73]],1.1,gold)
g=unit;tube([[-87,34,-22],[-86,34,-39],[-84,30,-56],[-83,16,-65],[-83,-14,-63],[-79,-48,-58],[-74,-76,-48],[-68,-110,-26]],1.3,ink)
block([-87,34,-24],[5,5,8],ink)
g=old;let casing=block([-65,21,73],[24,15,15],gray,3)
function disk(x,rad,len,color){let q=part(new T.CylinderGeometry(rad,rad,len,52),[x,21,73],color);q.rotation.z=Math.PI/2}
disk(-53,6.4,2.5,ink);disk(-51.6,5,1,0x43a89d)
block([-72,21,73],[1,9,10],teal)
let normal=v(1,-5/33,1).normalize(),qt=new T.Quaternion().setFromUnitVectors(v(0,0,1),normal)
function plate(p,d,col,alp){let q=block(v(...p).applyQuaternion(qt).add(v(-32,21,73)).toArray(),d,col,.42,alp);q.quaternion.copy(qt)}
plate([0,0,0],[22,16,.8],0x0eb6c9,.4)
for(let a of [-1,1]){plate([a*11,0,0],[.48,16,.85],teal,1);plate([0,a*8,0],[22,a>0?2:.55,1.3],a>0?gray:teal,1)}
tube([[-62,27,73],[-52,30,75],[-40,28.6,81]],1.3,gray)
g=wave
// Planar waveguide outside the prescription lens, two-point frame attachment
block([-42,26,67],[47,30,1.3],0x43bdd2,.22,.20)
for(let x of [-65.5,-18.5])block([x,26,67],[.44,30,1.42],teal,.19)
for(let y of [11,41])block([-42,y,67],[47,.42,1.42],teal,.18)
block([-32,25,67.68],[17,12,.07],0x05a482,.03,.16)
block([-62,25,67.68],[5,7,.1],0x25b79e,.03,.56)
block([-70,26,66],[13,12,10],gray,2)
block([-65,26,66],[2,11,9],teal,.6)
block([-71,26,71],[4,3,.45],teal,.22)
tube([[-83,34,30],[-82,32,47],[-78,28,60],[-73,27,66]],2,gray)
tube([[-87,32,16],[-88,30,25],[-86,27,43],[-82,25,58],[-76,25,66]],1,gold)
let rail=block([-46,41.4,67],[42,1.5,2.4],gray)
tube([[-71,29,66],[-68,39,67],[-64,41.4,67],[-55,41.4,67]],1.25,gray)
tube([[-26,41,67],[-26,45,66],[-26,46,60],[-26,44,57]],1.3,teal)
g=r1
function beam(p,q,color){let diff=v(...q).sub(v(...p));let len=diff.length();let m=part(new T.CylinderGeometry(.55,.55,len,12),p,color);m.position.addScaledVector(diff,.5);m.quaternion.setFromUnitVectors(v(0,1,0),diff.normalize());let ar=new T.ArrowHelper(diff,v(...p),len*.7,color,3,2);g.add(ar)}
beam([-72,21,73],[-32,21,73],0x00b465);beam([-32,21,73],[-32,26,40],0x00b465);beam([-30,12,138],[-30,26,41],0x176ddb)
g=r2
beam([-69,25,67],[-32,25,67],0x00bd73);beam([-32,25,67],[-32,26,40],0x00bd73);beam([-29,25,124],[-29,26,41],0x176ddb)
let pins=[[-26,21,68],[-64,22,80],[-86,38,29],[-91,34,-4],[-84,-29,-62],[-89,21,49]]
let original=pins.slice(), wp=[[-22,16,67],[-70,26,71],[-86,38,29],[-91,34,-4],[-84,-29,-62],[-85,24,49],[-26,47,65],[-32,25,67]]
pins=wp
let tags=pins.map((p,i)=>{let q=document.createElement('button');q.className='pin';q.textContent=i+1;$('canvas').append(q);q.onclick=()=>select(i);return q})
let notes=['透明片悬在原镜片外侧，略低于右眼平视线。斜置的薄片负责反射字幕光。','小屏在镜筒靠外的一端，光从靠鼻子的那一端射向透明片。这里没有摄像头。','夹在右侧铰链后，软垫只碰镜腿。弯臂托起前方光学组件，折镜腿前先取下。','控制盒在耳朵前的镜腿外侧。三个按键用来播放、暂停和微调字幕时间。','电源线从盒尾往后，绕过耳朵去口袋。接手机或外置电池，二选一。','橙色短线从控制盒通到屏幕。两端做抗拉固定，让夹臂承担重量。']
let wmode=true, prevNotes=notes, wn=['薄波导片与原镜片近似平行，悬在外侧。青色轮廓为示意。','右眼外角是配套的微型投影光机，出厂对准波导入光区。它不拍摄。',prevNotes[2], '控制盒内放蓝牙主控和三键。光机驱动占用体积需按厂商资料复核。',prevNotes[4],'橙色线代表配套柔性排线，按模组的电气要求布线。','第二个软夹固定在镜框上沿，减小转动。夹具不压镜面。','出光区对准瞳孔。浅绿色只是高亮标记，文字位置可在视场内调整。']
let choice=-1,span=240
function select(i){choice=i;$('note').textContent=notes[i];tags.forEach((q,k)=>q.classList.toggle('active',k===i));[...$('items').children].forEach((q,k)=>q.classList.toggle('active',k===i))}
let labels=['透明分光片','屏幕和镜筒','软垫夹具','三键控制盒','供电线','柔性连接线']
function change(on){
 wmode=on;old.visible=r1.visible=!on;wave.visible=r2.visible=on
 $('items').innerHTML='';pins=on?wp:original;notes=on?wn:prevNotes
 $('swap').textContent=on?'切换到分光片':'切换到光波导'
 document.querySelector('strong').innerHTML=on?'<b>GA / 03</b>　光波导夹片':'<b>GA / 02</b>　分光片外挂'
 let names=on?['波导片','微型光机','镜腿夹','控制盒','供电线','柔性排线','上沿夹','出光区']:labels
 tags.forEach((q,i)=>{q.style.display=i<names.length?'':'none'})
 names.forEach((label,i)=>{let el=document.createElement('button');el.textContent=(i+1)+'　'+label;el.onclick=()=>select(i);$('items').append(el)})
 select(0)
}
$('swap').onclick=()=>change(!wmode)
change(true)
function size(){let w=$('canvas').clientWidth,h=$('canvas').clientHeight,l=Math.max(span,span*.72*w/h)/2;cam.left=-l;cam.right=l;cam.top=l*h/w;cam.bottom=-cam.top;cam.updateProjectionMatrix();r.setSize(w,h)}
function view(i){
 let [at,off,w]=[[[-17,10,2],[-187,56,268],232],[[0,15,20],[0,0,280],211],[[-70,5,3],[-300,0,0],211],[[-49,25,38],[0,300,.01],174],[[-51,25,57],[-91,82,192],131]][i]
 span=w;cam.zoom=1;ctl.target.set(...at);cam.position.copy(ctl.target).add(v(...off));ctl.update();size()
 rail.visible=i!==3;ray.visible=i===3;head.visible=i!==3;$('face').checked=head.visible;casing.material.transparent=i===3;casing.material.opacity=i===3?.18:1;casing.material.depthWrite=i!==3
 $('note').textContent=i===3?'俯视时，绿色是字幕光，蓝色是银幕光。光线示意只画出大致方向。':'点编号了解每个零件，拖动旋转，滚轮或双指缩放。'
 tags.forEach(q=>q.classList.remove('active'));[...$('items').children].forEach(q=>q.classList.remove('active'))
 ;[...$('views').children].forEach((q,k)=>q.classList.toggle('active',k===i))
}
;['斜前方','正面','右侧','俯视光路','前端特写'].forEach((t,i)=>{let q=document.createElement('button');q.textContent=t;q.onclick=()=>view(i);$('views').append(q)})
$('face').onchange=()=>head.visible=$('face').checked
$('pins').onchange=()=>tags.forEach(q=>q.hidden=!$('pins').checked)
view(0);window.onresize=size
r.setAnimationLoop(()=>{r.render(s,cam);tags.forEach((q,i)=>{if(!pins[i])return;if(ray.visible&&wmode&&[0,6,7].includes(i)){q.style.visibility="hidden";return}q.style.visibility="visible";let p=v(...pins[i]).project(cam);q.style.left=(1+p.x)*50+'%';q.style.top=(1-p.y)*50+'%'})})
