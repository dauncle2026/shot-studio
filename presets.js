import {reframe} from './optics.js'
const original=[
['全身正面',35,4,1.25,0,.95],['中景前侧',50,3.2,1.33,-31,1.33],
['低角度仰拍',24,1.94,.25,-40,1.14],['高角度俯拍',35,2.5,3.7,30,1.04],
['侧面近景',85,2.68,1.59,90,1.55],['背面中景',35,2.35,1.42,180,1.35],
['环境远景',24,5.6,1.2,-12,1],['荷兰角',35,2.6,1.45,23,1.25,-19],
['大远景',16,7,1.3,4,.9],['膝上中全景',35,3.04,1.14,-21,1.09],
['胸部近景',50,2.02,1.58,18,1.49],['面部特写',85,2.19,1.62,0,1.61],
['面部细节',135,1.52,1.69,-14,1.69],['牛仔镜头',50,3.8,1.25,0,1.18],
['鸟瞰',35,.7,4.5,0,1],['贴地仰视',24,.89,.11,15,1.25],
['正侧面',35,3.94,1.45,-90,1],['斜后方',50,3.18,1.15,141,1.32],
['高位远景',24,5.21,3.35,-63,1],['肩高平拍',50,2.91,1.39,11,1.37],
['仰拍大特写',135,1.4,1.25,0,1.68],['眼部细节',135,.74,1.68,0,1.68],
['胸高机位',35,3,1.18,0,1.1],['腰高机位',35,4.1,.91,0,.93],
['膝高机位',24,4.5,.52,0,.93],['地面机位',24,6,.16,0,.93]
]
const groups=['景别 方位','景别 方位','角度','角度','方位','方位','景别','角度','景别','景别','景别','景别','局部 景别','景别','角度','角度','方位','方位','角度','角度','角度 景别','局部','角度','角度','角度','角度']
export const shots=original.map(([name,f,d,h,az,_,roll=0],i)=>({name,f,d,h,az,roll,tags:groups[i].split(' ')}))
function add(tag,name,f,d,h,az,roll=0,extra={}){
 shots.push({tags:tag.split(' '),name,f,d,h,az,roll,...extra})
}
function compose(name,f,d,h,az,x,y,zh,en){
 add('构图',name,f,d,h,az,0,{composition:{x,y,zh,en}})
}
compose('正中对称',50,5.4,1.25,0,0,0,'主体居中，左右对称','symmetrically centered composition')
compose('左三分线',50,3.1,1.48,0,-1/6,0,'人物位于左侧三分线，右侧留白','subject on the left third, open space on the right')
compose('右三分线',50,3.1,1.48,0,1/6,0,'人物位于右侧三分线，左侧留白','subject on the right third, open space on the left')
compose('视线留白',50,3.6,1.55,-86,-.21,0,'向右看，视线前方留白','looking right into generous lead room')
compose('逼近画边',50,3.6,1.55,-86,.31,0,'人物面向右侧画边，视线前方只留少许空间','short-sided composition facing the right edge')
compose('头顶留白',50,3.5,1.45,15,0,.16,'头顶上方留出大块空间','extra headroom above the subject')
compose('大面积留白',35,5.2,1.35,18,.33,0,'主体靠右，画面左侧大片留白','broad negative space on the left')
compose('左下角构图',24,6.9,1.4,0,-.32,.23,'人物置于左下角','subject in the lower left corner')
compose('上方空间',24,6.8,1.42,180,0,.24,'人物压在下方，突出上方空间','figure low in the frame, open space above')
compose('下方空间',24,6.8,2.54,0,0,-.23,'人物在画面上方，突出前景','figure in the upper frame, foreground emphasized')
add('方位','左前方',50,3.1,1.5,45)
add('方位','右前方',50,3.1,1.5,-45)
add('方位','左后方',50,3.1,1.5,135)
add('方位','右后方',50,3.1,1.5,-135)
add('方位','背影远景',24,7.6,1.3,180)
add('方位 角度','背后低机位',35,2.55,.22,173)
add('方位 角度','背后俯拍',35,2.5,4.25,167)
add('方位','左侧全身',35,4,1.21,90)
add('方位','右侧全身',35,4,1.21,-90)
function detail(name,f,d,h,az,x,y,z,zh,en){
 add('局部',name,f,d,h,az,0,{detail:{x,y,z,label:name,zh,en}})
}
detail('嘴部特写',135,.72,1.61,0,0,1.61,.135,'正面紧取嘴唇和下半张脸','tight frontal crop on lips and lower face')
detail('手部特写',135,1.7,.81,21,.277,.79,.11,'单手与袖口占满画面','a single hand and cuff filling the frame')
detail('双手细节',85,2,.8,0,0,.8,.115,'腰侧两只手同时入画','both hands at the sides of the waist')
detail('脚步细节',85,1.4,.13,15,0,.12,.07,'低机位，取景集中在鞋和脚踝','shoes and ankles at floor level')
detail('后颈特写',135,1.65,1.54,180,0,1.54,-.06,'从后方拍摄后颈与领口','nape and collar seen from behind')
detail('上身细节',85,2.52,1.16,0,0,1.16,.1,'仅取躯干与衣料细节','torso and fabric detail, head out of frame')
detail('侧脸特写',85,1.58,1.66,-90,0,1.67,.035,'右侧脸轮廓占满画面','tight right profile portrait')
add('视点','证件照',85,2.47,1.67,0,0,{note:{zh:'正面证件照，头部居中，双肩平齐',en:'centered ID portrait, shoulders level'}})
add('视点','长焦肖像',135,4.86,1.68,-35,0,{note:{zh:'长焦人像，面部比例自然',en:'telephoto portrait with natural facial proportions'}})
add('视点','英雄机位',24,2.58,.36,0,0,{note:{zh:'以低视角突出人物的力量感',en:'heroic framing emphasizing stature'}})
add('视点 角度','低位倾斜',35,2.2,.39,31,-21)
add('视点','监控视角',16,3.4,5.2,44,0,{note:{zh:'高处角落的固定监控机位',en:'fixed wide security camera mounted in a high corner'}})
add('视点','无人机后视',24,5.2,7.9,180,0,{note:{zh:'无人机从背后上方俯视',en:'aerial perspective from behind the subject'}})
add('视点','远距观察',135,9.8,1.62,-56,0,{note:{zh:'从远处以长焦观察人物',en:'candid long-lens perspective from a distance'}})
add('视点','广角近拍',16,.53,1.57,0,0,{note:{zh:'近距离广角，突出近大远小的透视',en:'close wide-angle perspective with exaggerated depth'}})
add('视点','时装全身',85,9,.75,-17,0,{note:{zh:'全身时装摄影，突出服装轮廓',en:'full-length fashion portrait emphasizing the silhouette'}})
for(const f of [16,24,35,50,85,135])add('焦段',f+' mm',f,3.2,1.55,0)
export function make(i){
 const {f,d,h,az,roll,composition,detail,note}=shots[i]
 return reframe({f,d,h,az,roll,composition,detail,note},16/9)
}
