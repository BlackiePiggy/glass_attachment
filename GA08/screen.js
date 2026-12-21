const $=s=>document.getElementById(s), C=$('hud'),c=C.getContext('2d'),G='#76ff88',tau=2*Math.PI
let pos="RT",paired=false,environment=0,t=0,page=0,angle=0,live=true,started=0,press=false,latched=false,hide=false
const names=['滑行速览','运动仪表盘','队友讲话','按住发言','二维雪道图','三维地形图','队友位置','队伍集合','乘坐缆车','单趟成绩','今日统计','循环录像','运动相机','事件锁定','保存地点','定位状态','队伍离线','定位失效','队内求助','快捷设置']
const groups={0:'滑行',2:'语音',4:'雪场与队伍',8:'行程',11:'录像',14:'工具与状态'}
const descriptions=[
'只保留速度与海拔，把视线中央留给雪道。',
'停稳查看本趟速度曲线、距离与落差。数据为一段虚构滑行的回放。',
'在单眼显示区左下角显示讲话者。语音结束 2 秒后淡出，可重播。',
'按住下方对讲键或空格模拟讲话，松开即结束。不会调用麦克风。',
'停稳查看。北向上，粗线为当前雪道，虚线为缆车，菱形为队友。',
'与二维图共用同一组数据。点下方左右旋转地形，纵向高度经过夸张处理。',
'按直线距离排序。过期的位置不提供方向与距离。',
'展示集合点与约定时间。直线距离不代表可滑行路线。',
'缆车上查看当前海拔、本趟上升和到上站的高度差。',
'本趟结束后显示速度变化与单趟记录。',
'停稳回看全天滑行。柱形代表每一趟的垂直落差。',
'可选记录器。录像时仅在角落保留录制指示，画面不铺满视野。',
'外接运动相机的连接状态、剩余空间与录制时长示例。',
'保存事件前后的录像和同期位置，语音不录入。此处只演示锁定回执。',
'保存当前位置的反馈。离线时可保存在本机。',
'定位来源、精度和最后更新时间。手机和主机定位可共用此界面。',
'网络断开时隐藏队友旧位置，保留离线地图和本人位置。',
'撤掉不再可靠的速度与位置。恢复定位后再刷新。',
'仅演示队内求助确认，不会发送消息，也不连接专业救援服务。',
'停稳后查看设备设置。所有连接、电量与传感器均为演示数据。']
const pi=Math.PI,rad=d=>d*pi/180,cl=(x,l,h)=>Math.max(l,Math.min(h,x))
function alpha(a,f){c.save();c.globalAlpha*=a;f();c.restore()}
function tx(x,y,s,h=24,a='left',w=600){c.font=w+' '+h+'px "DIN Alternate","Arial","PingFang SC",sans-serif';c.textAlign=a;c.fillText(s,x,y)}
function path(p,w=2,d=[],fill=false){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=w;c.setLineDash(d);if(fill)c.fill();else c.stroke();c.setLineDash([])}
function ln(x,y,u,v,w=2,d=[]){path([[x,y],[u,v]],w,d)}
function arc(x,y,r,a=0,b=360,w=2,fill=false){c.beginPath();c.arc(x,y,r,rad(a),rad(b));c.lineWidth=w;fill?c.fill():c.stroke()}
function dot(x,y,r){arc(x,y,r,0,360,0,true)}
function box(x,y,w,h,r=5,l=2){c.beginPath();c.roundRect(x,y,w,h,r);c.lineWidth=l;c.stroke()}
function diamond(x,y,r=9){path([[x,y-r],[x+r,y],[x,y+r],[x-r,y],[x,y-r]],3)}
function icon(x,y,n,s=1){c.save();c.translate(x,y);c.scale(s,s)
 if(n==='mount') {path([[-18,12],[-4,-12],[10,12],[-18,12]],2.8);path([[2,-2],[9,-9],[20,12],[10,12]],2.8);path([[-11,0],[-5,2],[-2,-1],[4,2]])}
 if(n==='mic'){box(-6,-15,12,20,6,3);arc(0,0,11,0,180,3);ln(0,11,0,16,3);ln(-5,16,5,16,3)}
 if(n==='pin'){arc(0,-4,11,145,395,3);path([[-9,2],[0,16],[9,2]],3);dot(0,-4,3.5)}
 if(n==='flag'){path([[-9,15],[-9,-14],[12,-8],[-9,1]],3)}
 if(n==='person'){arc(0,-7,6,0,360,3);arc(0,15,13,190,350,3)}
 if(n==='people'){icon(-4,0,'person',.89);arc(9,-6,5,-90,75,2.6);arc(7,12,12,-77,-6,2.6)}
 if(n==='clock'){arc(0,0,14,0,360,3);path([[0,-8],[0,0],[7,4]],3)}
 if(n==='sat'){arc(0,0,11);dot(0,0,4);for(let i=0;i<4;i++){ln(0,8,0,17,3);c.rotate(pi/2)}}
 if(n==='rec'){box(-17,-10,23,20,4,3);path([[6,-3],[16,-9],[16,9],[6,3]],3)}
 if(n==='lift'){ln(-19,-10,18,-17,3);ln(-2,-14,0,-5,3);box(-13,-5,26,19,6,3);ln(-13,5,13,5);ln(0,-5,0,5)}
 if(n==='lock'){box(-12,-1,24,17,3,3);arc(0,-3,8,180,360,3);ln(-8,-3,-8,0);ln(8,-3,8,0);dot(0,7,2)}
 if(n==='mark'){path([[-11,0],[-3,9],[14,-10]],4)}
 if(n==='warn'){path([[0,-16],[16,12],[-16,12],[0,-16]],3);ln(0,-6,0,2,3);dot(0,7,1.7)}
 if(n==='gear'){arc(0,0,10,0,360,3);dot(0,0,3);for(let i=0;i<8;i++){ln(0,-11,0,-15,4);c.rotate(pi/4)}}
 if(n==='map'){path([[-15,-9],[-5,-14],[5,-9],[15,-14],[15,9],[5,14],[-5,9],[-15,14],[-15,-9]],2.8);ln(-5,-14,-5,9);ln(5,-9,5,14)}
 c.restore()}
