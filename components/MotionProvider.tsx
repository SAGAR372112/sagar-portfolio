'use client'
import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {animate} from 'motion/react'
import {installChoreography} from '../lib/choreography.ts'

export function MotionProvider(){
 useEffect(()=>{
  gsap.registerPlugin(ScrollTrigger)
  const lenis=new Lenis({
   duration:1.05,anchors:true,autoRaf:false,
   prevent:node=>!!node.closest('dialog,.strip,textarea'),
   easing:t=>1-Math.pow(1-t,4)
  })
  const tick=(time:number)=>lenis.raf(time*1000)
  lenis.on('scroll',()=>ScrollTrigger.update())
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  const enter=animate('h1 b',{y:['106%','0%']},{ease:[.22,1,.36,1],duration:.96,delay:.35})
  const match=gsap.matchMedia()
  const ctx=gsap.context(()=>{
   gsap.defaults({ease:'power4.out'})
   document.querySelectorAll('h2 span').forEach(el=>{
    gsap.from(el,{yPercent:105,autoAlpha:0,duration:1,scrollTrigger:{trigger:el.parentElement!,start:'top 90%',once:true}})
   })
   document.querySelectorAll('.timeline h3').forEach(title=>{
    gsap.from(title.querySelectorAll('b'),{yPercent:115,stagger:.018,duration:.88,scrollTrigger:{trigger:title,start:'top 92%',once:true}})
   })
   match.add('(min-width:901px)',()=>{
    gsap.set('.pin',{position:'relative',top:0})
    ScrollTrigger.create({trigger:'#experience .timeline',start:'top 25%',end:()=>'+='+Math.max(1,document.querySelector('.timeline')!.clientHeight-document.querySelector('.pin')!.clientHeight),pin:'.pin',pinSpacing:false,invalidateOnRefresh:true})
   })
   ScrollTrigger.refresh()
  })
  const stopMotion=installChoreography(gsap,ScrollTrigger)
  return ()=>{stopMotion();enter.stop();match.revert();ctx.revert();gsap.ticker.remove(tick);lenis.destroy()}
 },[])
 return null
}
