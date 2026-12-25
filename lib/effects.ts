// Progressive effects. Static text and images remain usable if WebGL is unavailable.
export const clamp=(n:number)=>Math.min(1,Math.max(0,n))
export const progress=(el:Element)=>{
 const r=el.getBoundingClientRect()
 return clamp((innerHeight-r.top)/(innerHeight+r.height))
}
export type SceneState={x:number;y:number;scatter:number;explode:number;layer:number;advanced:boolean;scrollSpread?:number;poses:{x:number;y:number;turn:number;scale:number}[]}
export const scene:SceneState={x:.5,y:.5,scatter:0,explode:0,layer:1,advanced:false,poses:[]}
export function frames(target:Element,draw:(ms:number)=>void,fps=60){
 let id=0,last=-1000
 function frame(ms:number){
   if(ms-last>=1000/fps-.8){draw(ms);last=ms}
   id=requestAnimationFrame(frame)
 }
 const observer=new IntersectionObserver(([entry])=>{
   cancelAnimationFrame(id)
   if(entry.isIntersecting)id=requestAnimationFrame(frame)
 })
 observer.observe(target)
 return ()=>{observer.disconnect();cancelAnimationFrame(id)}
}
export function intro(){
 const el=document.querySelector<HTMLElement>('.loader')!
 if(location.hash||scrollY>20||sessionStorage.getItem('entered'))return ()=>{}
 sessionStorage.setItem('entered','1')
 const c=el.querySelector('canvas')!,g=c.getContext('2d')!,counter=el.querySelector('strong')!
 c.width=innerWidth;c.height=innerHeight
 el.hidden=false
 const start=performance.now()
 let id=0
 function draw(ms:number){
  const t=clamp((ms-start)/860)
  counter.textContent=Math.round(clamp(t*1.38)*100)+'%'
  counter.style.opacity=String(clamp((.96-t)*5))
  g.clearRect(0,0,c.width,c.height)
  g.fillStyle='#05051b';g.fillRect(0,0,c.width,c.height)
  g.font='12px monospace'
  const fade=clamp((t-.72)*3.6)
  for(let x=0;x<c.width;x+=16)for(let y=0;y<c.height;y+=16){
    if(Math.random()<fade)g.clearRect(x,y,16,16)
    else if(Math.random()>.8){g.fillStyle=Math.random()>.93?'#e3342388':'#8b84f544';g.fillText('10:/*#'[Math.floor(Math.random()*6)],x,y)}
  }
  if(t<1)id=requestAnimationFrame(draw);else el.hidden=true
 }
 draw(start)
 return ()=>{cancelAnimationFrame(id);el.hidden=true}
}
// Project a rotating torus into a sparse ASCII luminance buffer.
export function ascii(c:HTMLCanvasElement){
 const ctx=c.getContext('2d')!, chars=' .:+*x%#@'
 return frames(c,ms=>{
  if(c.width!==c.clientWidth||c.height!==c.clientHeight){c.width=c.clientWidth;c.height=c.clientHeight}
  const w=c.width,h=c.height,step=w>900?15:21
  ctx.clearRect(0,0,w,h)
  ctx.font='11px monospace'
  const a=ms*.00018,b=Math.sin(a)*.55+.65,cols=Math.ceil(w/step)
  const buffer=new Uint8Array(cols*Math.ceil(h/step))
  for(let i=0;i<92;i++)for(let j=0;j<36;j++){
    const u=i*.0683,v=j*.1745+a,rad=1.7+.57*Math.cos(v)
    const x=rad*Math.cos(u),y=rad*Math.sin(u),z=.57*Math.sin(v)
    const scale=Math.max(w,h)*.88/(3.9+z*Math.cos(b)+y*Math.sin(b))
    const X=Math.floor((w*.51+x*scale)/step),Y=Math.floor((h*.58+(y*Math.cos(b)-z*Math.sin(b))*scale)/step)
    if(X<0||X>=cols||Y<0)continue
    buffer[X+Y*cols]=Math.floor((Math.sin(v+u+a)+1)*3.9)
  }
  for(let i=0;i<buffer.length;i++){
   const x=i%cols,y=Math.floor(i/cols),n=buffer[i]
   if(n>1&&(i*71%13)<5){ctx.fillStyle=(i%19?'rgba(144,139,255,':'rgba(255,71,49,')+(n*.023)+')';ctx.fillText(chars[n],x*step,y*step)}
   else if(i*113%101===1){ctx.fillStyle=i%3?'#a59eff59':'#ff584e77';ctx.fillRect(x*step,y*step,1.4,1.4)}
  }
 },10)
}
const vertex=`attribute vec2 pos;
varying vec2 uv;
void main(){uv=pos*.5+.5; gl_Position=vec4(pos,0.,1.);}`
export const liquid=`precision highp float;
varying vec2 uv;uniform sampler2D art;uniform float t;uniform vec2 mouse;
void main(){
 vec2 d=uv-mouse;
 float r=length(d);
 vec2 w=vec2(sin(uv.y*45.+t*1.7),cos(uv.x*48.-t));
 vec2 offset=(d*.094*sin(42.*r-t*3.)+w*.004)*exp(-r*r*25.);
 gl_FragColor=texture2D(art,uv+offset);
}`
const dissolve=`precision highp float;
varying vec2 uv; uniform float t;
float noise(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.545);}
void main(){
 vec2 p=floor(uv*vec2(360.,48.));
 float wave=.5+.13*sin(uv.x*16.+t*9.);
 float radius=abs(uv.y-wave);
 float density=(1.-smoothstep(0.,.4,radius))*(.18+.78*sin(t*3.14159));
 float n=noise(p);
 gl_FragColor=vec4(mix(vec3(.26,.19,.65),vec3(.87,.13,.06),smoothstep(.25,.85,uv.x)),step(n,density*.65)*density);
}`
function shader(c:HTMLCanvasElement,source:string,img?:HTMLImageElement){
 const gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false})
 if(!gl)return ()=>{}
 const program=gl.createProgram()!
 function attach(type:number,src:string){
  const s=gl!.createShader(type)!
  gl!.shaderSource(s,src);gl!.compileShader(s);gl!.attachShader(program,s);gl!.deleteShader(s)
 }
 attach(gl.VERTEX_SHADER,vertex);attach(gl.FRAGMENT_SHADER,source)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return ()=>gl.deleteProgram(program)
 gl.useProgram(program)
 const buf=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buf)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 const slot=gl.getAttribLocation(program,'pos')
 gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,2,gl.FLOAT,false,0,0)
 const tex=gl.createTexture()
 if(img){
  gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
 }
 const time=gl.getUniformLocation(program,'t'),mouse=gl.getUniformLocation(program,'mouse')
 const stop=frames(c,ms=>{
   if(gl.isContextLost()){c.parentElement?.classList.remove('rendering');return}
   const dpr=img?Math.min(devicePixelRatio,1.5):.65
   const w=Math.round(c.clientWidth*dpr),h=Math.round(c.clientHeight*dpr)
   if(c.width!==w||c.height!==h){c.width=w;c.height=h;gl.viewport(0,0,w,h)}
   gl.uniform1f(time,img?ms/1000:progress(c))
   gl.uniform2f(mouse,scene.x,1-scene.y)
   gl.drawArrays(gl.TRIANGLES,0,3)
   if(img)c.parentElement?.classList.add('rendering')
 },img?45:24)
 return ()=>{stop();gl.deleteTexture(tex);gl.deleteBuffer(buf);gl.deleteProgram(program);if(img)c.parentElement?.classList.remove('rendering')}
}
export function sample(img:HTMLImageElement,n=32000){
 const c=document.createElement('canvas');c.width=c.height=400
 const ctx=c.getContext('2d')!,s=Math.min(img.naturalWidth,img.naturalHeight)
 ctx.drawImage(img,(img.naturalWidth-s)/2,(img.naturalHeight-s)/2,s,s,0,0,400,400)
 const raw=ctx.getImageData(0,0,400,400).data,points=[]
 for(let i=0;i<n*12&&points.length<n;i++){
  const a=Math.floor(Math.random()*160000),v=(raw[a*4]+raw[a*4+1]+raw[a*4+2])/765
  if(v<.055||raw[a*4+3]<50)continue
  points.push({x:a%400/400,y:Math.floor(a/400)/400,z:v,u:Math.random()-.5,v:Math.random()-.5})
 }
 return points
}
function portrait(c:HTMLCanvasElement,img:HTMLImageElement){
 const ctx=c.getContext('2d')!
 c.width=c.height=760
 let points:ReturnType<typeof sample>|undefined,prev=-1
 return frames(c,()=>{
  if(scene.advanced||Math.abs(scene.scatter-prev)<.001)return
  points??=sample(img,24000)
  prev=scene.scatter
  ctx.clearRect(0,0,760,760);ctx.fillStyle='#c9bbff'
  for(const p of points){
    ctx.globalAlpha=.24+p.z*.75
    ctx.fillRect((p.x+p.u*prev)*760,(p.y+p.v*prev)*760,1.4+p.z,1.4+p.z)
  }
  img.style.opacity='.14'
 },30)
}
function sparks(c:HTMLCanvasElement){
 const ctx=c.getContext('2d')!
 c.width=c.height=960
 const points=Array.from({length:560},()=>[Math.random()*6.28,Math.random()*6.28,Math.random()])
 return frames(c,ms=>{
  ctx.clearRect(0,0,960,960)
  if(scene.advanced)return
  for(const [a,b,v] of points){
   const r=285+v*177,t=a+ms*.00009
   const z=Math.sin(t)*Math.cos(b),k=1/(1-z*.29)
   const x=r*Math.cos(t)*Math.cos(b),y=r*Math.sin(b)
   ctx.fillStyle=x>0?'#ff412e':'#a8a1ff'
   ctx.globalAlpha=.25+.5*v
   ctx.beginPath();ctx.arc(417+k*(x+(scene.x-.5)*z*70),465+k*(y+(scene.y-.5)*z*65),k*1.7,0,6.29);ctx.fill()
  }
 },30)
}
export function effects(signal:AbortSignal){
 const stops:(()=>void)[]=[]
 try{stops.push(intro())}catch{/* Storage may be disabled. */}
 const art=document.querySelector<HTMLElement>('.art-inner')!,face=document.querySelector<HTMLElement>('.portrait')!
 const media=matchMedia('(min-width: 901px) and (pointer:fine)')
 if(media.matches){
  document.querySelectorAll<HTMLCanvasElement>('.ascii').forEach(c=>stops.push(ascii(c)))
  stops.push(shader(document.querySelector<HTMLCanvasElement>('.dither')!,dissolve),sparks(document.querySelector<HTMLCanvasElement>('.sparks')!))
  for(const el of [art,face]){
   const img=el.querySelector('img')!
   img.decode().then(()=>{
    if(signal.aborted)return
    stops.push(el===art?shader(el.querySelector<HTMLCanvasElement>('.liquid')!,liquid,img):portrait(el.querySelector('canvas')!,img))
   }).catch(()=>{})
  }
  let x=.5,y=.5
  window.addEventListener('pointermove',e=>{
   const b=art.parentElement!.getBoundingClientRect()
   x=clamp((e.clientX-b.x)/b.width);y=clamp((e.clientY-b.y)/b.height)
  },{signal})
  stops.push(frames(art,ms=>{
    scene.x+=(x-scene.x)*.1;scene.y+=(y-scene.y)*.1
    art.style.transform='translate3d('+((scene.x-.5)*18)+'px,'+((scene.y-.5)*15+Math.sin(ms*.001)*4)+'px,0)'
  }))
  let hover=0
  face.addEventListener('pointerenter',()=>hover=.33,{signal})
  face.addEventListener('pointerleave',()=>hover=0,{signal})
  stops.push(frames(face,()=>{scene.scatter+=(clamp(Math.abs(progress(face)-.5)*2.8-.47+hover)-scene.scatter)*.08}))
 }
 return ()=>{stops.forEach(stop=>stop());art.style.transform='';face.querySelector('img')!.style.opacity=''}
}
