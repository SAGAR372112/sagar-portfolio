import { portfolio } from '../components/Portfolio.ts'
import Runtime from '../components/Runtime'

// Trusted, build-time portfolio templates. No request or form data is interpolated.
export default function Page(){
  return <><div id="portfolio" dangerouslySetInnerHTML={{__html:portfolio()}}/><Runtime/></>
}
