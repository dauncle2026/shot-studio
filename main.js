import {stops,near,reframe,language} from './optics.js'
import {draw,canvas} from './scene.js'
const $=id=>document.getElementById(id),rad=Math.PI/180
$('preview').prepend(canvas)
$('logo').innerHTML=Array.from({length:6},(_,i)=>'<path fill="var(--accent)" transform="rotate('+i*60+')" d="M-7 -14H7L-2 1.6H-8L0-12H-8Z"/>').join('')
function icon(id,path){$(id).insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>')}
icon('reset','M3 4v6h6M3 10a9 9 0 1 1 2 8')
icon('save','M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6')
icon('copy','M9 8h11v13H9ZM5 16H3V3h11v2')
import {space} from './space.js'
import {shots,make} from './presets.js'
let s=make(1),chosen=1,en=true
function button(id,title,fn){let b=document.createElement('button');b.textContent=title;b.onclick=fn;$(id).append(b);return b}
const mark=(id,i)=>Array.from($(id).children).forEach((b,j)=>b.classList.toggle('on',i===j))
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),ratio=()=>[16/9,9/16,1][$('aspect').selectedIndex]
import {setupVisuals} from './subject.js'
const visuals=setupVisuals(()=>{describe();$('sentence').scrollTop=0})
visuals.labels.forEach((label,i)=>button('fields',label,()=>visuals.open(i,en)))
let detail='visual'
function describe(){
 const {parts,title}=language(s,ratio(),en,detail,visuals.neutral())
 $('name').textContent=title
 $('scale').textContent=s.f+' mm'
 $('sentence').textContent=[...parts,...visuals.fill(en)].filter(Boolean).join('\n\n')
 $('language').textContent=en?'EN ⇄ 中':'中 ⇄ EN'
}
import {position,setup} from './composition.js'
const compose=setup(()=>s,()=>{chosen=-1;update()})
import {init} from './controls.js'
function adjust(){
 delete s.detail;delete s.note
 if(s.composition)s.composition=position(s.composition.x,s.composition.y)
 aim();chosen=-1;update()
}
const diagrams=init(()=>s,ratio,adjust)
function update(){


 let w=Math.min($('monitor').clientWidth,$('monitor').clientHeight*ratio()),h=w/ratio()
 Object.assign($('preview').style,{width:w+'px',height:h+'px'})
 draw(s,Math.round(2*w),Math.round(2*h));compose(canvas,ratio());space(s);describe();diagrams();mark('list',chosen)
 for(let k of ['h','d','f']){
 let el=$(k)
 if(k==='d')el.min=near(s.h)
 el.value=k==='f'?stops.indexOf(s.f):s[k]
 if(k==='f'){
 el.setAttribute('aria-valuetext',s.f+' mm')
 document.querySelectorAll('.lensTicks b').forEach(b=>b.classList.toggle('active',+b.textContent===s.f))
 }
 el.nextElementSibling.textContent=k==='f'?s[k]+'mm':k==='roll'?s[k]+'°':s[k].toFixed(2)+'m'
 }
}
function aim(){reframe(s,ratio())}
for(const button of $('detail').children)button.onclick=()=>{
 detail=button.dataset.mode
 for(const item of $('detail').children)item.setAttribute('aria-pressed',item===button)
 describe()
 $('sentence').scrollTop=0
}
for(let id of ['h','d','f'])$(id).oninput=()=>{
 s[id]=id==='f'?stops[+$(id).value]:+$(id).value
 adjust()
}
$('aspect').onchange=()=>{aim();update()}
$('language').onclick=()=>{en=!en;describe()}
$('reset').onclick=()=>{visuals.reset();chosen=1;s=make(1);$('aspect').selectedIndex=0;$('preview').classList.remove('on');$('home').click();$('filter').firstChild.click();update()}
$('save').onclick=()=>{let a=document.createElement('a');a.download='达叔的镜头设计-'+s.f+'mm.png';a.href=canvas.toDataURL();a.click()}
$('copy').onclick=async()=>{let b=$('copy'),txt=$('sentence').textContent;try{await navigator.clipboard.writeText(txt)}catch{let t=document.createElement('textarea');document.body.append(t);t.value=txt;t.select();let ok=document.execCommand('copy');t.remove();if(!ok)return alert('请选中提示词后复制')}b.lastChild.textContent='已复制';setTimeout(()=>b.lastChild.textContent='复制提示词',1300)}
let category='全部'
const pending=new Set()
let working=false
function thumb(){
 const item=pending.values().next().value
 if(!item){working=false;return}
 pending.delete(item)
 if(!item.hidden){
 const i=+item.dataset.index
 draw(make(i),288,162)
 item.firstChild.src=canvas.toDataURL('image/jpeg',.9)
 draw(s,canvasWidth(),canvasHeight())
 }
 requestAnimationFrame(thumb)
}
const canvasWidth=()=>Math.round(2*parseFloat($('preview').style.width))
const canvasHeight=()=>Math.round(2*parseFloat($('preview').style.height))
const observer=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
 if(isIntersecting&&!target.firstChild.src)pending.add(target)
 else pending.delete(target)
 }
 if(!working&&pending.size){working=true;requestAnimationFrame(thumb)}
},{root:$('list'),rootMargin:'120px'})
shots.forEach(({name},i)=>{
 const b=button('list',name,()=>{s=make(i);chosen=i;aim();update()})
 b.dataset.index=i
 const img=new Image();img.alt='';img.onload=()=>img.classList.add('ready');b.prepend(img)
 observer.observe(b)
})
function filter(){
 let n=0
 shots.forEach(({tags},i)=>{
 const visible=category==="全部"||tags.includes(category)
 $('list').children[i].hidden=!visible
 if(visible)n++
 })
 $('total').textContent=n;$('list').scrollTop=0
 $('empty').hidden=n>0
}
;['全部','景别','角度','方位','构图','局部','视点','焦段'].forEach((label,i)=>button('filter',label,()=>{
 category=label;mark('filter',i);filter()
}))
$('filter').firstChild.click()
new ResizeObserver(update).observe($('monitor'));new ResizeObserver(update).observe($('space'));update()
