import {clamp} from './optics.js'
const $=id=>document.getElementById(id)
const third=1/6
function snap(v){
 for(const stop of [-third,0,third])if(Math.abs(v-stop)<.032)return stop
 return clamp(v,-.43,.43)
}
export function position(x,y){
 const left=x<0,upper=y<0
 const col=left?'左':'右',row=upper?'上':'下'
 const X=left?'left':'right',Y=upper?'upper':'lower'
 const a=Math.abs(x),b=Math.abs(y)
 const tx=a>=.12&&a<=.22,ty=b>=.12&&b<=.22
 const opposite=left?'right':'left',space=left?'右':'左'
 if(tx&&ty)return {x,y,label:col+row+'交点',
 zh:'主体位于'+col+row+'方的三分线交点，'+space+'侧留白',
 en:'subject at the '+Y+' '+X+' rule-of-thirds intersection, open space on the '+opposite}
 const Z=[],E=[]
 let label='居中'
 if(a>.055){
 label=tx?col+'三分线':a>.29?'靠'+col+'边缘':'偏'+col
 Z.push(tx?'主体位于'+col+'侧三分线':a>.29?'主体紧靠画面'+col+'边缘':'主体偏'+col+'构图')
 E.push('subject '+(tx?'on the '+X+' third of the frame':a>.29?'near the '+X+' edge of the frame':X+' of center'))
 if(a>=.12){
 Z.push(space+'侧留白')
 E.push('open space on the '+opposite)
 }
 }
 if(b>.055){
 label=Z.length?col+row+'方':ty?row+'三分线':'偏'+row
 Z.push(ty?'主体位于'+row+'方三分线':upper?'主体位于画面上部':'主体位于画面下部')
 E.push(ty?'subject on the '+Y+' third':upper?'subject high in the frame':'subject low in the frame')
 if(b>=.12){
 Z.push(upper?'下方留白':'头顶留白')
 E.push(upper?'open space below':'extra headroom above')
 }
 }
 return {x,y,label,zh:Z.join('，')||'主体居中',en:E.join(', ')||'centered composition'}
}
export function setup(get,changed){
 const el=$('compose'),ctx=el.getContext('2d'),mat=$('mat')
 function move(x,y){
 get().composition=position(snap(x),snap(y))
 changed()
 }
 $('center').onclick=el.ondblclick=()=>move(0,0)
 el.onpointerdown=e=>{
 if(e.button!==0)return
 const rect=el.getBoundingClientRect(),{x=0,y=0}=get().composition||{}
 const dx=e.clientX-rect.left-rect.width*(.5+x),dy=e.clientY-rect.top-rect.height*(.5+y)
 let dragged=false
 el.setPointerCapture(e.pointerId)
 el.onpointermove=m=>{
 const u=m.clientX-e.clientX,v=m.clientY-e.clientY
 if(!dragged&&Math.hypot(u,v)<2)return
 dragged=true
 move(x+u/rect.width,y+v/rect.height)
 }
 el.onpointerup=()=>{
 if(!dragged&&Math.hypot(dx,dy)>6)move(x+dx/rect.width,y+dy/rect.height)
 }
 el.onlostpointercapture=()=>{el.onpointermove=null;el.onpointerup=null}
 }
 el.onkeydown=e=>{
 const direction={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
 if(!direction)return
 e.preventDefault()
 const {x=0,y=0}=get().composition||{}
 move(x+direction[0]/24,y+direction[1]/24)
 }
 const dial=$('dial'),c=dial.getContext('2d')
 function rotate(v){
 const value=clamp(Math.round(v),-45,45)
 if(value===get().roll)return
 get().roll=value;changed()
 }
 dial.onpointerdown=e=>{
 if(e.button!==0)return
 const rect=dial.getBoundingClientRect()
 const angle=m=>Math.atan2(m.clientY-rect.top-rect.height/2,m.clientX-rect.left-rect.width/2)*180/Math.PI
 let previous=angle(e),value=get().roll
 dial.setPointerCapture(e.pointerId)
 dial.onpointermove=m=>{
 const next=angle(m)
 value=clamp(value+(next-previous+540)%360-180,-45,45)
 previous=next
 rotate(value)
 }
 dial.onlostpointercapture=()=>dial.onpointermove=null
 }
 dial.onkeydown=e=>{
 const v={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key]
 if(v||e.key==='Home'){e.preventDefault();rotate(v?get().roll+v:0)}
 }
 mat.onwheel=e=>{e.preventDefault();rotate(get().roll+Math.sign(e.deltaY))}
 $('zero').onclick=dial.ondblclick=()=>rotate(0)
 function renderDial(size,angle){
 dial.style.width=dial.style.height=size+'px'
 dial.width=dial.height=size*2
 dial.setAttribute('aria-valuenow',angle)
 c.setTransform(size/100,0,0,size/100,size,size)
 const rad=Math.PI/180
 function arc(radius,start,end,color,width){
 c.beginPath();c.arc(0,0,radius,start*rad,end*rad);c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 arc(88,0,360,'#202225',16)
 arc(80,0,360,'#393b3f',.7)
 arc(96,0,360,'#424449',.7)
 for(let i=0;i<360;i+=2){
 c.save();c.rotate(i*rad)
 c.beginPath();c.moveTo(0,-94);c.lineTo(0,i%30===0?-82:i%10===0?-85:-90)
 c.strokeStyle=i%30===0?'#cac9c6':i%10===0?'#939499':'#575a5f'
 c.lineWidth=i%30===0?1.1:.75;c.stroke();c.restore()
 }
 arc(97,-135,-45,'#a79674',1)
 arc(97,Math.min(-90,angle-90),Math.max(-90,angle-90),accent,2)
 c.save();c.rotate(angle*rad)
 c.fillStyle=accent
 c.beginPath();c.moveTo(-4,-99);c.lineTo(4,-99);c.lineTo(0,-92);c.fill()
 c.fillRect(-1,-94,2,18)
 for(const side of [-1,1])c.fillRect(side*81-10,-1,20,2)
 c.restore()
 }
 const accent=getComputedStyle(document.body).getPropertyValue('--accent').trim()
 return (source,ratio)=>{
 const s=get(),{x=0,y=0}=s.composition||{}
 const size=Math.min(mat.clientWidth,mat.clientHeight)
 renderDial(size,s.roll)
 $('placement').textContent=position(x,y).label
 const w=size*.755*ratio/Math.hypot(1,ratio),h=w/ratio
 if(!w)return
 el.width=Math.round(w*2);el.height=Math.round(h*2)
 el.style.width=w+'px';el.style.height=h+'px'
 ctx.setTransform(2,0,0,2,0,0)
 ctx.drawImage(source,0,0,w,h)
 function line(a,b,c,d,color,width=1){
 ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
 }
 for(const p of [-third,third]){
 const u=w*(.5+p),v=h*(.5+p)
 line(u,0,u,h,Math.abs(x-p)<.012?accent:'#ffffff55',.8)
 line(0,v,w,v,Math.abs(y-p)<.012?accent:'#ffffff55',.8)
 }
 ctx.shadowBlur=3;ctx.shadowColor='#000'
 line(w/2-7,h/2,w/2+7,h/2,'#fff')
 line(w/2,h/2-7,w/2,h/2+7,'#fff')
 ctx.beginPath();ctx.arc(w*(.5+x),h*(.5+y),4,0,Math.PI*2)
 ctx.lineWidth=1.6;ctx.strokeStyle=accent;ctx.stroke()
 }
}
