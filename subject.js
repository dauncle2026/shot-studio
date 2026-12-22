import {subjects,scenes} from './subject-data.js'
import portraits from './assets/subjects.jpg'
import locations from './assets/scenes.jpg'
import {toolsPanel} from './looks.js'
const $=id=>document.getElementById(id)
const labels=['主体','场景','灯光','调色','风格']
const sheets=[portraits,locations]
const groups=[
 [['人物',0],['动物',12],['产品',16],['建筑',20],['交通',24]],
 [['自然',0],['城市',2],['室内',4],['古典',6],['奇幻',8],['科幻',10]]
]
export function tile(el,type,i){
 const rows=type?3:7
 el.classList.add('subject-tile')
 el.style.setProperty('--atlas','url("'+sheets[type]+'")')
 el.style.setProperty('--sy',Math.floor(i/4)*100/(rows-1)+'%')
 el.style.setProperty('--sx',i%4*100/3+'%')
 el.style.setProperty('--rows',rows*100+'%')
}
function button(el,text,fn){
 const b=document.createElement('button')
 b.textContent=text;b.onclick=fn;el.append(b);return b
}
function wheel(field,initial,change){
 const el=document.createElement('div')
 el.className='sub-wheel'
 el.innerHTML='<div class="wheel-name"><span></span><button title="自定义此属性" aria-label="编辑'+field.name+'"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="M3 10L11 2L14 5L6 13L2 14Z M9 4L12 7"/></svg></button></div><div class="reel" tabindex="0" role="slider"></div>'
 el.querySelector('span').textContent=field.name
 const reel=el.lastChild
 const list=field.options.map(v=>v[0])
 if(typeof initial==='string')list.push(initial)
 let index=typeof initial==='string'?list.length-1:initial
 reel.setAttribute('aria-label',field.name)
 reel.setAttribute('aria-valuemin',0)
 const nodes=[]
 for(let n=0;n<7;n++)nodes.push(reel.appendChild(document.createElement('div')))
 const modulo=n=>(n%list.length+list.length)%list.length
 function paint(offset=0){
 reel.setAttribute('aria-valuemax',list.length-1)
 reel.setAttribute('aria-valuenow',index)
 reel.setAttribute('aria-valuetext',list[index])
 nodes.forEach((node,k)=>{
 const z=k-3+offset,a=Math.abs(z)
 node.textContent=list[modulo(index+k-3)]
 node.style.transform='translateY('+(z*100)+'%) scale('+(1-a*.065)+')'
 node.style.opacity=Math.max(0,1-a*.395)
 node.className=k===3?'picked':''
 })
 }
 function step(n){
 index=modulo(index+n)
 paint()
 if(n&&!reel.classList.contains('moving')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 for(const node of nodes){
 node.getAnimations().filter(a=>a.id==='snap').forEach(a=>a.cancel())
 node.animate([{transform:'translateY('+Math.sign(n)*85+'%) '+node.style.transform},{transform:node.style.transform}],{id:'snap',duration:145,easing:'cubic-bezier(.22,.72,.24,1)'})
 }
 }
 change(index===field.options.length?list[index]:index)
 }
 paint()
 let delta=0,last=0
 reel.onwheel=e=>{
 e.preventDefault()
 if(performance.now()-last>150)delta=0
 last=performance.now()
 delta+=e.deltaY*(e.deltaMode?30:1)
 if(Math.abs(delta)>=35){step(Math.sign(delta));delta=0}
 }
 reel.onkeydown=e=>{
 const dir={ArrowDown:1,ArrowUp:-1,Home:-index,End:list.length-1-index}[e.key]
 if(dir!==undefined){e.preventDefault();step(dir)}
 }
 reel.onpointerdown=e=>{
 if(e.button!==0)return
 const rect=reel.getBoundingClientRect(),unit=rect.height/5
 let moved=false,distance=0
 reel.setPointerCapture(e.pointerId)
 reel.classList.add('moving')
 reel.onpointermove=m=>{
 const dy=m.clientY-e.clientY
 if(Math.abs(dy)>3)moved=true
 const shift=Math.round(dy/unit)
 if(shift!==distance)step(distance-shift)
 distance=shift
 paint(dy/unit-shift)
 }
 reel.onpointerup=m=>{
 if(!moved)step(Math.round((m.clientY-rect.top)/unit-2.5))
 }
 reel.onlostpointercapture=()=>{
 reel.onpointermove=reel.onpointerup=null
 reel.classList.remove('moving');paint()
 }
 }
 el.querySelector('button').onclick=()=>{
 if(el.querySelector('input'))return
 const input=document.createElement('input')
 input.maxLength=100;input.placeholder='自定义'+field.name
 input.value=index?list[index]:''
 input.setAttribute('aria-label',input.placeholder)
 reel.append(input);input.focus();input.select()
 input.onpointerdown=input.onkeydown=e=>{
 e.stopPropagation()
 if(e.key==='Escape'){e.preventDefault();input.remove()}
 if(e.key==='Enter'){e.preventDefault();input.blur()}
 }
 input.onblur=()=>{
 const value=input.value.trim()
 input.remove()
 const n=value?list.indexOf(value):0
 if(n<0)list[field.options.length]=value
 step((n<0?field.options.length:n)-index)
 }
 }
 return el
}
export function setupVisuals(changed){
 const modal=$('subjects'),tabs=$('sub-tabs'),gallery=$('sub-gallery')
 const saved=Array(5).fill(null)
 let type,d,lang,editor
 function paintLang(){
 $('sub-lang').textContent=lang?'EN ⇄ 中':'中 ⇄ EN'
 if(type<2){
 $('sub-body').value=d.text[lang][0]
 $('sub-action').value=d.text[lang][1]
 }else $('sub-result').textContent=editor.text(lang)
 }
 function render(){
 if(type>=2){
 editor=toolsPanel(type,d,wheel,()=>paintLang(),saved)
 paintLang()
 return
 }
 const lib=type?scenes:subjects,choices=groups[type]
 function choose(cat,index){
 d={cat,index,text:structuredClone(lib[index].text)}
 render()
 }
 tabs.replaceChildren()
 choices.forEach(([title,start],i)=>button(tabs,title,()=>{if(type===1)gallery.children[start].scrollIntoView({block:'start',behavior:'smooth'});else if(i!==d.cat)choose(i,start)}).setAttribute('aria-pressed',d.cat===i))
 const scroll=gallery.dataset.cat===type+'-'+d.cat||(type===1&&gallery.dataset.cat?.startsWith('1-'))?gallery.scrollTop:0
 gallery.dataset.cat=type+'-'+d.cat
 gallery.replaceChildren()
 for(let i=type?0:choices[d.cat][1];i<(type?lib.length:choices[d.cat+1]?.[1]??lib.length);i++){
 const b=button(gallery,lib[i].name,()=>choose(type?Math.floor(i/2):d.cat,i))
 tile(b,type,i);b.setAttribute('aria-pressed',i===d.index)
 }
 gallery.scrollTop=scroll
 $('sub-title').textContent=lib[d.index].name
 $('action-block').hidden=type===1||[2,3].includes(d.cat)
 $('action-label').textContent=d.cat===4?'运动状态':'动作描述'
 $('body-label').textContent=labels[type]+'描述'
 function editText(k,value){
 // Manual text is shared until a second language is edited explicitly.
 d.text[lang][k]=value
 if(!d.edits?.[1-lang]?.[k])d.text[1-lang][k]=value
 d.edits??=[[],[]];d.edits[lang][k]=true
 }
 $('sub-body').oninput=e=>editText(0,e.target.value)
 $('sub-action').oninput=e=>editText(1,e.target.value)
 $('sub-restore').onclick=()=>choose(d.cat,d.index)
 paintLang()
 }
 function open(i,en){
 type=i;lang=Number(en)
 modal.dataset.type=i
 const lib=i?scenes:subjects
 d=saved[i]?structuredClone(saved[i]):i<2?{cat:0,index:0,text:structuredClone(lib[0].text)}:{}
 $('sub-title').textContent=labels[i]+'设计'
 $('sub-clear').textContent='清除'+labels[i]
 $('sub-apply').textContent='应用'+labels[i]
 $('sub-restore').textContent=i<2?'恢复预设':'重置'
 gallery.scrollTop=0
 modal.showModal()
 render()
 if(i<2)gallery.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'})
 }
 $('sub-lang').onclick=()=>{lang=1-lang;paintLang()}
 $('sub-close').onclick=$('sub-cancel').onclick=()=>modal.close()
 function commit(data){
 saved[type]=data
 modal.close();changed()
 }
 $('sub-clear').onclick=()=>commit(null)
 $('sub-apply').onclick=()=>{
 if(type>=2){
 d.text=[[editor.text(0)],[editor.text(1)]]
 d.cover=editor.cover()
 }
 commit(d.text[lang].some(s=>s.trim())?d:null)
 }
 return {
 labels,open,reset:()=>saved.fill(null),
 neutral:()=>saved[0]?saved[0].cat!==0:saved[1]?'scene':false,
 fill(en){
 return labels.map((label,i)=>{
 const b=$('fields').children[i],v=saved[i]
 b.classList.toggle('on',!!v);b.textContent=(v?'✓ ':'')+label
 if(i<2)tile(b,i,v?.index??(i?2:0))
 else if(v?.cover){b.classList.remove('subject-tile');b.style.setProperty('--photo','url("'+v.cover+'")')}
 else tile(b,i===2?0:1,[0,0,8,3,8][i])
 const body=v?.text[Number(en)].map(t=>t.trim()).filter(Boolean).join('\n\n')||''
 b.title=body||label
 return body
 })
 }
 }
}
