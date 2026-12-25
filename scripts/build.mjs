import {existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
if(existsSync('node_modules/next/dist/bin/next')){
  execFileSync(process.execPath,['node_modules/next/dist/bin/next','build','--webpack'],{stdio:'inherit'})
} else {
  console.warn("Next.js not installed. Creating the portable preview with native effects.")
  await import('./portable.mjs')
}
