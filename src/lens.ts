export function inspectAddress(value:string){
  const raw=value.trim()
  if(!raw||raw.length>4096||/[\s\\\u0000-\u001f]/.test(raw))return null
  const explicit=/^https?:\/\//i.test(raw)
  if(!explicit&&(/^[a-z][\w+.-]*:/i.test(raw)&&!/^[-.\w]+:\d+(?:[/?#]|$)/.test(raw)||raw.startsWith('/')))return null
  try{
    const url=new URL(explicit?raw:'https://'+raw)
    const host=url.hostname.replace(/\.$/,'')
    const ip=host.startsWith('[')||/^\d+(\.\d+){3}$/.test(host)
    if(!ip&&(!host.includes('.')||host.length>253||host.split('.').some(s=>!/^([a-z0-9]|[a-z0-9][a-z0-9-]{0,61}[a-z0-9])$/.test(s))))return null
    return {host,scheme:explicit?url.protocol.slice(0,-1):null,hasLogin:!!(url.username||url.password)}
  }catch{return null}
}

export function extractAddresses(text:string){
  const urls=text.match(/(?:https?:\/\/|www\.)[^\s，。！？；、<>「」]+|\b(?:[a-z\d-]+\.)+[a-z]{2,}\b(?:\/[^\s，。！？；、<>「」]*)?/gi)??[]
  return [...new Set(urls.map(s=>s.replace(/[).,;!]+$/,'')))].filter(inspectAddress).slice(0,5)
}
// Align only the two spellings selected by the model, preserving the original letters.
export function spellingDiff(actual:string,expected:string){
  const n=actual.length,m=expected.length
  const cost=Array.from({length:n+1},()=>new Uint16Array(m+1))
  for(let i=n;i>=0;i--)for(let j=m;j>=0;j--){
    cost[i][j]=i===n?m-j:j===m?n-i:actual[i]===expected[j]?cost[i+1][j+1]:
      1+Math.min(cost[i+1][j],cost[i][j+1],cost[i+1][j+1])
  }
  const parts:{actual:string;expected:string;changed:boolean}[]=[]
  let i=0,j=0
  while(i<n||j<m){
    const same=actual[i]===expected[j]
    const both=same||i<n&&j<m&&cost[i][j]===1+cost[i+1][j+1]&&cost[i+1][j]!==cost[i+1][j+1]&&cost[i][j+1]!==cost[i+1][j+1]
    const remove=both||i<n&&cost[i][j]===1+cost[i+1][j]
    parts.push({actual:remove?actual[i++]:'',expected:both||!remove?expected[j++]:'',changed:!same})
  }
  return parts
}
