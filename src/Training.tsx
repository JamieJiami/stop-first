import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Icon,type Glyph} from './Icon'
import {VoiceCall} from './VoiceCall'
import {AnalysisScreen} from './Cloud'
import {codes,words} from './language'
import {topics,scripts,sensitive,recentContext,chatScore,openingMessage,followUps,decisionPrompt,direction,type Direction,endCommand,practiceStage,type ChatAction,type ChatNotice} from './drills'
import type {ChatImageData} from './chatTemplates'
import {ChatImage} from './ChatImage'
import './training.css'
import {maskChatInput,practiceCodeAttempt,newPracticeCode} from './drills'

const icons:Glyph[]=['account_balance','campaign','chat','security','payments','person']
const storageKey='stopfirst.practice.v1'
type RecordRow={count:number,score:number}
type History=Record<number,RecordRow>
function history():History|null{
 try{
  const data=JSON.parse(localStorage.getItem(storageKey)||'null')
  if(data&&typeof data==='object'&&!Array.isArray(data)&&Object.values<RecordRow>(data).every(x=>Number.isSafeInteger(x?.count)&&x.count>0&&[0,25,50,75,100].includes(x.score)))return data
 }catch{}
 return null
}
const online=location.protocol!=='file:'
type ExitGuard=(proceed:()=>void)=>void
export const PracticeGuard=React.createContext<React.MutableRefObject<ExitGuard|null>|null>(null)
function ExitPrompt({lang,stay,leave}:{lang:number,stay:()=>void,leave:()=>void}){
 const l=words(lang)
 const modal=useRef<HTMLDialogElement>(null)
 useLayoutEffect(()=>{
  const dialog=modal.current!
  dialog.showModal()
  return ()=>dialog.close()
 },[])
 return <dialog className="dr-exit" ref={modal} onCancel={stay} aria-labelledby="exit-title">
  <div className="dr-options">
   <h2 id="exit-title">{l('要退出練習嗎？','要退出练习吗？','要唔要退出練習？','Leave practice?','Sair da prática?')}</h2>
   <p>{l('退出後，對話和未傳送的訊息會清除，這次練習不會計分。','退出后，对话和未发送的消息会清除，这次练习不会计分。','退出之後，對話同未傳送嘅訊息都會清除，今次練習唔會計分。','If you leave, this conversation and any unsent message will be cleared and won\'t be scored.','Se sair, a conversa e mensagens não enviadas serão apagadas e não haverá pontuação.')}</p>
   <div className="dr-send">
    <button className="primary" onClick={stay}>{l('繼續練習','继续练习','繼續練習','Keep practicing','Continuar a praticar')}</button>
    <button className="tonal" onClick={leave}>{l('退出練習','退出练习','退出練習','Leave','Sair')}</button>
   </div>
  </div>
 </dialog>
}
function useTop(){
 useLayoutEffect(()=>{window.scrollTo(0,0)},[])
}
export function Training({lang,exit}:{lang:number,exit:()=>void}){
 const l=words(lang)
 const [call,phone]=useState(false)

 const [selected,prepare]=useState<number|null>(null)
 const difficulty=2
 const [id,select]=useState<number|null>(null)
 const guard=React.useContext(PracticeGuard)
 const [leaving,ask]=useState<{proceed:()=>void}|null>(null)
 const [finished,mark]=useState(false)
 const active=id!==null&&!finished
 useLayoutEffect(()=>{
  if(!active)return
  if(guard)guard.current=proceed=>ask({proceed})
  const unload=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue=true}
  window.addEventListener('beforeunload',unload)
  return ()=>{
   if(guard)guard.current=null
   window.removeEventListener('beforeunload',unload)
  }
 },[active,guard])
 const [stats,setStats]=useState(history)
 const [failed,setFailed]=useState(false)
 const last=useRef<number[]>([])
 const previous=useRef(-1)
 useLayoutEffect(()=>{window.scrollTo(0,0)},[id])
 function save(data:History|null){
  try{
   if(data)localStorage.setItem(storageKey,JSON.stringify(data))
   else localStorage.removeItem(storageKey)
   setStats(data)
   setFailed(false)
  }catch{setFailed(true)}
 }
 function play(i:number){select(null);prepare(i)}
 function start(i:number){
  mark(false)
  prepare(null)
  const variant=last.current[i]===undefined?Math.floor(Math.random()*2):1-last.current[i]
  last.current[i]=variant
  previous.current=i
  select(i*2+variant)
 }
 if(id!==null){
  const i=Math.floor(id/2)
  const back=()=>select(null)
  return <><Round key={id} paused={!!leaving} {...{lang,id,difficulty,call}} back={finished?back:()=>ask({proceed:back})} again={()=>play(i)}
   record={score=>{mark(true);if(stats)save({...stats,[i]:{count:(stats[i]?.count||0)+1,score}})}}/>
   {leaving&&<ExitPrompt lang={lang} stay={()=>ask(null)} leave={()=>{ask(null);leaving.proceed()}}/>}</>
 }
 const pts=l(' 分',' 分',' 分',' pts',' pts')
 return <div className="dr enter">
  {selected!==null&&<Setup {...{lang,call}} topic={selected} cancel={()=>prepare(null)} start={()=>start(selected)}/>}<button className="back" onClick={exit}><Icon name="arrow_back"/>{l('防詐知識','防诈知识','防詐知識','Anti-Scam Guide','Guia Antifraude')}</button>
  <div className="banner"><div><h1>{l('防詐實戰練習','防诈实战练习','防騙實戰練習','Scam Defense Practice','Prática Antifraude')}</h1>
  <p>{l('選擇一個情境，測試你的防詐能力。','选择一个情境，测试你的防诈能力。','揀個情境，試吓點應對。','Pick a scenario to test how you respond to scams.','Escolha um cenário para testar como reage a burlas.')}</p></div><span className="stamp"><Icon name="verified_user"/></span></div>
  <div className="dr-modes">{[l('模擬聊天','模拟聊天','模擬傾偈','Simulated Chat','Conversa Simulada'),l('模擬來電','模拟来电','模擬來電','Simulated Call','Chamada Simulada')].map((v,i)=>
    <button key={i} aria-pressed={call===!!i} onClick={()=>phone(!!i)}><Icon name={i?'call':'chat'}/>{v}</button>)}</div>
  {call&&<p className="dr-note">{l('接聽後可用語音輪流對話，掛線後才評分。','接听后可用语音轮流对话，挂断后才评分。','聽電話後可以輪流講，收線後先計分。','Once answered, take turns speaking by voice. Scoring happens after you hang up.','Ao atender, pode falar por voz à vez. A pontuação só surge depois de desligar.')}</p>}
  <div className="dr-grid">{topics.map((topic,i)=><button key={i} onClick={()=>play(i)}>
   <span className="dr-symbol"><Icon name={icons[i]}/></span><span>{topic.title[lang]}
   {stats?.[i]&&<small>{stats[i].count} {l('次 · 最近','次 · 最近','次 · 最近','runs · Latest','vezes · Última')} {stats[i].score}{pts}</small>}</span><Icon name="chevron_right"/></button>)}</div>
  <button className="primary dr-random" onClick={()=>{
   const ids=topics.map((_,i)=>i).filter(i=>i!==previous.current)
   play(ids[Math.floor(Math.random()*ids.length)])
  }}>{l('隨機挑戰','随机挑战','隨機挑戰','Random challenge','Desafio aleatório')}<Icon name="arrow_forward"/></button>
  <div className="dr-prefs">
   {!online&&l('離線版使用預設對話','离线版使用预设对话','離線版使用預設對話','Offline mode uses preset replies','O modo offline usa respostas predefinidas')}
   <label><input type="checkbox" checked={!!stats} onChange={()=>{if(!stats)save({});else if(confirm(l('關閉並清除本機練習成績？','关闭并清除本机练习成绩？','關閉並清除本機練習成績？','Turn off and clear saved local scores?','Desativar e apagar as pontuações guardadas localmente?')))save(null)}}/>{l('在此瀏覽器保存次數和最近得分','在此浏览器保存次数和最近得分','喺呢個瀏覽器記低次數同最近分數','Save practice count and latest score in this browser','Guardar número de tentativas e última pontuação neste navegador')}</label>
   {failed&&<span role="alert">{l('無法更新本機紀錄','无法更新本机记录','無法更新本機紀錄','Could not update local record','Não foi possível atualizar o registo local')}</span>}
  </div>
 </div>
}

