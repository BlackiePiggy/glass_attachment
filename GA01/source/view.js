import * as T from "three"
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js"
import data from "./mesh.json"
document.body.innerHTML=`<header><b>GA / 01</b>　近眼字幕光学台架　<small>REV A　·　单位 mm</small></header>
<div id="bar"><button id="iso">轴测</button><button id="topV">俯视</button><button id="front">正视</button><button id="path">显示光路</button>　装配 <input id="slider" type="range" value="0"> 分解</div>
<footer><strong id="tip">拖动旋转 · 滚轮缩放 · 点选零件查看装配提示</strong><br>台架验证用　/　绿色为字幕主光线，蓝色为环境光　/　镜片曲面及屏板为占位，软垫、止脱胶带与外接电路省略</footer>`
const $=x=>document.getElementById(x)
let renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2));document.body.appendChild(renderer.domElement)
let s=new T.Scene(),c=new T.OrthographicCamera(-1,1,1,-1,.5,1500)
s.background=new T.Color(0xf1f5f8)
c.up.set(0,0,1);let ctl=new OrbitControls(c,renderer.domElement)
s.add(new T.HemisphereLight(0xffffff,0xe2ecff,1.65))
for(let [x,y,z,i] of [[60,-60,120,2.05],[-95,40,55,1.2]]){let d=new T.DirectionalLight(0xffffff,i);d.position.set(x,y,z);s.add(d)}
let M=data.map(k=>{
 let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(k.p,3));g.setIndex(k.f);g.computeVertexNormals()
 let o=new T.Mesh(g,new T.MeshStandardMaterial({color:k.col,roughness:.65,metalness:.16,transparent:k.a<1,opacity:k.a,side:T.DoubleSide,depthWrite:k.a==1}))
 o.add(new T.LineSegments(new T.EdgesGeometry(g,25),new T.LineBasicMaterial({color:0x102934,transparent:true,opacity:.49})));o.userData=k;s.add(o);return o
})
let rays=new T.Group();s.add(rays);rays.visible=false
function ray(x,y,z,dx,dy,L,color){let a=new T.ArrowHelper(new T.Vector3(dx,dy,0),new T.Vector3(x,y,z),L,color,4,2);rays.add(a)
 let rod=new T.Mesh(new T.CylinderGeometry(.44,.44,L-3,10),new T.MeshBasicMaterial({color}));rod.position.set(x+dx*(L-3)/2,y+dy*(L-3)/2,z);rod.rotation.z=dx*Math.PI/2;rays.add(rod)}
ray(0,-35,29,0,1,67,0x1476ff);ray(-62,0,31,1,0,34,0x00ca6e);ray(-28,0,31,1,0,28,0x00ca6e);ray(0,0,31,0,1,35,0x00ca6e)
let e=0
function resize(){let w=innerWidth,h=innerHeight,r=Math.max((145+e*33)*h/w,108+e*50)/2;c.top=r;c.bottom=-r;c.right=r*w/h;c.left=-c.right;c.updateProjectionMatrix();renderer.setSize(w,h)}
function view(v){ctl.target.set(-31,0,22+e*9);c.position.copy(ctl.target).add(new T.Vector3(...v));c.zoom=1;resize();ctl.update()}
function expand(t){e=t;M.forEach(o=>o.position.set(...o.userData.move).multiplyScalar(t));if(e)rays.visible=false;ctl.target.z=22+e*9;resize();$('slider').value=e*100;ctl.update()}
$('iso').onclick=()=>view([95,-190,110]);$('front').onclick=()=>view([0,-200,0]);$('topV').onclick=()=>view([0,-.001,200]);$('slider').oninput=ev=>expand(ev.target.value/100);$('path').onclick=()=>{expand(0);rays.visible=!rays.visible}
let p,sel
renderer.domElement.onpointerdown=a=>p=[a.clientX,a.clientY]
renderer.domElement.onpointerup=a=>{if(!p||Math.hypot(a.clientX-p[0],a.clientY-p[1])>4)return;let r=new T.Raycaster();r.setFromCamera({x:p[0]*2/innerWidth-1,y:1-p[1]*2/innerHeight},c);let o=r.intersectObjects(M,false)[0]?.object;if(sel)sel.material.emissive.setHex(0);sel=o
if(o){o.material.emissive.setHex(0x63310a);let k=o.userData.id;$('tip').textContent=k+'   /   '+({P01:'底板 · 104 × 52 × 4，两条长孔供调焦',P02:'屏幕滑座 · 松开底部两颗螺钉，移动 ±6 mm',P03:'镜座 · 从屏幕侧放入镜片，软垫垫平',P04:'限位片 · 四颗 M2.5 螺钉，避免硬压玻璃',P05:'分光片架 · 从上方插入，封住槽口',M01:'分光片 · 30 × 25 × 1.1，镀膜面朝屏幕和眼侧',L01:'双凸透镜 · 外径 33，焦距 35，曲面示意',E01:'屏幕 · 按发光区中心对准光轴'}[k.slice(0,3)]||(k.startsWith('T')?'M2.5 × 8 限位片螺钉':'M3 × 8 底部紧固件'))}else $('tip').textContent='点选零件查看装配提示'}
window.onresize=resize;$('iso').click()
renderer.setAnimationLoop(()=>renderer.render(s,c))
window.shot=(t,dir,groups,zoom=1,target=[-31,0,22+t*9])=>{expand(t);view(dir);ctl.target.set(...target);c.position.copy(ctl.target).add(new T.Vector3(...dir));c.zoom=zoom;c.updateProjectionMatrix();ctl.update();M.forEach(o=>o.visible=groups.includes(o.userData.g));renderer.render(s,c)}
