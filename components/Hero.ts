import { icon,socials,venom,controls } from "./ui/primitives.ts"
export function Navigation(){
 const items = [["home","Home"],["about","About"],["skills","Skills"],["work","Work"],["lab","AI Lab"],["experience","Experience"],["contact","Contact"]]
 return `<a href="#about" class="skip">Skip introduction</a>
 <header class="mast wrap">
  <a class="brand" href="#home" aria-label="Sagar Nanera home"><img width="74" height="40" alt="" src="/mark.svg"></a>
  <nav id="nav" aria-label="Main">${items.map(([id,label],i)=>`<a href="#${id}" ${i?'':'aria-current="location"'}>${label}</a>`).join("")}</nav>
  <button id="audio" aria-pressed="false"><span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span>Sound off</span></button>
  <button class="menu" aria-label="Toggle navigation" aria-expanded="false" aria-controls="nav">${icon("menu")}${icon('close')}</button>
 </header>`
}
export function Hero(){
 return `<section id="home" aria-label="Introduction" data-mode="0">
   <canvas class="ascii" aria-hidden="true"></canvas>
   <div class="art" aria-hidden="true">
     <div class="art-inner">
       <img src="/neural.png" fetchpriority="high" width="1254" height="1254" alt="">
       <canvas class="liquid"></canvas><canvas class="sparks"></canvas>
       <div id="hero-scene"></div>
     </div>
   </div>
   <div class="hero-main wrap">
     <p class="available"><i></i>Available for new projects</p>
     <h1 aria-label="Sagar Nanera"><span><b>Sagar</b></span><span><b>Nanera<em>.</em></b></span></h1>
     <p class="role">Software <span>&amp;</span> AI Developer</p>
     <div class="actions">${venom("Get in touch","#contact")}<a href="#work" class="btn secondary">${icon("grid")}View work</a></div>
   </div>
   <div class="hero-bar wrap">
    ${socials()}
    <a class="scroll mono" href="#about">${icon("mouse")}Scroll to explore</a>
    <div class="modes"><span class="mono" aria-live="polite"><b>01</b><i></i>03</span>${controls("visual")}</div>
   </div>
 </section>`
}
export function Effects(){
 return `<div class="loader" hidden aria-hidden="true"><canvas></canvas><strong>0%</strong></div><div id="cursor" aria-hidden="true"><i></i></div>
 <svg width="0" height="0" class="filters" aria-hidden="true"><defs><filter id="goo" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur"/><feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 21 -9"/></filter></defs></svg>`
}
