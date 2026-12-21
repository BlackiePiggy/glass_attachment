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
const amber=0xe98432,spring=0x365577
// Btai 1 front frame STEP, opening at X=0.7. Sampled Z,Y pairs in mm.
// The clear optical tab is a photo-based approximation, not a second component.
import opening from './Btai1-aperture.json'
const lens=new T.Group(),bezel=new T.Group(),carrier=new T.Group(),leftPane=new T.Group()
moving.add(lens,bezel,carrier,leftPane)
function outline(a,pad=0,tab=false){
 const points=opening.map(([x,y])=>new T.Vector2(a*(35+(x-35)*(1+pad/26)),36.8-8.8+(y+8.8)*(1+pad/23)))
 if(tab && a<0){
  const e=pad-.7, poly=[
    [60.9+e,1.55],[61.6+e,2.1-e],[66.8+e,2.8-e],[68.7+e,3.45-e],
    [69.05+e,4.4-e],[69.05+e,8.23+e],[68.3+e,9.48+e],[66.95+e,9.85+e],
    [59,9.95+e],[57.15,10.11+e],[55.42,10.54+e]
  ].map(([x,y])=>v(-x,y+36.8,0))
  const start=74,finish=106
  const pt=j=>v(points[j].x,points[j].y,0)
  const path=new T.CatmullRomCurve3([pt(start),...poly,pt(finish)])
  points.splice(start+1,finish-start-1,...path.getPoints(100).slice(1,-1).map(p=>new T.Vector2(p.x,p.y)))
 }
 return points
}
function blank(a,z,depth,out,inside,col,tab=false,cut=false){
 let shape=new T.Shape(outline(a,out,tab))
 if(inside!=null)shape.holes.push(new T.Path(outline(a,inside,cut)))
 return part(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:32}),[0,0,z],col)
}
function opticalPane(a){
 const glass=blank(a,61.15,1.7,.7,null,0xffffff,a<0)
 glass.material=new T.ShaderMaterial({
  uniforms:{wave:{value:a<0?1:0}},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec3 localPt;varying vec3 n;varying vec3 eye;
    void main(){localPt=position;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);eye=-p.xyz;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec3 localPt;varying vec3 n;varying vec3 eye;uniform float wave;
   void main(){
    float angle=abs(dot(normalize(n),normalize(eye)));
    float band=localPt.x*.078+localPt.y*.055+normalize(eye).x*4.;
    float sheen=pow(max(0.,cos(band)),9.);
    vec3 col=mix(vec3(.60,.74,.81),vec3(.42,.76,.78),wave);
    col=mix(col,vec3(.97,1.,1.),sheen*.80);
    float k=1.-angle;
    gl_FragColor=vec4(mix(col,vec3(.08,.33,.38),k),.11+.08*wave+.16*sheen+.46*k);
  }`
 })
 for(const z of [0,1.7]){
  const perimeter=outline(a,.7,a<0).map(q=>v(q.x,q.y,z))
  glass.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(perimeter),new T.LineBasicMaterial({color:0x477782})))
 }
}
for(let a of [-1,1]){
 g=carrier
 blank(a,59.7,1.25,2.12,0,gray,a<0)
 blank(a,60.95,2.1,2.12,.86,teal,a<0,a<0)
 g=a<0?lens:leftPane
 opticalPane(a)
 g=a<0?bezel:carrier
 blank(a,63.05,1.25,2.12,0,teal,a<0)
 g=carrier
 tube([[a*9.1,29,62],[a*5,28,68],[a*3,28,72]],2.05,teal)
 // Low-profile edge support, entirely outside the optical aperture.
 tube([[a*61.4,28,62],[a*66.5,28,62],[a*71.5,28,61]],1.85,teal)
 block([a*72,28,61],[3.8,11,6],teal,1.85)
 block([a*75,28,61],[3.3,12,6],amber,1.6)
}
g=lens
// Optional highlight follows the surface of the waveguide.
const patch=part(new T.PlaneGeometry(18,12),[-32,29,62.86],0x009a79,.22)
patch.visible=false;$('exit').onchange=()=>patch.visible=$('exit').checked
$('plain').onchange=()=>leftPane.visible=$('plain').checked&&idx!==7
g=carrier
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
beam([-65,30,62],[-32,30,62],0x00a356);beam([-32,30,62],[-32,26,40],0x00a356);beam([-28,26,120],[-28,26,40],0x1272ef)
let pts=[[-9,30,94],[-31,28,63],[-65,43,62],[0,28,81],[-98,25,4],[41,26,63],[52,61,68],[75,28,61],[35,-11,75]]
let descriptions=['原雪镜不改孔、不粘胶。弧臂和软垫只能支在有承载能力的内框。','右眼波导为一片透明镜片，外上角有一体延伸的小耳。可选「标出光区」查看示意范围。','小耳是镜片轮廓的一部分。光机收在外侧框角内，从这里向波导入光。','中央导轨固定。青色滑座带着两侧框圈升降，橙色标记代表分档锁止。未设计实物锁扣。','可选无线按键独立装在绑带上。','取消勾选「左眼平光片」可看空框。左眼不安装显示模组。','左右上弧臂向外展开，软脚落在上方内框。避开泡棉和通风网。','侧垫保护边缘并限制左右晃动。按镜型换厚度，不能顶到防雾层。卸载后再调高。','下弧臂在鼻桥两侧分开，落在下框。避免支在鼻梁或接触脸部。']
let lift=0
function adjust(n){
 lift=Math.max(-3,Math.min(3,n));moving.position.y=2*lift
 $('height').value=lift;$('read').textContent=(lift+4)+' / 7　'+(lift>0?'+':'')+(2*lift)+' mm'
 $('down').disabled=lift===-3;$('up').disabled=lift===3
}
$('down').onclick=()=>adjust(lift-1);$('up').onclick=()=>adjust(lift+1);$('height').oninput=e=>adjust(Number(e.target.value));$('zero').onclick=()=>adjust(0);adjust(0)
let tags=pts.map((p,i)=>{let b=document.createElement('button');b.textContent=i+1;b.className='pin';$('canvas').appendChild(b);b.onclick=()=>select(i);return b})
function select(i){$('note').textContent=descriptions[i];tags.forEach((q,j)=>{q.classList.toggle('sel',i===j);$('list').children[j].classList.toggle('sel',i===j)})}
;['原雪镜','整片波导','入光端','分档滑座','无线遥控','左眼平光片','上弧臂','侧防磨垫','下弧臂'].forEach((l,i)=>{let q=document.createElement('button');q.textContent=i+1+'  '+l;q.onclick=()=>select(i);$('list').append(q)})
let span=300,idx=0
function size(){let w=$('canvas').clientWidth,h=$('canvas').clientHeight,l=span*Math.max(1,.71*w/h)/2;cam.left=-l;cam.right=l;cam.top=l*h/w;cam.bottom=-cam.top;cam.updateProjectionMatrix();r.setSize(w,h)}
function view(i){
 idx=i;carrier.visible=mount.visible=bezel.visible=i!==7
 leftPane.visible=$('plain').checked&&i!==7
 moving.position.y=i===7?0:lift*2
 $('plain').disabled=i===7||i===3
 $('exit').disabled=i===3
 lens.position.z=i===6?91:0;bezel.position.z=i===6?158:0;
 $('adjust').hidden=i===3||i===1||i===7;belts.forEach(ob=>ob.visible=i!==4)
 $('shell').disabled=$('head').disabled=i===7;let [at,off,w]=[[[-13,13,5],[-205,75,270],307],[[-57,18,15],[-300,20,10],262],[[0,26,65],[0,0,240],153],[[0,26,67],[0,220,.01],179],[[0,25,95],[-255,95,147],375],[[0,28,75],[64,30,250],58],[[-29,26,139],[-300,67,156],222],[[-39,28,62],[-18,14,250],87]][i]
 span=w;cam.zoom=1;ctl.target.set(...at);cam.position.copy(ctl.target).add(v(...off));ctl.update();size()
 glasses.position.z=i===4?165:0;remote.position.z=i===4?193:0;remote.visible=i!==2&&i!==5&&i!==6&&i!==7;ray.visible=i===3;glasses.visible=i<2||i===4;head.visible=i<2;$('shell').checked=glasses.visible;$('head').checked=head.visible
 $('note').textContent=['点编号查看部件。拖动旋转，双指或滚轮缩放。','绑带遥控器可以拆掉或移到袖口。绑带会移动，不承担光学定位。','图左为佩戴者右眼。入光端藏在外上框角，中央视区保持通透。','俯视剖面示意。蓝线为外界光，绿线为显示光。仅示意中位档，眼距假设 22 mm。','左为可取出的内托，右为已有雪镜和独立遥控。为便于看清，隐藏绑带。','中央滑座沿深蓝导轨升降。两端止挡仅示意，档距与行程待实测。','中间为右眼整片波导，外上角是镜片自身的入光端。两侧为镜圈和压圈，未展开框内光机。','佩戴者右眼 · 正面。左上小耳与波导是一整片。开口参考原前框 STEP，外缘和厚度为示意。'][i]
 tags.forEach((q,k)=>{q.classList.remove('sel');$('list').children[k].classList.remove('sel')})
 ;[...$('views').children].forEach((q,k)=>q.classList.toggle('sel',k===i))
}
let section=new T.Group();s.add(section);g=section
tube(Array.from({length:51},(_,j)=>edge(-1+j/25,0)),2,0x4a8dbf)
block([-39,26,62],[60,2.1,1.7],teal,.45)
ball([-32,26,33],[10,8,7],skin);ball([-32,26,39],[3.5,2,2],gray)
;['佩戴','绑带','只看外挂','光路剖面','拆开看','滑座特写','镜片拆解','只看镜片'].forEach((t,i)=>{let q=document.createElement('button');q.textContent=t;q.onclick=()=>view(i);$('views').append(q)})
$('head').onchange=()=>head.visible=$('head').checked
$('shell').onchange=()=>glasses.visible=$('shell').checked
new ResizeObserver(size).observe($('canvas'));view(location.hash==="#lens"?7:2)
r.setAnimationLoop(()=>{section.visible=idx===3;unit.visible=idx!==3;r.render(s,cam);tags.forEach((q,i)=>{let p=v(...pts[i]);if([1,2,3,5,7].includes(i)&&idx!==3&&idx!==7)p.y+=lift*2;if(idx===6&&(i===1||i===2))p.z+=91;if(idx===4&&i===0)p.z+=165;if(idx===4&&i===4)p.z+=193;if(idx===3&&i===2)p.set(-68,26,62);p.project(cam);q.hidden=!$('pins').checked||(idx===7&&![1,2].includes(i))||(i===5&&!leftPane.visible)||(idx===6&&![1,2].includes(i))||(idx===5)||(idx===2&&i===4)||(idx===4&&[2,3,5].includes(i))||(idx===3?![0,1,2].includes(i):(!glasses.visible&&i===0))||(idx===1&&i!==4);q.style.left=(1+p.x)*50+'%';q.style.top=(1-p.y)*50+'%'})})
