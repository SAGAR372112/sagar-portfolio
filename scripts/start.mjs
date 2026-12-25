import {existsSync,readFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {createServer} from 'node:http'
import {extname} from 'node:path'
const args=process.argv.slice(2)
if(existsSync('node_modules/next/dist/bin/next')){
 const child=spawn(process.execPath,['node_modules/next/dist/bin/next','dev',...args],{stdio:'inherit'})
 child.on('exit',code=>process.exit(code??1))
} else {
 await import('./portable.mjs')
 const port=args.findIndex(x=>x==='--port'||x==='-p')
 const types={'.css':'text/css','.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp'}
 createServer((req,res)=>{
 const name=req.url.split('?')[0].replace(/^\/$/,'/index.html')
 try{
 if(!/^\/[a-zA-Z0-9_.-]+$/.test(name)||!types[extname(name)])throw Error()
 res.setHeader('Content-Type',types[extname(name)])
 res.end(readFileSync('out'+name))
 }catch {res.writeHead(404);res.end()}
 }).listen(Number(port>=0?args[port+1]:process.env.PORT||3000),'0.0.0.0')
}
