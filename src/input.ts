export const options = ['話會自動扣錢','叫我轉帳','問我攞卡號','叫我講驗證碼','要我共享螢幕','叫我回電','記唔清']
export const groups=[['pressure','secrecy'],['remote','link','callback'],['credentials'],['transfer']]
export const fields=['pressure','operation','sensitive_data','money_transfer']
export type Evidence={quote:string;kind:string;reason:string;stage:'done'|'declined'|'requested'|'mentioned';origin:'text'|'choice'|'reply'|'image'}

function action(e:Evidence){
  if(e.kind!=='credentials')return e.kind
  if(/驗證碼|验证码|動態碼|动态码|otp|一次性|短信碼|短訊碼|verification code|one-time|código de verificação|codigo de verificacao/i.test(e.quote))return 'code'
  if(/密碼|密码|口令|password|pin|palavra-passe|senha/i.test(e.quote))return 'password'
  if(/卡號|卡号|card|cartão|cartao/i.test(e.quote))return 'card'
  return 'credentials'
}
const explicit=(e:Evidence)=>e.stage==='done'||e.stage==='declined'

// Resolve corrections per action before summarising a group of different actions.
export function mergeEvidence(previous:Evidence[],current:Evidence[],answers:string[]){
  const index=(e:Evidence)=>e.origin==='reply'?answers.reduce((last,a,i)=>a.includes(e.quote)?i:last,-1):-1
  // A correction can contain the original words inside a longer negated sentence.
  const newer=(item:Evidence,prior:Evidence)=>{
    if(index(item)!==index(prior))return index(item)>index(prior)
    if(item.origin==='reply'&&item.quote!==prior.quote){
      if(item.quote.includes(prior.quote))return true
      if(prior.quote.includes(item.quote))return false
    }
    return item.stage==='done'
  }
  const hits=new Map<string,Evidence>()
  for(const item of [...previous,...current]){
    const key=action(item)+':'+(explicit(item)?'status':item.stage)
    const prior=hits.get(key)
    if(!prior||newer(item,prior))hits.set(key,item)
  }
  return [...hits.values()]
}

export function progressStages(hits:Evidence[]){
  return groups.map(kinds=>{
    const group=hits.filter(h=>kinds.includes(h.kind))
    return (['done','requested','declined','mentioned'] as const).find(stage=>
      group.some(h=>h.stage===stage&&(stage!=='requested'||!group.some(x=>action(x)===action(h)&&explicit(x))))
    )??'not_found'
  })
}

export function aidIncidents(hits:Evidence[]){
  const done=hits.filter(e=>e.stage==='done').map(action)
  const order={remote:4,transfer:5,code:3,password:2,card:6,credentials:7,link:1,callback:8}
  return Object.entries(order).filter(([kind])=>done.includes(kind)).map(([,id])=>id)
}

export function riskFloor(hits:Evidence[],selected:number[],locale:string){
  const completed=hits.some(e=>e.stage==='done'&&['remote','transfer','credentials'].includes(e.kind))
  const asked=hits.some(e=>e.stage==='requested'&&['remote','credentials'].includes(e.kind))||selected.some(i=>[2,3,4].includes(i))
  const check=hits.some(e=>['done','requested'].includes(e.stage)&&['link','transfer','callback'].includes(e.kind))||selected.includes(1)
  if(!completed&&!asked&&!check)return
  const i=locale==='zh-Hans'?1:locale==='yue-Hant-MO'?2:locale==='en'?3:locale==='pt-PT'?4:0
  const done=(kind:string)=>hits.some(e=>e.kind===kind&&e.stage==='done')
  const reason=done('transfer')?['你已轉帳，款項可能有損失風險。','你已转账，款项可能有损失风险。','你已經轉咗錢，可能有損失。','You have already transferred money and may be at risk of loss.','Já efetuou uma transferência e pode estar em risco de prejuízo.']:
    done('remote')?['你已共享螢幕或授權遠端操作，私人資料可能外洩。','你已共享屏幕或授权远程操作，私人资料可能外泄。','你已分享畫面或授權遙距操作，私隱可能外洩。','You shared your screen or granted remote access; personal data may be exposed.','Partilhou o ecrã ou concedeu acesso remoto; os seus dados pessoais podem estar expostos.']:
    done('credentials')?['你已透露敏感資料，帳戶可能被盜用。','你已透露敏感资料，账户可能被盗用。','你已透露私人資料，戶口可能畀人盜用。','You shared sensitive details; your account may be compromised.','Partilhou dados sensíveis; a sua conta pode estar comprometida.']:
    asked?['對方要求取得敏感資料或查看你的螢幕。','对方要求获取敏感资料或查看你的屏幕。','對方要求攞私人資料或者睇你嘅畫面。','The other party asked for sensitive details or access to your screen.','A outra parte pediu dados sensíveis ou acesso ao seu ecrã.']:
    ['有操作涉及尚未核實的對象。','有操作涉及尚未核实的对象。','對方身份仲未核實。','This action involves an unverified party.','Esta ação envolve uma entidade ainda não verificada.']
  const advice=completed?['先停止操作，立即查看下方緊急求助指引。','先停止操作，立即查看下方紧急求助指引。','停低先，即刻睇下面嘅緊急求助指引。','Stop right away and follow the emergency help steps below.','Pare imediatamente e siga os passos de ajuda urgente abaixo.']:
    ['暫停操作，透過獨立的官方渠道核實。','暂停操作，通过独立的官方渠道核实。','停低先，自己搵官方渠道核實。','Pause and verify independently through an official channel.','Faça uma pausa e confirme através de um canal oficial independente.']
  return {level:completed||asked?'high' as const:'verify' as const,reason:reason[i],advice:advice[i]}
}
export function mask(text:string){
  return text.replace(/https?:\/\/[^\s，。！？]+/gi,value=>{
    try{return 'https://'+new URL(value).hostname}catch{return '[URL]'}
  }).replace(/[\w.+-]+@[\w.-]+/g,'[EMAIL]').replace(/[0-9０-９]/g,'•')
}
export function highlight(text:string,quotes:string[]){
  const source=mask(text)
  const matches=quotes.map(q=>({q,start:source.indexOf(q)}))
    .filter(x=>x.start>=0).sort((a,b)=>a.start-b.start||b.q.length-a.q.length)
  let pos=0
  const parts:string[]=[]
  for(const {q,start} of matches){
    if(start<pos)continue
    parts.push(source.slice(pos,start),q)
    pos=start+q.length
  }
  return [...parts,source.slice(pos)]
}
