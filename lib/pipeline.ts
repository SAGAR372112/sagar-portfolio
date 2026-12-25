import {clamp,progress} from './effects.ts'
import {flight} from './choreography.ts'

const tau=2*Math.PI
// One closed tube. A continuously rotating frame follows the trefoil centerline.
export function makeLoop(rings=240,sides=36){
 const vertices=new Float32Array((rings+1)*(sides+1)*8)
 const indices=new Uint16Array(rings*sides*6)
 let cursor=0,index=0
 for(let i=0;i<=rings;i++){
  const t=tau*i/rings
  const x=Math.sin(t)+2*Math.sin(2*t),y=Math.cos(t)-2*Math.cos(2*t),z=-Math.sin(3*t)
  const dx=Math.cos(t)+4*Math.cos(2*t),dy=-Math.sin(t)+4*Math.sin(2*t),dz=-3*Math.cos(3*t)
  const xy=Math.hypot(dx,dy),len=Math.hypot(xy,dz)
  const ax=-dy/xy,ay=dx/xy
  const bx=-ay*dz/len,by=ax*dz/len,bz=xy/len
  for(let j=0;j<=sides;j++){
   const a=tau*j/sides,ca=Math.cos(a),sa=Math.sin(a)
   const nx=ax*ca+bx*sa,ny=ay*ca+by*sa,nz=bz*sa
   vertices.set([x+.46*nx,y+.46*ny,z+.46*nz,nx,ny,nz,i/rings,j/sides],cursor)
   cursor+=8
   if(i===rings||j===sides)continue
   const k=i*(sides+1)+j,r=k+sides+1
   indices.set([k,k+1,r,r,k+1,r+1],index);index+=6
  }
 }
 return {vertices,indices}
}
export const loopVertex=`attribute vec3 position,normal;
attribute vec2 uv;
uniform vec4 pose;
varying vec2 st;
varying vec3 n,p;
mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 rotate(vec3 v){
 v.yz=spin(pose.y)*v.yz;
 v.xz=spin(pose.x)*v.xz;
 v.xy=spin(pose.z)*v.xy;
 return v;
}
void main(){
 st=uv; n=rotate(normal); p=rotate(position);
 gl_Position=vec4(p.xy*.254*pose.w,-p.z*.2,1.-p.z*.062);
}`
export const loopFragment=`precision highp float;
varying vec2 st;
varying vec3 n,p;
uniform float clock,stage;
const float TAU=6.283185307;
void main(){
 vec3 N=normalize(n);
 vec3 V=normalize(vec3(0.,0.,16.)-p);
 vec3 R=reflect(-V,N);
 float angle=TAU*(st.x*3.-stage*.27);
 float heat=smoothstep(-.65,.86,sin(angle));
 vec3 hue=mix(vec3(.19,.13,.75),vec3(1.,.095,.025),heat);
 float diffuse=.36+.64*max(0.,dot(N,normalize(vec3(-.38,.76,.65))));
 float rim=pow(1.-abs(dot(N,V)),2.2);
 float softbox=pow(max(dot(R,normalize(vec3(-.7,.85,.24))),0.),8.);
 float blade=pow(1.-abs(R.y-.36)*.68,20.);
 float threads=pow(.5+.5*cos(TAU*(st.y*26.+st.x*16.)),7.);
 float ticks=pow(.5+.5*cos(TAU*st.x*120.),13.);
 float signal=fract(st.x*3.-clock*.46+stage*.22);
 float packet=exp(-signal*14.)+exp(-(1.-signal)*64.);
 vec3 color=hue*(diffuse*(.52+.33*threads)+.19*ticks+.72*rim);
 color+=mix(vec3(.65,.66,1.),vec3(1.,.67,.45),heat)*(.63*softbox+.4*blade+.42*rim);
 color+=packet*(vec3(.35,.19,.21)+hue*.65+threads*.47);
 color*=.84+.16*smoothstep(-1.4,.5,p.z);
 gl_FragColor=vec4(color,1.);
}`
type Camera={yaw:number;pitch:number;roll:number;zoom:number;time:number;stage:number}
function renderer(canvas:HTMLCanvasElement){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,powerPreference:'low-power'})
 if(!gl)return null
 const program=gl.createProgram()!
 for(const [type,source] of [[gl.VERTEX_SHADER,loopVertex],[gl.FRAGMENT_SHADER,loopFragment]] as const){
  const shader=gl.createShader(type)!
  gl.shaderSource(shader,source);gl.compileShader(shader)
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return null}
 gl.useProgram(program)
 const {vertices,indices}=makeLoop()
 const geometry=gl.createBuffer(),faces=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,geometry)
 gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
 for(const [key,size,offset] of [['position',3,0],['normal',3,12],['uv',2,24]] as const){
  const location=gl.getAttribLocation(program,key)
  gl.enableVertexAttribArray(location)
  gl.vertexAttribPointer(location,size,gl.FLOAT,false,32,offset)
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces)
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
 const pose=gl.getUniformLocation(program,'pose'),clock=gl.getUniformLocation(program,'clock'),stage=gl.getUniformLocation(program,'stage')
 gl.enable(gl.DEPTH_TEST)
 return {
  paint(camera:Camera){
   const size=Math.min(1440,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.5)))
   if(!size||gl.isContextLost())return
   if(canvas.width!==size||canvas.height!==size){canvas.width=canvas.height=size}
   gl.viewport(0,0,size,size)
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.uniform4f(pose,camera.yaw,camera.pitch,camera.roll,camera.zoom)
   gl.uniform1f(clock,camera.time);gl.uniform1f(stage,camera.stage)
   gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
  },
  dispose(){
   gl.deleteProgram(program);gl.deleteBuffer(geometry);gl.deleteBuffer(faces)
  }
 }
}

