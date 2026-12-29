import {nextRingtone,startRingtone} from './ringtone'
import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Icon} from './Icon'
import {direction,sensitive,practiceCodeAttempt,type Direction,type ChatAction} from './drills'
import {words} from './language'

interface Recognizer {
 lang:string
 continuous:boolean
 interimResults:boolean
 onresult:(event:{results:ArrayLike<{isFinal:boolean;0:{transcript:string}}>})=>void
 onerror:(event:{error:string})=>void
 onend:()=>void
 onstart:()=>void
 start():void
 abort():void
}
type Recognition=new()=>Recognizer
const browser=window as Window & {SpeechRecognition?:Recognition,webkitSpeechRecognition?:Recognition}
const Recognition=browser.SpeechRecognition||browser.webkitSpeechRecognition
type Phase='idle'|'speaking'|'ready'|'listening'|'blocked'|'unavailable'|'silent'|'private'|'failed'
type CallProps={
 lang:number;style:Direction;role:string;message:string;last?:string;count:number;decision:boolean;decisionNote:string
 online:boolean;paused:boolean;ended:boolean;pending:boolean;error:boolean;draft:string;hints:boolean
 hang:()=>void;send:(text?:string)=>Promise<void>;show:(visible:boolean)=>void
 prompts:[ChatAction,string][];change:(value:string,action?:ChatAction)=>void;practiceCode?:string
}