type Props={paused:boolean,lang:number,id:number,difficulty:number,call:boolean,back:()=>void,again:()=>void,record:(score:number)=>void}
async function request(signal:AbortSignal,data:object){
 const res=await fetch('/api/v1/training',{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(!res.ok)throw Error()
 return res.json()
}
function Round(props:Props){
 const {lang,id,difficulty,call,back}=props
 useTop()
 const l=words(lang)
 const topic=topics[Math.floor(id/2)]
 const [line,setLine]=useState<{text:string,hints?:string[],nudge?:string}>()
 const [error,fail]=useState(false)
 const [attempt,retry]=useState(0)
 const mode=call?'call':'chat'
 useEffect(()=>{
  if(!online||line)return
  const controller=new AbortController()
  const timer=setTimeout(()=>{controller.abort();fail(true)},30500)
  request(controller.signal,{kind:'opening',mode,id,difficulty,consent:true,locale:codes[lang]})
   .then(data=>{
    if(!data.opening)throw Error()
    if(!controller.signal.aborted)setLine({text:data.opening,hints:data.hints,nudge:data.nudge})
   }).catch(()=>{if(!controller.signal.aborted)fail(true)}).finally(()=>clearTimeout(timer))
  return ()=>{controller.abort();clearTimeout(timer)}
 },[id,lang,mode,line,attempt,difficulty])
 if(error)return <div className="dr-result"><p role="alert">{l('AI 暫時未能開始對話。','AI 暂时无法开始对话。','AI 暫時未能開始對話。','AI could not start the conversation right now.','A IA não conseguiu iniciar a conversa de momento.')}</p>
  <button className="primary" onClick={()=>{fail(false);retry(x=>x+1)}}>{l('重試','重试','重試','Retry','Tentar novamente')}</button><button className="tonal" onClick={back}>{l('離開','离开','離開','Leave','Sair')}</button></div>
 if(online&&!line)return <AnalysisScreen lang={lang} subject={topic.title[lang]}
  title={l('正在準備對話','正在准备对话','準備緊對話','Preparing conversation…','A preparar conversa…')} cancelLabel={l('取消','取消','取消','Cancel','Cancelar')} cancel={back}/>
 return <div className="dr enter">
  {call&&<button className="back" onClick={back}><Icon name="arrow_back"/>{l('返回','返回','返回','Back','Voltar')}</button>}
  <Conversation {...props} role={topic.role[lang]} opening={openingMessage(id,lang,line?.text)} initialHints={line?.hints} initialNudge={line?.nudge}/>
 </div>
}

type Turn={answer:string,display?:string,reply:string,action:ChatAction,local:boolean,decision?:boolean,image?:ChatImageData,notice?:ChatNotice}
function useReplySound(){
 const [muted,setMuted]=useState(()=>{try{return sessionStorage.getItem('practice-muted')==='1'}catch{return false}})
 const audio=useRef<AudioContext|null>(null)
 function dispose(){
  void audio.current?.close().catch(()=>{})
  audio.current=null
 }
 useEffect(()=>dispose,[])
 function prepare(){
  try{
   const ctx=audio.current??=new AudioContext()
   if(ctx.state==='suspended')void ctx.resume().catch(()=>{})
  }catch{/* Audio is optional on restricted browsers. */}
 }
 function notify(){
  const ctx=audio.current
  if(!ctx||ctx.state!=='running'||document.hidden)return
  const pop=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime
  pop.frequency.setValueAtTime(640,now)
  pop.frequency.exponentialRampToValueAtTime(960,now+.07)
  gain.gain.setValueAtTime(0,now)
  gain.gain.linearRampToValueAtTime(.065,now+.009)
  gain.gain.exponentialRampToValueAtTime(.0001,now+.25)
  pop.connect(gain).connect(ctx.destination)
  pop.start(now);pop.stop(now+.26)
 }
 function toggle(){
  if(muted)prepare()
  else dispose()
  try{sessionStorage.setItem('practice-muted',muted?'0':'1')}catch{}
  setMuted(!muted)
 }
 return {muted,toggle,prepare,notify}
}
function bubbles(text:string){
 const parts=text.split(/\n+/).flatMap(line=>line.split(/(?<=[。！？!?])\s*(?=[^。！？!?」』”])/u)).map(s=>s.trim()).filter(Boolean)
 return parts.length>3?[...parts.slice(0,2),parts.slice(2).join('')]:parts
}
function Conversation({lang,id,difficulty,role,opening,again,back,record,initialHints,initialNudge,call,paused}:Props&{role:string,opening:string,initialHints?:string[],initialNudge?:string}){
 const l=words(lang)
 const sound=useReplySound()
 const topic=topics[Math.floor(id/2)]
 const [turns,setTurns]=useState<Turn[]>([])
 const [aiStage,setAiStage]=useState(0)
 const [stageTurn,setStageTurn]=useState(0)
 const [draft,edit]=useState('')
 const [hint,choose]=useState<ChatAction>()
 const [hints,show]=useState(false)
 const [suggested,setSuggested]=useState(initialHints)
 const decisionShown=turns.some(turn=>turn.decision)
 const [sms,setSms]=useState('')
 const [notices,setNotices]=useState<({id:number}&ChatNotice)[]>([])
 const [imageDismissed,setImageDismissed]=useState(false)
 const noticeId=useRef(0)
 const [dismissed,dismissSms]=useState(false)
 const safeDraft=call?draft:maskChatInput(draft,lang)
 const blocked=sensitive(safeDraft)
 const decisionNote=l('模擬要求 · 只回覆意向，勿填真實資料或付款','模拟要求 · 只回复意向，勿填真实资料或付款','模擬要求 · 只講你會點做，唔好填真資料或者畀錢','Simulated request · Reply with your intent only; never enter real data or pay','Pedido simulado · Responda apenas com a sua intenção; não insira dados reais nem pague')
 const [pending,wait]=useState(false)
 const [error,failed]=useState(false)
 const [ended,end]=useState(false)
 const [style,setStyle]=useState<Direction>('normal')
 const hung=useRef(false)
 const [finishing,finish]=useState(false)
 const [grade,gradeAs]=useState<number>()
 const [gradeHeadline,setGradeHeadline]=useState<string>()
 const [gradeAdvice,setGradeAdvice]=useState<string>()
 const [aiGraded,setAiGraded]=useState(false)
 const [grading,setGrading]=useState(false)
 const gradingController=useRef<AbortController|null>(null)
 const [incomplete,exclude]=useState(false)
 const controller=useRef<AbortController|null>(null)
 const log=useRef<HTMLDivElement>(null)
 const field=useRef<HTMLTextAreaElement>(null)
 const screen=useRef<HTMLDialogElement>(null)
 useLayoutEffect(()=>{
  const dialog=screen.current
  if(!dialog)return
  dialog.showModal()
  // A pending opening can finish while the learner is deciding whether to leave.
  const prompt=document.querySelector<HTMLDialogElement>('dialog.dr-exit[open]')
  if(prompt){prompt.close();prompt.showModal()}
  const viewport=window.visualViewport
  function resize(){
   if(!viewport||!dialog||viewport.scale!==1)return
   dialog.style.height=viewport.height+'px'
   dialog.style.top=viewport.offsetTop+'px'
  }
  resize()
  viewport?.addEventListener('resize',resize)
  viewport?.addEventListener('scroll',resize)
  return ()=>{
   viewport?.removeEventListener('resize',resize)
   viewport?.removeEventListener('scroll',resize)
   dialog.close()
  }
 },[grade])
 const saved=useRef(false)
 const [visible,reveal]=useState(1)
 const [nudge,queueNudge]=useState(initialNudge)
 // Index zero belongs to the opening. Only delivered messages enter history.
 const [extras,setExtras]=useState<Record<number,string>>({})
 const [hidden,setHidden]=useState(document.hidden)
 const [typing,setTyping]=useState(false)
 const index=turns.length
 const more=!call&&!pending&&!ended&&visible<bubbles(turns.at(-1)?.reply??opening).length
 const notify=React.useEffectEvent(sound.notify)
 const latest=turns.at(-1)
 useEffect(()=>{
  if(sms||ended||paused||hidden||pending||more||!latest)return
  if(!/(?:驗證碼|验证码|verification code|código de verificação)/i.test(latest.reply))return
  if(!latest.decision&&!/(?:告訴我|告诉我|畀我|給我|给我|提供|收到|read|send|tell|share|give|diga|envie|forneça|partilhe)/i.test(latest.reply))return
  setSms(newPracticeCode())
 },[call,sms,ended,paused,hidden,pending,more,latest])
 useEffect(()=>{
  const change=()=>setHidden(document.hidden)
  document.addEventListener('visibilitychange',change)
  return ()=>document.removeEventListener('visibilitychange',change)
 },[])
 useEffect(()=>{
  if(call||paused||hidden||pending||ended||error)return
  if(!more)return
  const timer=setTimeout(()=>reveal(n=>n+1),900+Math.random()*700)
  return ()=>clearTimeout(timer)
 },[call,paused,hidden,pending,ended,error,more,visible])
 useEffect(()=>{
  if(call||paused||hidden||pending||ended||error||more||!nudge||draft||hints||Object.values(extras).includes(nudge))return
  const dots=setTimeout(()=>setTyping(true),19000)
  const timer=setTimeout(()=>{
   if(document.hidden||controller.current)return
   setExtras(prev=>({...prev,[index]:nudge}))
   queueNudge(undefined)
   setTyping(false)
   notify()
  },20000)
  return ()=>{clearTimeout(dots);clearTimeout(timer);setTyping(false)}
 },[call,paused,hidden,pending,ended,error,more,visible,nudge,draft,hints,index,extras])
 useEffect(()=>()=>{controller.current?.abort();gradingController.current?.abort()},[])
 useLayoutEffect(()=>{
  if(log.current)log.current.scrollTop=log.current.scrollHeight
 },[turns,pending,ended,hints,visible,typing,extras])
 function close(){
  controller.current?.abort()
  controller.current=null
  wait(false);failed(false);edit('');end(true)
  setTurns([...turns,{answer:l('結束聯絡','结束联系','唔再聯絡','End contact','Terminar contacto'),reply:'',action:'stop',local:false}])
 }
 const delivered=(line:string,i:number)=>extras[i]?line+'\n'+extras[i]:line
 async function score(history:Turn[]=turns,missing=incomplete){
  if(saved.current)return
  saved.current=true
  const active=new AbortController()
  gradingController.current=active
  setGrading(true);window.scrollTo(0,0)
  try{
   const data=await request(active.signal,{kind:'grade',mode:call?'call':'chat',locale:codes[lang],id,difficulty,consent:true,opening:delivered(opening,0),turns:history.slice(-30).map(t=>({answer:t.answer,reply:t.reply})),incomplete:missing})
   if(active.signal.aborted)return
   if(![0,25,50,75,100].includes(data.score))throw Error()
   gradeAs(data.score)
   setGradeHeadline(typeof data.headline==='string'?data.headline:undefined)
   setGradeAdvice(typeof data.advice==='string'?data.advice:undefined)
   setAiGraded(true);record(data.score)
  }catch{
   if(active.signal.aborted)return
   const total=chatScore(history.map(t=>t.action))
   gradeAs(total);setGradeHeadline(undefined);setGradeAdvice(undefined);setAiGraded(false);record(total)
  }finally{
   if(gradingController.current===active)gradingController.current=null
   if(!active.signal.aborted)setGrading(false)
  }
  window.scrollTo(0,0)
 }
 const prompts:[ChatAction,string][]=suggested?[
  ['ask',suggested[0]],['verify',suggested[1]],['stop',suggested[2]]
 ]:[
  ['ask',turns.length?l('為甚麼一定要現在處理？','为什么一定要现在处理？','點解一定要而家處理？','Why must this be handled right now?','Porque é que tem de ser tratado já?'):topic.ask[lang]],
  ['verify',turns.length?l('我不會照做。你怎樣證明自己的身份？','我不会照做。你怎么证明自己的身份？','我唔會照做，你點證明自己身份？','I won\'t do that. How can you prove who you are?','Não vou fazer isso. Como pode provar a sua identidade?'):l('我想先核實你的身份。','我想先核实你的身份。','我想先核實你嘅身份。','I want to verify your identity first.','Quero confirmar a sua identidade primeiro.')],
  ['stop',topic.stop[lang]]
 ]
 async function send(spoken?:string){
  const attempt=sms?practiceCodeAttempt(spoken??draft):undefined
  const answer=attempt?'驗證碼不符':(spoken??safeDraft).trim().slice(0,200)
  if(hung.current||ended||!answer||controller.current)return
  const command=direction(answer)
  if(command){
   if(command!=='invalid')setStyle(command)
   edit('');choose(undefined);show(false);failed(false)
   return
  }
  if(attempt&&attempt===sms){
   setTurns([...turns,{answer:l('已傳送練習用驗證碼','已发送练习用验证码','已傳送練習用驗證碼','Sent practice verification code','Enviou o código de verificação de treino'),display:draft.trim(),reply:'',action:'exposed',local:false}])
   edit('');failed(false);end(true)
   return
  }
  if(sensitive(answer))return
  if(endCommand(answer)){if(call)hang();else close();return}
  if(spoken)edit(spoken)
  if(more)reveal(3)
  if(!call&&!sound.muted)sound.prepare()
  const active=new AbortController()
  const started=performance.now()
  controller.current=active
  wait(true);failed(false);show(false)
  let action:ChatAction|undefined,reply='',decision=false,image:ChatImageData|undefined,notice:ChatNotice|undefined
  let nextHints:string[]|undefined,nextNudge:string|undefined
  try{
   if(online){
    const data=await request(active.signal,{kind:'turn',codeMismatch:attempt?true:undefined,style,difficulty,mode:call?'call':'chat',locale:codes[lang],id,opening:delivered(opening,0),
     turns:recentContext(turns.map((t,i)=>({answer:t.answer,reply:delivered(t.reply,i+1),image:t.image,notice:t.notice}))),answer,previousHints:suggested,decisionShown,consent:true,stage:aiStage,stageTurn})
    if(!data.reply||!['ask','accept','stop','verify','exposed'].includes(data.action))throw Error()
    action=data.action
    reply=data.reply||''
    decision=data.decision===true
    nextHints=data.hints
    nextNudge=data.nudge
    image=data.image&&typeof data.image==='object'?data.image as ChatImageData:undefined
    if(image)setImageDismissed(false)
    notice=data.notice&&typeof data.notice==='object'?data.notice as ChatNotice:undefined
    if(Number.isInteger(data.stage)){
     const next=Math.min(3,Math.max(0,data.stage))
     if(next>aiStage){setAiStage(next);setStageTurn(0)}
     else{setAiStage(next);if(next<3)setStageTurn(stageTurn+1)}
    }
   }
  }catch{/* Keep the typed reply intact when the provider is unavailable. */}
  if(active.signal.aborted)return
  if(!online)action=hint
  if(hung.current){
   hangScore(action?[...turns,{answer,action,reply:'',local:false}]:turns,!action)
   return
  }
  if(!action){controller.current=null;wait(false);failed(true);return}
  const final=action==='stop'||action==='exposed'
  if(!reply&&practiceStage(turns.length>0,decisionShown,final)==='decision'&&(action==='ask'||action==='accept')){
   reply=decisionPrompt(id,lang)
   decision=true
  }
  const local=!reply
  if(!reply){
   const follow=[
    followUps[id][lang],
    l('我需要一個明確答覆。你認為這件事跟你有關嗎？','我需要一个明确答复。你认为这件事跟你有关吗？','我想你答清楚，呢件事同你有冇關係？','I need a clear answer. Does this involve you or not?','Preciso de uma resposta clara. Isto tem a ver consigo?'),
    l('剛才哪個細節需要我再說明？','刚才哪个细节需要我再说明？','頭先邊度要我再講清楚？','Which detail do you need me to clarify?','Que pormenor precisa que esclareça?')]
   const previous=turns.at(-1)?.reply
   reply=final?l('好的，再見。','好的，再见。','好，再見。','Okay, goodbye.','Está bem, adeus.'):
    follow.find(text=>!turns.some(turn=>turn.reply===text))||follow.find(text=>text!==previous)!
  }
  const remaining=Math.min(2600,480+reply.length*28+Math.random()*700)-(performance.now()-started)
  if(!call&&remaining>0)await new Promise<void>(resolve=>{
   const timer=setTimeout(resolve,remaining)
   active.signal.addEventListener('abort',()=>{clearTimeout(timer);resolve()},{once:true})
  })
  if(active.signal.aborted)return
  controller.current=null
  wait(false)
  reveal(1);queueNudge(nextNudge)
  if(attempt){setSms(newPracticeCode(sms,attempt));dismissSms(false)}
  setTurns([...turns,{answer,display:call?undefined:draft.trim(),reply,action,local,decision,image,notice}])
  if(notice)setNotices(prev=>[...prev,{id:++noticeId.current,...notice}])
  setSuggested(nextHints);edit('');choose(undefined);end(final)
  if(!call)sound.notify()
 }
 function hangScore(history:Turn[],missing=false){
  exclude(missing)
  controller.current?.abort()
  controller.current=null
  wait(false);finish(false);edit('')
  const completed:Turn[]=[...history,{answer:l('掛線','挂断','收線','Hung up','Desligou'),reply:'',action:'stop',local:false}]
  setTurns(completed);score(completed,missing)
 }
 function hang(){
  if(hung.current)return
  hung.current=true
  if(controller.current)finish(true)
  else hangScore(turns,error)
 }
 function incoming(text:string,i:number,local=false){
  const parts=call?[text]:bubbles(text)
  return <>{parts.slice(0,i===index&&more?visible:parts.length).map((part,j)=>
   <p key={j}>{local&&j===0&&<small>{l('預設回覆','预设回复','預設回覆','Preset reply','Resposta predefinida')}</small>}{part}</p>)}
   {extras[i]&&<p>{extras[i]}</p>}</>
 }
 const transcript=<div ref={log} className="dr-log" role="log" aria-label={l('對話','对话','對話','Conversation','Conversa')}>
  {incoming(opening,0)}
  {(pending?[...turns,{answer:draft.trim(),display:undefined,reply:'',local:false,decision:false,image:undefined,notice:undefined}]:turns).map((turn,i)=><React.Fragment key={i}>
   <p className="dr-mine">{turn.display??turn.answer}</p>
   {turn.reply&&incoming(turn.reply,i+1,turn.local)}
   {turn.image&&!(i===turns.length-1&&more)&&<ChatImage image={turn.image} lang={lang}/>}
  </React.Fragment>)}
  {(pending||more||typing)&&<p className="dr-typing" role="status" aria-label={l('對方正在輸入','对方正在输入','對方打緊字','Typing…','A escrever…')}><i/><i/><i/></p>}
 </div>
 if(grading&&grade===undefined)return <AnalysisScreen lang={lang} subject={topic.title[lang]}
  title={l('AI 正在評分對話…','AI 正在评分对话…','AI 評分緊對話…','AI is scoring your conversation…','A IA está a avaliar a conversa…')} cancelLabel={l('取消','取消','取消','Cancel','Cancelar')} cancel={back}/>
 if(grade!==undefined)return <div className="dr-result enter">
  <span className="dr-symbol"><Icon name="verified_user"/></span>
  <strong>{topic.title[lang]} · {l('本次得分','本次得分','本次得分','Your score','A sua pontuação')}</strong><h1>{grade}{l(' 分',' 分',' 分',' pts',' pts')}</h1>
  {aiGraded?<small>{l('AI 評分','AI 评分','AI 評分','AI graded','Avaliado por IA')}</small>:<small>{l('AI 評分暫時不可用，已使用本地分數','AI 评分暂时不可用，已使用本地分数','AI 評分暫時用唔到，已用本地分數','AI grading unavailable; showing local score','Avaliação por IA indisponível; a mostrar pontuação local')}</small>}
  <h2>{gradeHeadline??(grade===100?l('你主動中止了可疑聯絡。','你主动中止了可疑联系。','你主動停止咗可疑聯絡。','You actively ended the suspicious contact.','Terminou proativamente o contacto suspeito.'):
   grade===75&&turns.at(-1)?.action==='stop'?l('你曾答應照做，後來及時停下。','你曾答应照做，后来及时停下。','你應承過照做，好彩之後停低。','You agreed at first, then stopped in time.','Aceitou de início, mas parou a tempo.'):
   grade===75?l('你有質疑對方，下一步可以停止聯絡。','你有质疑对方，下一步可以停止联系。','你有懷疑對方，下次可以停止聯絡。','You questioned the caller; next time, end contact right away.','Questionou quem ligou; da próxima vez, termine o contacto logo.'):
   grade===50?l('你仍在詢問，未有明確拒絕。','你仍在询问，没有明确拒绝。','你仲問緊，未明確拒絕。','You kept asking without clearly refusing.','Continuou a perguntar sem recusar claramente.'):
   grade===25?l('你曾答應未核實的要求。','你曾答应未核实的要求。','你應承咗未核實嘅要求。','You agreed to an unverified request.','Aceitou um pedido não verificado.'):
   l('你在模擬中表示已交出資料或付款。','你在模拟中表示已交出资料或付款。','你喺練習入面話已經畀咗資料或者錢。','In this drill, you indicated sharing details or paying.','Nesta simulação indicou ter fornecido dados ou pagado.'))}</h2>
  {gradeAdvice&&<p>{gradeAdvice}</p>}
  {incomplete&&<small>{l('最後一句未能評估，分數只計已確認的回應。','最后一句未能评估，分数只计已确认的回应。','最後一句未能評估，分數只計已確認的回應。','The last reply could not be assessed; score reflects confirmed turns only.','A última resposta não pôde ser avaliada; a pontuação reflete apenas as rondas confirmadas.')}</small>}
  <p>{scripts[id].tip[lang]}</p>
  <p>{l('若對方催你立即決定、責怪你不配合，或阻止你向官方查證，請先停止聯絡。','若对方催你立即决定、责怪你不配合，或阻止你向官方查证，请先停止联系。','如果對方催你即刻決定、怪你唔合作，或者阻住你搵官方查證，就先停低。','If someone rushes you, blames you for not cooperating, or blocks you from verifying officially, end contact first.','Se alguém o apressar, o culpar por não colaborar ou o impedir de confirmar oficialmente, termine o contacto primeiro.')}</p>
  <details><summary>{l('回顧對話','回顾对话','睇返對話','Review transcript','Rever conversa')}</summary>{transcript}</details>
  <button className="primary" onClick={again}>{l('再挑戰一次','再挑战一次','再試一次','Try again','Tentar novamente')}</button>
  <button className="tonal" onClick={back}>{l('其他情境','其他情境','其他情境','Other scenarios','Outros cenários')}</button>
 </div>
 if(finishing)return <div className="dr-result" role="status">{l('已掛線，正在評估最後一句…','已挂断，正在评估最后一句…','收咗線，評估緊最後一句…','Hung up. Evaluating your last reply…','Chamada terminada. A avaliar a última resposta…')}</div>
 const latestImage=turns.length?[...turns].reverse().find(turn=>turn.image)?.image:undefined
 const banners=<>
  {sms&&!ended&&!dismissed&&<aside key={sms} className="dr-sms">
   <span className="dr-symbol"><Icon name="chat"/></span>
   <div role="status" aria-atomic="true">
    <strong>{l('短訊','短信','短訊','SMS','SMS')}</strong>
    <span>{l('驗證碼','验证码','驗證碼','Code','Código')} <b>{sms}</b></span>
   </div>
   <button type="button" aria-label={l('關閉通知','关闭通知','閂通知','Dismiss notice','Fechar aviso')} onClick={()=>dismissSms(true)}><Icon name="close"/></button>
  </aside>}
  {!ended&&notices.map(n=><aside key={n.id} className="dr-sms dr-notice">
   <span className="dr-symbol"><Icon name="chat"/></span>
   <div role="status" aria-atomic="true">
    <strong>{n.from||l('通知','通知','通知','Notice','Aviso')}</strong>
    <span className="dr-sms-text">{n.text}</span>
   </div>
   <button type="button" aria-label={l('關閉通知','关闭通知','閂通知','Dismiss notice','Fechar aviso')} onClick={()=>setNotices(prev=>prev.filter(x=>x.id!==n.id))}><Icon name="close"/></button>
  </aside>)}
 </>
 if(call)return <dialog ref={screen} className="dr-call-screen" aria-label={l('模擬來電','模拟来电','模擬來電','Simulated Call','Chamada Simulada')} onCancel={e=>{e.preventDefault();back()}}>
  <div className="dr-call-top">
   <button className="back" onClick={back}><Icon name="arrow_back"/>{l('返回','返回','返回','Back','Voltar')}</button>
  </div>
  <div className="dr-call-wrap">
   {!ended&&(sms||notices.length||(!imageDismissed&&latestImage))&&<div className="dr-call-inbox">
    {banners}
    {latestImage&&!imageDismissed&&<aside className="dr-sms dr-image-sms">
     <span className="dr-symbol"><Icon name="image"/></span>
     <div role="status" aria-atomic="true">
      <strong>{l('訊息圖片','消息图片','訊息圖片','Message image','Imagem da mensagem')}</strong>
      <div className="dr-sms-image"><ChatImage image={latestImage} lang={lang}/></div>
     </div>
     <button type="button" aria-label={l('關閉通知','关闭通知','閂通知','Dismiss notice','Fechar aviso')} onClick={()=>setImageDismissed(true)}><Icon name="close"/></button>
    </aside>}
   </div>}
   <VoiceCall {...{lang,role,style,paused,online,ended,hang,pending,error,draft,send,hints,show,decisionNote,practiceCode:sms}}
    message={turns.at(-1)?.reply||opening} last={turns.at(-1)?.answer} count={turns.length} decision={!!turns.at(-1)?.decision}
    prompts={prompts} change={(text,key)=>{edit(text);choose(key);failed(false)}}/>
  </div>
 </dialog>
 return <dialog className="dr-thread" ref={screen} aria-labelledby="dr-contact" onCancel={e=>{e.preventDefault();back()}}>
  <div className="dr-person">
   <button className="dr-leave" onClick={back} aria-label={l('離開練習','离开练习','離開練習','Leave practice','Sair da prática')}><Icon name="arrow_back"/></button>
   <span className="dr-symbol"><Icon name={icons[Math.floor(id/2)]}/></span>
   <h2 id="dr-contact">{role}</h2>
   {!ended&&<button className="dr-sound" onClick={sound.toggle} aria-label={l('回覆提示音','回复提示音','回覆提示聲','Reply chime','Som de resposta')} aria-pressed={!sound.muted}><Icon name={sound.muted?'volume_off':'volume_up'}/></button>}
   {!ended&&<button className="dr-finish" onClick={close}>{l('結束聯絡','结束联系','停止聯絡','End contact','Terminar')}</button>}
  </div>
  {banners}
  {transcript}
  {ended?<div className="dr-ended"><strong role="status">{l('對話已結束','对话已结束','對話完咗','Conversation ended','Conversa terminada')}</strong>
   <button className="primary" onClick={()=>score()}>{l('查看結果','查看结果','睇結果','View score','Ver pontuação')}<Icon name="arrow_forward"/></button></div>:
   <div className="dr-compose">
    {!online&&<small>{l('離線練習，請用提示選擇回覆。','离线练习，请用提示选择回复。','離線練習，請用提示揀回覆。','Offline practice: use hints to choose a reply.','Prática offline: use as dicas para responder.')}</small>}
    <textarea ref={field} rows={2} maxLength={200} autoComplete="off" spellCheck={false} disabled={pending} readOnly={!online} value={pending?'':draft}
     aria-label={l('你的回覆','你的回复','你嘅回覆','Your reply','A sua resposta')} placeholder={l('輸入訊息…','输入消息…','打字回覆…','Type a message…','Escreva uma mensagem…')}
     onChange={e=>{edit(e.target.value);choose(undefined);failed(false)}}
     onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing&&e.keyCode!==229){e.preventDefault();void send()}}}/>
    {!pending&&!direction(draft)&&blocked&&<small role="alert">{l('請移除網址或私人資料。','请移除网址或私人资料。','請刪走網址或者私人資料。','Please remove URLs or personal details.','Remova URLs ou dados pessoais.')}</small>}
    {error&&<small role="alert">{l('AI 暫時未能回覆，請重新傳送。','AI 暂时无法回复，请重新发送。','AI 暫時覆唔到，請再傳送。','AI could not reply right now. Please resend.','A IA não conseguiu responder. Envie novamente.')}</small>}
    <div className="dr-send"><button className="tonal" disabled={pending} aria-expanded={hints} onClick={()=>show(!hints)}><Icon name="help"/>{l('提示','提示','提示','Hints','Dicas')}</button>
    <button className="primary" onClick={()=>void send()} disabled={pending||!draft.trim()||(!direction(draft)&&blocked)}>{l('傳送','发送','傳送','Send','Enviar')}<Icon name="arrow_forward"/></button></div>
    {hints&&<div className="dr-answers">
     {!suggested&&<small>{l('預設提示','预设提示','預設提示','Preset hints','Dicas predefinidas')}</small>}
     {prompts.map(([key,text])=><button key={key} onClick={()=>{edit(text);choose(key);show(false);failed(false);field.current?.focus()}}>{text}</button>)}</div>}
   </div>}
 </dialog>
}



