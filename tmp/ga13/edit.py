from pathlib import Path
d=Path('tmp/ga13')
s=(d/'before.js').read_text()
s=s[:s.index('// In-plane oval')] + (d/'optics.js').read_text()+s[s.index('block([0,28,72]'):]
s=s.replace('[-69,32,69]','[-65,43,62]').replace('78,27,60','75,28,61').replace('[-65,30,62]','[-65,30,62]')
s=s.replace('右眼整片平光波导由周缘承托。绿色区域只是出光位置，勾选「标出光区」可查看。','右眼波导为一片透明镜片，外上角有一体延伸的小耳。可选「标出光区」查看示意范围。').replace('微型光机在外侧边缘入光，与波导按成套模组定位，周边压圈需为光机留缺口。','小耳是镜片轮廓的一部分。光机收在外侧框角内，从这里向波导入光。').replace("'微型光机'","'入光端'").replace('对侧是普通透明平光片，只做透视。可先做空框对照，判断是否值得保留。','取消勾选「左眼平光片」可看空框。左眼不安装显示模组。')
s=s.replace("idx=i;lens.position.z", """idx=i;carrier.visible=mount.visible=bezel.visible=i!==7
 leftPane.visible=$('plain').checked&&i!==7
 moving.position.y=i===7?0:lift*2
 $('plain').disabled=i===7||i===3
 $('exit').disabled=i===3
 lens.position.z""").replace('i===3||i===1;','i===3||i===1||i===7;').replace('[-18,21,240],192','[0,0,240],153').replace('[-300,67,156],245]','[-300,67,156],222],[[-39,28,62],[-18,14,250],87]]')
s=s.replace('i!==5&&i!==6','i!==5&&i!==6&&i!==7').replace('图左是佩戴者右眼。整片波导装入镜圈，图右为透明平光片。','图左为佩戴者右眼。入光端藏在外上框角，中央视区保持通透。').replace("从左到右为带后挡边的镜圈、整片波导与边缘光机、前压圈。分离距离仅为示意。'","中间为右眼整片波导，外上角是镜片自身的入光端。两侧为镜圈和压圈，未展开框内光机。','佩戴者右眼 · 正面。左上小耳与波导是一整片。开口参考原前框 STEP，外缘和厚度为示意。'")
s=s.replace('block([-39,26,62],[65,3,2],teal);block([-69,26,62],[10,4,8],teal,1)','block([-39,26,62],[60,2.1,1.7],teal,.45);block([-69,26,62],[2.5,3,3],gray,.65)').replace("'滑座特写','镜片拆解'","'滑座特写','镜片拆解','只看镜片'").replace('view(2)\n','view(location.hash==="#lens"?7:2)\n')
s=s.replace('&&idx!==3)p.y','&&idx!==3&&idx!==7)p.y').replace('p.project(cam);','if(idx===3&&i===2)p.set(-68,26,62);p.project(cam);').replace('!$(\'pins\').checked||','!$(\'pins\').checked||(idx===7&&![1,2].includes(i))||(i===5&&!leftPane.visible)||')
Path('GA06/wear.js').write_text(s)
s=(d/'before.html').read_text().replace('<label><input type=checkbox id=exit>','<label><input type=checkbox id=plain checked> 左眼平光片</label><label><input type=checkbox id=exit>').replace('镜形按概念绘制，镜圈需按实际光学总成重画','开口取自 Btai 1 前框 STEP，镜片外缘按实物图示意').replace('头模改编自 Google MediaPipe · Apache 2.0','<a href="https://oshwhub.com/sgsax/project_tiqnqiyt">Btai 1 · 柳如烟的4号备胎</a> · CC BY-NC-SA 4.0　头模改编自 Google MediaPipe · Apache 2.0')
Path('GA06/layout.html').write_text(s)
