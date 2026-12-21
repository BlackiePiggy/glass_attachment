Adapted fitting mannequin from Google MediaPipe canonical face model (Apache-2.0), with procedural modifications to contour, skull and features. https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/modules/face_geometry/data/canonical_face_model.obj
To rebuild in project root: npm install --prefix tmp three@0.176.0 esbuild@0.25.5 && NODE_PATH=$PWD/tmp/node_modules node GA06/build.cjs

GA06 / 整片波导平光内架
打开 GA06.html，在「只看镜片」查看右眼透明裸片。外上角小耳为入光端。选择「镜片拆解」可看前压圈和载架，光机位于框角内，示意图不显示其内部结构。普通视图可取消勾选「左眼平光片」查看空框。出光区为可选标注，位置与大小尚未标定。
Btai1-aperture.json 取自 Btai 1 镜架前框 STEP 中 X=0.7 mm 的镜圈开口，沿 Z、Y 平面取 360 个点。外缘和入光端按实拍图近似，厚度、安装间隙、眼距及弧臂均为概念值。未验证防护性能与光学配准。请勿按示意切割或更改波导。
原设计及照片由柳如烟的4号备胎发布于 https://oshwhub.com/sgsax/project_tiqnqiyt 。本版重新绘制镜片和框角。衍生结构示意沿用 CC BY-NC-SA 4.0 https://creativecommons.org/licenses/by-nc-sa/4.0/ 。头模和 Three.js 保留各自许可。
