import {bindPipeline} from './pipeline.ts'
import {bindStack} from './stack.ts'
import {profile} from './data.ts'
import {effects,clamp} from './effects.ts'
export type Magnetic=(button:HTMLElement,x:number,y:number)=>void
const one=<T extends HTMLElement=HTMLElement>(s:string,root:ParentNode=document)=>root.querySelector<T>(s)!
const all=<T extends HTMLElement=HTMLElement>(s:string,root:ParentNode=document)=>Array.from(root.querySelectorAll<T>(s))

export function snapPositions(offsets:number[],limit:number){
 return [...new Set(offsets.map(left=>Math.max(0,Math.min(limit,left-offsets[0]))))]
}
export function nextPosition(points:number[],left:number,step:number){
 const closest=points.reduce((j,x,i)=>Math.abs(x-left)<Math.abs(points[j]-left)?i:j,0)
 return points[(closest+step+points.length)%points.length]
}
export function mount(formId='',magnetic?:Magnetic){
 const controller=new AbortController(),{signal}=controller
 const stops:Array<()=>void>=[]
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const desktop=matchMedia('(min-width: 901px) and (pointer:fine)')
 const animated=!motion.matches
 const menu=one('.menu'),mast=one('.mast')
 function toggle(open:boolean){
  mast.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
 }
 menu.addEventListener('click',e=>{
  const open=!mast.classList.contains('open')
  toggle(open)
  if(open&&!e.detail)one('nav a').focus()
 },{signal})
 mast.addEventListener('focusout',e=>{
  if(e.relatedTarget instanceof Node&&!mast.contains(e.relatedTarget))toggle(false)
 },{signal})
 const smallNav=matchMedia('(max-width: 960px)')
 smallNav.addEventListener('change',()=>toggle(false),{signal})
 document.addEventListener('click',e=>{if(!(e.target as Element).closest('.menu'))toggle(false)},{signal})
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&mast.classList.contains('open')){toggle(false);menu.focus()}
 },{signal})
 const links=all<HTMLAnchorElement>('nav a')
 for(const link of links)link.addEventListener('click',()=>{
  const destination=one(link.hash)
  destination.setAttribute('tabindex','-1')
  destination.focus({preventScroll:true})
  toggle(false)
 },{signal})
 const navObserver=new IntersectionObserver(entries=>{
  for(const item of entries)if(item.isIntersecting)for(const a of links){
    if(a.hash==='#'+item.target.id)a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  }
 },{rootMargin:'-25% 0px -50% 0px'})
 links.forEach(a=>navObserver.observe(one(a.hash)))
 stops.push(()=>navObserver.disconnect())
 const audio=one<HTMLButtonElement>('#audio')
 let context:AudioContext|undefined,gain:GainNode|undefined,on=false
 audio.addEventListener('click',async()=>{
  try{
   if(!context){
    const Audio=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext
    if(!Audio)throw Error()
    context=new Audio()
    gain=context.createGain();gain.gain.value=0;gain.connect(context.destination)
    for(const f of [110,164.81,220.33,277.18]){
     const osc=context.createOscillator();osc.frequency.value=f;osc.connect(gain);osc.start()
    }
   }
   await context.resume()
   on=!on
   gain!.gain.setTargetAtTime(on?.022:0,context.currentTime,.15)
   audio.setAttribute('aria-pressed',String(on))
   one('span:last-child',audio).textContent=on?'Sound on':'Sound off'
  }catch{
   audio.textContent="Audio unavailable"
   audio.setAttribute('aria-pressed','false')
   audio.disabled=true
  }
 },{signal})
 stops.push(()=>{void context?.close()})
 const step=(selector:string,run:(n:number)=>void)=>all(selector+' [data-step]').forEach(button=>button.addEventListener('click',()=>run(Number(button.dataset.step)),{signal}))
 let mode=Number(one('#home').dataset.mode||0)
 step('.modes',delta=>{
  mode=(mode+delta+3)%3
  one('#home').dataset.mode=String(mode)
  one('.modes b').textContent='0'+(mode+1)
  one('.modes i').style.setProperty('--pos',((mode+1)*100/3)+'%')
 })
 stops.push(bindPipeline(one('#pipeline'),animated,signal))
 stops.push(bindStack(one('#skills'),animated,signal))
 const gallery=one('.gallery'),cards=all('.project'),dialogs=all<HTMLDialogElement>('dialog')
 const narrow=matchMedia('(max-width: 900px)')
 const cases=cards.map(button=>dialogs[Number(button.dataset.open)])
 const announcement=one('.gallery-status')
 cards.forEach((button,i)=>{
  const dialog=cases[i]
  button.addEventListener('click',()=>{
    if(dialog.open)return
    dialog.showModal()
    dialog.scrollTop=0
    document.documentElement.classList.add('modal-open')
    document.documentElement.classList.remove('pointing')
    if(animated)dialog.animate([{opacity:0,transform:'translateY(2rem)'},{opacity:1,transform:'none'}],{duration:450,easing:'cubic-bezier(.22,1,.36,1)'})
  },{signal})
  dialog.addEventListener('close',()=>{
    if(!document.querySelector('dialog[open]'))document.documentElement.classList.remove('modal-open')
    button.focus({preventScroll:true})
  },{signal})
  one('.close',dialog).addEventListener('click',()=>dialog.close(),{signal})
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()},{signal})
  const panels=all('.accordion button',dialog)
  for(const panel of panels){
   const expand=()=>panels.forEach(p=>p.setAttribute('aria-pressed',String(p===panel)))
   panel.addEventListener('click',expand,{signal})
   panel.addEventListener('focus',expand,{signal})
   panel.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')expand()},{signal})
  }
 })
 // Use the rendered item positions so snapping works after zoom, rotation and font changes.
 function scroller(track:HTMLElement){
  let pending:number|null=null,timeout=0
  const reset=()=>{pending=null;clearTimeout(timeout)}
  track.addEventListener('pointerdown',reset,{signal})
  track.addEventListener('wheel',reset,{signal})
  window.addEventListener('resize',reset,{signal})
  stops.push(reset)
  return (n:number)=>{
   const items=Array.from(track.children) as HTMLElement[]
   const points=snapPositions(items.map(item=>item.offsetLeft),track.scrollWidth-track.clientWidth)
   const target=nextPosition(points,pending??track.scrollLeft,n)
   pending=target
   clearTimeout(timeout)
   timeout=window.setTimeout(reset,650)
   track.scrollTo({left:target,behavior:animated?'smooth':'instant'})
   return points.indexOf(target)
  }
 }
 const moveProject=scroller(gallery)
 step('#work',n=>{
  const order=all('.project',gallery)
  if(narrow.matches){
   const active=order[moveProject(n)]
   announcement.textContent=one('strong',active).textContent
   return
  }
  if(n>0)gallery.append(order[0])
  else gallery.prepend(order[order.length-1])
  const current=all('.project',gallery)[Math.floor(order.length/2)]
  announcement.textContent=one('strong',current).textContent
  order.forEach(card=>{
   card.classList.toggle('current',card===current)
   if(!animated)return
   // Keep the entire hit target fixed. Only animate the illustration and text.
   for(const part of card.children){
    part.getAnimations().forEach(animation=>animation.cancel())
    part.animate([
     {opacity:.45,translate:(n*12)+'% 0'},
     {opacity:1,translate:'0% 0'}
    ],{duration:475,easing:'cubic-bezier(.22,1,.36,1)'})
   }
  })
 })
 const strip=one('.strip')
 step('#certifications',scroller(strip))
 const weight=one<HTMLInputElement>('#weight'),duplicates=one<HTMLInputElement>('#duplicate')
 weight.addEventListener('input',()=>{
  one('[for=weight]').textContent=weight.value+'% · Score '+Math.round(60+.3*Number(weight.value))+' / 100'
  one('.dots').style.rotate=weight.value+'deg'
 },{signal})
 const headlines=['Market update','Rain in Gujarat','Market update','Rain in gujarat','Science brief']
 duplicates.addEventListener('change',()=>{
  const unique=new Set(headlines.map(h=>duplicates.checked?h.toLowerCase():h))
  one('[for=duplicate]').textContent=unique.size+' of 5 headlines kept'
  one('.ribbons').style.rotate=duplicates.checked?'0deg':'35deg'
 },{signal})
 const time=one('time'),fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit'})
 const tick=()=>time.textContent=fmt.format(new Date())+' IST'
 tick();const timer=setInterval(tick,1000);stops.push(()=>clearInterval(timer))
 const form=one<HTMLFormElement>('form'),status=one('[role=status]',form),submit=one<HTMLButtonElement>('[type=submit]',form)
 if(formId){
  status.textContent=''
  one('span:last-child',submit).textContent='Send message'
 }
 one('.copy-message',form).addEventListener('click',async()=>{
  const message=one<HTMLTextAreaElement>('textarea',form)
  if(!message.value.trim()){
   status.textContent='Write your message first.'
   message.focus()
   return
  }
  try{
   await navigator.clipboard.writeText(message.value)
   status.textContent='Message copied. Email it to '+profile.email+'.'
  }catch{
   message.focus();message.select()
   message.setSelectionRange(0,message.value.length)
   status.textContent='Message selected. Choose Copy, then email '+profile.email+'.'
  }
 },{signal})
 form.addEventListener('submit',async e=>{
   e.preventDefault()
   if(submit.disabled)return
   const data=new FormData(form)
   if(data.get('_gotcha'))return
   const name=String(data.get('name')).trim(),message=String(data.get('message')).trim()
   if(!name||!message){status.textContent='Include your name and message.';return}
   if(!formId){
    location.href='mailto:'+profile.email+'?subject='+encodeURIComponent('Portfolio inquiry from '+name)+'&body='+encodeURIComponent(message+'\n\n'+name+'\n'+data.get('email'))
    status.textContent='Send the draft in your email app. If it didn’t open, email '+profile.email+'.'
    return
   }
   submit.disabled=true;status.textContent='Sending…'
   try{
    const res=await fetch('https://formspree.io/f/'+encodeURIComponent(formId),{method:'POST',headers:{Accept:'application/json'},body:data,signal:AbortSignal.timeout(15000)})
    if(!res.ok)throw Error()
    form.reset();status.textContent='Thank you. Your message was sent.'
   }catch{status.textContent='Couldn’t send. Please retry or email '+profile.email+'.'}
   finally{submit.disabled=false}
 },{signal})
 if(animated){
  stops.push(effects(signal))
  if(!magnetic)all('h1 b').forEach((line,i)=>line.animate([{transform:'translateY(105%)'},{transform:'none'}],{delay:310+i*65,duration:870,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}))
  const counts=all('[data-count]')
  const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
   if(!isIntersecting)return
   observer.unobserve(target)
   if(target.hasAttribute('data-count')){
    const start=performance.now()
    const advance=(now:number)=>{
     if(signal.aborted)return
     const f=clamp((now-start)/1000)
     target.textContent=String(Math.round(Number(target.getAttribute('data-count'))*(1-(1-f)**4)))
     if(f<1)requestAnimationFrame(advance)
    }
    requestAnimationFrame(advance)
   }else if(!magnetic&&target.matches('.timeline h3')){
     target.querySelectorAll('b').forEach((c,i)=>c.animate([{transform:'translateY(115%)'},{transform:'translateY(0)'}],{delay:18*i,duration:880,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'}))
   }else if(!magnetic)target.animate([{transform:'translateY(108%)',opacity:0},{transform:'none',opacity:1}],{duration:960,easing:'cubic-bezier(.22,1,.36,1)'})
  }))
  ;[...counts,...all('h2 span,.timeline h3')].forEach(el=>observer.observe(el))
  stops.push(()=>observer.disconnect())
  if(desktop.matches){
   const cursor=one('#cursor'),html=document.documentElement
   const hide=()=>html.classList.remove('pointing')
   document.addEventListener('pointermove',e=>{
    const el=e.target as Element
    if(el.closest('input,textarea,dialog,#flow-model')||e.pointerType!=='mouse'){hide();return}
    html.classList.add('pointing')
    cursor.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)'
    cursor.classList.toggle('over',!!el.closest('button,a,.art,.portrait,.lab-card,.chip'))
   },{signal})
   document.addEventListener('mouseleave',hide,{signal})
   stops.push(hide)
   for(const item of all('.lab-card,.venom')){
    const reset=()=>move(0,0)
    function move(x:number,y:number){
     if(item.classList.contains('lab-card'))item.style.transform='rotateX('+(-y*10)+'deg) rotateY('+(x*12)+'deg)'
     else if(magnetic)magnetic(item,x*22,y*18)
     else item.style.translate=x*22+'px '+y*18+'px'
    }
    item.addEventListener('pointermove',e=>{
     const r=item.getBoundingClientRect()
     move((e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5)
    },{signal})
    item.addEventListener('pointerleave',reset,{signal});stops.push(reset)
   }

  }
 }
 return ()=>{
   controller.abort();stops.forEach(fn=>fn());toggle(false)
   all('[data-count]').forEach(el=>el.textContent=el.dataset.count!)
   audio.setAttribute('aria-pressed','false')
   const label=audio.querySelector('span:last-child')
   if(label)label.textContent='Sound off'
 }
}

// Standalone builds need the same preference changes handled by Runtime in Next.
export function mountPortable(formId=''){
 let stop=mount(formId)
 const reload=()=>{stop();stop=mount(formId)}
 for(const query of ['(prefers-reduced-motion: reduce)','(min-width:901px) and (pointer:fine)']){
  matchMedia(query).addEventListener('change',reload)
 }
}
