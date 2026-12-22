import {gate} from './optics.js'
import * as T from 'three'
import bytes from './assets/figure.bin'
const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
export const canvas=r.domElement,cam=new T.PerspectiveCamera(30,1,.01,80)
const world=new T.Scene(), geo=new T.BufferGeometry(),n=new DataView(bytes.buffer).getUint32(0,true)
const vertices=Float32Array.from(new Int16Array(bytes.buffer,4,n*3),v=>v/12000)
geo.setAttribute('position',new T.BufferAttribute(vertices,3))
geo.setIndex(new T.BufferAttribute(new Uint32Array(bytes.buffer.slice(4+n*6)),1))
geo.computeVertexNormals()
const actor=new T.Mesh(geo,new T.MeshStandardMaterial({color:0xe1d7c7,roughness:.76,side:T.DoubleSide}))
export const cast=[actor]
const key=new T.DirectionalLight(0xfff1dd,2.65),rim=new T.DirectionalLight(0xe5efff,3.2),fill=new T.HemisphereLight(0xf6f4ff,0xddbb9c,1.03)
key.position.set(-3,4,3);rim.position.set(2,2,-4)
world.add(actor,key,rim,fill)
const bg=document.createElement('canvas');bg.width=512;bg.height=512
const ctx=bg.getContext('2d'),g=ctx.createRadialGradient(225,280,10,256,256,360)
g.addColorStop(0,'#888682');g.addColorStop(1,'#393b40');ctx.fillStyle=g;ctx.fillRect(0,0,512,512)
const studio=new T.CanvasTexture(bg);studio.colorSpace=T.SRGBColorSpace
export function draw(s,w,h){
 r.setSize(Math.max(w,1),Math.max(h,1),false)
 const a=s.az*Math.PI/180
 cam.position.set(Math.sin(a)*s.d,s.h,Math.cos(a)*s.d)
 cam.lookAt(s.detail?.x||0,s.target,s.aimZ||0)
 cam.rotateZ(s.roll*Math.PI/180)
 if(s.composition){
 const {x=0,y=0}=s.composition
 const height=gate(w/h)/s.f
 // Rotate the selected image ray onto the subject, including in rolled frames.
 const ray=new T.Vector3(x*height*w/h,-y*height,-1).normalize()
 cam.quaternion.multiply(new T.Quaternion().setFromUnitVectors(ray,new T.Vector3(0,0,-1)))
 }
 cam.aspect=w/h;cam.fov=360*Math.atan(gate(w===h?1:w/h)/(2*s.f))/Math.PI
 cam.updateProjectionMatrix();world.background=studio
 r.render(world,cam)
}
export function portrait(view){
 world.background=null
 const overhead=view==='top',half=overhead?.39:.96
 const c=new T.OrthographicCamera(-half,half,half,-half,.01,20)
 if(overhead){c.position.set(0,4,0);c.up.set(0,0,-1);c.lookAt(0,0,0)}
 else {c.position.set(view==='side'?4:0,.91,view==='side'?0:4);c.lookAt(0,.91,0)}
 r.setSize(384,384,false);r.render(world,c)
 return canvas.toDataURL()
}
export function sample(index,mode=0){
 key.position.set(...[[-3,3,3],[0,2,-4],[0,5,.3],[4,1,-1]][mode]);fill.intensity=mode?.36:1.03
 draw({az:[28,-24,88,-48][index],d:[1.5,2,2.4,2][index],target:[1.63,1.48,1.52,1.45][index],roll:0,h:1.6,f:55},240,190)
 const src=canvas.toDataURL('image/jpeg',.87)
 key.position.set(-3,4,3);fill.intensity=1.03
 return src
}