function bat(x,y,p){box(x,y-9,39,18,4,2.6);c.fillRect(x+42,y-4,3,8);c.fillRect(x+4,y-5,31*p/100,10)}
function head(n,a,b='14:32'){icon(44,39,n);tx(75,49,a,29);tx(512,48,b,23,'right');bat(548,39,76);alpha(.65,()=>ln(28,71,612,71))}
function foot(a,b=''){alpha(.64,()=>ln(28,407,612,407));tx(30,448,a,22);tx(610,448,b,22,'right')}
function speed(){return live?Math.round(43+3*Math.cos(t*.95)+Math.sin(2*t)):46}
function small(){let v=speed();c.save();c.translate(pos[0]==='R'?438:202,pos[1]==='T'?159:272);tx(12,18,v,111,'right',700);tx(22,18,'km/h',27);icon(-85,61,'mount',.86);tx(-53,72,'2,368 m',32);alpha(.85,()=>ln(-102,33,93,33,2.5));c.restore()}
function wave(x,y){if(page===2&&t>4&&!press){ln(x,y,x+72,y,2.5);return}for(let i=0;i<13;i++){let a=4+Math.pow(Math.sin(i*.66+1.4),2)*9+Math.abs(Math.sin(i*.9+6*t))*9;ln(x+i*6,y-a,x+i*6,y+a,3.4)}}
function talk(me=false){small();if(!me&&t>6)return;alpha(me?1:cl((6-t)/.4,0,1),()=>{let y=418;arc(58,y,26,0,360,2.3);icon(58,y,me?'mic':'person');tx(100,y+10,me?'正在发言':'阿林',30);wave(me?247:183,y)})}
function metric(x,y,n,a,u){alpha(.8,()=>tx(x,y,n,21));tx(x,y+49,a,41);let m=c.measureText(a).width;tx(x+m+9,y+47,u,20)}
const values=[0,6,11,25,30,33,40,41,47,55,57,49,44,46,38,35,36,29,20,23,28,39,44,51,48,49,45,43,46,35,26,12,0]
function plot(x,y,w,h,arr){for(let j=0;j<3;j++)alpha(.45,()=>ln(x,y-h*j/2,x+w,y-h*j/2,1.5,[4,7]));path(arr.map((v,i)=>[x+i*w/(arr.length-1),y-h*v/60]),3);dot(x+w,y-h*arr.at(-1)/60,5)}
function dash(){
 head('mount','松岭  /  07 号道');let z=speed();arc(159,232,114,140,400,2)
 for(let i=0;i<=40;i++){let a=rad(140+6.5*i),r=i%5?103:96;alpha(i*2<=z?1:.5,()=>ln(159+r*Math.cos(a),232+r*Math.sin(a),159+110*Math.cos(a),232+110*Math.sin(a),i%5?2:3))}
 arc(159,232,120,140,140+z*3.25,6);tx(159,260,z,104,'center',700);tx(159,297,'km/h',25,'center')
 metric(323,132,'海拔','2,368','m');metric(323,231,'本趟距离','1.84','km');metric(493,231,'落差','326','m')
 plot(36,379,566,49,values.slice(0,29));foot('第 06 趟    /    03:42','峰值  57 km/h')
}
const routes=[[[.26,.07],[.36,.22],[.32,.32],[.47,.51],[.43,.61],[.56,.77],[.51,.93]],[[.26,.07],[.16,.28],[.19,.44],[.12,.6],[.27,.79],[.51,.93]],[[.26,.07],[.54,.18],[.68,.33],[.65,.56],[.76,.73],[.51,.93]],[[.32,.32],[.57,.37],[.68,.33]],[[.43,.61],[.27,.79]],[[.47,.51],[.65,.56]],[[.68,.33],[.86,.46],[.9,.64],[.76,.73]]]
function point(a,b,t,d=0){return [a[0]*(1-t)+b[0]*t+d,a[1]*(1-t)+b[1]*t]}
function height(x,y){
 let peak=(u,v,z,k)=>z*Math.max(0,1-k*Math.hypot((x-u)*1.35,y-v))
 return Math.max(peak(.24,.1,1.18,1.7),peak(.76,.18,.98,2.2),peak(.86,.49,.54,2.6),peak(.08,.35,.67,2.4),.12*(1-y))+.24*(1-y)+.035*Math.sin(22*x+6*y)*Math.cos(12*y)+.02*Math.sin(41*x+8*y)
}
function project(p,three){let [x,y]=p;if(!three)return [30+x*390,82+322*y]
 let a=rad(-27+angle),u=Math.cos(a)*(x-.5)-Math.sin(a)*(y-.5),v=Math.sin(a)*(x-.5)+Math.cos(a)*(y-.5)
 return [318+386*u,298+121*v-height(x,y)*116]}