export function VoiceCall(props:CallProps){
 const {lang,role,message,last,count,online,paused,ended,pending,error,draft,hints,hang,send,show,prompts,change,practiceCode}=props
 const l=words(lang)
 const [picked,pick]=useState(false)
 const [typing,keyboard]=useState(false)
 const [phase,setPhase]=useState<Phase>('idle')
 const [muted,mute]=useState(false)
 const [seconds,tick]=useState(0)
 const [hidden,hide]=useState(document.hidden)
 const [partial,preview]=useState('')
 const [ttsError,noVoice]=useState(false)
 const latest=useRef(props)
 const auto=useRef(true)
 const stopAudio=useRef<()=>void>(()=>{})
 const spoken=useRef(-1)
 const ringtone=useRef<ReturnType<typeof nextRingtone>|null>(null)
 const suspended=paused||hidden

 useEffect(()=>{
  if(picked||ended||suspended)return
  try{return startRingtone(ringtone.current??=nextRingtone())}catch{/* Calls still work when audio is unavailable. */}
 },[picked,ended,suspended])
 useLayoutEffect(()=>{latest.current=props})
 useEffect(()=>{
  if(!picked)return
  const start=Date.now()
  const timer=setInterval(()=>tick(Math.floor((Date.now()-start)/1000)),1000)
  return ()=>clearInterval(timer)
 },[picked])
 function halt(){
  stopAudio.current()
  setPhase('idle');preview('')
 }
 useLayoutEffect(()=>{
  function pause(){
   halt();auto.current=false;mute(true)
  }
  function visibility(){
   hide(document.hidden)
   if(document.hidden)pause()
  }
  document.addEventListener('visibilitychange',visibility)
  window.addEventListener('pagehide',pause)
  return ()=>{
   stopAudio.current()
   document.removeEventListener('visibilitychange',visibility)
   window.removeEventListener('pagehide',pause)
  }
 },[])
 useLayoutEffect(()=>{
  if(paused&&picked){halt();auto.current=false;mute(true)}
 },[paused,picked])

 const bcp=['zh-TW','zh-CN','zh-HK','en-US','pt-PT'][lang]||'zh-TW'

 function listen(){
  halt()
  if(!online||!auto.current||latest.current.ended||latest.current.pending||latest.current.paused||document.hidden)return
  if(!Recognition){setPhase('unavailable');keyboard(true);return}
  let recognizer:Recognizer
  try{recognizer=new Recognition()}catch{setPhase('unavailable');keyboard(true);return}
  let live=true,answer=''
  const release=()=>{
   if(!live)return
   live=false
   clearTimeout(timer)
   stopAudio.current=()=>{}
   try{recognizer.abort()}catch{}
  }
  const timer=setTimeout(()=>{release();setPhase('silent');preview('')},22000)
  stopAudio.current=release
  recognizer.lang=bcp
  recognizer.continuous=false
  recognizer.interimResults=true
  setPhase('ready')
  recognizer.onstart=()=>{if(live)setPhase('listening')}
  recognizer.onresult=e=>{
   if(!live)return
   const parts=Array.from(e.results)
   const text=parts.map(item=>item[0].transcript).join('').trim()
   if(text.length>200||(sensitive(text)&&!(latest.current.practiceCode&&practiceCodeAttempt(text)))){
    release();preview('');setPhase('private');return
   }
   preview(text)
   answer=parts.filter(item=>item.isFinal).map(item=>item[0].transcript).join('').trim()
  }
  recognizer.onerror=e=>{
   if(!live)return
   release();preview('')
   if(e.error==='no-speech'){setPhase('silent');return}
   setPhase(['not-allowed','service-not-allowed'].includes(e.error)?'blocked':'unavailable')
   keyboard(true)
  }
  recognizer.onend=()=>{
   if(!live)return
   live=false;clearTimeout(timer);stopAudio.current=()=>{}
   preview('')
   if(!answer){setPhase('silent');return}
   if((sensitive(answer)&&!(latest.current.practiceCode&&practiceCodeAttempt(answer)))||answer.length>200){setPhase('private');return}
   setPhase('idle')
   if(!document.hidden&&!latest.current.paused&&auto.current)void latest.current.send(answer)
  }
  try{recognizer.start()}catch{release();setPhase('unavailable');keyboard(true)}
 }
 function speak(){
  halt()
  if(document.hidden||latest.current.paused||pending)return
  let live=true
  let delay:number|undefined
  noVoice(false)
  setPhase('speaking')
  const timer=window.setTimeout(()=>finish(true),40000)
  function cancel(){
   const playing=live
   live=false
   clearTimeout(timer);clearTimeout(delay)
   if(playing)window.speechSynthesis?.cancel()
  }
  stopAudio.current=cancel
  function finish(failed=false){
   if(!live)return
   live=false;clearTimeout(timer)
   if(failed){window.speechSynthesis?.cancel();noVoice(true)}
   setPhase('idle')
   // Allow loudspeaker audio to decay before opening the microphone.
   if(!failed&&online&&auto.current&&!latest.current.ended)delay=window.setTimeout(listen,420)
  }
  try{
   const engine=window.speechSynthesis
   const voices=engine.getVoices()
   const languages=lang===4?[/^pt[-_]PT/i,/^pt/i]:lang===3?[/^en[-_](GB|US|AU|SG)/i,/^en/i]:lang===2?[/^(yue|zh[-_]HK)/i]:lang===1?[/^zh[-_]CN/i,/^zh[-_]TW/i]:[/^zh[-_]TW/i,/^zh[-_]CN/i]
   const quality=/natural|neural|premium|enhanced|高質|自然/i
   const pick=(rule:RegExp)=>{
    const matches=voices.filter(v=>rule.test(v.lang))
    return matches.find(v=>v.localService&&quality.test(v.name))||matches.find(v=>v.localService)||matches.find(v=>quality.test(v.name))||matches[0]
   }
   const voice=languages.map(pick).find(Boolean)
   if(voices.length&&!voice){finish(true);return}
   const utterance=new SpeechSynthesisUtterance(message)
   if(voice)utterance.voice=voice
   utterance.lang=voice?.lang||bcp
   utterance.rate=props.style==='slow' ? 1.05 : props.style==='brisk' ? 1.28 : 1.18
   utterance.pitch=1
   utterance.volume=1
   utterance.onend=()=>finish()
   utterance.onerror=()=>finish(true)
   engine.speak(utterance)
  }catch{finish(true)}
 }
 useLayoutEffect(()=>{
  if(!picked||pending||error||suspended||spoken.current===count)return
  spoken.current=count
  speak()
 },[picked,count,pending,error,suspended])
 function microphone(){
  if(phase==='listening'||phase==='ready'){
   halt();auto.current=false;mute(true);return
  }
  auto.current=true;mute(false);keyboard(false);show(false);change('');listen()
 }
 function typeInstead(){
  halt();auto.current=false;mute(true);keyboard(true)
 }
 const fmt=(n:number)=>String(n).padStart(2,'0')
 const listening=phase==='listening'||phase==='ready'
 const statuses:Record<Phase,string>={
  idle:muted?l('麥克風已關閉','麦克风已关闭','已經閂咪','Microphone muted','Microfone desligado'):l('通話中','通话中','通話中','In call','Em chamada'),
  speaking:l('對方正在說話','对方正在说话','對方講緊嘢','Caller is speaking','A outra parte está a falar'),
  ready:l('正在啟動麥克風…','正在启动麦克风…','開咪中…','Starting microphone…','A iniciar microfone…'),
  listening:l('正在聆聽，請說話','正在聆听，请说话','聽緊，你可以講嘢','Listening… speak now','A ouvir… pode falar'),
  silent:l('沒有聽清楚，按「說話」重試','没有听清楚，按「说话」重试','聽唔清楚，撳「講嘢」再試','Didn\'t catch that. Tap "Speak" to try again.','Não ouvi bem. Prima «Falar» para tentar novamente.'),
  blocked:l('未獲麥克風權限，可改用文字。','未获麦克风权限，可改用文字。','未有咪高峰權限，可以打字。','Microphone permission denied. You can type instead.','Sem permissão de microfone. Pode escrever em alternativa.'),
  unavailable:l('語音辨識暫不可用，可改用文字。','语音识别暂不可用，可改用文字。','語音辨識用唔到，可以打字。','Speech recognition unavailable. You can type instead.','Reconhecimento de voz indisponível. Pode escrever em alternativa.'),
  private:l('未送出。請簡短回答，勿說出數字或私人資料。','未发送。请简短回答，勿说出数字或私人资料。','未傳送。請簡短答，唔好講數字或者私人資料。','Not sent. Keep it brief and avoid numbers or personal details.','Não enviado. Responda de forma breve e evite números ou dados pessoais.'),
  failed:l('請重試','请重试','請重試','Please try again','Tente novamente')
 }
 const composing=picked&&!ended&&(typing||error||!online)
 const codeDraft=!!practiceCode&&!!practiceCodeAttempt(draft)
 return <div className={'dr-stage dr-call'+(!picked?' dr-ringing':' dr-ongoing')}>
  <div className={'dr-handset'+(picked?' connected':'')} data-state={phase}>
   <div className="dr-avatar"><Icon name="person"/></div>
   <h1>{role}</h1>
   <span>{picked?fmt(Math.floor(seconds/60))+':'+fmt(seconds%60):l('未知號碼 · 來電中','未知号码 · 来电中','未知號碼 · 打緊嚟','Unknown number · Incoming call','Número desconhecido · Chamada a entrar')}</span>
   {picked&&<>
    <p>{message}</p>
    {props.decision&&<small>{props.decisionNote}</small>}
    {ttsError&&<small>{l('此語音未能播放，請看字幕。','此语音无法播放，请看字幕。','播唔到語音，請睇字幕。','Voice playback unavailable—please read the captions.','Reprodução de voz indisponível; leia as legendas.')}</small>}
    <div className="dr-voice-status" role="status">{pending?l('對方正在思考…','对方正在思考…','對方諗緊…','Caller is thinking…','A outra parte está a pensar…'):ended&&phase!=='speaking'?l('對話已結束，請掛線查看成績','对话已结束，请挂断查看成绩','傾完喇，收線睇分數','Conversation ended. Hang up to view your score.','Conversa terminada. Desligue para ver o resultado.'):statuses[phase]}</div>
    {(partial||last||pending)&&<div className="dr-said">{l('你','你','你','You','Você')} · {partial||(pending?draft:last)}</div>}
   </>}
   <div className="dr-controls">
    {picked&&online&&!ended&&<button className="dr-mic" disabled={pending||suspended} aria-pressed={listening} onClick={microphone}><span><Icon name={listening?'mic_off':'mic'}/></span>{listening?l('靜音','静音','閂咪','Mute','Silenciar'):l('說話','说话','講嘢','Speak','Falar')}</button>}
    <button className="dr-end" onClick={()=>{halt();hang()}}><span><Icon name="call"/></span>{picked?l('掛線','挂断','收線','Hang up','Desligar'):l('拒接','拒接','唔接','Decline','Recusar')}</button>
    {picked&&<button className="dr-replay" disabled={pending||suspended} onClick={()=>phase==='speaking'?halt():speak()}><span><Icon name="volume_up"/></span>{phase==='speaking'?l('停止朗讀','停止朗读','停止朗讀','Stop audio','Parar áudio'):l('重播','重播','重播','Replay','Repetir')}</button>}
    {!picked&&<button className="dr-pick" onClick={()=>pick(true)}><span><Icon name="call"/></span>{l('接聽','接听','接聽','Answer','Atender')}</button>}
   </div>
   {picked&&online&&!composing&&!ended&&<button className="dr-keyboard" disabled={pending} onClick={typeInstead}><Icon name="chat"/>{l('打字或查看提示','打字或查看提示','打字或者睇提示','Type or view hints','Escrever ou ver dicas')}</button>}
  </div>
  {composing&&<div className="dr-call-write">
   <div className="dr-call-write-head">
    <span>{l('文字回覆','文字回复','文字回覆','Text reply','Resposta por texto')}</span>
    <button type="button" aria-label={l('收起鍵盤','收起键盘','收返鍵盤','Hide keyboard','Esconder teclado')} onClick={()=>{keyboard(false);show(false)}}><Icon name="close"/></button>
   </div>
   {online&&<textarea rows={2} aria-label={l('文字回覆','文字回复','文字回覆','Text reply','Resposta por texto')} maxLength={200} disabled={pending} value={draft} onChange={e=>{typeInstead();change(e.target.value)}}/>}
   {error&&<p role="alert">{l('AI 未能回覆，請重試。','AI 未能回复，请重试。','AI 覆唔到，請再試。','AI could not reply. Please try again.','A IA não conseguiu responder. Tente novamente.')}</p>}
   {!direction(draft)&&sensitive(draft)&&!codeDraft&&<p role="alert">{l('請移除數字或私人資料','请移除数字或私人资料','請移除數字或私人資料','Please remove numbers or personal info','Remova números ou dados pessoais')}</p>}
   <div className="dr-send"><button className="tonal" disabled={pending} onClick={()=>{typeInstead();show(!hints)}}>{l('提示','提示','提示','Hints','Dicas')}</button>
   <button className="primary" disabled={pending||!draft.trim()||(!direction(draft)&&sensitive(draft)&&!codeDraft)} onClick={()=>{halt();void send()}}>{error?l('重試','重试','重試','Retry','Tentar novamente'):l('傳送','发送','傳送','Send','Enviar')}</button></div>
   {hints&&<div className="dr-answers">{prompts.map(([key,text])=><button key={key} onClick={()=>{change(text,key);show(false)}}>{text}</button>)}</div>}
  </div>}
 </div>
}
