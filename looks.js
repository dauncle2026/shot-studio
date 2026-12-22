import * as T from 'three'
import {cast} from './scene.js'
import locations from './assets/scenes.jpg'
import actors from './assets/subjects.jpg'
const $=id=>document.getElementById(id)
const light=[
'光源|日光:daylight|窗光:window light|棚灯:studio lighting|烛光:candlelight|霓虹灯:neon lighting|月光:moonlight',
'方向|左前:from the front left|正面:from the front|右前:from the front right|右侧:from the right|右后:from behind on the right|背面:from behind|左后:from behind on the left|左侧:from the left',
'高度|水平:at eye level|略高:slightly elevated|斜上方:angled down from above|顶部:directly overhead|下方:from below',
'光质|柔光:soft diffused light|硬光:hard directional light|漫射:wraparound light',
'色温|中性:neutral white light|暖白:warm white light|琥珀:amber light|冷白:cool white light|冰蓝:icy blue light',
'补光|微弱:minimal fill|平衡:balanced fill|充足:generous fill|无补光:no fill light'
]
const style=[
'表现形式|电影剧照:cinematic film still|写实摄影:photorealistic photography|纪实摄影:documentary photography|商业摄影:commercial photography|时尚大片:fashion editorial photography|数字插画:digital illustration|水墨画:ink wash painting|油画:oil painting|三维渲染:3D render',
'美学|东方古典:classical Chinese aesthetics|极简主义:minimalist design|复古未来:retrofuturism|黑色电影:film noir aesthetics|超现实:surrealism|史诗奇幻:epic fantasy|赛博朋克:cyberpunk',
'情绪|静谧:quiet and contemplative|神秘:enigmatic atmosphere|孤独:a sense of solitude|浪漫:romantic mood|庄严:solemn grandeur|紧张:tense atmosphere|梦幻:dreamlike mood',
'相机|ARRI ALEXA 35:shot on ARRI ALEXA 35|Sony α7R V:shot on Sony A7R V|FUJIFILM X-T5:shot on Fujifilm X-T5|Leica M11:shot on Leica M11|Hasselblad X2D:shot on Hasselblad X2D|Canon EOS R5:shot on Canon EOS R5',
'镜头质感|自然通透:clean optical rendering|复古柔焦:vintage soft focus|轻柔光晕:subtle highlight halation|变形宽银幕:anamorphic lens rendering|边缘暗角:gentle lens vignetting|镜头眩光:cinematic lens flare',
'胶片颗粒|细腻:fine film grain|明显:visible analog film grain|粗粝:coarse film grain|无颗粒:clean grainless finish'
]
const fields=rows=>rows.map(row=>{
 const [name,...opts]=row.split('|')
 return {name,options:[['不指定',''],...opts.map(v=>v.split(':'))]}
})
let studio
function lighting(parent){
 if(!studio){
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 r.setSize(480,540,false)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(24,480/540,.01,20)
 cam.position.set(.2,1.64,1.08);cam.lookAt(0,1.61,0)
 const key=new T.DirectionalLight(),fill=new T.HemisphereLight(0xfff9ee,0xbcc2d1)
 scene.background=new T.Color(0x292a2c)
 scene.add(cast[0].clone(),key,fill)
 studio={r,scene,cam,key,fill}
 }
 const {r,scene,cam,key,fill}=studio
 parent.append(r.domElement)
 return values=>{
 const [src,side,height,soft,temp,bounce]=values.map(Number)
 const a=((side||1)-2)*Math.PI/4,b=([0,0,20,45,90,-35][height]||0)*Math.PI/180
 key.position.set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b))
 key.color.set([0xfff6e5,0xffffff,0xffdaa3,0xff9d48,0xc8e0ff,0x76bafe][temp]||0xffffff)
 key.intensity=([3,3,2.6,3.4,2.1,2.6,1.9][src]||3)*([1,1,1.2,.68][soft]||1)
 fill.intensity=([.55,.22,.76,1.5,0][bounce]??.6)*([1,1,.45,1.65][soft]||1)
 r.render(scene,cam)
 }
}
function chips(container,values,fn){
 const bar=document.createElement('div')
 bar.className='chips'
 values.forEach(([label,...v])=>{
 const b=document.createElement('button')
 b.textContent=label;b.onclick=()=>fn(v);bar.append(b)
 })
 container.append(bar)
 return current=>[...bar.children].forEach((b,i)=>b.setAttribute('aria-pressed',JSON.stringify(values[i].slice(1))===JSON.stringify(current)))
}
export function toolsPanel(type,d,wheel,refresh,saved){
 const root=$('tools')
 root.replaceChildren()
 if(type===3)return grading(root,d,refresh,saved)
 const lamp=type===2,params=fields(lamp?light:style)
 const defaults=lamp?[2,1,2,1,1,2]:[1,0,0,0,0,0]
 const mark=chips(root,lamp?[
 ['柔和窗光',...defaults],['金色逆光',1,7,2,1,3,1],['棚拍硬光',3,3,3,2,1,1],['冷月侧光',6,4,2,2,5,1],['顶部散射',1,2,4,3,1,2]
 ]:[['电影写实',...defaults],['复古胶片',2,0,0,4,2,2],['东方水墨',7,1,1,0,0,0],['时尚大片',5,2,0,5,1,0],['黑色电影',1,4,6,0,5,2]],v=>{select(v);refresh()})
 const desk=document.createElement('div')
 desk.className='tool-desk';root.append(desk)
 let relight
 if(lamp){
 const figure=document.createElement('figure')
 figure.innerHTML='<figcaption>光向与明暗示意</figcaption>'
 desk.append(figure);relight=lighting(figure)
 }
 const panel=document.createElement('div')
 panel.id='wheels';desk.append(panel)
 function sync(){mark(d.values);relight?.(d.values)}
 function select(v){
 d.values=[...v]
 panel.replaceChildren(...params.map((field,i)=>wheel(field,d.values[i],value=>{d.values[i]=value;sync();refresh()})))
 sync()
 }
 if(!d.values)d.values=[...defaults]
 select(d.values)
 $('sub-restore').onclick=()=>{select(defaults);refresh()}
 return {cover:()=>lamp?studio.r.domElement.toDataURL('image/jpeg',.8):null,text(lang){
 const list=d.values.map((v,i)=>typeof v==='string'?v:v?params[i].options[v][lang]:'')
 if(!list.some(Boolean))return ''
 if(!lang){
 const fixed=(i,fn)=>{if(list[i]&&typeof d.values[i]==='number')list[i]=fn(list[i])}
 if(lamp){
 fixed(2,v=>['','光源与主体等高','光源略高于主体','从斜上方照射','从正上方照射','从下方照射'][d.values[2]])
 fixed(3,v=>v==='漫射'?'光线均匀漫射':'采用'+v+'照明')
 fixed(4,v=>'光色'+v)
 fixed(5,v=>v==='无补光'?v:'补光'+v)
 }else{
 fixed(2,v=>'氛围'+v)
 fixed(3,v=>'模拟 '+v+' 的成像质感')
 fixed(5,v=>v==='无颗粒'?'画面干净无颗粒':'胶片颗粒'+v)
 }
 }
 if(lamp&&list[0]&&list[1]){
 list[0]=lang?list[0]+' '+list[1]:'来自'+list[1]+'的'+list[0];list[1]=''
 }
 const t=list.filter(Boolean).join(lang?', ':'，')
 return lang?t[0].toUpperCase()+t.slice(1)+'.':t+'。'
 }}
}

