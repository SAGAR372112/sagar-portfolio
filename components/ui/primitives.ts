import {profile} from "../../lib/data.ts"

const paths = {
 mail:'<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 9 7 9-7"/>',
 github:'<path fill="currentColor" stroke="none" d="M12 .7a11.6 11.6 0 0 0-3.66 22.6c.58.1.8-.25.8-.56v-2.16c-3.24.7-3.92-1.37-3.92-1.37-.53-1.35-1.3-1.7-1.3-1.7-1.05-.73.08-.71.08-.71 1.17.08 1.78 1.19 1.78 1.19 1.04 1.78 2.73 1.26 3.4.96.1-.76.4-1.26.74-1.56-2.58-.29-5.3-1.29-5.3-5.74 0-1.27.46-2.31 1.2-3.12-.11-.3-.51-1.48.12-3.08 0 0 .98-.31 3.2 1.19a11 11 0 0 1 5.82 0c2.22-1.5 3.2-1.19 3.2-1.19.63 1.6.23 2.78.11 3.08a4.49 4.49 0 0 1 1.2 3.12c0 4.46-2.71 5.44-5.3 5.73.42.36.79 1.07.79 2.17v3.19c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z"/>',
 linkedin:'<path fill="currentColor" stroke="none" d="M3.3 1h17.4A2.3 2.3 0 0 1 23 3.3v17.4a2.3 2.3 0 0 1-2.3 2.3H3.3A2.3 2.3 0 0 1 1 20.7V3.3A2.3 2.3 0 0 1 3.3 1ZM5 9.2V19h3.1V9.2Zm1.54-4.98a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM10 9.2V19h3.1v-5.1c0-2.7 3.6-3.03 3.6 0V19h3.1v-5.9c0-4.87-5.03-4.96-6.7-2.55V9.2Z" fill-rule="evenodd"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 mouse:'<rect x="5" y="1" width="14" height="22" rx="7"/><path stroke="#ff4934" stroke-width="2.5" d="M12 6v4"/>',
 prev:'<path d="m14 6-6 6 6 6"/>',next:'<path d="m10 6 6 6-6 6"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 menu:'<path d="M2 8h20M6 16h16"/>'
}
export const icon=(name:keyof typeof paths)=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
export const socials=()=>`<div class="socials"><a aria-label="GitHub" href="${profile.github}">${icon('github')}</a><a aria-label="LinkedIn" href="${profile.linkedin}">${icon('linkedin')}</a><a aria-label="Email Sagar" href="mailto:${profile.email}">${icon('mail')}</a></div>`
export const controls=(noun:string)=>`<div class="controls"><button aria-label="Previous ${noun}" data-step="-1">${icon('prev')}</button><button aria-label="Next ${noun}" data-step="1">${icon('next')}</button></div>`
export const venom=(label:string,href?:string)=> {
 const tag=href?'a':'button'
 return `<${tag} class="btn venom" ${href?'href="'+href+'"':'type="submit"'}><span class="goo" aria-hidden="true"><i></i><b></b><b></b></span>${icon("mail")}<span>${label}</span></${tag}>`
}
export const eyebrow=(s:string)=>`<p class="eyebrow mono">${s}</p>`
export const heading=(s:string)=>`<h2><span>${s}<em>.</em></span></h2>`
export const tagList=(tags:string[])=>`<ul class="tags">${tags.map(t=>`<li>${t}</li>`).join("")}</ul>`
