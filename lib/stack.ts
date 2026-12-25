import {clamp,frames,progress,scene} from './effects.ts'

// Coordinates are fractions of the square stage, shared by the CSS and WebGL views.
export function layerPose(index:number,open:number,focus:number,seconds:number){
 const rank=index-2
 const bob=Math.sin(seconds*1.7-index*.62)*.009
 const y=.5+rank*(.039+.115*open)+bob*open
 const x=.344+(.016-.033*focus)*open
 const turn=45+Math.sin(seconds*.83+rank*.52)*5*open
 return {x,y,turn,scale:1+.053*focus}
}
export function autoSpread(position:number){
 const phase=clamp((position-.085)/.385)
 return phase*phase*(3-2*phase)
}
export function bindStack(root:HTMLElement,animated:boolean,signal:AbortSignal){
 const stage=root.querySelector<HTMLElement>('.chip')!
 const boards=Array.from(stage.querySelectorAll<HTMLElement>('.plate'))
 const rows=Array.from(root.querySelectorAll<HTMLButtonElement>('[data-layer]'))
 const labels=Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-pick]'))
 const toggle=root.querySelector<HTMLButtonElement>('.stack-toggle')!
 const group=[...rows,...labels]
 const chosen=rows.findIndex(b=>b.getAttribute('aria-pressed')==='true')
 let active=chosen<0?1:chosen
 let manual:boolean|null=null
 let preview=-1,spread=animated?0:1,previous=0,expanded=true,pressedAt=-Infinity
 const focus=rows.map((_,i)=>Number(i===active))
 function reflect(open:boolean){
  expanded=open
  toggle.setAttribute('aria-expanded',String(open))
  toggle.querySelector('span')!.textContent=open?'Collapse layers':'Expand layers'
  stage.classList.toggle('compact',!open)
 }
 function selection(index:number){
  active=index
  scene.layer=index
  rows.forEach((row,i)=>{
   row.setAttribute('aria-pressed',String(i===active))
   labels[i].setAttribute('aria-pressed',String(i===active))
   boards[i].classList.toggle('selected',i===active)
  })
 }
 function draw(ms:number){
  const dt=Math.min(64,Math.max(1,ms-previous))
  previous=ms
  const target=manual===null?(animated?(scene.scrollSpread??autoSpread(progress(stage))):1):Number(manual)
  const blend=animated?1-Math.exp(-dt/135):1
  if(manual===null&&scene.scrollSpread!==undefined)spread=target
  else spread+=(target-spread)*blend
  if(Math.abs(target-spread)<.001)spread=target
  if(manual===null && (target>.5)!==expanded)reflect(target>.5)
  scene.explode=spread
  if(stage.style.getPropertyValue('--open')!==spread.toFixed(4))stage.style.setProperty('--open',spread.toFixed(4))
  const selected=preview<0?active:preview
  boards.forEach((board,i)=>{
   focus[i]+=(Number(i===selected)-focus[i])*blend
   const pose=layerPose(i,spread,focus[i],animated?ms*.001:0)
   if(i===active&&animated){
    const pulse=Math.sin(Math.PI*clamp((ms-pressedAt)/550))
    pose.x-=pulse*.016
    pose.y-=pulse*.023
    pose.turn+=pulse*7
   }
   scene.poses[i]=pose
   if(!stage.classList.contains('rendering')){
    board.style.transform='translate3d('+((pose.x-.5)*100)+'%,'+((pose.y-.5)*100)+'%,0) scale('+pose.scale+')'
    board.style.setProperty('--turn',pose.turn+'deg')
   }
   board.classList.toggle('lit',i===selected)
   labels[i].classList.toggle('lit',i===selected)
  })
 }
 function setOpen(value:boolean){
  manual=value
  reflect(value)
  if(!animated)draw(0)
 }
 selection(active)
 reflect(!animated||autoSpread(progress(stage))>.5)
 draw(0)
 toggle.addEventListener('click',()=>setOpen(!expanded),{signal})
 group.forEach((button,j)=>{
  const index=j%rows.length
  button.addEventListener('click',()=>{
   preview=-1
   pressedAt=performance.now()
   selection(index)
   setOpen(true)
  },{signal})
  button.addEventListener('pointerenter',e=>{
   if(animated&&e.pointerType==='mouse')preview=index
  },{signal})
  button.addEventListener('pointerleave',()=>{preview=-1},{signal})
  button.addEventListener('keydown',e=>{
   const keys=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Home','End']
   if(!keys.includes(e.key))return
   e.preventDefault()
   const list=j<rows.length?rows:labels
   const next=e.key==='Home'?0:e.key==='End'?rows.length-1:(index+(keys.indexOf(e.key)<2?-1:1)+rows.length)%rows.length
   list[next].focus({preventScroll:true})
   list[next].click()
  },{signal})
 })
 if(!animated)return ()=>{}
 const stop=frames(stage,draw)
 const reset=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting){
   manual=null
   preview=-1
   spread=0
  }
 },{rootMargin:'120px'})
 reset.observe(stage)
 return ()=>{stop();reset.disconnect()}
}