const hues=['红:red','橙:orange','金黄:golden','黄绿:yellow-green','绿:green','青绿:teal','青:cyan','蓝:blue','靛蓝:indigo','紫:violet','洋红:magenta','玫红:rose'].map(s=>s.split(':'))
function tone(x,y){
 const strength=Math.hypot(x,y)
 const angle=(Math.atan2(y,x)*180/Math.PI+360)%360
 const name=hues[Math.round(angle/30)%12]
 return {strength,angle,name:strength<.05?['中性','neutral']:name}
}
function grading(root,d,refresh,saved){
 const defaults=[0,0,0,0,0,0,0,0,0]
 const looks=[['原色',...defaults],['电影青橙',-.62,.24,0,0,.48,.28,-10,10,2],['黑金',0,0,.12,.14,.38,.65,-38,26,7],['冷灰',-.38,-.2,-.15,-.09,0,0,-50,-5,-15],['暖棕',.32,.2,.2,.1,.36,.36,-22,6,24],['黑白',0,0,0,0,0,0,-100,18,0]]
 d.values??=[...defaults]
 const mark=chips(root,looks,v=>{d.values=v;update()})
 const desk=document.createElement('div');desk.className='grade-desk'
 desk.innerHTML='<figure><canvas width="540" height="540"></canvas><figcaption>调色参考 · 按住对比原图</figcaption></figure><div class="grade-controls"><div class="disks"></div></div>'
 root.append(desk)
 const c=desk.querySelector('canvas'),ctx=c.getContext('2d'),img=new Image()
 const scene=!!saved[1]||!saved[0],index=scene?saved[1]?.index??3:saved[0].index
 let source
 img.onload=()=>{
 const w=img.width/4,h=img.height/(scene?3:7)
 ctx.drawImage(img,w*(index%4+.025),h*(Math.floor(index/4)+.025),w*.95,h*.95,0,0,540,540)
 source=ctx.getImageData(0,0,540,540)
 draw()
 }
 img.src=scene?locations:actors
 function draw(){
 if(!source)return
 const a=d.values,pixels=new ImageData(new Uint8ClampedArray(source.data),540,540),p=pixels.data
 const tints=[0,2,4].map(i=>[0,1,2].map(k=>60*(a[i]*Math.cos(k*2*Math.PI/3)+a[i+1]*Math.sin(k*2*Math.PI/3))))
 const sat=1+a[6]/100,contrast=1+a[7]/100,temp=a[8]*.55
 for(let i=0;i<p.length;i+=4){
 const lum=.2126*p[i]+.7152*p[i+1]+.0722*p[i+2],t=lum/255
 for(let k=0;k<3;k++){
 const tint=tints[0][k]*(1-t)**2+tints[1][k]*4*t*(1-t)+tints[2][k]*t*t
 p[i+k]=(lum-128+(p[i+k]-lum+tint+(1-k)*temp)*sat)*contrast+128
 }
 }
 ctx.putImageData(pixels,0,0)
 }
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);if(source)ctx.putImageData(source,0,0)}
 c.onlostpointercapture=draw
 const bands=[['阴影','shadows'],['中间调','midtones'],['高光','highlights']]
 const displays=bands.map(([label],j)=>{
 const i=j*2,box=document.createElement('div')
 box.innerHTML='<span>'+label+'</span><button class="disc" aria-label="'+label+'色轮" title="拖动调色，双击归零，方向键微调"><b></b></button><output></output>'
 desk.querySelector('.disks').append(box)
 const b=box.querySelector('button')
 const set=(x,y)=>{
 const n=Math.max(1,Math.hypot(x,y))
 d.values[i]=x/n;d.values[i+1]=y/n;update()
 }
 b.onpointerdown=e=>{
 b.setPointerCapture(e.pointerId)
 const r=b.getBoundingClientRect()
 const move=m=>set(2*(m.clientX-r.left)/r.width-1,2*(m.clientY-r.top)/r.height-1)
 b.onpointermove=move;b.onlostpointercapture=()=>b.onpointermove=null;move(e)
 }
 b.ondblclick=()=>set(0,0)
 b.onkeydown=e=>{
 const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key]
 if(dir){e.preventDefault();set(d.values[i]+dir[0]*.1,d.values[i+1]+dir[1]*.1)}
 if(e.key==='Home')set(0,0)
 }
 return ()=>{
 const x=d.values[i],y=d.values[i+1],t=tone(x,y)
 b.firstChild.style.left=(50+x*48)+'%';b.firstChild.style.top=(50+y*48)+'%'
 box.lastChild.textContent=t.name[0]+(t.strength>=.05?' '+Math.round(t.strength*100):'')
 }
 })
 ;['饱和度','对比度','冷暖'].forEach((label,j)=>{
 const el=document.createElement('label')
 el.innerHTML=label+'<input type="range" min="-100" max="100"><span></span>'
 desk.lastChild.append(el)
 el.firstElementChild.oninput=e=>{d.values[j+6]=+e.target.value;update()}
 displays.push(()=>{el.firstElementChild.value=d.values[j+6];el.lastChild.textContent=d.values[j+6]})
 })
 function update(notify=true){mark(d.values);displays.forEach(fn=>fn());draw();if(notify)refresh()}
 $('sub-restore').onclick=()=>{d.values=[...defaults];update()}
 update(false)
 return {cover:()=>source?c.toDataURL('image/jpeg',.8):null,text(lang){
 const a=d.values,list=[]
 if(a[6]===-100)list.push(lang?'black and white':'黑白影调')
 else{
 bands.forEach((band,i)=>{
 const t=tone(a[i*2],a[i*2+1])
 if(t.strength<.05)return
 const degree=t.strength<.35?['微','subtle ']:t.strength>.7?['明显','pronounced ']:['','']
 list.push(lang?degree[1]+t.name[1]+' '+band[1]:band[0]+degree[0]+'偏'+t.name[0])
 })
 if(a[6])list.push((a[6]<0?['低饱和度','muted colors']:['高饱和度','vivid colors'])[lang])
 if(Math.abs(a[8])>=5)list.push((a[8]<0?['冷色平衡','cool color balance']:['暖色平衡','warm color balance'])[lang])
 }
 if(a[7])list.push((a[7]<0?['柔和反差','soft contrast']:a[7]<20?['适度增强反差','moderately enhanced contrast']:['高反差','high contrast'])[lang])
 if(!list.length)return lang?'Natural color grading with neutral tones.':'自然调色，色调中性。'
 return lang?'Color grading with '+list.join(', ')+'.':'整体调色，'+list.join('，')+'。'
 }}
}