function clearArea(x,y,w,h){c.save();c.globalCompositeOperation='destination-out';c.fillRect(x,y,w,h);c.restore()}
function terrain(){
 let q=[],N=18,pr=(i,j)=>project([i/N,j/N],true)
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
 let p=[pr(i,j),pr(i+1,j),pr(i+1,j+1),pr(i,j+1)],a=rad(-27+angle)
 q.push({p,z:i*Math.sin(a)+j*Math.cos(a)})}
 q.sort((a,b)=>a.z-b.z)
 for(let {p} of q){c.save();c.globalCompositeOperation='destination-out';path(p,0,[],true);c.restore()
 alpha(.33,()=>path(p.concat([p[0]]),1.45))}
}
function map(three=false,offline=false){
 head(three?'mount':'map',three?'松岭   /   立体地形':offline?'离线地图':'松岭   /   雪道图')
 c.save();c.beginPath();c.rect(20,79,600,320);c.clip();let P=p=>project(p,three)
 if(three){
 terrain()
 }else{
 alpha(.29,()=>{for(let i=-1;i<12;i++){let pts=[];for(let j=0;j<=46;j++){let x=j/46,y=.055+.088*i+.094*Math.sin(x*6+i*.27)+.047*Math.sin(13*x-i*.32);if(y>.04&&y<.97)pts.push(P([x,y]));else{if(pts.length>1)path(pts,1.3);pts=[]}}if(pts.length>1)path(pts,1.3)}})
 }
 for(let k=routes.length-1;k>=0;k--){let pts=[];let q=routes[k];for(let j=1;j<q.length;j++)for(let f=0;f<=10;f++)pts.push(P(point(q[j-1],q[j],f/10)));alpha(k?.73:1,()=>path(pts,k?2.7:6))}
 let start=P([.26,.07]),base=P([.51,.93]);path([start,base],2.5,[4,7]);arc(...base,6);dot(...start,5)
 for(let [k,p] of [[0,[.47,.51]],[1,[.68,.33]],[2,[.27,.79]]]){
 if(k&&offline)continue;let [x,y]=P(p)
 if(!k){arc(x,y,14,0,360,2.5);dot(x,y,6);tx(x+19,y+5,'我',21)}
 else{diamond(x,y,10);tx(x+(k===2?-16:16),y-7,k===1?'林':'宇',21,k===2?'right':'left')}
 }
 if(!three){let x=49;tx(x,111,'N',18,'center');path([[x,116],[x-7,138],[x,134],[x+7,138]],2,[],true);tx(90,210,'03',20);tx(228,164,'07',24);tx(351,301,'12',19)
 alpha(.55,()=>ln(433,95,433,380));tx(460,126,'07 号道',29);tx(460,165,'2,368 m',26)
 if(!offline){tx(460,229,'阿林',21);tx(460,265,'180 m',30);tx(460,314,'小宇',21);tx(460,350,'310 m',30)}else{tx(460,231,'网络断开',23);tx(460,273,'队友隐藏',21);tx(460,331,'本机定位',22)}
 }else{clearArea(20,76,59,52);clearArea(494,77,121,50);tx(31,122,'07',32);tx(603,116,'2,368 m',22,'right')}
 c.restore();foot(offline?'离线底图 · 本机定位有效':three?'实心圆  本人    ◇  队友':'北向上    /    虚线为缆车',three?'地形示意':offline?'队伍离线':'精度  ±8 m')
}
function lineItem(y,n,v,sub){tx(42,y,n,26);tx(365,y,v,28,'right');tx(600,y,sub,22,'right');alpha(.37,()=>ln(36,y+25,604,y+25,1.4))}
function team(){head('people','松岭小队  /  4 人');tx(42,117,'队友',20);tx(365,117,'直线距离',20,'right');tx(600,117,'位置更新',20,'right');lineItem(175,'阿林','180 m','3 秒前');lineItem(249,'小宇','310 m','6 秒前');lineItem(323,'宁宁','—','位置过期');foot('2 人位置有效','语音已连接')}
function meet(){head('flag','队伍集合');icon(121,219,'flag',2.2);arc(121,219,70,0,360,3);tx(230,167,'08 号缆车下站',38);tx(230,246,'15:30',67);tx(230,297,'直线距离   1.2 km',27);tx(52,364,'已到达   1 / 4',26);foot('阿林发起','还有 58 分钟')}
function lift(){head('lift','08 号缆车');ln(75,287,515,133,4);arc(75,287,8);arc(515,133,8);ln(328,199,328,216,4);icon(328,245,'lift',2.5);tx(149,145,'2,410 m',34);tx(149,179,'当前海拔',22);tx(544,113,'2,650',22,'right');tx(56,330,'2,082',21);tx(594,348,'距上站还需上升 240 m',27,'right');foot('上行中','已上升   328 m')}
function run(){head('clock','第 06 趟   /   已结束');metric(38,126,'滑行距离','2.16','km');metric(254,126,'用时','04:28','');metric(449,126,'落差','381','m');plot(43,320,548,105,values);tx(43,365,'速度曲线',23);tx(590,365,'峰值   57 km/h',26,'right');foot('07 号道','记录已保存')}
function day(){head('mount','今日滑行');tx(37,183,'18.6',100);tx(245,182,'km',31);metric(349,131,'累计落差','3,240','m');tx(41,236,'08 趟    /    滑行  00:42:15',25)
 ;[390,505,350,434,398,381,352,430].forEach((v,i)=>{let x=48+70*i;alpha(.9,()=>c.fillRect(x,366-v*.19,46,v*.19));tx(x+23,392,'0'+(i+1),17,'center')});foot('每趟垂直落差','最高   62 km/h')}
