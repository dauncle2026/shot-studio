import * as T from 'three'
import {createCamera,lenses} from './camera-model.js'
import {cam,cast} from './scene.js'
const V=T.Vector3, world=new T.Scene(), r=new T.WebGLRenderer({alpha:true,antialias:true}), observer=new T.OrthographicCamera()
const box=document.querySelector('#space')
box.append(r.domElement)
const model=createCamera(lenses[1]).root
const rig=new T.Group()
model.scale.setScalar(.0043);model.position.z=.54;model.rotation.y=Math.PI
rig.add(model);world.add(rig)
model.traverse(o=>{if(o.material?.metalness)o.material.metalness*=.54})
const actor=cast[0].clone()

world.add(actor)
const key=new T.DirectionalLight(0xffede0,3.1),rim=new T.DirectionalLight(0xd3dfed,3.2)
key.position.set(-3,5,4);rim.position.set(2,2,-3)
world.add(key,rim,new T.HemisphereLight(0xe1edff,0xb6ab9c,1.12))
world.fog=new T.FogExp2(0x202122,.038)
function line(pts,color,alpha=1){
 let o=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color,transparent:true,opacity:alpha}));world.add(o);return o
}
for(let i=1;i<=16;i++)line(Array.from({length:121},(_,j)=>new V(Math.cos(j*Math.PI/60)*i*.52,.001,Math.sin(j*Math.PI/60)*i*.52)),0xb8babd,(1-i/17)*(i%3?.22:.42))
const accent=getComputedStyle(document.body).getPropertyValue('--accent').trim()
function ring(c,r){
 let o=new T.Mesh(new T.RingGeometry(r-.014,r,72),new T.MeshBasicMaterial({color:c,side:2}));o.rotation.x=-Math.PI/2;o.position.y=.008;world.add(o);return o
}
const shade=document.createElement('canvas');shade.width=128;shade.height=128
const cx=shade.getContext('2d'),grad=cx.createRadialGradient(64,64,0,64,64,64)
grad.addColorStop(0,'#000c');grad.addColorStop(1,'#0000');cx.fillStyle=grad;cx.fillRect(0,0,128,128)
const shadow=new T.Mesh(new T.PlaneGeometry(1.28,.95),new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false}))
shadow.rotation.x=-Math.PI/2;world.add(shadow)
ring(0xc0d2ef,.47)
const foot=ring(accent,.24),base=line([new V(),new V()],accent,.85),axis=line([new V(),new V()],accent,.52)
const edges=Array.from({length:8},(_,i)=>line([new V(),new V()],accent,i<4?.85:.65))
const beam=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:accent,transparent:true,opacity:.065,side:2,depthWrite:false}))
world.add(beam)
let spin=0,lift=.244,zoom=1
function paint(){
 const w=box.clientWidth,h=box.clientHeight,ratio=w/h
 const focus=new V(0,Math.max(.98,cam.position.y*.47+.49),0)
 const delta=cam.position.clone().setY(0)
 focus.addScaledVector(delta,.56)
 const a=-1.67+spin
 const half=Math.max(1.36,cam.position.y*.72+.5,(delta.length()*.59+.89)/ratio)*zoom
 observer.position.set(Math.sin(a)*Math.cos(lift),Math.sin(lift),Math.cos(a)*Math.cos(lift)).multiplyScalar(14).add(focus)
 observer.lookAt(focus)
 Object.assign(observer,{left:-ratio*half,right:ratio*half,top:half,bottom:-half,near:.1,far:65})
 observer.updateProjectionMatrix()
 const dpr=Math.min(devicePixelRatio,2)
 if(r.domElement.width!==Math.round(w*dpr)||r.domElement.height!==Math.round(h*dpr))r.setSize(Math.round(w*dpr),Math.round(h*dpr),false)
 r.render(world,observer)
}
export function space(s){
 let p=cam.position,target=new V(0,s.target,s.aimZ||0),range=target.distanceTo(p)
 const len=Math.min(.78,range*.38)
 let q=cam.getWorldDirection(new V()).multiplyScalar(len).add(p)
 rig.position.copy(p);rig.quaternion.copy(cam.quaternion);rig.scale.setScalar(Math.min(.81,s.d*.45))
 foot.position.set(p.x,.008,p.z)
 base.geometry.setFromPoints([foot.position,p]);axis.geometry.setFromPoints([p,q])
 const h=Math.tan(cam.fov*Math.PI/360)*len,w=h*cam.aspect
 let corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>new V(x*w,y*h,0).applyQuaternion(cam.quaternion).add(q))
 let pts=[]
 corners.forEach((b,i)=>{
 let c=corners[(i+1)%4]
 edges[i].geometry.setFromPoints([p,b]);edges[4+i].geometry.setFromPoints([b,c]);pts.push(p,b,c)
 })
 for(let l of [...edges,axis,base,beam])l.frustumCulled=false
 beam.geometry.setFromPoints(pts)
 paint()
}
box.onpointerdown=e=>{
 box.setPointerCapture(e.pointerId)
 let a=spin,b=lift
 box.onpointermove=m=>{spin=a-(m.clientX-e.clientX)*.009;lift=T.MathUtils.clamp(b+(m.clientY-e.clientY)*.008,.025,1.5);paint()}
 box.onlostpointercapture=()=>box.onpointermove=null
}
box.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),.48,2);paint()}
document.querySelector('#home').onclick=()=>{spin=0;lift=.244;zoom=1;paint()}
