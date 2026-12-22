import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const lenses=[
 {name:'超广角变焦',mm:[16,20,24,28,35],f:4,r:37,len:94},
 {name:'标准变焦',mm:[24,28,35,50,70],f:2.8,r:39,len:115},
 {name:'标准定焦',mm:[50],f:1.4,r:33,len:69},
 {name:'长焦变焦',mm:[70,85,100,135,150,200],f:2.8,r:42,len:183,white:true}
]
export const label=l=>l.mm.length===1?'50':l.mm[0]+'–'+l.mm.at(-1)
const tau=2*Math.PI
function texture(w,h,draw){
 const el=document.createElement('canvas');el.width=w;el.height=h
 draw(el.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex
}
function mat(color,metalness=.2,roughness=.42,more={}){return new T.MeshStandardMaterial({color,metalness,roughness,...more})}
function add(parent,obj,x,y,z){
 obj.position.set(x,y,z);parent.add(obj);return obj
}
function group(p,name,x=0,y=0,z=0){
 const g=add(p,new T.Group(),x,y,z);g.name=name;return g
}
function mesh(p,geo,m,x,y,z){return add(p,new T.Mesh(geo,m),x,y,z)}
function box(p,m,x,y,z,w,h,d,r=.6){return mesh(p,new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z)}
function disk(p,m,x,y,z,r,h,up=false){
 const o=mesh(p,new T.CylinderGeometry(r,r,h,80),m,x,y,z)
 if(!up)o.rotation.x=Math.PI/2
 return o
}
function ring(p,m,z,r,inside,h){
 const pts=[[inside,-h/2],[r-.5,-h/2],[r,-h/2+.4],[r,h/2-.35],[r-.35,h/2],[inside+.35,h/2],[inside,h/2-.35],[inside,-h/2]]
 const o=mesh(p,new T.LatheGeometry(pts.map(v=>new T.Vector2(...v)),96),m,0,0,z);o.rotation.x=Math.PI/2;return o
}
function ridges(p,m,r,h,count,up=false){
 const pieces=[]
 for(let i=0;i<count;i++){
  const a=i*tau/count
  pieces.push(new T.BoxGeometry(r*tau/count*.56,h,.68).translate(0,0,r).rotateY(a))
 }
 const o=mesh(p,mergeGeometries(pieces),m,0,0,0)
 if(!up)o.rotation.x=Math.PI/2
 return o
}
const black=mat(0x191b1f,.43,.33),trim=mat(0x343840,.68,.29),rubber=mat(0x111316,.05,.56)
const silver=mat(0xc2beb5,.76,.32),dark=mat(0x080a0d),red=mat(0xeb542d),pale=mat(0xd6d5ca,.31)
const brass=mat(0xc69954,.78,.24)
function decal(p,map,x,y,z,w,h,up=false){
 const o=mesh(p,new T.PlaneGeometry(w,h),mat(0xffffff,.04,.5,{map,transparent:true,depthWrite:false}),x,y,z)
 if(up)o.rotation.x=-Math.PI/2
 return o
}
function print(p,str,x,y,z,w,h,color='#efeeeb',up=false){
 const map=texture(768,128,(c,W,H)=>{
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.font='bold 98px Helvetica,Arial';c.fillText(str,W/2,H/2,740)
 })
 return decal(p,map,x,y,z,w,h,up)
}
function glass(p,r,z){
 const map=texture(512,512,c=>{
  const g=c.createRadialGradient(220,175,12,256,256,256)
  ;['#131c2a','#060b12','#202440','#0a3335','#070911','#39455c'].forEach((v,i)=>g.addColorStop(i/5,v))
  c.fillStyle=g;c.fillRect(0,0,512,512)
  for(const [x,y,w,h,a,color] of [[170,98,131,35,-.39,'#bfeeff99'],[360,377,126,16,-.68,'#7eeaf266'],[154,127,45,13,-.37,'#fff9']]){
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
  }
 })
 mesh(p,new T.CircleGeometry(r,96),mat(0xffffff,.18,.16,{map}),0,0,z)
}
export function createCamera(l){
 const root=new T.Group();root.name='IRIS '+label(l)
 const parts={},pieces=[]
 function part(parent,name,x,y,z,anchor,delta){
  const wrap=group(parent,name,x,y,z),turn=group(wrap,name+'-rotor')
  const mark=group(wrap,'anchor-'+name,...anchor)
  if(delta)pieces.push({wrap,base:wrap.position.clone(),shift:new T.Vector3(...delta)})
  parts[name]={wrap,turn,mark};return turn
 }
 const body=group(root,'chassis')
 const grain=texture(512,512,(c,w,h)=>{
  let seed=3397
  const data=c.createImageData(w,h)
  for(let i=0;i<w*h*4;i+=4){
   seed=seed*16807%2147483647
   const v=14+seed%27
   data.data.set([v,v+1,v+2,255],i)
  }
  c.putImageData(data,0,0)
 })
 const leather=mat(0xffffff,.08,.67,{map:grain,bumpMap:grain,bumpScale:.8})
 box(body,black,0,2,-23,143,83,47,7)
 box(body,leather,0,-1,-21,144,64,46,6)
 box(body,silver,0,37,-23,145,17,48,4)
 box(body,trim,0,28,-23,144,1.3,47)
 box(body,silver,0,-35,-23,144,8,47,3)
 box(body,leather,-56,-1,-1,33,68,39,10)
 box(body,black,-56,31,0,33,8,32,4)
 box(body,silver,-56,35,0,33,7,32,3)
 box(body,black,0,48,-22,40,22,50,6)
 box(body,silver,0,52,-21,39,17,50,4)
 box(body,black,0,61,-21,20,1.5,20)
 for(const a of [-1,1]){
  box(body,trim,9*a,62,-21,3,2,20)
  disk(body,trim,68*a,21,3,3,5)
  const hook=mesh(body,new T.TorusGeometry(4.2,.78,8,32),silver,70*a,20,6);hook.rotation.y=.35
 }
 print(body,'IRIS',0,51,4.1,37,12,'#1b1b1b')
 print(body,'AX–1',53,19,2.2,24,7)
 box(body,black,0,46,-49,44,31,16,5)
 box(body,rubber,0,46,-58,38,25,9,4)
 box(body,mat(0x1d3342,.3,.13),0,46,-63,29,16,1)
 box(body,rubber,4,-4,-47,92,59,5,3)
 box(body,mat(0x253843,.5,.21),4,-4,-50,86,54,2)
 for(let i=0;i<4;i++)disk(body,trim,60,19-i*13,-48,4,3)
 for(let i=0;i<3;i++)disk(body,black,-57,17-i*13,-48,4,3)
 disk(body,black,0,0,2,35,7)
 ring(body,silver,6,34,25,4)
 ring(body,black,8,30,24,2)
 for(let i=0;i<8;i++)disk(body,trim,32*Math.sin(i*tau/8),32*Math.cos(i*tau/8),8.1,1.1,.5)
 disk(body,red,0,33,8.5,1.35,1)
 const sensor=part(body,'sensor',0,0,9,[0,0,2],[0,0,32])
 box(sensor,trim,0,0,0,40,28,1)
 box(sensor,brass,0,0,.7,37,25,.5)
 const chip=texture(256,128,c=>{
  const g=c.createLinearGradient(0,128,256,0)
  ;['#195868','#96eed9','#4667ad','#9d5dca','#30274b'].forEach((v,i)=>g.addColorStop(i/4,v))
  c.fillStyle=g;c.fillRect(0,0,256,128)
 })
 box(sensor,mat(0xffffff,.32,.2,{map:chip}),0,0,1,36,24,.5)
 const dial=(key,x,z,r,values)=>{
  const m=part(body,key,x,51,z,[0,6,0],[0,28,0])
  disk(m,black,0,-4,0,r+.65,2,true);disk(m,trim,0,0,0,r,8,true)
  ridges(m,silver,r,7,Math.round(r*6),true)
  disk(m,black,0,4,0,r-.2,1,true)
  const face=texture(512,512,c=>{
   c.translate(256,256);c.textAlign='center';c.fillStyle='#fff';c.font='bold 37px Arial'
   for(const v of values){c.fillText(v,0,-145,110);c.fillRect(-3,-225,6,23);c.rotate(tau/values.length)}
  })
  decal(m,face,0,4.6,0,2*r,2*r,true)
  disk(m,silver,0,4.75,0,r*.34,1.1,true);disk(m,trim,0,5.4,0,r*.25,.6,true)
  box(parts[key].wrap,red,0,-3,-r-1.6,1.3,1.6,2)
 }
 dial('iso',48,-23,16,['100','200','400','800','1600','3200','6400','A'])
 dial('time',-35,-23,13.5,['15','30','60','125','250','500','1K','2K'])
 dial('ev',-60,-29,9.3,['−3','−2','−1','0','+1','+2','+3'])
 const button=part(body,'release',-55,40,4,[0,4,0],[0,19,0])
 disk(button,black,0,0,0,10,3,true);disk(button,silver,0,2,0,7.5,3,true);disk(button,red,0,4,0,5.6,2,true)
 const barrel=group(root,'lens-'+label(l))
 const r=l.r,L=l.len,coat=l.white?pale:black
 function piece(key,z,shift,anchor=[-r*.68,r*.73,0]){
  return part(barrel,key,0,0,10+z,anchor,[0,0,shift])
 }
 const mount=piece('mount',8,67)
 ring(mount,silver,-4,31,23,7);ring(mount,trim,3,r-3,22,8)
 for(let i=0;i<9;i++)disk(mount,brass,26*Math.sin(i*.12),26*Math.cos(i*.12),7,.86,1)
 function band(key,z,h,shift,vals){
  const b=piece(key,z,shift)
  ring(b,coat,0,r-1,21,h)
  const rib=group(b,'grip',0,0,-3)
  ring(rib,rubber,0,r,23,h-8)
  ridges(rib,trim,r,h-9,144)
  const scale=texture(2048,100,(c,w,h)=>{
   c.font='bold 52px Arial';c.fillStyle=l.white?'#222':'#fff';c.textAlign='center'
   for(let i=0;i<vals.length*2;i++){
    const x=(i+.25)*w/(vals.length*2)
    c.fillText(vals[i%vals.length],x,62,118);c.fillRect(x-2,78,4,20)
   }
  })
  const geo=new T.CylinderGeometry(r-.75,r-.75,6,128,1,true)
  const o=mesh(b,geo,mat(0xffffff,.1,.5,{map:scale,transparent:true}),0,0,h/2-3.5)
  o.rotation.x=-Math.PI/2
  o.rotation.order='ZXY'
  o.rotation.z=Math.PI*.25/vals.length
  box(parts[key].wrap,red,0,r+.37,h/2-7,1.3,.8,4)
 }
 band('aperture',23,15,90,[1.4,2,2.8,4,5.6,8,11,16,22].filter(n=>n>=l.f))
 const iris=piece('iris',31,126,[-17,17,0])
 ring(iris,trim,0,r-3,19,3)
 for(let i=0;i<9;i++){
  const o=group(iris,'blade-'+i)
  o.rotation.z=i*tau/9
  const shape=new T.Shape()
  shape.moveTo(10,-3.65);shape.lineTo(10,24);shape.lineTo(-7.78,21);shape.lineTo(10,3.65);shape.closePath()
  mesh(o,new T.ExtrudeGeometry(shape,{depth:.25,bevelEnabled:false}),i%2?black:trim,0,0,0)
 }
 const zoomH=l.mm.length===1?0:(L-45)*.56
 if(zoomH)band('zoom',33+zoomH/2,zoomH,156,l.mm)
 const focusH=L-45-zoomH
 band('focus',33+zoomH+focusH/2,focusH,zoomH?192:159,['0.5','1','2','3','5','10','∞'])
 const front=piece('glass',L-6,zoomH?232:200,[0,r-2,6])
 ring(front,coat,-.5,r+1,r-7,11)
 ring(front,red,-4.5,r+1.15,r,1.6)
 ring(front,black,5.6,r+.15,r-7.3,1.2)
 for(let i=0;i<4;i++)ring(front,trim,i-2,r-5-i,r-6-i,1.5)
 glass(front,r-6,1)
 const face=texture(1024,1024,c=>{
  c.translate(512,512);c.fillStyle='#ece9dc';c.textAlign='center';c.font='bold 36px Arial'
  const str='IRIS   •   '+label(l)+' mm    1:'+l.f+'    ⌀ '+Math.round(r*2)+'    •    ASPHERICAL    •    OPTICAL SERIES    •    '
  for(const ch of str){c.fillText(ch,0,-428);c.rotate(tau/str.length)}
 })
 decal(front,face,0,0,6.35,2*r,2*r)
 return {root,barrel,parts,pieces}
}
