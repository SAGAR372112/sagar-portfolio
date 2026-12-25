// Unit tests for the controllers. No browser, network, audio output or real email is used.
import assert from 'node:assert/strict'
import {setMaxListeners} from 'node:events'
import {mount,snapPositions,nextPosition} from '../lib/interaction.ts'
import {autoSpread,layerPose,bindStack} from '../lib/stack.ts'
import {makeLoop} from '../lib/pipeline.ts'
import {flight,installChoreography} from '../lib/choreography.ts'
import {scene} from '../lib/effects.ts'
import {portfolio} from '../components/Portfolio.ts'
setMaxListeners(100)
const markup=portfolio()
const mesh=makeLoop()
assert.equal(mesh.vertices.length,241*37*8)
assert.equal(mesh.indices.length,240*36*6)
assert.ok(mesh.indices.every(i=>i<mesh.vertices.length/8))
for(let n=0;n<mesh.vertices.length;n+=8){
 const [x,y,z,nx,ny,nz]=mesh.vertices.subarray(n,n+6)
 assert.ok(Math.abs(Math.hypot(nx,ny,nz)-1)<.00001)
 const radius=Math.hypot(x,y,z)
 // Maximum screen radius under any rotation with the shader's perspective.
 assert.ok(.254*radius/Math.sqrt(1-(.062*radius)**2)<.92)
}
console.log('3D mesh connectivity, surface normals and perspective bounds passed.')
const sizes=[[320,568],[360,800],[375,667],[390,844],[414,896],[568,320],[667,375],[768,1024],[820,1180],[900,800],[901,720],[1024,768],[1280,720],[1440,900],[1920,1080],[2560,1440],[3840,2160]]
for(const [w,h] of sizes){
 const width=w*(w<=740?.88:w<=960?.9:.875)
 const cardWidth=w<=900?width:(width-32)/2
 const inner=cardWidth-2*Math.max(24,Math.min(w*.03,64))-2
 const square=Math.min(inner,w>520&&w<=900?240:Math.max(192,Math.min(w*.18,336)))
 assert.ok(square<=inner)
 for(let j=0;j<18;j++){
  for(let deg=0;deg<360;deg+=3){
   const a=deg*Math.PI/180
   const x=square*(Math.cos(a)*.43),y=square*(Math.sin(a)*.17)
   assert.ok(Math.hypot(x,y)<square/2)
   assert.ok(Math.hypot(.3*square*Math.cos(a)+.138*square,.16*square*Math.sin(a))<square/2)
  }
 }
 for(const phase of [0,.1,.24,.33,.5,.75,1]){
  for(let t=0;t<9;t+=.4){
   let prior=-1
   for(let i=0;i<5;i++){
    const {x,y,scale}=layerPose(i,autoSpread(phase),i===1?1:0,t)
    const rad=.437*Math.SQRT2*.5*scale
    assert.ok(x-rad>=0 && x+rad<.71,'No horizontal clipping at '+w)
    assert.ok(y-rad*.4>0 && y+rad*.4<1 && y>prior,'Vertical order at '+h)
    prior=y
   }
  }
 }
 for(const [count,ratio] of [[3,w<=740?.9:.74],[4,w<=740?.84:w<=900?.55:.34]]){
  const item=ratio*width,gap=w<=740?16:24
  const pts=snapPositions(Array.from({length:count},(_,i)=>i*(item+gap)),count*item+(count-1)*gap-width)
  assert.ok(pts.length>=2)
  assert.equal(nextPosition(pts,0,-1),pts.at(-1))
  assert.equal(nextPosition(pts,pts.at(-1),1),0)
  for(let i=1;i<pts.length;i++)assert.equal(nextPosition(pts,pts[i-1],1),pts[i])
 }
}
console.log('Layer geometry, Lab artwork containment and carousel endpoint calculations passed at '+sizes.length+' sizes.')
class Control extends EventTarget{
 attrs={};dataset={};children=[];parts={};offsetLeft=0;clientWidth=300;scrollWidth=940;scrollLeft=0
 style={setProperty(k,v){this[k]=v},getPropertyValue(k){return this[k]}}
 classes=new Set()
 classList={add:k=>this.classes.add(k),remove:k=>this.classes.delete(k),contains:k=>this.classes.has(k),toggle:(k,v)=>{if(v)this.classes.add(k);else this.classes.delete(k)}}
 getAttribute(k){return this.attrs[k]}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this.attrs[k]}
 querySelector(k){return this.querySelectorAll(k)[0]??null}
 querySelectorAll(k){if(k==='.project'&&this===gallery)return this.children;return this.parts[k]||[]}
 add(k,n=1){return this.parts[k]=Array.from({length:n},()=>new Control())}
 click(){this.emit('click',{detail:1})}
 emit(name,props={}){this.dispatchEvent(Object.assign(new Event(name,{cancelable:true}),props))}
 append(x){this.children=this.children.filter(c=>c!==x);this.children.push(x)}
 prepend(x){this.children=this.children.filter(c=>c!==x);this.children.unshift(x)}
 scrollTo({left}){this.scrollLeft=left}
 focus(){this.focused=true}
 setPointerCapture(){}
 getBoundingClientRect(){return {left:10,width:300,height:300,top:this.top??200}}
 showModal(){this.open=true}
 close(){this.open=false;this.emit('close')}
}
const doc=globalThis.document=new Control()
doc.documentElement=new Control()
const one=(k,root=doc)=>root.add(k)[0]
const pipeline=one('#pipeline'),model=one('#flow-model',pipeline),host=one('.flow-stage',pipeline),pause=one('.flow-pause',pipeline)
const phases=pipeline.add('[data-phase]',3),copies=pipeline.add('#stage-copy p',3)
globalThis.ResizeObserver=class {observe(){} disconnect(){}}
const group=one('#skills'),stage=one('.chip',group)
const toggle=one('.stack-toggle',group);one('span',toggle)
const plates=stage.add('.plate',5),labels=stage.add('[data-pick]',5),rows=group.add('[data-layer]',5)
rows[1].attrs['aria-pressed']='true'
let next
globalThis.innerHeight=700
globalThis.requestAnimationFrame=fn=>{next=fn;return 1}
globalThis.cancelAnimationFrame=()=>{next=null}
globalThis.IntersectionObserver=class {
 constructor(callback){this.callback=callback}
 observe(el){if(el===stage||el===host)this.callback([{isIntersecting:true}])}
 disconnect(){}
}
const abort=new AbortController()
stage.top=700
const stop=bindStack(group,true,abort.signal)
let now=0
function step(n){while(n-->0)next(now+=17)}
step(20);assert.equal(scene.explode,0)
stage.top=200;step(70);assert.equal(scene.explode,1)
const pose=scene.poses[0].turn;step(15);assert.notEqual(scene.poses[0].turn,pose)
toggle.click();step(70);assert.equal(scene.explode,0)
labels[4].click();step(70);assert.equal(scene.explode,1);assert.equal(scene.layer,4)
rows[4].emit('keydown',{key:'ArrowDown'});assert.equal(scene.layer,0)
abort.abort();stop()
console.log('Scroll, idle motion, layer focus, collapse, reopen and arrow key selection passed.')
const gallery=one('.gallery'),cards=doc.add('.project',3),dialogs=doc.add('dialog',3)
gallery.children=[...cards]
cards.forEach((card,i)=>{
 card.dataset.open=String(i);card.offsetLeft=i*320
 one('strong',card).textContent='Project '+i
 one('.close',dialogs[i]);dialogs[i].add('.accordion button',3)
})
const strip=one('.strip')
strip.children=strip.add('li',4)
strip.children.forEach((c,i)=>c.offsetLeft=i*215)
const steps={}
for(const key of ['.modes','#work','#certifications']){
 steps[key]=doc.add(key+' [data-step]',2)
 steps[key].forEach((b,i)=>b.dataset.step=i?'1':'-1')
}
for(const k of ['.menu','.mast','#home','.modes b','.modes i','.gallery-status','#weight','#duplicate','[for=weight]','[for=duplicate]','.dots','.ribbons','time'])one(k)
const nav=doc.add('nav a',7)
const hashes=[...markup.match(/<nav .*?<\/nav>/s)[0].matchAll(/href="(#[a-z]+)"/g)].map(m=>m[1])
assert.equal(hashes.length,nav.length)
nav.forEach((el,i)=>{el.hash=hashes[i];if(!doc.querySelector(el.hash))one(el.hash)})
const audio=one('#audio');one('span:last-child',audio)
const form=one('form'),status=one('[role=status]',form)
one('[type=submit]',form);one('.copy-message',form);one('textarea',form)
globalThis.window=new Control()
window.setTimeout=setTimeout
window.AudioContext=class {
 createGain(){return {gain:{setTargetAtTime(){}},connect(){}}}
 createOscillator(){return {frequency:{},connect(){},start(){}}}
 async resume(){}
 close(){}
}
globalThis.location={href:''}
globalThis.FormData=class {get(key){return {name:'A',email:'a@example.org',message:'Test & verify'}[key]}}
let mobile=true
globalThis.matchMedia=q=>Object.assign(new Control(),{matches:q.includes('reduce')||mobile&&q.includes('max-width')})
const cleanup=mount()
const get=k=>doc.querySelector(k)
get('.menu').click();assert.ok(get('.mast').classes.has('open'))
nav[2].click();assert.ok(!get('.mast').classes.has('open')&&group.focused)
steps['.modes'][0].click();assert.equal(get('#home').dataset.mode,'2')
steps['.modes'][1].click();assert.equal(get('#home').dataset.mode,'0')
audio.click();await Promise.resolve();assert.equal(audio.attrs['aria-pressed'],'true')
audio.click();await Promise.resolve();assert.equal(audio.attrs['aria-pressed'],'false')
step(1)
for(let i=0;i<3;i++){
 phases[i].click();step(1)
 assert.equal(flight.stage,i)
 assert.equal(copies[i].hidden,false)
 assert.equal(phases.filter(x=>x.attrs['aria-pressed']==='true').length,1)
}
const turn=host.style['--flow-turn']
model.emit('keydown',{key:'ArrowRight'});step(1)
assert.notEqual(host.style['--flow-turn'],turn)
const turned=host.style['--flow-turn']
model.emit('pointerdown',{button:0,isPrimary:true,pointerId:5,clientX:10})
model.emit('pointermove',{pointerId:5,clientX:180})
model.emit('lostpointercapture')
step(1)
assert.notEqual(host.style['--flow-turn'],turned)
pause.click();assert.equal(pause.attrs['aria-label'],'Pause rotation')
pause.click();assert.equal(pause.attrs['aria-label'],'Play rotation')
for(let i=0;i<5;i++){
 rows[i].click();assert.equal(labels[i].attrs['aria-pressed'],'true')
 labels[(i+1)%5].click();assert.equal(scene.layer,(i+1)%5)
}
toggle.click();assert.equal(scene.explode,0);toggle.click();assert.equal(scene.explode,1)
steps['#work'][1].click();assert.equal(gallery.scrollLeft,320)
steps['#work'][0].click();assert.equal(gallery.scrollLeft,0)
steps['#certifications'][1].click();assert.equal(strip.scrollLeft,215)
steps['#certifications'][0].click();assert.equal(strip.scrollLeft,0)
for(let i=0;i<3;i++){
 cards[i].click();assert.ok(dialogs[i].open)
 for(const panel of dialogs[i].parts['.accordion button']){
  panel.click();assert.equal(panel.attrs['aria-pressed'],'true')
 }
 dialogs[i].querySelector('.close').click();assert.equal(dialogs[i].open,false)
}
get('#weight').value='30';get('#weight').emit('input');assert.match(get('[for=weight]').textContent,/69/)
get('#duplicate').checked=false;get('#duplicate').emit('change');assert.match(get('[for=duplicate]').textContent,/4 of 5/)
form.querySelector('textarea').value=''
form.querySelector('.copy-message').click();assert.match(status.textContent,/first/)
form.emit('submit');assert.match(location.href,/^mailto:.*Test%20%26%20verify/)
cleanup()
mobile=false
const teardown=mount()
steps['#work'][1].click();assert.equal(gallery.children[0],cards[1])
gallery.children[0].click();assert.equal(dialogs[1].open,true);dialogs[1].close()
steps['#work'][0].click();assert.equal(gallery.children[0],cards[0])
teardown()
console.log('Mock events passed for navigation, audio, hero modes, pipeline controls, skill buttons, projects, dialogs, lab, certificates and email draft.')

const tracks=[]
let revert
const api={
 registerPlugin(){},matchMedia(){return {add:(query,setup)=>{revert=setup()},revert:()=>revert()}},
 timeline(options){
  tracks.push(options.scrollTrigger)
  return {fromTo(target,start,end){Object.assign(target,start);return this},to(){return this}}
 },
 fromTo(target,start,end){tracks.push(end.scrollTrigger)},
 killTweensOf(){}
}
const cleanupMotion=installChoreography(api,{refresh(){}})
assert.deepEqual(tracks.map(t=>t.trigger),['.flow-stage','.chip','.gallery'])
assert.equal(flight.gsap,api)
cleanupMotion()
assert.equal(flight.gsap,undefined)
console.log('Three animation bindings and cleanup passed with a mock GSAP adapter.')
