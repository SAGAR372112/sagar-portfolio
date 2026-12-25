import { portfolio } from '../components/Portfolio.ts'
import Runtime from '../components/Runtime'

// Trusted, build-time portfolio templates. No request or form data is interpolated.
export default function Page(){
  const base = process.env.NEXT_PUBLIC_BASE_PATH || ''
  const html = portfolio().replace(/(<img\b[^>]*?\bsrc=")\/(?!\/)/gi, '$1' + base + '/')
  return <><div id="portfolio" dangerouslySetInnerHTML={{__html:html}}/><Runtime/></>
}