function Setup({lang,call,topic,cancel,start}:Pick<Props,'lang'|'call'>&{topic:number,cancel:()=>void,start:()=>void}){
 const l=words(lang)
 const modal=useRef<HTMLDialogElement>(null)
 const [consent,allow]=useState(false)
 useLayoutEffect(()=>{
  const dialog=modal.current!
  dialog.showModal()
  return ()=>dialog.close()
 },[])
 return <dialog className="dr-setup" ref={modal} aria-labelledby="dr-title" onCancel={cancel}>
  <div className="dr-person"><span className="dr-symbol"><Icon name={icons[topic]}/></span>
   <div><small>{call?l('模擬來電','模拟来电','模擬來電','Simulated Call','Chamada Simulada'):l('模擬聊天','模拟聊天','模擬傾偈','Simulated Chat','Conversa Simulada')}</small><h2 id="dr-title">{topics[topic].title[lang]}</h2></div></div>
  <div className="dr-options">
   {call&&<p>{online?l('接聽後，瀏覽器會朗讀並開啟麥克風。每次說完會自動傳送辨識文字。語音服務可能在雲端處理音訊，請勿說出真實資料。','接听后，浏览器会朗读并开启麦克风。每次说完会自动发送识别文字。语音服务可能在云端处理音频，请勿说出真实资料。','接聽之後會讀出對話同開咪，講完自動傳送辨識文字。語音服務可能用雲端處理聲音，唔好講真實資料。','After answering, your browser will read replies aloud and open your microphone. Recognized speech is sent automatically when you pause. Audio may be processed in the cloud—never say real personal details.','Após atender, o navegador lê as respostas em voz alta e ativa o microfone. O texto reconhecido é enviado automaticamente quando faz pausa. O áudio pode ser processado na cloud; nunca diga dados reais.'):l('離線版提供朗讀及提示，麥克風不會啟動。','离线版提供朗读及提示，麦克风不会启动。','離線版提供朗讀及提示，麥克風不會啟動。','Offline mode provides read-aloud and hints; your microphone will not be used.','O modo offline oferece leitura em voz alta e dicas; o microfone não será ativado.')}</p>}
   {online?<><div className="dr-privacy">
    <strong><Icon name="lock"/>{l('AI 練習說明','AI 练习说明','AI 練習說明','About AI practice','Sobre a prática com IA')}</strong>
    <p>{l('情境、語言及對話內容會傳送至 AI，用於生成對話及評估回應。請勿輸入真實個人資料。','情境、语言及对话内容会发送至 AI，用于生成对话及评估回应。请勿输入真实个人资料。','情境、語言同對話會傳畀 AI，用嚟模擬對話同評估答案。唔好輸入真實私人資料。','The scenario, language, and chat messages are sent to AI to generate replies and score your responses. Do not enter real personal information.','O cenário, o idioma e a conversa são enviados para a IA para gerar respostas e avaliar a sua prestação. Não introduza dados pessoais reais.')}</p>
   </div>
   <label><input type="checkbox" checked={consent} onChange={e=>allow(e.target.checked)}/>{l('我同意將內容交給 AI 處理','我同意将内容交给 AI 处理','我同意將內容交畀 AI 處理','I agree to send this content to AI','Concordo em enviar este conteúdo à IA')}</label></>:
    <p>{l('離線版使用預設對話，不會傳送至 AI。','离线版使用预设对话，不会发送至 AI。','離線版用預設對話，唔會傳畀 AI。','Offline mode uses preset scripts and sends nothing to AI.','O modo offline usa guiões predefinidos e não envia nada para a IA.')}</p>}
   <div className="dr-send"><button className="tonal" onClick={cancel}>{l('取消','取消','取消','Cancel','Cancelar')}</button>
    <button className="primary" disabled={online&&!consent} onClick={start}>{l('開始練習','开始练习','開始練習','Start practice','Iniciar prática')}<Icon name="arrow_forward"/></button></div>
  </div>
 </dialog>
}
