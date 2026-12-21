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
tube([[-84,32,30],[-84,25,49],[-83,21,68],[-76,21,73]],2.2,gray)
block([-87,34,-3],[9,13,39],gray,2.8)
for(let z of [-14,-3,8])block([-92,34,z],[2.4,5,6.5],z===-3?teal:ink,1)
for(let z of [-16,10])block([-81,35,z],[7,8,5],gray)
tube([[-87,32,16],[-89,27,22],[-89,22,38],[-87,20,58],[-82,21,71],[-75,21,73]],1.1,gold)
tube([[-87,34,-22],[-86,34,-39],[-84,30,-56],[-83,16,-65],[-83,-14,-63],[-79,-48,-58],[-74,-76,-48],[-68,-110,-26]],1.3,ink)
block([-87,34,-24],[5,5,8],ink)
let casing=block([-65,21,73],[24,15,15],gray,3)
function disk(x,rad,len,color){let q=part(new T.CylinderGeometry(rad,rad,len,52),[x,21,73],color);q.rotation.z=Math.PI/2}
disk(-53,6.4,2.5,ink);disk(-51.6,5,1,0x43a89d)
block([-72,21,73],[1,9,10],teal)
let normal=v(1,-5/33,1).normalize(),qt=new T.Quaternion().setFromUnitVectors(v(0,0,1),normal)
function plate(p,d,col,alp){let q=block(v(...p).applyQuaternion(qt).add(v(-32,21,73)).toArray(),d,col,.42,alp);q.quaternion.copy(qt)}
plate([0,0,0],[22,16,.8],0x0eb6c9,.4)
for(let a of [-1,1]){plate([a*11,0,0],[.48,16,.85],teal,1);plate([0,a*8,0],[22,a>0?2:.55,1.3],a>0?gray:teal,1)}
tube([[-62,27,73],[-52,30,75],[-40,28.6,81]],1.3,gray)
g=ray
function beam(p,q,color){let diff=v(...q).sub(v(...p));let len=diff.length();let m=part(new T.CylinderGeometry(.55,.55,len,12),p,color);m.position.addScaledVector(diff,.5);m.quaternion.setFromUnitVectors(v(0,1,0),diff.normalize());let ar=new T.ArrowHelper(diff,v(...p),len*.7,color,3,2);ray.add(ar)}
beam([-72,21,73],[-32,21,73],0x00b465);beam([-32,21,73],[-32,26,40],0x00b465);beam([-30,12,138],[-30,26,41],0x176ddb)
let pins=[[-26,21,68],[-64,22,80],[-86,38,29],[-91,34,-4],[-84,-29,-62],[-89,21,49]]
let tags=pins.map((p,i)=>{let q=document.createElement('button');q.className='pin';q.textContent=i+1;$('canvas').append(q);q.onclick=()=>select(i);return q})
let notes=['透明片悬在原镜片外侧，略低于右眼平视线。斜置的薄片负责反射字幕光。','小屏在镜筒靠外的一端，光从靠鼻子的那一端射向透明片。这里没有摄像头。','夹在右侧铰链后，软垫只碰镜腿。弯臂托起前方光学组件，折镜腿前先取下。','控制盒在耳朵前的镜腿外侧。三个按键用来播放、暂停和微调字幕时间。','电源线从盒尾往后，绕过耳朵去口袋。接手机或外置电池，二选一。','橙色短线从控制盒通到屏幕。两端做抗拉固定，让夹臂承担重量。']
let choice=-1,span=240
function select(i){choice=i;$('note').textContent=notes[i];tags.forEach((q,k)=>q.classList.toggle('active',k===i));[...$('items').children].forEach((q,k)=>q.classList.toggle('active',k===i))}
;['透明分光片','屏幕和镜筒','软垫夹具','三键控制盒','供电线','柔性连接线'].forEach((label,i)=>{let el=document.createElement('button');el.textContent=(i+1)+'　'+label;el.onclick=()=>select(i);$('items').append(el)})
function size(){let w=$('canvas').clientWidth,h=$('canvas').clientHeight,l=Math.max(span,span*.72*w/h)/2;cam.left=-l;cam.right=l;cam.top=l*h/w;cam.bottom=-cam.top;cam.updateProjectionMatrix();r.setSize(w,h)}
function view(i){
 let [at,off,w]=[[[-17,10,2],[-133,87,268],248],[[0,15,20],[0,0,280],211],[[-70,5,3],[-300,0,0],211],[[-49,25,38],[0,300,.01],174],[[-51,25,57],[-35,115,188],121]][i]
 span=w;cam.zoom=1;ctl.target.set(...at);cam.position.copy(ctl.target).add(v(...off));ctl.update();size()
 ray.visible=i===3;head.visible=i!==3;$('face').checked=head.visible;casing.material.transparent=i===3;casing.material.opacity=i===3?.18:1;casing.material.depthWrite=i!==3
 $('note').textContent=i===3?'俯视时，绿色是字幕光，蓝色是银幕光。光线示意只画出大致方向。':'点编号了解每个零件，拖动旋转，滚轮或双指缩放。'
 tags.forEach(q=>q.classList.remove('active'));[...$('items').children].forEach(q=>q.classList.remove('active'))
 ;[...$('views').children].forEach((q,k)=>q.classList.toggle('active',k===i))
}
;['斜前方','正面','右侧','俯视光路','前端特写'].forEach((t,i)=>{let q=document.createElement('button');q.textContent=t;q.onclick=()=>view(i);$('views').append(q)})
$('face').onchange=()=>head.visible=$('face').checked
$('pins').onchange=()=>tags.forEach(q=>q.hidden=!$('pins').checked)
view(0);window.onresize=size
r.setAnimationLoop(()=>{r.render(s,cam);tags.forEach((q,i)=>{let p=v(...pins[i]).project(cam);q.style.left=(1+p.x)*50+'%';q.style.top=(1-p.y)*50+'%'})})
