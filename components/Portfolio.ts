import {Hero,Navigation,Effects} from './Hero.ts'
import {About,Pipeline,Stack,Work,Lab,Experience,Contact,Footer} from './Sections.ts'
export function portfolio(){
  return Navigation()+'<main>'+[Hero,About,Pipeline,Stack,Work,Lab,Experience,Contact].map(section=>section()).join('')+'</main>'+Footer()+Effects()
}
