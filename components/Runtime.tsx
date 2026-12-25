'use client'
import {useEffect,useState} from 'react'
import dynamic from 'next/dynamic'
import {animate,MotionConfig} from 'motion/react'
import {mount} from '../lib/interaction.ts'
import {scene} from '../lib/effects.ts'
import {MotionProvider} from './MotionProvider'

const Scenes=dynamic(()=>import('./scenes/Scenes'),{ssr:false})
export default function Runtime(){
 const [heavy,setHeavy]=useState(false)
 const [moving,setMoving]=useState(false)
 useEffect(()=>{
   const media=matchMedia('(min-width:901px) and (pointer:fine)')
   const reduce=matchMedia('(prefers-reduced-motion:reduce)')
   let cleanup:(()=>void)|undefined
   function init(){
     cleanup?.()
     setMoving(!reduce.matches)
     setHeavy(!reduce.matches&&media.matches&&!!document.createElement('canvas').getContext('webgl2'))
     cleanup=mount(process.env.NEXT_PUBLIC_FORMSPREE_ID,(el,x,y)=>{
       animate(el,{x,y},{duration:.45,ease:[.22,1,.36,1]})
     })
   }
   init()
   media.addEventListener('change',init);reduce.addEventListener('change',init)
   return ()=>{
     media.removeEventListener('change',init);reduce.removeEventListener('change',init)
     cleanup?.();scene.advanced=false
   }
 },[])
 return <MotionConfig reducedMotion="user">
  {moving&&<MotionProvider/>}
  {heavy&&<Scenes/>}
 </MotionConfig>
}
