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
// X negative is wearer's right. Separate cylindrical shell and flat waveguide.
function edge(u,t,shift=0){let x=85*u, y=24+41*t+Math.exp(-u*u*28)*22*Math.pow((1-t)/2,4)-t*9*Math.pow(u,8)
return [x,y,Math.sqrt(130**2-x*x)-35+shift]}
function skinGrid(fn,n,m,mat,opacity=1){
 let vs=[],idx=[]
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
 vs.push(...fn(i/n,j/m));let k=i*(m+1)+j
 if(i*j)idx.push(k-m-2,k-1,k,k-m-2,k,k-m-1)
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setIndex(idx);geo.computeVertexNormals();return part(geo,[0,0,0],mat,opacity)}
let cover=skinGrid((u,t)=>edge(2*u-1,2*t-1),84,24,0x3477ae,.27)
let rimPts=[]
for(let i=0;i<4;i++)for(let j=0;j<48;j++){let k=j/24-1;rimPts.push(edge(...[ [k,1],[1,-k],[-k,-1],[-1,k] ][i]))}
tube(rimPts,3.1,ink,true)
let back=rimPts.map(([x,y,z])=>[x*.961,y*.94,z-21-(y>30?6:0)])
tube(back,5.5,0x374559,true)
skinGrid((u,t)=>{let j=Math.round(u*192)%192;return v(...rimPts[j]).lerp(v(...back[j]),t).toArray()},192,1,gray)
for(let a of [-1,1]){
 for(let i=0;i<8;i++){let x=a*(21+i*6);block([x,65.7,Math.sqrt(130**2-x*x)-48],[3.3,1.4,14],ink)}
 block([a*85,25,44],[10,47,28],ink,4)
 block([a*91,25,42],[3,36,11],teal,1)
}
let strap=(f,t,rad=0)=>{let a=(f-.5)*Math.PI;return [(90+rad+10*Math.sin(a*2)**2)*Math.sin(a),24+(t-.5)*34,35-(171+rad)*Math.cos(a)]}
let belts=[skinGrid((u,t)=>strap(u,t),110,2,0x273849)]
for(let t of [.05,.95,.52])belts.push(tube(Array.from({length:80},(_,i)=>strap(i/79,t,.5)),t===.52?1.3:.65,t===.52?0x108877:0x728898))
// Split the fixed spring bridge from the movable display carriage.
const moving=new T.Group(), remote=new T.Group(),mount=new T.Group()
unit.add(moving,remote,mount)
g=moving
let wave=block([-34,33,62],[40,29,1.6],0x1ad4c0,.6,.30)
for(let x of [-54,-14])block([x,33,62],[.62,29,1.85],teal)
for(let y of [18.5,47.5])block([-34,y,62],[40,.65,1.8],teal)
block([-32,28,62.9],[16,12,.12],0x08bd8c,.05,.32)
block([-60,31,62],[15,15,11],teal,2)
block([-60,31,67.7],[9,7,.7],ink,1)
block([-59,41,62],[9,8,7],teal,1.7)
const amber=0xe98432, spring=0x365577
// The two open rims move with the optical cartridge.
for(let a of [-1,1]){
 let curve=arr=>arr.map(([x,y,z])=>[a*x,y,z])
 tube(curve([[6,31,72],[11,43,69],[25,49,63],[47,49,62],[62,45,60],[72,34,55],[72,20,55],[63,10,60],[41,7,63],[21,9,65],[10,17,69]]),1.48,teal,true)
 tube(curve([[6,30,72],[5,28,72],[3,28,73]]),2.35,teal)
 block([a*74,27,53],[6,13,7],teal,2)
 block([a*78,27,51],[4.4,15,9],amber,2).rotation.y=a*.23
}
block([-46,47.7,62],[27,4,5],teal)
block([42,46,63],[26,7,6],teal,2)
block([42,46,66],[17,2,1],ink)
block([0,28,72],[14,8,4],teal)
for(let a of [-1,1])block([a*5.3,28,76],[2.8,8,6],teal,.6)
block([0,28,79.6],[13.4,6.6,2.4],teal)
block([0,28,81.2],[7,2,1.4],amber,.6)
g=mount
block([0,28,76],[7.5,27,3.6],spring,.8)
for(let i=-5;i<=5;i++)block([0,28+2*i,78.1],[6.6,.7,.6],0x90acbf,.2)
for(let a of [-1,1]){
 block([0,28+a*13,76],[10,2.8,4.7],spring)
 tube([[a*2,40,76],[a*13,52,75],[a*29,60,73],[a*43,62,70],[a*53,61.3,68]],1.65,spring)
 tube([[a*2,16,76],[a*11,7,77],[a*20,-2,77],[a*30,-9,76],[a*36,-10.6,75]],1.65,spring)
 block([a*52,61.5,68],[13,4.4,8],amber,2)
 block([a*35,-11,75],[12,4.5,8],amber,2).rotation.z=-a*.15
}
g=remote
block([-92,25,3],[12,29,49],ink,4)
block([-98,25,4],[2,23,43],gray,2)
for(let z of [-10,4,18])block([-100,25,z],[3,14,9],z===4?gold:teal,2)
for(let z of [-16,21]){block([-91,25,z],[9,39,4],teal,1.3);block([-96,25,z],[4,37,5],teal,1)}
g=ray
function beam(p,q,col){let diff=v(...q).sub(v(...p));let o=part(new T.CylinderGeometry(.57,.57,diff.length(),12),p,col);o.position.addScaledVector(diff,.5);o.quaternion.setFromUnitVectors(v(0,1,0),diff.clone().normalize());ray.add(new T.ArrowHelper(diff.clone().normalize(),v(...p),diff.length()*.66,col,3,2.4))}
beam([-58,30,62],[-32,30,62],0x00a356);beam([-32,30,62],[-32,26,40],0x00a356);beam([-28,26,120],[-28,26,40],0x1272ef)
let pts=[[-9,30,94],[-31,28,63],[-60,31,68],[0,28,81],[-98,25,4],[42,46,66],[52,61,68],[78,27,51],[35,-11,75]]
let descriptions=['原雪镜不改孔、不粘胶。弧臂和软垫只能支在有承载能力的内框。','右眼波导固定在青色载架，出光区随载架升降。平面波导不能跟着镜框弯。','光机与波导保持整体对准。需测试单侧重量是否使载架下垂或扭转。','中央导轨固定。青色滑座带着两侧框圈升降，橙色标记代表分档锁止。未设计实物锁扣。','可选无线按键独立装在绑带上。','此处只预留电子件空间，先用等重假件，别用电池配重。','左右上弧臂向外展开，软脚落在上方内框。避开泡棉和通风网。','侧垫保护边缘并限制左右晃动。按镜型换厚度，不能顶到防雾层。卸载后再调高。','下弧臂在鼻桥两侧分开，落在下框。避免支在鼻梁或接触脸部。']
let lift=0
function adjust(n){
 lift=Math.max(-3,Math.min(3,n));moving.position.y=2*lift
 $('height').value=lift;$('read').textContent=(lift+4)+' / 7　'+(lift>0?'+':'')+(2*lift)+' mm'
 $('down').disabled=lift===-3;$('up').disabled=lift===3
}
$('down').onclick=()=>adjust(lift-1);$('up').onclick=()=>adjust(lift+1);$('height').oninput=e=>adjust(Number(e.target.value));$('zero').onclick=()=>adjust(0);adjust(0)
let tags=pts.map((p,i)=>{let b=document.createElement('button');b.textContent=i+1;b.className='pin';$('canvas').appendChild(b);b.onclick=()=>select(i);return b})
function select(i){$('note').textContent=descriptions[i];tags.forEach((q,j)=>{q.classList.toggle('sel',i===j);$('list').children[j].classList.toggle('sel',i===j)})}
;['原雪镜','平面波导','微型光机','分档滑座','无线遥控','电子件预留','上弧臂','侧防磨垫','下弧臂'].forEach((l,i)=>{let q=document.createElement('button');q.textContent=i+1+'  '+l;q.onclick=()=>select(i);$('list').append(q)})
let span=300,idx=0
function size(){let w=$('canvas').clientWidth,h=$('canvas').clientHeight,l=span*Math.max(1,.71*w/h)/2;cam.left=-l;cam.right=l;cam.top=l*h/w;cam.bottom=-cam.top;cam.updateProjectionMatrix();r.setSize(w,h)}
function view(i){
 idx=i;$('adjust').hidden=i===3||i===1;belts.forEach(ob=>ob.visible=i!==4)
 let [at,off,w]=[[[-13,13,5],[-205,75,270],307],[[-57,18,15],[-300,20,10],262],[[0,26,65],[-18,21,240],192],[[-46,26,67],[0,220,.01],166],[[0,25,95],[-255,95,147],375],[[0,28,75],[64,30,250],58]][i]
 span=w;cam.zoom=1;ctl.target.set(...at);cam.position.copy(ctl.target).add(v(...off));ctl.update();size()
 glasses.position.z=i===4?165:0;remote.position.z=i===4?193:0;remote.visible=i!==2&&i!==5;ray.visible=i===3;glasses.visible=i<2||i===4;head.visible=i<2;$('shell').checked=glasses.visible;$('head').checked=head.visible
 $('note').textContent=['点编号查看部件。拖动旋转，双指或滚轮缩放。','绑带遥控器可以拆掉或移到袖口。绑带会移动，不承担光学定位。','深蓝色撑架固定，青色载架随滑座上下移动。图左是佩戴者右眼。','俯视剖面示意。蓝线为外界光，绿线为显示光。仅示意中位档，眼距假设 22 mm。','左为可取出的内托，右为已有雪镜和独立遥控。为便于看清，隐藏绑带。','中央滑座沿深蓝导轨升降。两端止挡仅示意，档距与行程待实测。'][i]
 tags.forEach((q,k)=>{q.classList.remove('sel');$('list').children[k].classList.remove('sel')})
 ;[...$('views').children].forEach((q,k)=>q.classList.toggle('sel',k===i))
}
let section=new T.Group();s.add(section);g=section
tube(Array.from({length:51},(_,j)=>edge(-1+j/25,0)),2,0x4a8dbf)
block([-34,26,62],[40,3,1.6],teal);block([-60,26,62],[14,4,10],teal,1)
ball([-32,26,33],[10,8,7],skin);ball([-32,26,39],[3.5,2,2],gray)
;['佩戴','绑带','只看外挂','光路剖面','拆开看','滑座特写'].forEach((t,i)=>{let q=document.createElement('button');q.textContent=t;q.onclick=()=>view(i);$('views').append(q)})
$('head').onchange=()=>head.visible=$('head').checked
$('shell').onchange=()=>glasses.visible=$('shell').checked
new ResizeObserver(size).observe($('canvas'));view(2)
r.setAnimationLoop(()=>{section.visible=idx===3;unit.visible=idx!==3;wave.parent.visible=idx!==3;r.render(s,cam);tags.forEach((q,i)=>{let p=v(...pts[i]);if([1,2,3,5,7].includes(i)&&idx!==3)p.y+=lift*2;if(idx===4&&i===0)p.z+=165;if(idx===4&&i===4)p.z+=193;p.project(cam);q.hidden=!$('pins').checked||(idx===5)||(idx===2&&i===4)||(idx===4&&[2,3,5].includes(i))||(idx===3?![0,1,2].includes(i):(!glasses.visible&&i===0))||(idx===1&&i!==4);q.style.left=(1+p.x)*50+'%';q.style.top=(1-p.y)*50+'%'})})
