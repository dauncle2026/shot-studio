import {levels,angles,angleIndex,chooseAngle,limits,anchor,measure,gate,snap,near,reframe} from './optics.js'
import {portrait} from './scene.js'
const $=id=>document.getElementById(id),r=Math.PI/180,accent='var(--accent)',gray='#555c68'
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
const line=(x,y,X,Y,c=gray,dash='')=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="'+c+'" stroke-dasharray="'+dash+'"/>'
const text=(x,y,t,c='#a7aeba',size=10)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+size+'">'+t+'</text>'
const image=(id,x,y,w)=>'<use href="#'+id+'" x="'+(x-w/2)+'" y="'+(y-w/2)+'" width="'+w+'" height="'+w+'"/>'
const group=(x,y,a,body)=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+body+'</g>'
const camera=(x,y,d,scale=1)=>group(x,y,d,'<g transform="scale('+scale+')" fill="'+accent+'"><rect x="-9" y="-8" width="13" height="16" rx="2"/><path d="M5 -3L11 -7V7L5 3Z"/></g>')
const point=(a,l,x=130,y=130)=>[x+l*Math.sin(a*r),y+l*Math.cos(a*r)]
const band=88/9
const names=['大特写','特写','近景','中景','牛仔镜头','中全景','全景','远景','大远景']
export function init(get,ratio,changed){
 const side=portrait('side'),top=portrait('top')
 const bind=(id,w,h,src,symbol,move)=>{
 let o=$(id);o.setAttribute('viewBox','0 0 '+w+' '+h)
 o.innerHTML='<defs><symbol id="'+symbol+'" viewBox="0 0 200 200"><image href="'+src+'" width="200" height="200"/></symbol></defs><g/>'
 o.onpointerdown=e=>{
 o.setPointerCapture(e.pointerId)
 const fn=m=>{let {x,y}=new DOMPoint(m.clientX,m.clientY).matrixTransform(o.getScreenCTM().inverse());const result=move(get(),x,y,m===e);if(result!==null)changed(result===true)}
 fn(e);o.onpointermove=fn;o.onlostpointercapture=()=>o.onpointermove=null
 }
 return html=>o.lastElementChild.innerHTML=html
 }
 function reach(s,d){return measure(reframe({...s,d},ratio()),ratio()).height}
 function bounds(s){return [reach(s,near(s.h)),reach(s,10)]}
 function canFrame(i,[min,max]){return min<limits[i] && max>=(limits[i-1]||0)}
 let ring=-1
 const topdraw=bind('topmap',280,280,top,'north',(s,x,y,start)=>{
 x-=10;y-=10
 const len=Math.hypot(x-130,y-130)
 if(len<24)return null
 s.az=Math.round(Math.atan2(x-130,y-130)/r)
 if(start)ring=limits.findIndex(v=>measure(s,ratio()).height<v)
 const i=Math.floor((len-24)/band)
 if(i>8||i===ring)return
 ring=i
 const range=bounds(s)
 if(!canFrame(i,range))return
 const target=clamp([.2,.42,.76,1.17,1.49,1.7,2.32,4.2,6.6][i],...range)
 let lo=near(s.h),hi=10
 for(let iter=0;iter<20;iter++){
 const d=(lo+hi)/2
 if(reach(s,d)<target)lo=d;else hi=d
 }
 s.d=(lo+hi)/2
 return true
 })
 const px=d=>264-218*Math.sqrt(d/10)
 const py=h=>184-170*Math.log1p(h)/Math.log(9)
 const elevation=bind('elevation',320,200,side,'profile',(s,x,y)=>{
 s.h=clamp(Math.expm1((184-y)*Math.log(9)/170),.05,8)
 s.d=clamp(10*(Math.max(0,264-x)/218)**2,near(s.h),10)
 return true
 })
 const order=[0,1,2,5,6,7,8,9,3,4]
 $('elevation').onkeydown=e=>{
 if(!['ArrowUp','ArrowDown'].includes(e.key))return
 e.preventDefault()
 const s=get(),index=order.indexOf(angleIndex(s,ratio()))
 chooseAngle(s,ratio(),order[clamp(index+(e.key==='ArrowUp'?-1:1),0,9)])
 changed(true)
 }
 const fan=bind('fan',320,150,top,'overhead',(s,x,y)=>{
 if(Math.abs(y-75)<12)s.d=clamp(10*(Math.max(0,262-x)/220)**2,near(s.h),10)
 else s.f=snap(gate(ratio())*ratio()/2*Math.max(1,x-(262-220*Math.sqrt(s.d/10)))/Math.abs(y-75))
 return true
 })
 for(let id of ['h','d','f']){
 const el=$(id)
 el.onwheel=e=>{e.preventDefault();el.value=+el.value+Math.sign(e.deltaY)*(id==='f'?1:.05);el.oninput()}
 }
 const ringSegments=[]
 for(let i=0;i<9;i++){
 const inner=24+i*band,outer=inner+band
 for(let j=0;j<16;j++){
 let a=j*22.5-11.25,b=a+22.5
 ringSegments.push('<path d="M'+point(a,inner)+'L'+point(a,outer)+'A'+outer+' '+outer+' 0 0 0 '+point(b,outer)+'L'+point(b,inner)+'A'+inner+' '+inner+' 0 0 1 '+point(a,inner)+'Z"><title>'+names[i]+'</title></path>')
 }
 }
 let ticks=''
 for(let a=0;a<360;a+=3)ticks+=line(...point(a,116),...point(a,a%30?a%15?120:123:126),a%30?'#68707d':'#bfc6d0')
 $('topmap').insertAdjacentHTML('beforeend','<g transform="translate(10 10)">'+ticks+'<g id="segments">'+ringSegments.join('')+'</g></g><g transform="translate(10 10)" style="pointer-events:none"></g>')
 return ()=>{
 const s=get(),fov=2*Math.atan(gate(ratio())*ratio()/(2*s.f))
 const {pitch,height,zone}=measure(s,ratio())
 const range=bounds(s)
 Array.from($('segments').children).forEach((b,j)=>b.classList.toggle('unavailable',!canFrame(j>>4,range)))
 const i=limits.findIndex(v=>height<v)
 $('segments').querySelector('.on')?.classList.remove('on')
 $('segments').children[i*16+(Math.round(s.az/22.5)+16)%16].classList.add('on')
 topdraw(text(130,1,'后')+text(130,269,'前')+text(-4,134,'左')+text(264,134,'右')+line(...point(s.az,114),...point(s.az,126),accent)+
 line(130,130,...point(s.az,24+(i+.5)*band),accent)+image('north',130,130,42)+camera(...point(s.az,24+(i+.5)*band),-90-s.az,.66))
 // Each curve follows a pitch boundary in distance/height space.
 const cx=px(s.d),cy=py(s.h),aimY=py(s.target)
 const active=angleIndex(s,ratio()),row=order.indexOf(active)
 const plot=$('elevation')
 plot.setAttribute('aria-valuenow',10-row)
 plot.setAttribute('aria-valuetext',angles[active])
 const curves=Array.from({length:11},()=>[])
 for(let j=0;j<=52;j++){
 const d=10*(1-j/52)**2
 const values=[8,...[65,10,-10,-40].map(a=>{
 
 let run=d,h
 for(let step=0;step<5;step++){
 const aim=anchor(gate(ratio())*run/Math.cos(a*r)/s.f,s.az,d)
 run=Math.hypot(d*Math.sin(s.az*r),d*Math.cos(s.az*r)-aim.z)
 h=aim.y+run*Math.tan(a*r)
 }
 return clamp(a===10?Math.max(1.8,h):h,0,8)
 }),0]
 // Only subdivide the band between the high and low angle boundaries.
 values.splice(3,0,...levels.map(h=>clamp(h,values[3],values[2])))
 values.forEach((h,k)=>curves[k].push([px(d),py(h)]))
 }
 let u=''
 const points=curves[row].concat([...curves[row+1]].reverse())
 u+='<polygon points="'+points.join(' ')+'" fill="#d7c49b0e"/>'
 for(let k=1;k<10;k++){
 // Skip collapsed portions instead of drawing several dashes on top of each other.
 const major=k<=2||k>=8
 const visible=curves[k].filter(([,y],j)=>major?y>14&&y<184:y>curves[2][j][1]+.1&&y<curves[8][j][1]-.1)
 if(visible.length<2)continue
 const lit=k===row||k===row+1
 u+='<polyline points="'+visible.join(' ')+'" fill="none" stroke="'+(lit?accent:major?'#737c8b':'#515862')+'" stroke-width="'+(lit?1.15:.85)+'" stroke-dasharray="'+(major?'4 4':'2 4')+'"/>'
 }
 u+=line(44,184,304,184)+image('profile',264,143,86)+line(cx,cy,264,aimY,accent)+camera(cx,cy,Math.atan2(aimY-cy,264-cx)/r,.8)
 const name=angles[active],width=name.length*12+14
 const tx=active===0?264:Math.max(width/2+2,cx-width/2-15)
 const ty=active===0?13:clamp(cy,13,186)
 u+=group(tx,ty,0,'<rect x="'+(-width/2)+'" y="-10" width="'+width+'" height="20" rx="5" fill="#37342e"/>'+text(0,4,name,accent,12))
 elevation(u)
 const x=262-220*Math.sqrt(s.d/10),half=Math.min(68,(262-x)*Math.tan(fov/2)),len=half/Math.tan(fov/2)
 fan('<path d="M'+x+' 75l'+len+' '+half+'v'+(-2*half)+'Z" stroke="'+accent+'" fill="#d7c49b1a"/>'+line(x,75,262,75,accent,'4 4')+group(262,75,90,image('overhead',0,0,54))+camera(x,75,0))
 $('rollValue').textContent=s.roll+'°';$('angle').textContent=s.az+'°'
 $('tilt').textContent=(Math.abs(pitch)<.5?'':pitch<0?'仰':'俯')+Math.round(Math.abs(pitch))+'°'
 $('fov').textContent='水平 '+(fov/r).toFixed(1)+'°'
 }
}
