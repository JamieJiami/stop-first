import React,{useRef,useState,useLayoutEffect} from 'react'
import Guardian from './Guardian'
import {mask,options,riskFloor,mergeEvidence,fields,progressStages,type Evidence} from './input'
import {translate,codes,words} from './language'

type Turn={topic?:string;question:string;answer:string}
type Answer={level:'high'|'verify'|'low'|'insufficient';intent:string;reason:string;advice:string
 followUp:{topic?:string;question:string;answers:string[]}|null
 progress:Record<string,ReturnType<typeof progressStages>[number]>
 predictions:{quote:string;next:string}[]
 evidence:Evidence[]
 history:Turn[];locale:string
}
export const offline=location.protocol==='file:'
export function AnalysisScreen({lang,subject,cancel,title,cancelLabel}:{lang:number;subject:string;cancel:()=>void;title?:string;cancelLabel?:string}){
 const l=words(lang)
 const screen=useRef<HTMLDialogElement>(null)
 useLayoutEffect(()=>{
   const modal=screen.current!
   modal.showModal()
   return ()=>modal.close()
 },[])
 return <dialog ref={screen} className="analysis-screen" aria-labelledby="analysis-title" onCancel={e=>{e.preventDefault();cancel()}}>
   <div className="analysis-body">
     <div className="scan-art" aria-hidden="true"><Guardian/><i/></div>
     <h1 id="analysis-title">{title??l('正在分析','正在分析','分析緊','Analyzing…','A analisar…')}</h1>
     <p role="status">{subject}</p>
     <div className="scan-track" aria-hidden="true"><i/></div>
     <button onClick={cancel}>{cancelLabel??l('取消分析','取消分析','取消分析','Cancel analysis','Cancelar análise')}</button>
   </div>
 </dialog>
}
export function useCloud(lang:number,channel:string,text:string,selected:number[],image:string,done:()=>void){
 const t=translate(lang)
 const l=words(lang)
 const dialog=useRef<HTMLDialogElement>(null)
 const [ai,setAI]=useState<Answer>()
 const [draft,setDraft]=useState('')
 const cache=useRef(new Map<string,Answer>())
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const active=useRef<AbortController|null>(null)
 const picture=channel==='picture'
 const errors:Record<string,string>={
  missing:l('AI分析暫時未啟用。','AI分析暂时未启用。','AI分析暫時未啟用。','AI analysis is currently unavailable.','A análise por IA não está disponível de momento.'),
  auth:l('AI分析服務認證失敗。','AI分析服务认证失败。','AI分析服務認證失敗。','AI service authentication failed.','Falha na autenticação do serviço de IA.'),
  balance:l('AI分析服務額度不足。','AI分析服务额度不足。','AI分析服務額度不足。','AI service quota exhausted.','Quota do serviço de IA esgotada.'),
  limit:l('請求過多，請稍後再試。','请求过多，请稍后再试。','請求過多，請稍後再試。','Too many requests. Please try again shortly.','Demasiados pedidos. Tente novamente dentro de momentos.'),
  timeout:l('分析逾時，請重試。','分析超时，请重试。','分析逾時，請重試。','Analysis timed out. Please try again.','A análise expirou. Tente novamente.'),
  format:l('未取得有效分析結果，請重試。','未取得有效分析结果，请重试。','未取得有效分析結果，請重試。','Could not get a valid analysis. Please try again.','Não foi possível obter uma análise válida. Tente novamente.'),
  rejected:l('AI 無法處理此內容。','AI 无法处理此内容。','AI 無法處理此內容。','The AI could not process this content.','A IA não conseguiu processar este conteúdo.'),
  image:l('圖片格式無效，請換一張。','图片格式无效，请换一张。','圖片格式無效，請換一張。','Invalid image format. Please try another image.','Formato de imagem inválido. Escolha outra imagem.')
 }
 const alert=error&&<p role="alert">{errors[error]||l('無法完成分析，請檢查網絡和伺服器。','无法完成分析，请检查网络和服务器。','分析唔到，請檢查網絡同伺服器。','Could not complete analysis. Please check your connection and server.','Não foi possível concluir a análise. Verifique a ligação e o servidor.')}</p>
 function cancel(){
   active.current?.abort();active.current=null
   setBusy(false);setError('');dialog.current?.close()
 }
 function clear(){
   cancel();setAI(undefined);setDraft('');cache.current.clear()
 }
 function open(){
   if(ai&&ai.locale===codes[lang]){done();return}
   if(ai){void send(ai.history);return}
   setError('');dialog.current?.showModal()
 }
 function reply(value:string){
   const answer=mask(value.trim())
   if(!ai||!answer||answer.length>500||ai.history.length>=3||active.current)return
   const turn={topic:ai.followUp?.topic,question:ai.followUp?.question??l('主動補充','主动补充','自己補充','Extra detail','Detalhe adicional'),answer}
   void send([...ai.history,turn])
 }
 async function send(history:Turn[]=[]){
   if(active.current)return
   const c=new AbortController()
   dialog.current?.close()
   active.current=c;setBusy(true);setError('')
   const timer=setTimeout(()=>c.abort(),98000)
   try{
     const cacheKey=JSON.stringify([channel,text,[...selected].sort(),image,history,lang])
     const saved=cache.current.get(cacheKey)
     if(saved){
       setAI(saved);setDraft('');dialog.current?.close();done();return
     }
     let data=''
     if(picture){
       const blob=await (await fetch(image,{signal:c.signal})).blob()
       data=await new Promise<string>((resolve,reject)=>{
         const reader=new FileReader()
         reader.onload=()=>resolve(String(reader.result))
         reader.onerror=()=>reject(new Error('image'))
         reader.readAsDataURL(blob)
       })
     }
     const response=await fetch('/api/v1/analyze',{method:'POST',signal:c.signal,headers:{'Content-Type':'application/json'},
       body:JSON.stringify({channel,text:mask(text),selected,history,locale:codes[lang],image:data,consent:true})})
     const result=await response.json()
     if(!response.ok)throw new Error(result.error||'upstream')
     if(!['high','low','verify','insufficient'].includes(result.level)||!Array.isArray(result.evidence))throw new Error('format')
     if(!result.progress||progressStages(result.evidence).some((stage,i)=>result.progress[fields[i]]!==stage))throw new Error('format')
     if(active.current!==c)return
     const updated:Answer={...result,history,locale:codes[lang]}
     if(ai&&history.length){
       const prior=ai.evidence.filter(e=>e.stage==='done'||e.stage==='declined'||(result.intent!=='warning'&&ai.locale===updated.locale))
       const merged=mergeEvidence(prior,updated.evidence,history.map(turn=>turn.answer))
       updated.evidence=merged
       progressStages(merged).forEach((stage,i)=>updated.progress[fields[i]]=stage)
       const floor=riskFloor(merged,selected,updated.locale)
       if(floor&&updated.level!=='high'&&(floor.level==='high'||updated.level!=='verify'))Object.assign(updated,floor)
     }
     cache.current.set(cacheKey,updated)
     if(cache.current.size>12)cache.current.delete(cache.current.keys().next().value!)
     setAI(updated);setDraft('');dialog.current?.close();done()
   }catch(e){
     if(active.current!==c)return
     setError(c.signal.aborted?'timeout':e instanceof Error?e.message:'upstream')
     if(!ai)dialog.current?.showModal()
   }finally{
     clearTimeout(timer)
     if(active.current===c){active.current=null;setBusy(false)}
   }
 }
 const result=ai&&{
   level:ai.level,intent:ai.intent,predictions:ai.predictions,
   label:({high:'高風險',low:'暫未見明顯風險',verify:'待核實',insufficient:'資料不足'})[ai.level],
   reason:ai.reason,advice:ai.advice,followUp:ai.followUp,
   history:ai.history,locale:ai.locale,hits:ai.evidence,progress:ai.progress
 }
 const subject=ai?l('AI 正在重新評估風險','AI 正在重新评估风险','AI 正在重新評估風險','AI is re-evaluating the risk','A IA está a reavaliar o risco'):
   picture?l('AI 正在檢查截圖中的可疑線索','AI 正在检查截图中的可疑线索','AI 正在睇截圖有冇可疑線索','AI is checking the screenshot for red flags','A IA está a verificar sinais de risco na captura'):
   channel==='call'?l('AI 正在檢查來電內容','AI 正在检查来电内容','AI 正在睇來電有冇可疑之處','AI is checking the call details','A IA está a verificar os detalhes da chamada'):
   l('AI 正在檢查訊息中的可疑線索','AI 正在检查消息中的可疑线索','AI 正在睇訊息有冇可疑線索','AI is checking the message for red flags','A IA está a verificar sinais de risco na mensagem')
 const prompt=<><dialog className="consent" ref={dialog} onCancel={cancel} aria-labelledby="consent-title">
   <article>
   <h2 id="consent-title">{l('送出前確認','发送前确认','傳送前確認','Confirm before sending','Confirmar antes de enviar')}</h2>
   {offline?<p>{l('請啟動後端並使用本機網址進行 AI 分析。','请启动后端并使用本机网址进行 AI 分析。','請啟動後端並使用本機網址進行 AI 分析。','Start the backend server and open the local URL to use AI analysis.','Inicie o servidor local e aceda ao endereço local para usar a análise por IA.')}</p>:<>
   <p>{picture?l('以下是實際送至第三方 AI 的圖片，已移除原檔中繼資料。如仍有私隱內容，請取消並塗黑。','以下是实际发送给第三方 AI 的图片，已移除原文件元数据。如仍有隐私内容，请取消并涂黑。','下面係實際傳畀第三方 AI 嘅相，已移除原檔中繼資料。仲有私隱就取消再塗黑。','This is the exact image being sent to a third-party AI, with metadata stripped. If private details remain, cancel and redact them.','Esta é a imagem exata que será enviada para uma IA externa, sem metadados. Se ainda houver dados pessoais, cancele e tape-os.'):l('以下內容會送至第三方 AI 服務。自動遮蔽可能遺漏，請檢查並移除私人資料。','以下内容会发送至第三方 AI 服务。自动遮盖可能遺漏，请检查并移除私人资料。','以下內容會傳去第三方 AI 服務，請先睇清楚有冇私人資料。','The content below will be sent to a third-party AI service. Auto-redaction may miss details, so please review and remove personal data.','O conteúdo abaixo será enviado para um serviço de IA externo. A ocultação automática pode falhar; reveja e remova dados pessoais.')}</p>
   {picture?<img className="preview" src={image} alt={l('待送出圖片','待发送图片','待送出圖片','Image to be sent','Imagem a enviar')}/>:<div className="payload">{selected.map(i=>t(options[i])).join(' · ')}{selected.length>0&&<br/>}{mask(text)}</div>}
   <small>{l('本次檢查中，點選答案或送出補充文字時，本次預覽內容與問答會一併重新送出，不再逐次確認。','本次检查中，点选答案或发送补充文字时，本次预览内容与问答会一并重新发送，不再逐次确认。','今次檢查揀答案或者送出補充文字時，預覽內容同問答會一齊再傳送，唔會再問你確認。','During this check, selecting a follow-up answer or adding details will resend this preview and Q&A without asking again.','Durante esta verificação, ao escolher uma resposta ou acrescentar detalhes, este conteúdo e as perguntas serão reenviados sem nova confirmação.')}</small>
   {alert}
   <button className="primary" onClick={()=>send()}>{l('同意並分析','同意并分析','同意並分析','Agree & analyze','Concordar e analisar')}</button>
   </>}
   <button onClick={cancel}>{l('取消','取消','取消','Cancel','Cancelar')}</button>
   </article>
 </dialog>{busy&&<AnalysisScreen {...{lang,subject,cancel}}/>}</>
 return {clear,open,prompt,result,edit:cancel,thread:{reply,busy,alert,draft,setDraft}}
}
