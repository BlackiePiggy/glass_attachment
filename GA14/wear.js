import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import face from './face.obj'
const $=x=>document.getElementById(x),v=(...p)=>new T.Vector3(...p),s=new T.Scene(),cam=new T.OrthographicCamera(-150,150,150,-150,1,1500),r=new T.WebGLRenderer({antialias:true})
r.setPixelRatio(Math.min(2,devicePixelRatio));$('canvas').appendChild(r.domElement)
let ctl=new OrbitControls(cam,r.domElement);ctl.minZoom=.45;ctl.maxZoom=6
s.background=new T.Color(0xe4edf2)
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
let cover=skinGrid((u,t)=>edge(2*u-1,2*t-1),84,24,0x367898,.43)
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
const pod=new T.Group(),casing=new T.Group(),front=new T.Group(),single=new T.Group(),pair=new T.Group(),localCam=new T.Group(),frameCam=new T.Group(),inner=new T.Group()
s.add(pod,front,single,pair,inner);pod.add(casing,localCam);front.add(frameCam)
const base=0x142c3b,steel=0x344f60,lime=0x25bd9b,cell=0xc3d4de,chip=0x182835
function round(p,r,d,col){let m=part(new T.CylinderGeometry(r,r,d,48),p,col);m.rotation.x=Math.PI/2;return m}
function flex(way,width,col,axis=[0,1,0]){
 const path=new T.CatmullRomCurve3(way.map(p=>v(...p)))
 let across=v(...axis)
 function pt(u,f,offset=0){
 const t=path.getTangentAt(u),l=across.clone().addScaledVector(t,-across.dot(t)).normalize()
 return path.getPointAt(u).addScaledVector(l,width*f).addScaledVector(t.clone().cross(l),offset).toArray()
 }
 skinGrid((u,f)=>pt(u,f-.5),96,2,col)
 for(let a of [-.47,.47])tube(Array.from({length:24},(_,i)=>pt(i/23,a)),.19,0xffd598)
}
g=pod
// Two strap keepers grip the webbing. Device weight is carried by the shell.
for(let [z,x] of [[13,-91],[-45,-97]]){
 block([x,24,z],[8,40,9],steel,1.7)
 block([-94,24,z],[12,39,8],ink,2)
 for(let y of [5,43])block([-95,y,z],[12,3.2,9.5],teal,1.25)
}
block([-100,24,-16],[3,36,88],base,1.5)
for(let y of [7,41])block([-108,y,-16],[17.5,2,87],steel,.8)
for(let z of [-59,27])block([-108,24,z],[18,35,2.4],base,1.1)
block([-106,24,-15],[7,22,75],cell,2.4)
block([-110,24,-15],[1.2,20,64],0x94b5c7,.5)
for(let z of [-43,12])block([-110.7,24,z],[.6,20,1.3],ink,.27)
block([-111.4,24,-19],[.75,25,53],0x678292,.25)
for(let x of [-112.5,-115])block([x,24,-16],[.9,14,39],0x136e62,.34)
for(let [z,h,w] of [[-28,11,12],[-15,9,9],[-6,4,4]])block([-116,24,z],[1.5,h,w],chip,.23)
for(let j=0;j<5;j++)block([-116,19+j*2.5,1],[1,1.1,1.5],0xeac888,.2)
for(let z of [-51,19])for(let y of [10,38])block([-113,y,z],[6,3,3],0x7793a0,.75)
block([-110,25,-54],[10,5,8],ink,1)
g=casing
block([-113,24,-16],[12,37,89],base,4)
block([-119,24,-16],[1.1,31,82],steel,.5)
for(let z=-39;z<0;z+=4)block([-119.8,24,z],[.8,20,1.2],base,.35)
for(let z of [9,18])block([-120.4,24,z],[2.8,15,7.2],z===9?lime:amber,1.4)
block([-119.8,24,-49],[.8,10,1.5],lime,.4)
function imager(p){
 block(p,[12,12,6],ink,2)
 for(let [dz,r,t,col] of [[3,5.2,2,steel],[4.3,4.4,1.2,ink],[5,3.2,1,0x195065],[5.6,2.4,.5,0x0b1d2b]])round([p[0],p[1],p[2]+dz],r,t,col)
 round([p[0]-.95,p[1]+.85,p[2]+5.93],.65,.17,0x8bc9ef)
}
g=localCam;imager([-110,31,28])
flex([[-114,23,1],[-114,23,6],[-113,30,14],[-111,31,24]],6,0xe0862f)
g=frameCam;imager([-85,38,60])
block([-85,38,55],[13,14,6],base,2)
g=front
// Illustrative volume for the repackaged driver circuitry, not the original 58 mm PCB.
block([-80,23,46],[6,29,18],0x095e56,1.5)
for(let y of [14,22,30])block([-83, y,46],[1,5,7],chip,.35)
g=inner;flex([[-80,30,51],[-79,35,56],[-74,40,61],[-67,43,62]],4,0x17a990)
function crossing(y,width,color){
 flex([[-104,y,26],[-104,y,31],[-100,y,38],[-94,y,40],[-90,y,39.5],[-85,y,39.3],[-81,y,41],[-80,y,44]],width,color)
}
g=single;crossing(18,10,0xe58721);flex([[-114,20,2],[-109,16,10],[-104,18,16],[-104,18,26]],8,0xe58721)
g=pair;flex([[-114,24,1],[-114,25,10],[-110,31,19],[-110,31,26],[-110,31,36],[-104,31,45],[-96,31,49],[-93,36,54],[-86,38,58]],7.8,0x9957c6)
for(let x of [-104,-80]){g=single;block([x,18,x===-104?27:42],[4.5,12,4],base,1.3)}
// Expose inside of pod without changing the strap attachment or the optical geometry.
let mode=0,viewMode=0
const texts=[
['主机前端装相机','一条跨接 FPC','镜头朝前，IMX219 的高速线留在主机内。主机紧邻右侧绑带扣，额外做防转限位，先检查镜头会不会拍到雪镜边框。','主机内的短线','沿用原显示和控制信号，优先验证这个方案。'],
['相机固定在镜框','两条线共用护套','镜头朝向更稳定。首样保留 IMX219 的独立四层排线，和显示排线一起套进可弯曲护套。图中分色展开。','独立四层 FPC','如果必须只有一片软板，再做分叉式控阻 FPC，分别接入 CN2 和 CN3。']]
function choose(i){
 mode=i;localCam.visible=i===0;frameCam.visible=pair.visible=i===1
 ;['solution','count','desc','camera','tip'].forEach((id,j)=>$(id).textContent=texts[i][j])
 ;[...$('modes').children].forEach((e,j)=>e.setAttribute('aria-pressed',String(i===j)))
 $('mipikey').hidden=!i
}
let span=295
function resize(){
 let w=$('canvas').clientWidth,h=$('canvas').clientHeight,extent=Math.max(span,span*.70*w/h)*.5
 cam.left=-extent;cam.right=extent;cam.top=extent*h/w;cam.bottom=-cam.top;cam.updateProjectionMatrix();r.setSize(w,h)
}
function view(i){
 viewMode=i
 const [target,offset,scale]=[[[-16,24,2],[-298,135,305],265],[[-96,24,0],[-245,107,148],154],[[-88,27,36],[-120,227,128],120],[[0,23,3],[-340,10,2],280]][i]
 span=scale;cam.zoom=1;cam.position.copy(v(...target)).add(v(...offset));ctl.target.set(...target);ctl.update();resize()
 ;[...$('views').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 $('cover').checked=i===1||i===2;$('shell').checked=i!==2;apply()
}
function apply(){
 casing.visible=!$('cover').checked
 glasses.children.forEach(o=>o.visible=belts.includes(o)||$('shell').checked)
 head.visible=$('person').checked
 $('pack').hidden=!$('cover').checked
}
for(let [id,fn] of [['modes',choose],['views',view]])[...$(id).children].forEach((btn,i)=>btn.onclick=()=>fn(i))
for(let id of ['person','cover','shell'])$(id).onchange=apply
new ResizeObserver(resize).observe($('canvas'));choose(0);view(0)
r.setAnimationLoop(()=>{ctl.update();r.render(s,cam)})