function record(){small();dot(47,62,8);tx(70,71,'REC   12:48',25)}
function camera(){head('rec','外接相机');tx(36,142,'GoPro',44);dot(45,205,8);tx(72,219,'00:12:48',52);tx(576,215,'录制中',28,'right');metric(40,302,'相机电量','68','%');metric(242,302,'可用空间','38','GB');metric(457,302,'帧率','30','fps');foot('相机已连接','1080p')}
function msg(i,title,s1,s2){icon(320,150,i,1.9);arc(320,150,55);tx(320,269,title,38,'center');tx(320,322,s1,26,'center');tx(320,372,s2,22,'center')}
function fix(){head('sat','定位状态');tx(36,152,'手机 GNSS',39);tx(602,151,'已定位',27,'right');lineItem(222,'水平精度','±8 m','1 秒前');lineItem(298,'海拔','2,368 m','有效');tx(42,373,'雪场地图已缓存',24);foot('手机已连接','蓝牙正常')}
function render(now=0){
 t=live?Math.max(0,(now-started)/1000):1
 c.clearRect(0,0,640,480);if(hide)return
 c.lineCap=c.lineJoin='round';c.strokeStyle=c.fillStyle=G
 if(press)return talk(true)
 switch(page){
 case 0:small();break;case 1:dash();break;case 2:talk();break;case 3:if(!latched)talk(true);else small();break;case 4:map();break;case 5:map(true);break;case 6:team();break;case 7:meet();break;case 8:lift();break;case 9:run();break;case 10:day();break;case 11:record();break;case 12:camera();break;
 case 13:msg('lock','录像已锁定','14:32  ·  事件 03','已保留前 30 秒，继续录制 30 秒');break
 case 14:msg('pin','地点已保存','松岭   /   07 号道','海拔 2,368 m    ·    本机收藏 04');break
 case 15:fix();break;case 16:map(false,true);break
 case 17:icon(427,71,'warn');tx(458,80,'定位失效',27);tx(604,119,'速度  — —',24,'right');break
 case 18:msg('warn','向队友求助？','将共享最后有效位置','仅限队伍频道    ·    未发送');break
 case 19:head('gear','快捷设置');lineItem(134,'亮度','自动','环境光');lineItem(211,'定位源','手机','已连接');lineItem(288,'队内语音','按住说话','静音待机');tx(42,369,'地图模式',26);tx(600,369,'北向上',24,'right');foot((pos[0]==='R'?'右眼':'左眼')+'    /    单绿','主机 76%');break
 }}
