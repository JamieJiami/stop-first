import {readFileSync,writeFileSync} from 'node:fs'
const get=path=>readFileSync('dist/'+path,'utf8')
const html=get('index.html')
  .replace(/<script [^>]*src="\/(.*?)"><\/script>/,(_,path)=>'<script type="module">'+get(path).replaceAll('</script','<\\/script')+'</script>')
  .replace(/<link [^>]*href="\/(.*?)">/,(_,path)=>'<style>'+get(path)+'</style>')
writeFileSync('先停一停.html',html)

