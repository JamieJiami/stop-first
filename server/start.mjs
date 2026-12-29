import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {api} from './api.mjs'
export function createApp(options){
  const handle=api(options)
  return createServer((req,res)=>handle(req,res,async()=>{
    const path=req.url.split('?')[0]
    const file=path==='/'?'/index.html':path
    const type={'html':'text/html','css':'text/css','js':'text/javascript','svg':'image/svg+xml'}[file.split('.').pop()]
    if(req.method==='GET'&&type&&(file==='/index.html'||/^\/assets\/[\w.-]+$/.test(file))){
      try{
        const bytes=await readFile(new URL('../dist'+file,import.meta.url))
        res.writeHead(200,{'Content-Type':type+';charset=utf-8','Cache-Control':'no-cache','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'})
        return res.end(bytes)
      }catch{}
    }
    res.writeHead(404);res.end()
  }))
}
if(import.meta.main)createApp().listen(5173,'0.0.0.0',()=>console.log('Listening on 0.0.0.0:5173'))
