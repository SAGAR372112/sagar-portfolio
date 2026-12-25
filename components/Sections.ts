import {projects,profile,skills} from '../lib/data.ts'
import {controls,eyebrow,heading,icon,tagList,socials,venom} from './ui/primitives.ts'

export function About(){
 const stats = [[7,"Months at Techify"],[projects.length,"Featured projects"],[new Set(skills.flatMap(s=>s[1].split(" · "))).size,"Technologies &amp; tools"]]
 return `<section id="about" class="section wrap split">
  <div class="portrait" aria-hidden="true"><img loading="lazy" alt="" src="${profile.photo||'/neural.png'}"><canvas></canvas><div id="portrait-scene"></div></div>
  <div>${eyebrow('About me')}${heading("Behind the code")}
   <div class="copy"><p>I’m Sagar, a Python developer in Porbandar, Gujarat. I build Django APIs and background jobs. I care as much about what happens after a service goes offline as I do about how fast it runs.</p>
   <p>At Techify, I cut API response times by 40% and built a pipeline that handles over 10,000 emails a month. Now I’m bringing the same focus on reliability to AI tools and automated publishing.</p></div>
   <div class="stats">${stats.map(([value,name])=>`<div><strong data-count="${value}">${value}</strong><span>${name}</span></div>`).join('')}</div>
  </div></section>`
}
export function Pipeline(){
 const steps=[
  ["Queue","Celery queues each email in Redis so the API can respond without waiting for delivery."],
  ["Deliver","A background worker sends each message through AWS SES and tracks its delivery."],
  ["Retry","If Redis restarts or SES is temporarily unavailable, workers recover and retry failed sends automatically."]
 ]
 return `<section id="pipeline" class="section wrap" aria-labelledby="pipeline-title">
  <div class="pipeline-copy">
   ${eyebrow("Inside the email pipeline")}
   <h2 id="pipeline-title"><span>10,000+ emails<br>a month<em>.</em></span></h2>
   <p class="lead">At Techify, I built an asynchronous email pipeline that brought failed sends down to nearly zero.</p>
   <div class="phases" role="group" aria-label="Email pipeline stages">
    ${steps.map(([stage],i)=>`<button type="button" data-phase="${i}" aria-pressed="${i===0}" aria-controls="stage-copy">${stage}</button>`).join('')}
   </div>
   <div id="stage-copy" aria-live="polite">${steps.map(([,body],i)=>`<p${i?' hidden':''}>${body}</p>`).join('')}</div>
  </div>
  <figure class="flow">
   <div class="flow-stage">
    <div class="flow-fallback" aria-hidden="true"><i></i><i></i><i></i></div>
    <canvas id="flow-model" width="600" height="600" aria-label="Rotating 3D email delivery loop. Use the left and right keys or drag to rotate." tabindex="0"></canvas>
   </div>
   <figcaption>
    <span class="mono">Drag to rotate</span>
    <button type="button" class="flow-pause" aria-controls="flow-model" aria-label="Pause rotation"><svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" fill="currentColor"><path d="M4 3h4v14H4zm8 0h4v14h-4z"/><path d="M5 2v16l13-8z"/></svg></button>
   </figcaption>
  </figure>
 </section>`
}
export function Stack(){
 return `<section id="skills" class="section wrap split" aria-labelledby="stack-title">
 <div class="stack-heading">${eyebrow("Technical skills")}<h2 id="stack-title"><span>My stack<em>.</em></span></h2></div>
 <div class="stack-details"><ul class="skills">${skills.map(([k,v],i)=>`<li><button type="button" aria-pressed="${i===1}" data-layer="${i}" aria-controls="stack-scene"><strong>${k}</strong><span>${v}</span></button></li>`).join("")}</ul>
 <p class="tools">Daily tools · Postman, GitHub, n8n and Power Automate</p></div>
 <div class="stack-visual">
 <div class="chip" id="stack-scene" role="group" aria-label="Interactive skill layers">
 <div class="plates" aria-hidden="true">${skills.map((_,i)=>`<div class="plate${i===1?' selected lit':''}" style="--i:${i}"><div class="board"><i></i></div></div>`).join('')}</div>
 <div class="layer-labels">${skills.map(([label],i)=>`<button type="button" data-pick="${i}" aria-pressed="${i===1}" style="--i:${i}"><span>${label}</span></button>`).join('')}</div>
 </div>
 <button class="stack-toggle" type="button" aria-expanded="true" aria-controls="stack-scene"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="m12 2 10 5-10 5L2 7Z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/></svg><span>Collapse layers</span></button>
 </div></section>`
}
function projectArt(i:number,step:number,inCard=false){
 const p=projects[i]
 if(p.shots[step]) return `<img loading="lazy" src="${p.shots[step]}" alt="${p.steps[step]}">`
 const motif=[
  `<div class="paper"><i></i><i></i><i></i><i></i><b>AI</b></div>`,
  `<div class="globe">${Array.from({length:9},(_,j)=>`<i style="--j:${j}"></i>`).join('')}</div>`,
  `<div class="parcel"><b>S</b><i></i><i></i></div>`
 ][i%3]
 return `<div aria-hidden="true" class="cover cover-${i%3} step-${step}">${inCard?'<div class="art-motion">'+motif+'</div>':motif}</div>`
}
export function Work(){
 return `<section id="work" class="section wrap">
 ${eyebrow("Projects")}<div class="row">${heading("Selected work")}${controls('project')}</div>
 <div class="gallery" role="group" aria-label="Project gallery" data-lenis-prevent-horizontal>
 ${projects.map((p,i)=>`<button type="button" class="project" data-open="${i}" aria-haspopup="dialog" aria-controls="study-${i}">
  ${projectArt(i,0,true)}<span class="project-info"><span class="mono">${p.type}</span><strong>${p.title}</strong><span>View case study ${icon("plus")}</span></span>
 </button>`).join('')}</div>
 <span class="sr-only gallery-status" aria-live="polite"></span>
 ${projects.map((p,i)=>`<dialog id="study-${i}" aria-labelledby="case-${i}" data-lenis-prevent>
  <div class="case"><div class="row">${eyebrow(p.type)}<button aria-label="Close case study" class="close">${icon("close")}</button></div>
  <h3 id="case-${i}">${p.title}</h3><p>${p.role} · ${p.year}</p>
  <div class="accordion">${p.steps.map((s,j)=>`<button aria-pressed="${!j}" aria-label="${s}">${projectArt(i,j)}<span>${s}</span></button>`).join('')}</div>
  ${p.shots.length===3?'':'<small>Workflow illustration</small>'}
  <h4>Problem</h4><p>${p.problem}</p><h4>Outcome</h4><p>${p.result}</p>
  ${tagList(p.stack)}
  <div class="actions">${p.github?`<a class="btn secondary" href="${p.github}">${icon("github")}GitHub</a>`:''}${p.live?`<a class="btn secondary" href="${p.live}">Live project</a>`:''}</div></div>
 </dialog>`).join('')}</section>`
}
export function Lab(){
 return `<section id="lab" class="section wrap">${eyebrow("Interactive experiments")}${heading("AI lab")}
 <div class="lab-grid">
 <article class="lab-card"><div class="art-slot"><div class="diagram dots" aria-hidden="true">${Array.from({length:18},(_,i)=>`<i style="--j:${i}"></i>`).join('')}</div></div>
 <div><h3>Résumé matching</h3><p>See how the weight of a skills match changes a sample score. The two inputs are fixed at 90 and 60.</p>
 <label>Skills weight <input id="weight" type="range" value="60" aria-label="Skills weight in percent"></label><output for="weight">60% · Score 78 / 100</output></div></article>
 <article class="lab-card"><div class="art-slot"><div class="diagram ribbons" aria-hidden="true">${Array.from({length:18},(_,i)=>`<i style="--j:${i}"></i>`).join('')}</div></div>
 <div><h3>Duplicate detection</h3><p>How many stories survive a simple headline check? Test a sample feed with repeated titles and mixed capitalization.</p>
 <label><input id="duplicate" type="checkbox" checked> Ignore capitalization</label><output for="duplicate">3 of 5 headlines kept</output></div></article>
 </div></section><canvas class="dither" aria-hidden="true"></canvas>`
}
function splitTitle(title:string){
 const words=title.split(' ').map(word=>`<span aria-hidden="true">${[...word].map(c=>`<b>${c}</b>`).join('')}</span>`)
 return `<h3 aria-label="${title}">${words.join(' ')}</h3>`
}
export function Experience(){
 return `<section id="experience" class="section wrap split">
 <div class="pin">${eyebrow("Experience & education")}${heading("My path")}</div>
 <div class="timeline">
 <article><p class="mono">Jan 2025 – Jul 2025</p>${splitTitle("Python Developer Intern")}<h4>Techify Solutions Pvt. Ltd. · Ahmedabad</h4>
 <ul><li>Built a Django REST microservice so the marketing team could apply dynamic promo codes across the platform.</li>
 <li>Cut API response times by 40% with indexes, select_related and Redis caching. I benchmarked the difference in Postman.</li>
 <li>Built a Celery and AWS SES pipeline for 10,000+ emails a month, with delivery tracking and automatic recovery after Redis restarts or temporary SES failures.</li></ul></article>
 <article><p class="mono">Aug 2021 – Jun 2025</p>${splitTitle("B.E. Computer Engineering")}<h4>Government Engineering College, Rajkot</h4><p>CGPA 7.6 / 10</p></article>
 </div></section>
 <section id="certifications" class="section wrap">${eyebrow("Continued learning")}<div class="row">${heading("Certifications")}${controls("certificate")}</div>
 <ul class="strip" data-lenis-prevent-horizontal tabindex="0" aria-label="Certificates">${['AWS Cloud Practitioner Essentials','Claude 101','AI Fluency: Framework and Foundations','Claude Code in Action'].map((s,i)=>`<li><span class="mono">${i?'Anthropic':'Udemy'}</span><h3>${s}</h3></li>`).join('')}</ul></section>`
}
export function Contact(){
 return `<section id="contact" class="section split wrap"><div>${eyebrow("Contact")}${heading("Let’s build something intelligent")}
 <p class="lead">Open to Python backend, cloud support and IT operations roles.</p>
 <a class="email" href="mailto:${profile.email}">${profile.email}</a>${socials()}</div>
 <form method="post" action="mailto:${profile.email}" enctype="text/plain">
 <label>Your name<input autocomplete="name" name="name" maxlength="100" required placeholder="Name"></label>
 <label>Your email<input autocomplete="email" type="email" name="email" required placeholder="name@example.com"></label>
 <label>Message<textarea rows="4" maxlength="3000" required name="message" placeholder="What do you have in mind?"></textarea></label>
 <input type="text" hidden tabindex="-1" name="_gotcha" autocomplete="off">
 <div class="form-actions">${venom("Open email app")}<button type="button" class="copy-message">Copy message</button></div>
 <p role="status">Review and send the draft in your email app.</p></form>
 </section>`
}
export function Footer(){
 return `<footer><canvas class="ascii" aria-hidden="true"></canvas><div class="wrap">
 <div class="row"><p class="mono">Porbandar, IN <time>IST</time></p>${socials()}</div>
 <p class="wordmark">Sagar Nanera<em>.</em></p>
 <div class="row"><small>© Sagar Nanera</small><a href="#home">Back to top</a></div>
 </div></footer>`
}
