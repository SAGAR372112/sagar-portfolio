// One local file, no fetches required to display or interact with the preview.
import './portable.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {Script} from 'node:vm'
const get=name=>readFileSync('out/'+name,'utf8')
const data=(name,type)=>'data:'+type+';base64,'+readFileSync('out/'+name).toString('base64')
const css=get('globals.css').replace('/Inter.woff2',data('Inter.woff2','font/woff2'))
const js=['data','effects','choreography','pipeline','stack','interaction'].map(name=>get(name+'.js').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')+"\nmountPortable('');enhanceMotion()"
new Script(js)
const html=get('index.html')
 .replace(/<script type="module" src="\/start.js">.*?<\/script>/,()=>'<script type="module">'+js+'</script>')
 .replace(/<meta property="og:image".*?>/,'')
 .replace(/<link rel="preload".*?>/,'')
 .replace('<link rel="stylesheet" href="/globals.css">',()=>'<style>'+css+'</style>')
 .replaceAll('/mark.svg',data('mark.svg','image/svg+xml'))
 .replaceAll('/neural.png',data('neural.png','image/png'))
mkdirSync('offline',{recursive:true})
writeFileSync('offline/Portfolio.html',html)