export function bindPipeline(root:HTMLElement,animated:boolean,signal:AbortSignal){
 const canvas=root.querySelector<HTMLCanvasElement>('#flow-model')!
 const host=root.querySelector<HTMLElement>('.flow-stage')!
 const pause=root.querySelector<HTMLButtonElement>('.flow-pause')!
 const buttons=Array.from(root.querySelectorAll<HTMLButtonElement>('[data-phase]'))
 const content=Array.from(root.querySelectorAll<HTMLElement>('#stage-copy p'))
 let gpu:ReturnType<typeof renderer>=null
 let visible=false,started=false,paused=!animated,previous=0,frame=0,elapsed=0
 let drag=0,pointer=-1,startX=0,anchor=0
 let choice=Math.max(0,buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'))
 flight.stage=choice;flight.turn=choice*tau/3
 let targetTurn=flight.turn
 let camera:Camera={yaw:0,pitch:.16,roll:0,zoom:1,time:0,stage:choice}
 function paint(){
  if(gpu)gpu.paint(camera)
  else host.style.setProperty('--flow-turn',(camera.roll+camera.yaw)+'rad')
 }
 function draw(ms:number){
  frame=0
  const dt=previous?clamp((ms-previous)/64)*.064:0
  previous=ms
  const running=!paused&&pointer===-1
  if(running)elapsed+=dt
  if(!flight.gsap&&!paused){
   const f=1-Math.exp(-dt*7)
   flight.stage+=(choice-flight.stage)*f
   flight.turn+=(targetTurn-flight.turn)*f
  }
  const pos=flight.gsap||paused?0:progress(host)-.5
  const yaw=flight.gsap?flight.heading:pos*2
  if(running||!started){
   camera={
    yaw:yaw+Math.sin(elapsed*.5)*.25,
    pitch:(flight.gsap?flight.tilt:pos*.92)+.17,
    roll:elapsed*.13+flight.turn,zoom:flight.gsap?flight.zoom:1,time:elapsed,stage:flight.stage
   }
  }else if(paused){
   camera.roll=elapsed*.13+flight.turn
   camera.stage=flight.stage
  }
  camera.yaw+=drag
  paint()
  camera.yaw-=drag
  started=true
  if(visible&&running)frame=requestAnimationFrame(draw)
 }
 function request(){
  if(visible&&!frame)frame=requestAnimationFrame(draw)
 }
 function setStage(i:number){
  choice=i
  buttons.forEach((b,j)=>{
   b.setAttribute('aria-pressed',String(i===j))
   content[j].hidden=i!==j
  })
  targetTurn=choice*tau/3
  if(paused){flight.gsap?.killTweensOf(flight,'turn,stage');flight.stage=i;flight.turn=targetTurn}
  else flight.gsap?.to(flight,{stage:i,turn:targetTurn,duration:1.08,ease:'power4.out',overwrite:'auto'})
  request()
 }
 buttons.forEach((button,i)=>button.addEventListener('click',()=>setStage(i),{signal}))
 function showPause(){
  pause.classList.toggle('paused',paused)
  pause.setAttribute('aria-label',paused?'Play rotation':'Pause rotation')
 }
 showPause()
 pause.addEventListener('click',()=>{
  paused=!paused;showPause()
  if(paused){
   flight.gsap?.killTweensOf(flight,'stage,turn')
   flight.turn=camera.roll-elapsed*.13;flight.stage=camera.stage
  }else if(flight.gsap)setStage(choice)
  previous=0;request()
 },{signal})
 canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  pointer=e.pointerId;startX=e.clientX;anchor=drag
 },{signal})
 canvas.addEventListener('pointermove',e=>{
  if(pointer!==e.pointerId)return
  drag=anchor+(e.clientX-startX)/Math.max(1,canvas.clientWidth)*tau
  request()
 },{signal})
 canvas.addEventListener('lostpointercapture',()=>{pointer=-1;previous=0;request()},{signal})
 canvas.addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
  e.preventDefault();drag+=e.key==='ArrowLeft'?-.28:.28;request()
 },{signal})
 function init(){
  try{gpu=renderer(canvas)}catch{gpu=null}
  host.classList.toggle('loaded',!!gpu)
 }
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();gpu=null;host.classList.remove('loaded')
 },{signal})
 canvas.addEventListener('webglcontextrestored',()=>{init();request()},{signal})
 const observer=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  if(visible){
   if(!started&&!gpu)init()
   previous=0;request()
  }else{cancelAnimationFrame(frame);frame=0}
 },{rootMargin:'140px'})
 observer.observe(host)
 const resize=new ResizeObserver(request)
 resize.observe(canvas)
 return ()=>{
  cancelAnimationFrame(frame);observer.disconnect();resize.disconnect()
  flight.gsap?.killTweensOf(flight,'turn,stage')
  gpu?.dispose();host.classList.remove('loaded')
 }
}
