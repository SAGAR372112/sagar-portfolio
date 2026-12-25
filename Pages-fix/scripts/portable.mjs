import {writeFileSync,readFileSync,cpSync,mkdirSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
import {portfolio} from '../components/Portfolio.ts'
import {title,description} from '../lib/data.ts'
mkdirSync('out',{recursive:true})
cpSync('public','out',{recursive:true})
writeFileSync('out/globals.css',readFileSync('app/globals.css','utf8').replace('../public/Inter.woff2','/Inter.woff2'))
for (const name of ['effects','choreography','pipeline','stack','interaction','data']) {
 const source=readFileSync('lib/'+name+'.ts','utf8')
 writeFileSync('out/'+name+'.js',stripTypeScriptTypes(source).replaceAll(".ts'",".js'"))
}
const formId=process.env.NEXT_PUBLIC_FORMSPREE_ID||''
writeFileSync('out/index.html',`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${description}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:image" content="/neural.png"><link rel="icon" href="/mark.svg"><link rel="preload" href="/Inter.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/globals.css"></head><body><div id="portfolio">${portfolio()}</div><script type="module" src="/start.js"></script></body></html>`)

writeFileSync('out/start.js',`import {mountPortable} from './interaction.js';import {enhanceMotion} from './choreography.js';mountPortable('${/^[a-z0-9]+$/i.test(formId)?formId:''}');enhanceMotion()`)