let buttons=[],scene=$('scene'),last=0
names.forEach((n,i)=>{
 if(groups[i])$('menu').insertAdjacentHTML('beforeend','<h4>'+groups[i]+'</h4>')
 let b=document.createElement('button');b.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span>'+n;b.onclick=()=>openPage(i);buttons.push(b);$('menu').append(b)
 $('select').add(new Option(String(i+1).padStart(2,'0')+'   '+n,i))
})
function clearOff(){hide=false;$('off').textContent='熄屏'}
function openPage(n){page=(n+names.length)%names.length;clearOff();press=false;latched=false;started=performance.now();angle=0;buttons.forEach((b,i)=>b.classList.toggle('active',page===i));$('select').value=page;$('title').textContent=names[page];$('note').textContent=descriptions[page];$('count').textContent=String(page+1).padStart(2,'0')+' / '+names.length;$('rot').hidden=page!==5;render(started)
 let el=buttons[page],m=$('menu');if(el.offsetTop-m.offsetTop-m.scrollTop>m.clientHeight-40||el.offsetTop-m.offsetTop<m.scrollTop)m.scrollTop=el.offsetTop-m.offsetTop-m.clientHeight*.5}
$('prev').onclick=()=>openPage(page-1);$('next').onclick=()=>openPage(page+1)
$('select').onchange=()=>openPage(+$('select').value)
$('left').onclick=()=>{angle-=15;render(performance.now())};$('right').onclick=()=>{angle+=15;render(performance.now())}
$('replay').onclick=()=>openPage(page);$('off').onclick=()=>{hide=!hide;$('off').textContent=hide?'点亮':'熄屏';render(performance.now())}
function ptt(v){press=v;$('talk').classList.toggle('active',v);if(!v&&page===3)latched=true;render(performance.now())}
$('talk').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);ptt(true)};$('talk').onlostpointercapture=()=>ptt(false)
window.onblur=()=>{if(press)ptt(false)}
$('light').oninput=e=>scene.style.setProperty('--power',e.target.value/100)
$('scale').oninput=e=>scene.style.setProperty('--size',e.target.value+'%')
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
 if(page===2)started=performance.now()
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
window.onkeydown=e=>{if(e.target.matches('input,select'))return;if(e.key==='e'||e.key==='E')moveToPos((pos[0]==='R'?'L':'R')+pos[1]);if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();moveToPos(pos[0]+(e.key==='ArrowUp'?'T':'B'))}if(e.key==='ArrowLeft')openPage(page-1);if(e.key==='ArrowRight')openPage(page+1);if(e.code==='Space'){e.preventDefault();ptt(true)}if(e.key==='f')fullscreen()}
window.onkeyup=e=>{if(e.code==='Space')ptt(false)}
let touch=0;scene.ontouchstart=e=>touch=e.touches[0].clientX;scene.ontouchend=e=>{let d=e.changedTouches[0].clientX-touch;if(Math.abs(d)>45)openPage(page+(d<0?1:-1))}
window.freeze=n=>{live=false;openPage(n);render(1000)}
openPage(0);layout()
function loop(now){if(live&&now-last>70&&(press||[0,1,2,3,11].includes(page))){render(now);last=now}requestAnimationFrame(loop)}requestAnimationFrame(loop)
