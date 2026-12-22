import {shots,make} from './presets.js'
import assert from 'node:assert/strict'
import {angleIndex,chooseAngle,near,reframe,language,measure,stops} from './optics.js'
for(const [f,h,d,expected] of [[16,1.65,8,'tiny'],[135,1.65,1.5,'facial detail'],[135,1.65,3,'head and shoulders'],[135,5,3,'steeply down'],[135,6,.4,'overhead']]){
 const s=reframe({f,h,d,az:61,roll:0},16/9)
 const visual=language(s,16/9,true,'visual').parts.join(' ')
 assert.ok(visual.includes(expected),visual)
 assert.ok(!visual.includes('camera height'))
 assert.ok(language(s,16/9,true,'full').parts.join(' ').includes('camera height'))
 if(h===6)assert.ok(!visual.includes('profile'))
}
for(const ratio of [16/9,1,9/16])for(const f of stops)for(const az of [0,90,180]){
 const s={f,h:1.65,d:1.4,az,roll:0}
 for(let i=0;i<10;i++){
 chooseAngle(s,ratio,i)
 assert.equal(angleIndex(s,ratio),i,JSON.stringify(s)+' wanted '+i)
 assert.equal(s.f,f)
 assert.ok(s.d>=near(s.h)&&s.d<=10)
 }
}
for(let i=0;i<shots.length;i++)for(const ratio of [16/9,9/16,1])for(const en of [true,false])for(const mode of ['visual','full']){
 const state=reframe(make(i),ratio)
 const prompt=language(state,ratio,en,mode).parts.join(' ')
 assert.equal((prompt.match(/\d+mm/g)||[]).length,1)
 assert.ok(prompt.includes(state.f+'mm'))
}
import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1440,height:900}})
let errors=[];p.on('pageerror',e=>errors.push(e));p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await p.context().setOffline(true)
await p.goto(new URL('index.html',import.meta.url).href)
for(let [width,height] of [[1920,1080],[1440,900],[1280,720],[390,844]]){
await p.setViewportSize({width,height});await p.waitForTimeout(1500)
console.log(await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,document.querySelector('#sentence').textContent]))
await p.screenshot({path:width===1440?'preview.png':'/private/tmp/studio'+width+'.png',fullPage:true})
}
await p.setViewportSize({width:1440,height:900})
p.setDefaultTimeout(5000)
const frame=await p.locator('#compose').boundingBox()
const {x,y,width:w,height:h}=frame
await p.mouse.move(x+w/2,y+h/2)
await p.mouse.down()
await p.mouse.move(x+w/3,y+h/3,{steps:6})
await p.mouse.up()
assert.match(await p.innerText('#sentence'),/upper left rule-of-thirds/)
const dial=await p.locator('#dial').boundingBox()
for(const sign of [1,-1]){
 const point=a=>[dial.x+dial.width*(.5+sign*.44*Math.sin(a)),dial.y+dial.height*(.5-sign*.44*Math.cos(a))]
 await p.mouse.move(...point(0));await p.mouse.down()
 await p.mouse.move(...point(22*Math.PI/180),{steps:6});await p.mouse.up()
 assert.equal(await p.innerText('#rollValue'),'22°')
 assert.match(await p.innerText('#sentence'),/open space on the right.*22 degrees clockwise/)
 if(sign===1)await p.click('#zero')
}
assert.equal(await p.innerText('#rollValue'),'22°')
await p.click('#language')
assert.match(await p.innerText('#sentence'),/左上方的三分线交点/)
await p.click('#language')
await p.click('[data-mode=full]')
assert.match(await p.innerText('#sentence'),/upper left rule-of-thirds.*22 degrees/)
await p.click('[data-mode=visual]')
await p.click('#zero')
assert.equal(await p.innerText('#rollValue'),'0°')
await p.click('#center')
assert.equal(await p.innerText('#placement'),'居中')
await p.locator('#compose').click({position:{x:2*w/3,y:h/2}})
assert.match(await p.innerText('#sentence'),/right third/)
await p.click('#center')
for(const [index,lens] of stops.entries()){
 await p.locator('#f').fill(String(index))
 assert.equal(await p.locator('#scale').innerText(),lens+' mm')
}
await p.click('#reset')
await p.click('#filter button:first-child')
for(const index of [20,21,11,24,25]){
 await p.locator('#list button').nth(index).click()
 const result=await p.locator('#sentence').innerText()
 console.log(index,result)
 if(index===20)assert.equal(result,'Low-angle extreme close-up, front view, the subject facing the camera, facial details filling the frame. 135mm lens.')
 await p.locator('#monitor').screenshot({path:'/private/tmp/frame'+index+'.png'})
}
assert.equal(await p.locator('#vertical').count(),0)
assert.equal(await p.locator('#detail button').count(),2)
await p.click('[data-mode=full]')
assert.match(await p.innerText('#sentence'),/camera height/)
await p.click('[data-mode=visual]')
assert.doesNotMatch(await p.innerText('#sentence'),/camera height/)
const vertical=p.locator('#elevation')
await vertical.press('ArrowUp')
assert.ok((await p.locator('#sentence').innerText()).includes('Knee-level'))
for(const name of ['腰高','胸高','肩高','视线高度','俯拍','鸟瞰']){
 await vertical.press('ArrowUp')
 assert.equal(await vertical.locator('text').count(),1)
 assert.equal(await vertical.locator('text').textContent(),name)
}
await vertical.screenshot({path:'/private/tmp/birdview.png'})
await p.locator('#list button').nth(21).click()
await p.locator('#f').fill('5')
await p.locator('#d').fill('0.4')
await p.locator('#monitor').screenshot({path:'/private/tmp/irisnear.png'})
assert.equal(await p.locator('#search').count(),0)
assert.equal(await vertical.evaluate(el=>getComputedStyle(el).outlineStyle),'none')
for(let i of [5,6,7]){
 await p.click('#filter button:nth-child('+i+')')
 await p.locator('#list button:visible img').first().waitFor()
 for(const img of await p.locator('#list button:visible img').all()){
 await img.scrollIntoViewIfNeeded()
 await p.waitForFunction(el=>!!el.src&&el.complete,await img.elementHandle())
 }
 await p.locator('#list').evaluate(el=>el.scrollTop=0)
 await p.locator('aside').screenshot({path:'/private/tmp/shot-category'+i+'.png'})
}
await p.click('#filter button:nth-child(3)')
await p.click('#list button:nth-child(3)')
await p.click('#fields button')
for(const [width,height] of [[390,844],[1280,720],[1440,900]]){
 await p.setViewportSize({width,height})
 await p.waitForTimeout(180)
 await p.screenshot({path:width===1440?'subject-preview.png':'/private/tmp/subject-'+width+'.png'})
 const tiles=await p.locator('#sub-gallery button').evaluateAll(bs=>bs.map(b=>b.getBoundingClientRect().toJSON()))
 assert.ok(tiles[2].top>tiles[0].bottom&&tiles[1].left>tiles[0].right)
 assert.ok(await p.locator('#subjects').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
}
const openTool=i=>p.locator('#fields button').nth(i).click()
const apply=()=>p.click('#sub-apply')
const sentence=()=>p.innerText('#sentence')
await p.click('#sub-gallery button:nth-child(4)')
assert.match(await p.inputValue('#sub-body'),/middle-aged/)
await p.fill('#sub-action','Searching the horizon.')
await apply()
assert.match(await sentence(),/lens\.\n\nA middle-aged.*\n\nSearching/)
await openTool(0)
await p.click('#sub-restore')
await p.click('#sub-cancel')
assert.match(await sentence(),/Searching/)
for(let i=1;i<=5;i++){
 await openTool(0)
 await p.click('#sub-tabs button:nth-child('+i+')')
 assert.equal(await p.locator('#sub-action').isVisible(),![3,4].includes(i))
 await apply()
 if(i!==1)assert.doesNotMatch((await sentence()).split("\n")[0],/eyes|shoulders|head and feet/)
}
await openTool(0);await p.click('#sub-clear')
await openTool(1)
await p.click('#sub-tabs button:nth-child(5)')
await p.waitForTimeout(450)
await p.locator('#sub-gallery button').nth(8).click()
await p.waitForTimeout(220)
await p.screenshot({path:'scene-preview.png'})
await apply()
assert.match(await sentence(),/Jade bridges/)
assert.doesNotMatch(await sentence(),/eyes|subject facing|shoulders/)
for(const i of [2,3,4]){
 await openTool(i)
 await p.locator('.chips button').nth(1).click()
 if(i===3){
 await p.locator('.disc').first().press('ArrowRight')
 await p.locator('.grade-controls input').first().fill('-22')
 await p.locator('.grade-controls input').first().blur()
 assert.match(await p.innerText('#sub-result'),/muted/)
 }else{
 const reel=p.locator('.reel').first()
 await reel.press('ArrowDown')
 await p.locator('.chips button').nth(1).click()
 assert.equal(await p.locator('.reel').count(),6)
 }
 for(const [width,height] of [[390,844],[1280,720],[1440,900]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(180)
 assert.ok(await p.locator('#subjects').evaluate(el=>el.scrollWidth<=el.clientWidth+2))
 await p.screenshot({path:width===1440?['','','lighting','grade','style'][i]+'-preview.png':'/private/tmp/iris-look'+i+'-'+width+'.png'})
 }
 await apply()
}
assert.match(await sentence(),/Jade bridges.*\n\nDaylight.*\n\nColor grading.*\n\nPhotorealistic photography/)
await p.click('#language')
assert.match(await sentence(),/玉石长桥.*\n\n来自左后.*\n\n整体调色.*\n\n写实摄影/)
assert.match(await sentence(),/补光微弱.*\n\n整体调色.*\n\n.*胶片颗粒明显/)
for(let id of ['topmap','elevation','fan','compose','space']){
const {x,y,width,height}=await p.locator('#'+id).boundingBox()
await p.mouse.move(x+width*.42,y+height*.45);await p.mouse.down();await p.mouse.move(x+width*.57,y+height*.33);await p.mouse.up()
}
await p.selectOption('#aspect',{index:1})
console.log(await p.locator('#sentence').innerText())
const [download]=await Promise.all([p.waitForEvent('download'),p.click('#save')])
console.log(download.suggestedFilename())
if(errors.length)throw errors[0]
await p.close()
}finally{await b.close()}
