'use client'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {Edges,RoundedBox} from '@react-three/drei'
import {Component,lazy,Suspense,useEffect,useMemo,useRef,useState,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import * as THREE from 'three'
import {scene,sample} from '../../lib/effects.ts'
import {skills} from '../../lib/data.ts'

const Spline=lazy(()=>import('@splinetool/react-spline'))
const sceneURL=process.env.NEXT_PUBLIC_SPLINE_SCENE
class Boundary extends Component<{children:ReactNode},{broken:boolean}> {
 state={broken:false}
 static getDerivedStateFromError(){return {broken:true}}
 render(){return this.state.broken?null:this.props.children}
}

function SplineHero({url}:{url:string}){
 const slot=document.getElementById('hero-scene')!
 const [broken,setBroken]=useState(false)
 useEffect(()=>()=>{slot.parentElement?.classList.remove('spline')},[slot])
 if(broken)return null
 return createPortal(<Suspense fallback={null}><Spline scene={url} onLoad={()=>{
   slot.parentElement?.classList.add('spline')
 }} onError={()=>{slot.parentElement?.classList.remove('spline');setBroken(true)}}/></Suspense>,slot)
}

// Orthographic world coordinates match CSS pixels. All GPU scenes share one renderer.
function useAnchor(selector:string){
 const anchor=useRef<THREE.Group>(null)
 const element=useMemo(()=>document.querySelector<HTMLElement>(selector)!,[selector])
 useFrame(({size})=>{
  if(!anchor.current)return
  const r=element.getBoundingClientRect(),node=anchor.current
  node.visible=r.bottom>0&&r.top<size.height
  if(!node.visible)return
  node.position.set(r.left+r.width/2-size.width/2,size.height/2-r.top-r.height/2,0)
  node.scale.setScalar(Math.min(r.width,r.height))
 })
 return anchor
}
function NeuralCloud(){
 const root=useAnchor('.art-inner')
 const surface=useRef<THREE.Points>(null)
 const geometry=useMemo(()=>{
  const points=new THREE.BufferGeometry(),coords=[],colors=[]
  for(let i=0;i<3500;i++){
   const a=i*2.3999632,z=1-i/1750,r=Math.sqrt(1-z*z)*(.34+.13*Math.random())
   const x=Math.cos(a)*r
   coords.push(x-.055,z*.44,Math.sin(a)*r)
   colors.push(...(x>0?[1,.06,.025]:[.42,.32,1]))
  }
  points.setAttribute('position',new THREE.Float32BufferAttribute(coords,3))
  points.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  return points
 },[])
 useFrame(({clock})=>{
  if(surface.current&&root.current?.visible){
   surface.current.rotation.set((scene.y-.5)*.45,(scene.x-.5)*.6+Math.sin(clock.elapsedTime*.3)*.16,Math.sin(clock.elapsedTime*.22)*.08)
   surface.current.visible=!document.querySelector('.art-inner.spline')
  }
 })
 return <group ref={root}><points ref={surface} geometry={geometry}>
   <pointsMaterial size={1.7} transparent opacity={.63} vertexColors sizeAttenuation={false} depthWrite={false} blending={THREE.AdditiveBlending}/>
 </points></group>
}
function Portrait(){
 const root=useAnchor('.portrait')
 const [geometry,setGeometry]=useState<THREE.BufferGeometry>()
 const material=useMemo(()=>new THREE.ShaderMaterial({
  uniforms:{scatter:{value:0},ratio:{value:Math.min(devicePixelRatio,1.5)}},
  vertexShader:`attribute vec3 drift; uniform float scatter,ratio; varying float shade;
  void main(){ shade=position.z*8.;vec3 p=position+drift*scatter;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=ratio*(1.2+shade*1.7); }`,
  fragmentShader:`varying float shade;
  void main(){if(distance(gl_PointCoord,vec2(.5))>.5)discard;
    gl_FragColor=vec4(mix(vec3(.34,.22,.85),vec3(1.,.93,.99),shade),.42+shade*.55);}`,
  transparent:true,depthWrite:false,blending:THREE.AdditiveBlending
 }),[])
 useEffect(()=>{
  const face=document.querySelector<HTMLElement>('.portrait')!,img=face.querySelector('img')!
  let active=true
  const obs=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return
   obs.disconnect()
   img.decode().then(()=>{
    if(!active)return
    const p=sample(img),geo=new THREE.BufferGeometry()
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p.flatMap(v=>[v.x-.5,.5-v.y,v.z/8]),3))
    geo.setAttribute('drift',new THREE.Float32BufferAttribute(p.flatMap(v=>[v.u,v.v,v.v*.25]),3))
    setGeometry(geo);face.classList.add('rendering')
   }).catch(()=>{})
  },{rootMargin:'400px'})
  obs.observe(face)
  return ()=>{active=false;obs.disconnect();face.classList.remove('rendering')}
 },[])
 useFrame(()=>{material.uniforms.scatter.value=scene.scatter})
 return <group ref={root}>{geometry&&<points geometry={geometry} material={material}/>}</group>
}
function Plate({index}:{index:number}){
 const plate=useRef<THREE.Group>(null)
 const body=useRef<THREE.MeshStandardMaterial>(null)
 const target=useMemo(()=>new THREE.Color(),[])
 useFrame((_,delta)=>{
  const pose=scene.poses[index]
  if(!plate.current||!body.current||!pose)return
  // Separate camera-space depth from screen-space height so boards cannot intersect.
  plate.current.position.set(pose.x-.5,.5-pose.y,(2-index)*.7)
  plate.current.rotation.set(.4,THREE.MathUtils.degToRad(pose.turn),0)
  plate.current.scale.setScalar(pose.scale)
  body.current.color.lerp(target.set(index===scene.layer?'#ef3721':'#363580'),Math.min(delta*14,1))
 })
 return <group ref={plate}>
  <RoundedBox args={[.437,.024,.437]} radius={.01} smoothness={3}>
   <meshStandardMaterial ref={body} metalness={.36} roughness={.32}/>
   <Edges color="#aaaaff" threshold={20}/>
  </RoundedBox>
  <RoundedBox args={[.22,.012,.22]} position-y={.015} radius={.005} smoothness={2}>
   <meshStandardMaterial color="#1b1746" metalness={.5} roughness={.32}/>
   <Edges color="#aaaaff" threshold={20}/>
  </RoundedBox>
  {[-1,1].map(side=><group key={side} rotation-y={side*Math.PI/2}>
   {Array.from({length:10},(_,i)=><mesh key={i} position={[(i-4.5)*.036,0,.221]}>
    <boxGeometry args={[.013,.009,.01]}/><meshStandardMaterial color="#ffb589"/>
   </mesh>)}
  </group>)}
 </group>
}
function Stack(){
 const root=useAnchor('.chip')
 useEffect(()=>{
  const chip=document.querySelector('.chip')!
  chip.classList.add('rendering')
  return ()=>chip.classList.remove('rendering')
 },[])
 return <group ref={root}>{skills.map(([name],i)=><Plate key={name} index={i}/>)}</group>
}

function Visibility(){
 const set=useThree(s=>s.setFrameloop)
 useEffect(()=>{
  scene.advanced=true
  const visible=new Set<Element>()
  const observer=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target)
   set(visible.size?'always':'demand')
  },{rootMargin:'100px'})
  document.querySelectorAll('.art,.portrait,.chip').forEach(e=>observer.observe(e))
  return ()=>{observer.disconnect();scene.advanced=false}
 },[set])
 return null
}
export default function Scenes(){
 return <Boundary>
  {sceneURL&&<Boundary><SplineHero url={sceneURL}/></Boundary>}
  <div className="gpu-layer fixed inset-0 pointer-events-none z-[2]" aria-hidden="true" style={{position:'fixed',inset:0,pointerEvents:'none',zIndex:2}}>
   <Canvas orthographic dpr={[1,1.5]} camera={{position:[0,0,5000],near:.1,far:10000}} gl={{alpha:true,antialias:true,powerPreference:'high-performance'}}>
    <ambientLight intensity={1.65}/><directionalLight position={[2,4,3]} intensity={3.4}/>
    <NeuralCloud/><Portrait/><Stack/><Visibility/>
   </Canvas>
  </div>
 </Boundary>
}
