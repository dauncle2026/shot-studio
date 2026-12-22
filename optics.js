// Single standing subject. Distances are horizontal metres, pitch is positive down.
export const stops=[16,24,35,50,85,135]
export const snap=f=>stops.reduce((best,x)=>Math.abs(f-x)<Math.abs(f-best)?x:best)
export const gate=ratio=>ratio<1?36:20.25
export const near=h=>h>2.09?.1:.4
export const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
export const limits=[.24,.55,.87,1.32,1.62,1.86,2.8,5.5,Infinity]
const rad=Math.PI/180
// Rocketbox 02 in metres. Eye line at y=1.68, eye surface z≈.117.
// Fade from the eyes to the torso as framing opens, toward the skull in rear views.
export function anchor(height,az,d){
 const face=clamp((1.8-height)/1.15,0,1)
 const forward=clamp((Math.cos(az*rad)+.5)*1.55,0,1)
 return {y:clamp(1.825-.42*height,.925,1.68),
 z:Math.min(.117*face*forward,d*.72)}
}
export function measure(s,ratio){
 const z=s.aimZ||0
 const run=Math.hypot(s.d*Math.sin(s.az*rad)-(s.detail?.x||0),s.d*Math.cos(s.az*rad)-z)
 const pitch=Math.atan2(s.h-s.target,run)/rad
 const height=gate(ratio)*Math.hypot(run,s.h-s.target)/s.f
 const size=limits.findIndex(v=>height<v)
 const zone=pitch>=65?0:pitch>=10&&s.h>1.8?1:pitch<=-40?4:pitch<=-10?3:2
 return {height,pitch,size,zone}
}
export function reframe(s,ratio){
 s.f=snap(s.f)
 s.h=clamp(s.h,.05,8)
 s.d=clamp(s.d,near(s.h),10)
 s.target=1.68;s.aimZ=0
 for(let i=0;i<16;i++){
 const {height}=measure(s,ratio)
 const aim=anchor(height,s.az,s.d)
 s.target=aim.y;s.aimZ=aim.z
 }
 if(s.detail){
 s.target=s.detail.y
 s.aimZ=s.detail.z
 }
 return s
}
// Project the actual facial landmarks through the same camera as the preview.
// Coordinates are in image heights from centre, including roll.
function faceBounds(s,ratio,pitch){
 const az=s.az*rad,roll=s.roll*rad,tilt=pitch*rad
 const dx=s.d*Math.sin(az),dz=s.d*Math.cos(az)-(s.aimZ||0)
 const run=Math.hypot(dx,dz)
 function project(x,y,z){
 const lateral=(dz*x-dx*(z-(s.aimZ||0)))/run
 const along=run-(dx*x+dz*(z-(s.aimZ||0)))/run
 const rise=y-s.h
 const depth=along*Math.cos(tilt)-rise*Math.sin(tilt)
 const up=rise*Math.cos(tilt)+along*Math.sin(tilt)
 const X=lateral*Math.cos(roll)+up*Math.sin(roll),Y=up*Math.cos(roll)-lateral*Math.sin(roll)
 // Same shortest rotation as scene.js, expressed in right/up/forward coordinates.
 const scale=gate(ratio)/s.f
 const a=(s.composition?.x||0)*scale*ratio,b=-(s.composition?.y||0)*scale
 const n=Math.hypot(1,a,b),dot=a*X+b*Y
 const shift=(depth-dot/(n+1))/n
 const newDepth=(depth-dot)/n
 if(newDepth<=0)return [Infinity,Infinity]
 return [(X+a*shift)/(scale*newDepth*ratio),(Y+b*shift)/(scale*newDepth)]
 }
 const visible=(...v)=>project(...v).every(x=>Math.abs(x)<.5)
 return {feet:visible(0,.04,0),eyes:visible(-.032,1.68,.117)||visible(.032,1.68,.117),chin:visible(0,1.57,.125),crown:visible(0,1.819,.042),mouth:visible(0,1.606,.135),shoulders:visible(0,1.43,.11)}
}
export const angles=['鸟瞰','俯拍','视线高度','仰拍','极低仰拍','肩高','胸高','腰高','膝高','贴地']
export const levels=[1.46,1.28,1.05,.75,.35]
export function angleIndex(s,ratio){
 const {zone}=measure(s,ratio)
 if(zone!==2)return zone
 const index=levels.findIndex(y=>s.h>=y)
 return index<0?9:index===0?2:index+4
}
// Keep the lens and direction. Move only as far as necessary to enter the chosen angle.
export function chooseAngle(s,ratio,index){
 const fixed=[null,null,1.68,null,null,1.38,1.16,.9,.53,.16][index]

 const preferred=[74,24,0,-19,-49][index]
 const start=s.d
 for(let step=0;step<=100;step++){
 const d=step===0?start:(fixed||index===1)?Math.min(10,start+step*.1):Math.max(.1,start-step*.1)
 let candidate={...s,d,h:fixed??s.h}
 if(fixed===null){
 let lo=index===1?1.82:.05,hi=8
 for(let j=0;j<16;j++){
 const h=(lo+hi)/2
 const p=measure(reframe({...s,d,h},ratio),ratio).pitch
 if(p<preferred)lo=h;else hi=h
 }
 candidate.h=Math.round(50*(lo+hi))/100
 }
 reframe(candidate,ratio)
 if(angleIndex(candidate,ratio)===index){Object.assign(s,candidate);return}
 }
}
export function language(s,ratio,en,mode,nonHuman=false){
 const {size,pitch,zone,height}=measure(s,ratio)
 const local=(zh,english)=>en?english:zh
 const title=['大特写','特写','近景','中景','牛仔镜头','中全景','全景','远景','大远景'][size]
 const framing=['extreme close-up','close-up','medium close-up','medium shot','cowboy shot','medium full shot','full shot','wide shot','extreme wide shot'][size]
 let crop=local(['面部局部细节占满画面','脸部占据画面主体','取景至胸口以上','取景至腰部以上','从大腿中段向上取景','从膝盖向上取景','从头到脚完整入画','人物全身较小，周围留出充足环境','辽阔环境占据画面，人物只占极小一部分'],['a tight crop on facial detail','the face dominates the frame','chest-up composition','waist-up framing','cropped at mid-thigh','framed from the knees upward','head and feet both visible','the entire figure appears small within the surroundings','the subject appears tiny against an expansive environment'])[size]
 const k=angleIndex(s,ratio)
 const zh=angles[k]
 const term=["bird's-eye view","high-angle","eye-level","low-angle","worm's-eye view","shoulder-level","chest-level","hip-level","knee-level","ground-level"][k]
 const vertical=zone===0||zone===4
 const steep=vertical||Math.abs(pitch)>=45
 const side=local(s.az>0?'左':'右',s.az>0?'left':'right')
 const sector=[15,60,120,165,180].findIndex(v=>Math.abs(s.az)<=v)
 const view=local(['正面',side+'前方四分之三视角',side+'侧面',side+'后方四分之三视角','背面'],['front view','three-quarter front view',side+' profile view','three-quarter rear view','rear view'])[sector]
 const framingGroup=size<=2?0:size<=6?1:2
 const group=local(['紧取景','主体取景','宽取景'],['tight framing','subject framing','wide framing'])[framingGroup]
 const landmarks=faceBounds(s,ratio,pitch)
 if(size<=2&&!steep){
 if(sector>=3)crop=local('画面以头部背面为主','the back of the head dominates the frame')
 else if(size===0){
 if(landmarks.eyes&&!landmarks.mouth&&!landmarks.chin&&height<.14)crop=local('紧贴眼部取景，嘴和下巴在画外','tight on the eyes, mouth and chin out of frame')
 else if(landmarks.crown&&landmarks.chin)crop=local('完整头部入画，几乎不留余量','the entire head fits tightly inside the frame')
 else crop=local('面部细节占满画面','facial details filling the frame')
 }else if(size===1){
 if(landmarks.crown&&landmarks.chin)crop=landmarks.shoulders?local('完整头部和肩膀入画','head and shoulders in frame'):local('完整头部入画，脸部占主导','the full head is visible, the face dominates the frame')
 else crop=local('脸部占满画面，头部边缘被裁切','the face dominates the frame, edges of the head cropped')
 }
 }
 if(s.composition&&!steep&&!s.detail){
 if(size>=2&&!landmarks.crown)crop=local('头顶在画外','top of the head cropped out')
 else if(size>=6&&!landmarks.feet)crop=local('脚部在画外','feet outside the frame')
 else if(size>=2&&size<6&&Math.abs(s.composition.y)>.04)crop=local('突出人物上半身','emphasis on the upper body')
 }
 const info=vertical?local(zh,term):local(zh+title,term+' '+framing)
 let parts=[info]
 if(vertical)parts.push(group,zone===0?local('从主体上方垂直向下看','looking down from overhead'):local('从主体下方向上看','looking upward from below'))
 else {
 parts.push(view)
 if(sector===0)parts.push(local('人物正对镜头','the subject facing the camera'))
 if(sector===4)parts.push(local('人物背对镜头','the subject facing away from the camera'))
 if(!steep)parts.push(crop)
 else parts.push(local('从高处陡峭俯视','looking steeply down'))
 if(en&&(sector===1||sector===3))parts.push("from the subject's "+side)
 }
 if(s.detail){
 const subject=local(s.detail.zh,s.detail.en)
 parts=[local(zh+'局部特写',term+' detail shot'),subject]
 }
 if(nonHuman){
 const framingName=local(title,['extreme close-up','close-up','medium close-up','medium shot','medium wide shot','medium wide shot','full shot','wide shot','extreme wide shot'][size])
 const angle=local(['鸟瞰','俯拍','平视','仰拍','极低仰拍'][zone],["bird's-eye view","high-angle","eye-level","low-angle","worm's-eye view"][zone])
 parts=nonHuman==='scene'?[angle,framingName]:[angle,framingName,view]
 }
 if(s.note&&!nonHuman)parts.push(local(s.note.zh,s.note.en))

 if(Math.abs(s.roll)>=6)parts.push(local('荷兰角','Dutch angle'))
 if(en)parts[0]=parts[0][0].toUpperCase()+parts[0].slice(1)
 let sentence=parts.join(en?', ':'，')+(en?'.':'。')
 if(s.composition&&nonHuman!=='scene'){
 const {zh,en:phrase}=s.composition
 sentence+=en?' '+phrase[0].toUpperCase()+phrase.slice(1)+'.':(nonHuman?zh.replaceAll('人物','主体'):zh)+'。'
 }
 parts=[sentence]
 if(mode==='full'){
 let tilt=Math.round(Math.abs(pitch)),d=s.d.toFixed(2),h=s.h.toFixed(2)
 parts.push(local('机位高 '+h+' 米，水平距离 '+d+' 米','camera height '+h+' m, horizontal distance '+d+' m'))
 parts.push(tilt<3?local('镜头水平','level camera'):local((pitch>0?'下俯':'上仰')+tilt+'°','tilted '+(pitch>0?'down ':'up ')+tilt+' degrees'))
 }
 if(s.roll)parts.push(local('画面'+(s.roll>0?'顺':'逆')+'时针倾斜 '+Math.abs(s.roll)+'°','horizon tilted '+Math.abs(s.roll)+' degrees '+(s.roll>0?'clockwise':'counterclockwise')))
 parts.push(s.f+local('mm 镜头','mm lens'))
 parts=[parts[0]+(en?' ':'')+parts.slice(1).join(en?', ':'，')+(en?'.':'。')]
 return {parts,title:zh+' · '+(s.detail?s.detail.label:vertical?['紧取景','主体取景','宽取景'][framingGroup]:title)}
}
