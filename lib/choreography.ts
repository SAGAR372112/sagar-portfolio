import {scene} from './effects.ts'

type Engine=typeof import('gsap').gsap
type Trigger=typeof import('gsap/ScrollTrigger').ScrollTrigger
export const flight={
 heading:0,tilt:0,zoom:1,stage:0,turn:0,
 gsap:undefined as Engine|undefined
}

// The same timelines drive the Next and static builds. They control model-space
// variables, leaving layout, focus and hit testing to the browser.
export function installChoreography(gsap:Engine,ScrollTrigger:Trigger){
 gsap.registerPlugin(ScrollTrigger)
 const media=gsap.matchMedia()
 media.add('(prefers-reduced-motion: no-preference)',()=>{
  flight.gsap=gsap
  scene.scrollSpread=0
  const model=gsap.timeline({scrollTrigger:{
    trigger:'.flow-stage',start:'top bottom',end:'bottom top',scrub:.55,
    invalidateOnRefresh:true
  }})
  model.fromTo(flight,{heading:-1.1,tilt:-.65,zoom:.77},
    {heading:.06,tilt:.09,zoom:1,ease:'power2.out',duration:1})
   .to(flight,{heading:1.3,tilt:.5,zoom:.87,ease:'power2.in',duration:1})
  const explode=gsap.timeline({scrollTrigger:{
   trigger:'.chip',start:'top 92%',end:'center 48%',scrub:.36,invalidateOnRefresh:true
  }})
  explode.fromTo(scene,{scrollSpread:0},{scrollSpread:1,duration:1,ease:'power2.inOut'})
  // Only artwork moves. The project buttons remain stationary and in one plane.
  gsap.fromTo('.gallery .art-motion',{rotationY:-17,rotationX:9},{
    rotationY:0,rotationX:0,duration:1,stagger:.13,ease:'power3.out',
    scrollTrigger:{trigger:'.gallery',start:'top 96%',end:'center 64%',scrub:.32}
  })
  return ()=>{
   gsap.killTweensOf(flight,'stage,turn')
   flight.gsap=undefined
   delete scene.scrollSpread
  }
 })
 ScrollTrigger.refresh()
 return ()=>media.revert()
}

// Static deployments load the pinned UMD files without blocking navigation.
// Offline exports keep the native motion path when the CDN is unreachable.
export async function enhanceMotion(){
 const browser=window as Window & {gsap?:Engine;ScrollTrigger?:Trigger}
 function loadScript(filename:string){
  return new Promise<void>((resolve,reject)=>{
   const tag=document.createElement('script')
   tag.src='https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/'+filename+'.min.js'
   tag.referrerPolicy='no-referrer'
   tag.onload=()=>resolve()
   tag.onerror=()=>reject(new Error('Animation library unavailable'))
   document.head.append(tag)
  })
 }
 try{
  if(!browser.gsap)await loadScript('gsap')
  if(!browser.ScrollTrigger)await loadScript('ScrollTrigger')
  if(browser.gsap&&browser.ScrollTrigger)installChoreography(browser.gsap,browser.ScrollTrigger)
 }catch{
  delete scene.scrollSpread
  flight.gsap=undefined
 }
}
