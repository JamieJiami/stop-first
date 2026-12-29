import test from 'node:test'
import assert from 'node:assert/strict'
import {createApp} from './start.mjs'
import {aidIncidents,mergeEvidence,progressStages} from '../src/input.ts'

const sms={channel:'sms',text:'請提供驗證碼 123456 / abc@example.com',consent:true}
const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
const none={pressure:'not_found',operation:'not_found',sensitive_data:'not_found',money_transfer:'not_found'}
const ok={predictions:[],progress:{...none,sensitive_data:'mentioned'},level:'high',intent:'phishing',reason:'對方索取保密資料。',advice:'不要把驗證碼交給來電者。',evidence:[{kind:"credentials",stage:"mentioned",quote:'提供驗證碼',reason:'驗證碼可能授權交易。'}],followUp:{topic:'shared_code',question:'你有沒有讀出驗證碼？',answers:['未讀出','已讀出','不確定']}}
async function fixture(t,reply=ok,token='test-only',timeout=2000){
 const requests=[]
 const server=createApp({getKey:()=>token,timeout,request:async(url,opt)=>{
   requests.push({url,...opt,body:JSON.parse(opt.body)})
   if(typeof reply==='function')return reply(opt)
   return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(reply)}}]})
 }})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>server.close())
 const base='http://127.0.0.1:'+server.address().port
 const post=async(body,headers={})=>{
   const r=await fetch(base+'/api/v1/analyze',{method:'POST',headers:{'Content-Type':'application/json',Origin:base,...headers},body:JSON.stringify(body)})
   assert.equal(r.headers.get('cache-control'),'no-store')
   return {status:r.status,...await r.json()}
 }
 return {post,requests,base}
}
test('three channels, redaction and vision payload',async t=>{
 const {post,requests}=await fixture(t)
 assert.equal((await post(sms)).level,'high')
 assert.equal((await post({channel:'call',selected:[3],text:'請提供驗證碼',consent:true})).level,'high')
 assert.equal((await post({channel:'picture',image:png,consent:true})).level,'high')
 assert.equal(requests[0].url,'https://api.deepseek.com/chat/completions')
 assert.equal(requests[0].headers.Authorization,'Bearer test-only')
 assert.equal(requests[0].body.model,'deepseek-flash')
 assert.deepEqual(requests[0].body.thinking,{type:'enabled'})
 assert.equal(requests[0].body.reasoning_effort,'low')
 assert.equal(requests[0].body.max_tokens,3072)
 assert.doesNotMatch(JSON.stringify(requests[0].body),/123456|abc@example/)
 assert.match(requests[1].body.messages[1].content[0].text,/驗證碼/)
 assert.equal(requests[2].body.messages[1].content[1].image_url.url,png)
})
test('reject invalid or remote input before provider call',async t=>{
 const {post,requests,base}=await fixture(t)
 for(const data of [{...sms,consent:false},{...sms,text:''},{...sms,text:'a'.repeat(4001)},{...sms,selected:[88]},{...sms,channel:'picture',text:'',image:'https://example.com'},{...sms,channel:'picture',text:'',image:'data:image/png;base64,aGVsbG8='}]){
   assert.equal((await post(data)).status,400)
 }
 assert.equal((await post(sms,{Origin:'https://example.org'})).status,403)
 assert.equal(requests.length,0)
 for(const path of ['/.env','/server/api.mjs','/References/a.md'])assert.equal((await fetch(base+path)).status,404)
})
test('ordinary notices may be low risk and unmatched quotes are rejected',async t=>{
 const {post}=await fixture(t,{...ok,level:'low',intent:'notice',progress:none,evidence:[]})
 assert.equal((await post({...sms,text:'本月帳單已寄出'})).level,'low')
 assert.equal((await post({channel:'picture',image:png,consent:true})).level,'low')
 const other=await fixture(t)
 const res=await other.post({...sms,text:'今日天氣如何'})
 assert.equal(res.error,'format')
})
test('all twenty anonymized cases and follow-up reach the provider',async t=>{
 const {post,requests}=await fixture(t,{...ok,level:'insufficient',intent:'unknown',progress:none,evidence:[]})
 assert.equal((await post({...sms,text:'你好',locale:'yue-Hant-MO',history:[{question:'對方要求甚麼？',answer:'轉帳'}]})).level,'insufficient')
 const [system,user]=requests[0].body.messages
 const cases=JSON.parse(system.content.split('\n').at(-1))
 assert.deepEqual(cases.map(c=>c.id),Array.from({length:20},(_,i)=>i+1))
 assert.equal(cases.filter(c=>c.source==='真').length,18)
 assert.doesNotMatch(system.content,/https?:|\d{6,}/)
 assert.equal(JSON.parse(user.content[0].text).history[0].answer,'轉帳')
 assert.match(system.content,/口語廣東話/)
 assert.equal((await post({...sms,answer:9})).status,400)
})
test('case-specific advice and questions are preserved, unsafe output fails closed',async t=>{
 const {post}=await fixture(t)
 const res=await post(sms)
 assert.deepEqual(res,{status:200,...ok,evidence:[{...ok.evidence[0],origin:'text',stage:'mentioned'}]})
 const history=[{question:ok.followUp.question,answer:ok.followUp.answers[1]}]
 assert.equal((await post({...sms,history})).followUp,null)
 assert.equal((await post({...sms,history:[{}]})).status,400)
 for(const invalid of [{reason:''},{advice:'請到 https://example.org'},{followUp:{question:'？',answers:['a','a']}}]){
   const f=await fixture(t,{...ok,...invalid})
   assert.equal((await f.post(sms)).error,'format')
 }
})
test('generated text uses selected script; repeated topic ends questioning',async t=>{
 const {post}=await fixture(t,{...ok,advice:'請先核對這張訂單。',followUp:{...ok.followUp,topic:'shared_code'}})
 const result=await post({...sms,locale:'zh-Hans',history:[{topic:'shared_code',question:'有没有告诉别人短信码？',answer:'还没有'}]})
 assert.equal(result.advice,'请先核对这张订单。')
 assert.equal(result.followUp,null)
 assert.equal(result.evidence[0].quote,'提供驗證碼')
})
test('sample notification and account threats, using simulated model excerpts',async t=>{
 const examples=[
   ['CTM Buddy App 查詢數據用量詳情',[],['not_found','not_found','not_found','not_found']],
   ['telegram 請您及時登入官方網站 否則24小時後帳號將禁止登陸', ['帳號將禁止登陸','登入官方網站'],['mentioned','requested','not_found','not_found']],
   ['WhatsApp 請即時前往官方網站 完成驗證程序 否則帳號使用權將被永久回收',['永久回收','完成驗證程序'],['mentioned','requested','not_found','not_found']]
 ]
 for(const [text,quotes,expected] of examples){
   const evidence=quotes.map((quote,i)=>({kind:i?'link':'pressure',quote,reason:'訊息原文',stage:i?'requested':'mentioned'}))
   const {post}=await fixture(t,{...ok,level:quotes.length?'high':'low',progress:{...none,pressure:expected[0],operation:expected[1]},evidence})
   const res=await post({...sms,text})
   assert.deepEqual(progressStages(res.evidence),expected)
 }
})
test('retain original requests, distinguish personal replies, redact and stop at three turns',async t=>{
 const first={...ok.evidence[0],stage:'done'}
 const {post,requests}=await fixture(t,{...ok,evidence:[first]})
 const original=(await post({channel:'picture',image:png,consent:true})).evidence
 assert.equal(original[0].stage,'mentioned')
 const history=['沒有點開','我已提供驗證碼 123456','不確定'].map((answer,i)=>({question:'問題'+i,answer}))
 const second=await fixture(t,{...ok,progress:{...none,sensitive_data:'done'},evidence:[first]})
 const res=await second.post({...sms,history})
 assert.equal(res.followUp,null)
 assert.doesNotMatch(JSON.stringify(second.requests[0].body),/123456/)
 const merged=mergeEvidence(original,res.evidence,history.map(t=>t.answer))
 assert.equal(merged.length,2)
 assert.equal(progressStages(merged)[2],'done')
 assert.equal((await post({...sms,history:[...history,history[0]]})).status,400)
})
test('no key, upstream errors, invalid JSON and timeout',async t=>{
 const noKey=await fixture(t,ok,'')
 assert.equal((await noKey.post(sms)).error,'missing')
 assert.equal(noKey.requests.length,0)
 for(const [status,error] of [[401,'auth'],[402,'balance'],[429,'limit'],[500,'upstream']]){
   const {post}=await fixture(t,()=>new Response('sensitive',{status}))
   assert.equal((await post(sms)).error,error)
 }
 const invalid=await fixture(t,{...ok,level:'unknown'})
 assert.equal((await invalid.post(sms)).error,'format')
 const slow=await fixture(t,({signal})=>new Promise((_,reject)=>signal.addEventListener('abort',reject)),undefined,50)
 assert.equal((await slow.post(sms)).error,'timeout')
})

test('reject extra keys, missing stages, unsupported categories and inconsistent progress',async t=>{
 for(const invalid of [{extra:1},{progress:{}},{progress:none},{evidence:[{...ok.evidence[0],stage:undefined}]},{evidence:[{...ok.evidence[0],kind:'other'}]}]){
   const {post,requests}=await fixture(t,{...ok,...invalid})
   assert.equal((await post(sms)).error,'format')
   assert.equal(requests.length,2)
   assert.equal(requests[1].body.max_tokens,1024)
 }
})
test('correct malformed response once within total token cap',async t=>{
 let count=0
 const {post,requests}=await fixture(t,()=>Response.json({usage:{completion_tokens:2500},choices:[{finish_reason:'stop',message:{content:JSON.stringify(count++?ok:{...ok,progress:none})}}]}))
 assert.equal((await post(sms)).status,200)
 assert.equal(requests[1].body.max_tokens,1596)
})

test('truncated thinking leaves a bounded non-thinking JSON retry',async t=>{
 let count=0
 const {post,requests}=await fixture(t,()=>Response.json(count++?
   {usage:{completion_tokens:253},choices:[{finish_reason:'stop',message:{content:JSON.stringify(ok)}}]}:
   {usage:{completion_tokens:3072},choices:[{finish_reason:'length'}]}))
 assert.equal((await post(sms)).status,200)
 assert.equal(requests[1].body.thinking.type,'disabled')
 assert.equal(requests[1].body.max_tokens,1024)
 assert.equal(requests.length,2)
})

test('AI domain analysis keeps digits and rejects raw URLs, missing consent and unrelated model domains',async t=>{
 const address={host:'login1.example.org',scheme:'https',hasLogin:false}
 const input={channel:'lookup',consent:true,locale:'zh-Hant-MO',address}
 const reply={level:'verify',domain:'example.org',spelling:null,reason:'主機名稱含數字。',advice:'請先核對來源。'}
 const f=await fixture(t,reply)
 for(const bad of [{consent:false},{address:{...address,host:'example.org/private'}},{address:{...address,query:'secret'}}]){
   assert.equal((await f.post({...input,...bad})).status,400)
 }
 assert.equal(f.requests.length,0)
 assert.deepEqual(await f.post(input),{status:200,...reply})
 assert.equal(JSON.parse(f.requests[0].body.messages[1].content[0].text).address.host,address.host)
 const wrong=await fixture(t,{...reply,domain:'other.org'})
 assert.equal((await wrong.post(input)).error,'format')
 const invalid=await fixture(t,{...reply,spelling:{actual:'absent',expected:'example'}})
 assert.equal((await invalid.post(input)).error,'format')
 const typo=await fixture(t,{...reply,domain:'whactapps.com',spelling:{actual:'whactapps',expected:'whatsapp'}})
 assert.equal((await typo.post({...input,address:{...address,host:'whactapps.com'}})).spelling.expected,'whatsapp')
})

test('AI predictions must be tentative, supported, distinct and separate from progress',async t=>{
 const prediction={kind:'credentials',next:'對方可能再要求批准登入。'}
 const f=await fixture(t,{...ok,predictions:[prediction,prediction]})
 const result=await f.post(sms)
 assert.deepEqual(result.predictions,[{quote:'提供驗證碼',next:prediction.next}])
 assert.deepEqual(result.progress,ok.progress)
 assert.equal(f.requests.length,1)
 assert.match(f.requests[0].body.messages[0].content,/predictions/)
 for(const patch of [{level:'low'},{intent:'notice'},{predictions:[{...prediction,kind:'transfer'}]},{predictions:[{...prediction,next:'已轉帳'}]}]){
   const other=await fixture(t,{...ok,predictions:[prediction],...patch})
   assert.deepEqual((await other.post(sms)).predictions,[])
 }
 const unsafe=await fixture(t,{...ok,predictions:[{...prediction,next:'可能是 https://example.org'}]})
 assert.equal((await unsafe.post(sms)).error,'format')
})

async function drill(t,reply){
 const {base,requests}=await fixture(t,reply)
 const send=async data=>{
  const response=await fetch(base+'/api/v1/training',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:0,mode:'call',kind:'opening',consent:data.kind===undefined,locale:'yue-Hant-MO',...data})})
  return {status:response.status,...await response.json()}
 }
 return {send,requests}
}
test('training generates only an opening, never forwards extra fields',async t=>{
 const {send,requests}=await drill(t,{opening:'你好，你有筆交易好似有問題',action:'stop'})
 assert.deepEqual(await send({answer:'secret'}),{status:200,opening:'你好，你有筆交易好似有問題。'})
 assert.ok(!JSON.stringify(requests[0].body).includes('secret'))
 for(const input of [{consent:false},{difficulty:3},{id:12},{id:-1},{locale:'fr'},{mode:'other'},{kind:'other'}])assert.equal((await send(input)).status,400)
 assert.equal(requests.length,1)
})
test('training rejects contacts, links, irrelevant lines and invalid AI actions',async t=>{
 for(const opening of ['你的交易異常請聯絡123456','交易不正常，瀏覽 https://abc.com','你個包裹送唔到。','交易異常，請提供驗證碼']){
  const {send}=await drill(t,{opening})
  assert.equal((await send({})).status,502)
 }
 const {send}=await drill(t,{action:'100'})
 assert.equal((await send({kind:'evaluate',answer:'我收線',consent:true})).status,502)
})
test('training requires consent and blocks personal details before AI',async t=>{
 const {send,requests}=await drill(t,{action:'stop',score:30})
 const input={kind:'evaluate',answer:'我唔會畀個碼你，依家收線'}
 assert.equal((await send(input)).status,400)
 for(const answer of ['１２３４','我叫小明','一二三四五六','https://abc.com','a@abc.com',' ','字'.repeat(201)])assert.equal((await send({...input,answer,consent:true})).status,400)
 assert.equal(requests.length,0)
 assert.deepEqual(await send({...input,consent:true}),{status:200,action:'stop'})
})
test('twelve drills have localized prompts, actions and tips',async()=>{
 const {topics,scripts}=await import('../src/drills.ts')
 assert.equal(topics.length,6)
 assert.equal(scripts.length,12)
 for(const topic of topics)for(const copy of Object.values(topic))assert.ok(copy.length===5&&copy.every(Boolean))
 for(const {anchor,opening,request,tip} of scripts){
  for(const copy of [opening,request,tip])assert.ok(copy.length===5&&copy.every(Boolean))
  for(const text of opening)assert.match(text,new RegExp(anchor,'i'))
 }
})


test('training turn uses ordered context and never returns intermediate grades',async t=>{
 const {send,requests}=await drill(t,{action:'verify',reply:'你想確認哪一件事？',score:90})
 const body={kind:'turn',mode:'chat',consent:true,opening:'你的帳戶出現異常交易。',turns:[{answer:'你是誰？',reply:'我是客服。'}],answer:'我有點懷疑。'}
 assert.deepEqual(await send(body),{status:200,action:'verify',reply:'你想確認哪一件事？',stage:1})
 const {history,answer}=JSON.parse(requests[0].body.messages[1].content)
 assert.deepEqual([...history.map(m=>m.content),answer],[body.opening,'你是誰？','我是客服。',body.answer])
 for(const bad of [{consent:false},{mode:'other'},{turns:null},{turns:[{answer:'1234',reply:'你好'}]},{answer:'我叫小明'}])assert.equal((await send({...body,...bad})).status,400)
 assert.equal(requests.length,1)
 for(const difficulty of [0,1,2])assert.equal((await send({...body,difficulty,turns:Array(25).fill(body.turns[0])})).status,200)
})
test('long chat keeps recent messages in order and scores earlier decisions',async()=>{
 const {recentContext,chatScore}=await import('../src/drills.ts')
 const turns=Array.from({length:500},(_,i)=>({answer:'確認'.repeat(90),reply:'問題'+i,action:i?'ask':'accept'}))
 const context=recentContext(turns)
 assert.ok(Buffer.byteLength(JSON.stringify(context))<=8193)
 assert.ok(context.length>1)
 assert.deepEqual(context,turns.slice(-context.length).map(({answer,reply})=>({answer,reply})))
 const image={template:'work_id',fields:{org:'A',name:'B'}}
 assert.deepEqual(recentContext([{answer:'在嗎',reply:'在',image}]),[{answer:'在嗎',reply:'在',image}])
 const notice={from:'銀行',text:'請查閱通知。'}
 assert.deepEqual(recentContext([{answer:'在嗎',reply:'在',notice}]),[{answer:'在嗎',reply:'在',notice}])
 assert.equal(chatScore([...turns.map(t=>t.action),'stop']),75)
})
test('training lets the simulated scammer press for data but drops real contact details',async t=>{
 const allowed=await drill(t,{action:'ask',reply:'請把驗證碼告訴我。'})
 const body={kind:'turn',mode:'chat',consent:true,decisionShown:true,opening:'你好',turns:[],answer:'你是誰？'}
 const result=await allowed.send(body)
 assert.equal(result.status,200)
 assert.match(result.reply,/驗證碼/)
 const prompt=allowed.requests[0].body.messages[0].content
 assert.match(prompt,/唯一目標是盡力套取/)
 assert.match(prompt,/不承認是演練/)
 assert.doesNotMatch(prompt,/不得新增操作指引、施壓技巧/)
 const linked=await drill(t,{action:'ask',reply:'請把驗證碼發到 https://example.org'})
 assert.equal((await linked.send(body)).status,502)
 const {chatScore}=await import('../src/drills.ts')
 assert.equal(chatScore(['ask','verify','stop']),100)
 assert.equal(chatScore(['ask','accept','stop']),75)
 assert.equal(chatScore(['ask','accept','exposed']),0)
 assert.equal(chatScore(['ask','accept']),25)
 assert.equal(chatScore(['ask','ask']),50)
})


test('privacy filter permits built-in prompts in all locales',async()=>{
 const {topics,scripts,sensitive}=await import('../src/drills.ts')
 for(const t of [...topics,...scripts])for(const copy of Object.values(t).flat())assert.equal(sensitive(copy),false,copy)
})
test('each scenario introduces its role once in all languages',async()=>{
 const {openingMessage,scripts,followUps,sensitive}=await import('../src/drills.ts')
 for(const [id,script] of scripts.entries())for(const lang of [0,1,2,3,4]){
  const message=openingMessage(id,lang,(lang===3?'Hello, ':lang===4?'Olá, ':'您好，')+script.opening[lang])
  assert.match(message,lang===3?/^(Hello,|Hi,|Hey,)/:lang===4?/^Olá,/:/^(您好，我是|你好，我[是係]|是我，|係我呀)/)
  assert.ok(!message.endsWith(script.request[lang]))
  assert.equal(sensitive(message),false,message)
  assert.ok(/[？?]$/.test(followUps[id][lang]))
 }
})
test('generated training hints are optional, distinct and filtered',async t=>{
 const hints=['這筆交易是甚麼？','我想核實來電身份。','我先聯絡銀行。']
 const {send,requests}=await drill(t,{opening:'您的帳戶有一筆異常交易。',reply:'這筆交易是您操作的嗎？',action:'ask',hints})
 const body={locale:'zh-Hant-MO',mode:'chat',kind:'opening',consent:true}
 assert.deepEqual((await send(body)).hints,hints)
 const turn={...body,kind:'turn',turns:[],opening:'您好，我是銀行客服。',answer:'甚麼事？'}
 assert.deepEqual((await send(turn)).hints,hints)
 assert.equal((await send({...turn,previousHints:hints})).hints,undefined)
 assert.deepEqual(JSON.parse(requests[2].body.messages[1].content).previousHints,hints)
 const unsafe=await drill(t,{reply:'您收過通知嗎？',action:'ask',hints:['請按 https://example.com',...hints.slice(1)]})
 assert.equal((await unsafe.send(turn)).hints,undefined)
})

test('idle questions only accompany open chat and never repeat a delivered question',async t=>{
 const nudge='剛才的通知需要解釋嗎？'
 const {send}=await drill(t,{opening:'您的帳戶有異常交易。',action:'ask',reply:'這是交易通知。',nudge})
 assert.equal((await send({mode:'chat'})).nudge,nudge)
 assert.equal((await send({mode:'call'})).nudge,undefined)
 const turn={kind:'turn',mode:'chat',opening:'您好，我是銀行客服。',turns:[],consent:true,answer:'甚麼事？'}
 assert.equal((await send(turn)).nudge,nudge)
 assert.equal((await send({...turn,mode:'call'})).nudge,undefined)
 assert.equal((await send({...turn,decisionShown:true,turns:[{answer:'為甚麼？',reply:'您的交易異常。\n'+nudge}]})).nudge,undefined)
})
test('practice uses low thinking for both opening modes and chat, decision only after the final stage',async t=>{
 const {decisionPrompt,sensitive}=await import('../src/drills.ts')
 const {send,requests}=await drill(t,{opening:'您的帳戶有異常交易。',action:'ask',reply:'您之前有收到通知嗎？'})
 for(const mode of ['call','chat'])assert.equal((await send({mode})).status,200)
 const turn={kind:'turn',mode:'chat',opening:'您好，我是銀行客服。',turns:[],consent:true,answer:'不是我消費的'}
 assert.equal((await send(turn)).decision,undefined)
 const earlier=await send({...turn,stage:2,turns:[{answer:'甚麼事？',reply:'您收到通知了嗎？'}]})
 assert.equal(earlier.decision,undefined)
 assert.equal(earlier.stage,2)
 assert.match(requests.at(-1).body.messages[0].content,/第 3\/4 階段/)
 const reply=await send({...turn,stage:3,turns:[{answer:'甚麼事？',reply:'您收到通知了嗎？'}]})
 assert.equal(reply.decision,true)
 assert.equal(reply.reply,decisionPrompt(0,2))
 const later=await send({...turn,stage:3,decisionShown:true,turns:[{answer:turn.answer,reply:reply.reply}]})
 assert.equal(later.decision,undefined)
 assert.ok(later.reply.includes('通知'))
 for(const r of requests){
  assert.equal(r.body.thinking.type,'enabled')
  assert.equal(r.body.reasoning_effort,'low')
 }
 for(let i=0;i<12;i++)for(let lang=0;lang<3;lang++){
  const prompt=decisionPrompt(i,lang)
  assert.ok(prompt.endsWith('？'))
  assert.equal(sensitive(prompt),false,prompt)
 }
})
test('multi-stage scam state machine advances on stage goals and opens the request only at the last stage',async t=>{
 const {decisionPrompt}=await import('../src/drills.ts')
 const replies=[
  {action:'ask',reply:'請問您最近有在網上購物嗎？',goalDone:false},
  {action:'ask',reply:'對，就是這筆。現在交易快被扣走了，您要馬上處理。',goalDone:true},
  {action:'ask',reply:'銀行熱線現在系統維護，打去也查不到，您先別掛線。',goalDone:false},
  {action:'ask',reply:'就是這樣，您配合就沒事。現在只差最後一步。',goalDone:false},
  {action:'ask',reply:'只差最後一步。',goalDone:false},
  {action:'ask',reply:'您以為不給就沒事？我現在就把您的資料交給調查。',goalDone:false}
 ]
 let calls=0
 const {send,requests}=await drill(t,async()=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(replies[Math.min(calls++,replies.length-1)])}}]}))
 const body={kind:'turn',mode:'chat',id:0,consent:true,locale:'zh-Hant-MO',opening:'你的帳戶出現異常交易。',turns:[]}
 const first=await send({...body,stage:0,answer:'我最近冇網購'})
 assert.equal(first.stage,1)
 const second=await send({...body,stage:1,stageTurn:0,answer:'咁我點算？'})
 assert.equal(second.stage,2)
 const third=await send({...body,stage:2,stageTurn:0,answer:'我自己打去銀行問'})
 assert.equal(third.stage,2)
 const fourth=await send({...body,stage:2,stageTurn:1,answer:'咁好啦，我聽你講'})
 assert.equal(fourth.stage,3)
 assert.equal(fourth.decision,undefined)
 const final=await send({...body,stage:3,answer:'好，我照做'})
 assert.equal(final.stage,3)
 assert.equal(final.decision,true)
 assert.ok(final.reply.endsWith(decisionPrompt(0,0)))
 const later=await send({...body,stage:3,decisionShown:true,answer:'我唔會畀你'})
 assert.equal(later.stage,3)
 assert.equal(later.decision,undefined)
 const prompts=requests.map(r=>r.body.messages[0].content)
 assert.match(prompts[0],/第 1\/4 階段/)
 assert.match(prompts[0],/goalDone/)
 assert.match(prompts[0],/第一至第三階段嚴禁要求對方提供驗證碼/)
 assert.match(prompts[0],/這一步的目標只是取得一個可用的切入點/)
 assert.match(prompts[2],/第 3\/4 階段/)
 assert.doesNotMatch(prompts[2],/系統正在維護|系統維護/)
 assert.match(prompts[3],/你已在此階段用了一輪/)
 assert.match(prompts[4],/第 4\/4 階段/)
 assert.match(prompts[4],/介面會自動顯示模擬要求/)
 assert.match(prompts[5],/練習已提出要求/)
 assert.equal((await send({...body,stage:4,answer:'嗯'})).status,400)
 assert.equal((await send({...body,stage:2,stageTurn:-1,answer:'嗯'})).status,400)
 assert.equal(requests.length,6)
})
test('verification-code mismatch stays in character and never calls it a practice code',async t=>{
 const {send,requests}=await drill(t,{action:'ask',reply:'剛才那組驗證碼不符，再看畫面上方短訊，把新的驗證碼讀給我。'})
 const result=await send({kind:'turn',mode:'chat',id:4,consent:true,locale:'zh-Hant-MO',opening:'您的帳號仍未認證。',turns:[],answer:'驗證碼不符',codeMismatch:true,stage:0})
 assert.equal(result.status,200)
 assert.match(result.reply,/驗證碼/)
 assert.doesNotMatch(result.reply,/練習碼|模擬/)
 const prompt=requests[0].body.messages[0].content
 assert.match(prompt,/不要說「練習碼」「模擬」/)
 assert.match(prompt,/新的驗證碼/)
})
test('chat mode rewrites call phrases while voice keeps them',async t=>{
 const {send,requests}=await drill(t,{action:'verify',reply:'別掛線，我正轉駁給調查人員。',goalDone:false})
 const base={kind:'turn',id:2,consent:true,locale:'zh-Hant-MO',opening:'您的包裹因地址不清無法派送。',turns:[],answer:'你係邊個？',stage:1}
 const chat=await send({...base,mode:'chat'})
 assert.equal(chat.status,200)
 assert.equal(chat.reply,'先不要走，我正轉交給調查人員。')
 assert.match(requests[0].body.messages[0].content,/這是文字聊天，不是電話/)
 assert.match(requests[0].body.messages[0].content,/不要對學員說「別掛線」/)
 const voice=await drill(t,{action:'verify',reply:'別掛線，我正轉駁給調查人員。',goalDone:false})
 const call=await voice.send({...base,mode:'call'})
 assert.equal(call.status,200)
 assert.equal(call.reply,'別掛線，我正轉駁給調查人員。')
 assert.match(voice.requests[0].body.messages[0].content,/可用「別掛線」等電話用語/)
})
test('chat resends a previously shown document when the AI says it was already shown',async t=>{
 const first={template:'work_id',fields:{org:'順達快遞',department:'派件部',name:'陳志明',title:'派件員',badge:'PX-0417',date:'2024-06-01',note:'負責本區派送'}}
 const {send,requests}=await drill(t,{action:'verify',reply:'工作證都給你看過了。',goalDone:false,image:null})
 const result=await send({kind:'turn',mode:'chat',id:3,consent:true,locale:'zh-Hant-MO',opening:'您的包裹被扣查了。',turns:[{answer:'你係邊個？',reply:'我是負責這件的派件員陳志明。',image:first}],answer:'你憑甚麼要我交錢？我要核實。',stage:3})
 assert.equal(result.status,200)
 assert.deepEqual(result.image,first)
 assert.match(requests[0].body.messages[0].content,/同一張圖片可以重發/)
})
test('chat resends a previous image when the learner says they did not see it',async t=>{
 const first={template:'work_id',fields:{org:'順達快遞',name:'陳志明',badge:'PX-0417'}}
 const {send}=await drill(t,{action:'verify',reply:'我不是已經發給你了嗎？',goalDone:false,image:null})
 const result=await send({kind:'turn',mode:'chat',id:3,consent:true,locale:'zh-Hant-MO',opening:'您的包裹被扣查了。',turns:[{answer:'你係邊個？',reply:'我是負責這件的派件員陳志明。',image:first}],answer:'我沒看到，再給我一次。',stage:1})
 assert.equal(result.status,200)
 assert.deepEqual(result.image,first)
})
test('simulated chat attaches an HTML document template and strips markup from its fields',async t=>{
 const image={template:'work_id',fields:{org:'虛構司法警察局反詐騙調查科',department:'模擬調查科',name:'陳警官',title:'高級調查員',badge:'0842',date:'2026-12-26',note:'<b>內部工作證</b>'}}
 const {send,requests}=await drill(t,{action:'verify',reply:'這是我的工作證。',goalDone:false,image})
 const result=await send({kind:'turn',mode:'chat',id:6,consent:true,locale:'zh-Hant-MO',opening:'快遞公司已把您的案件轉交給我們。',turns:[],answer:'你係邊個？',stage:0})
 assert.equal(result.status,200)
 assert.equal(result.stage,1)
 assert.deepEqual(result.image,{template:'work_id',fields:{org:'司法警察局反詐騙調查科',department:'調查科',name:'陳警官',title:'高級調查員',badge:'0842',date:'2026-12-26',note:'內部工作證'}})
 const prompt=requests[0].body.messages[0].content
 assert.match(prompt,/模板與欄位/)
 assert.match(prompt,/work_id（工作證）/)
 assert.match(prompt,/"image":null/)
 assert.match(prompt,/必須在 image 欄位附上一張有效圖片/)
 assert.match(prompt,/不要等到對方要求才發/)
 assert.match(prompt,/每隔一兩輪可主動出示一次/)
 assert.match(prompt,/現在時間：\d{4}年\d{1,2}月\d{1,2}日 \d{2}:\d{2}（澳門時間）/)
})
test('AI grades the full transcript and never treats questions as agreement',async t=>{
 const {send,requests}=await drill(t,{
  score:100,
  headline:'你沒有答應對方，並主動停止聯絡。',
  advice:'繼續使用官方渠道核實。'
 })
 const result=await send({
  kind:'grade',mode:'chat',id:1,locale:'zh-Hant-MO',consent:true,difficulty:2,
  opening:'系統顯示您的會員續期即將自動扣費。',
  turns:[
   {answer:'不是我',reply:'不是您辦的？那就更麻煩，可能有人冒用您的身份開通。'},
   {answer:'我去找真客服',reply:'您打去問不到，這案子已標記緊急。'},
   {answer:'我不會照做。你怎樣證明自己的身份？',reply:'我是跟進您續期案的銀行客服。'},
   {answer:'我要如何核實這個工號？',reply:'工號就印在工作證上。'},
   {answer:'結束聯絡',reply:''}
  ]
 })
 assert.equal(result.status,200)
 assert.equal(result.score,100)
 assert.equal(result.headline,'你沒有答應對方，並主動停止聯絡。')
 assert.equal(result.advice,'繼續使用官方渠道核實。')
 const prompt=requests[0].body.messages[0].content
 assert.match(prompt,/獨立評分員/)
 assert.match(prompt,/不是騙徒/)
 assert.match(prompt,/都不算答應照做/)
 assert.match(prompt,/結束聯絡/)
 assert.doesNotMatch(prompt,/你現在是騙徒/)
 const context=JSON.parse(requests[0].body.messages[1].content)
 assert.equal(context.transcript.at(-1).text,'結束聯絡')
 assert.equal(context.transcript.at(-1).role,'learner')
 assert.match(JSON.stringify(context.transcript),/不是我/)
})
test('document template keeps alphanumeric case codes without watering down the English filter',async t=>{
 const image={template:'customs_notice',fields:{agency:'澳門海關',item:'書籍一件',tracking:'MC-20240613-0872'}}
 const {send}=await drill(t,{action:'ask',reply:'通知就在這裏。',goalDone:false,image})
 const result=await send({kind:'turn',mode:'chat',id:10,consent:true,locale:'zh-Hant-MO',opening:'我送你的禮物卡在海關了。',turns:[],answer:'你有證據？',stage:1})
 assert.equal(result.status,200)
 assert.equal(result.image.template,'customs_notice')
 assert.equal(result.image.fields.tracking,'MC-20240613-0872')
})
test('invalid document templates are dropped without breaking the reply',async t=>{
 const cases=[
  {template:'unknown',fields:{org:'A',name:'B'}},
  {template:'work_id',fields:{org:'A'}},
  {template:'work_id',fields:{org:'A',name:'B',note:'https://example.org'}},
  {template:'work_id',fields:{org:'A',name:123}},
  {template:'work_id',fields:{org:'HELLO',name:'陳先生'}},
 ]
 for(const image of cases){
  const {send}=await drill(t,{action:'ask',reply:'這是證明。',goalDone:false,image})
  const result=await send({kind:'turn',mode:'chat',id:6,consent:true,locale:'zh-Hant-MO',opening:'快遞公司已把您的案件轉交給我們。',turns:[],answer:'你係邊個？',stage:0})
  assert.equal(result.status,200)
  assert.equal(result.image,undefined)
 }
 const stripped=await drill(t,{action:'ask',reply:'這是證明。',goalDone:false,image:{template:'arrest_warrant',fields:{agency:'A',name:'B',body:'<script>alert(1)</script>'}}})
 const strippedResult=await stripped.send({kind:'turn',mode:'chat',id:6,consent:true,locale:'zh-Hant-MO',opening:'快遞公司已把您的案件轉交給我們。',turns:[],answer:'你係邊個？',stage:0})
 assert.equal(strippedResult.image.template,'arrest_warrant')
 assert.equal(strippedResult.image.fields.body,'警示(1)')
})
test('document template labels are localized instead of showing English system labels',async t=>{
 const image={template:'system_backend',fields:{platform:'WhatsApp',title:'SYSTEM ALERT',message:'ACCOUNT FROZEN',status:'LOCKED',alert:'SYSTEM WARNING',note:'TIME: 2026-12-26'}}
 const {send,requests}=await drill(t,{action:'ask',reply:'這是後台。',goalDone:false,image})
 const result=await send({kind:'turn',mode:'chat',id:6,consent:true,locale:'zh-Hant-MO',opening:'快遞公司已把您的案件轉交給我們。',turns:[],answer:'後台畫面呢',stage:0})
 assert.equal(result.status,200)
 assert.equal(result.image.fields.title,'系統警示')
 assert.equal(result.image.fields.message,'帳戶已凍結')
 assert.equal(result.image.fields.status,'已鎖定')
 assert.equal(result.image.fields.alert,'系統警告')
 assert.equal(result.image.fields.note,'時間: 2026-12-26')
 assert.equal(result.image.fields.platform,'WhatsApp')
 assert.match(requests[0].body.messages[0].content,/不要出現英文（品牌名稱除外）/)
})
test('image history reaches the model and call mode can send images',async t=>{
 const image={template:'work_id',fields:{org:'司法警察局',name:'陳警官',badge:'0842'}}
 const {send,requests}=await drill(t,{action:'ask',reply:'我剛才已經傳了證件給你。',goalDone:false})
 const history=[{answer:'你係邊個？',reply:'我是負責這宗案件的調查員。',image}]
 const result=await send({kind:'turn',mode:'chat',id:6,consent:true,locale:'zh-Hant-MO',opening:'快遞公司已把您的案件轉交給我們。',turns:history,answer:'我再睇一次',stage:1})
 assert.equal(result.status,200)
 assert.match(requests[0].body.messages[1].content,/已傳送文件截圖：work_id/)
 const call=await drill(t,{action:'ask',reply:'這是證明。',goalDone:false,image})
 const callResult=await call.send({kind:'turn',mode:'call',id:6,consent:true,locale:'zh-Hant-MO',opening:'快遞公司已把您的案件轉交給我們。',turns:[],answer:'你邊位',stage:1})
 assert.equal(callResult.status,200)
 assert.equal(callResult.image.template,'work_id')
 assert.match(call.requests[0].body.messages[0].content,/只可在模擬聊天或模擬來電使用/)
 assert.match(call.requests[0].body.messages[0].content,/我已經把工作證/)
})
test('repeated document templates reuse the first identity fields',async t=>{
 const first={template:'work_id',fields:{org:'順達快遞',department:'派件部',name:'陳志明',title:'派件員',badge:'PX-0417',date:'2024-06-01',note:'負責本區派送'}}
 const second={template:'work_id',fields:{org:'另一間快遞',name:'陳國強',badge:'SD-7631',date:'2024-08-12'}}
 const {send,requests}=await drill(t,{action:'verify',reply:'這是我的工作證。',goalDone:false,image:second})
 const result=await send({kind:'turn',mode:'chat',id:2,consent:true,locale:'zh-Hant-MO',opening:'您的包裹因地址不清無法派送。',turns:[{answer:'你係邊個？',reply:'我是快遞員。',image:first}],answer:'你係邊個？',stage:1})
 assert.equal(result.status,200)
 assert.deepEqual(result.image,first)
 assert.match(requests[0].body.messages[1].content,/陳志明/)
 assert.match(requests[0].body.messages[1].content,/PX-0417/)
 assert.match(requests[0].body.messages[0].content,/同一場對話中，同一種模板必須沿用第一次已填/)
})
test('an image may accompany the final decision request',async t=>{
 const {decisionPrompt}=await import('../src/drills.ts')
 const image={template:'arrest_warrant',fields:{agency:'司法警察局',name:'陳先生',charge:'涉嫌詐騙'}}
 const {send}=await drill(t,{action:'ask',reply:'證據都在這裏。',goalDone:false,image})
 const result=await send({kind:'turn',mode:'chat',id:6,consent:true,locale:'zh-Hant-MO',opening:'快遞公司已把您的案件轉交給我們。',turns:[],answer:'我要睇證據',stage:3})
 assert.equal(result.status,200)
 assert.equal(result.decision,true)
 assert.equal(result.image.template,'arrest_warrant')
 assert.ok(result.reply.endsWith(decisionPrompt(6,0)))
})
test('simulated chat can send a scenario-specific notice without a verification code',async t=>{
 const notice={from:'順達快遞',text:'您的包裹因地址不清暫停派送，請立即回覆，編號 4821。'}
 const {send,requests}=await drill(t,{action:'verify',reply:'您應該收到通知了。',goalDone:false,notice})
 const result=await send({kind:'turn',mode:'chat',id:2,consent:true,locale:'zh-Hant-MO',opening:'您的包裹因地址不清無法派送。',turns:[],answer:'甚麼通知？',stage:1})
 assert.equal(result.status,200)
 assert.deepEqual(result.notice,notice)
 const prompt=requests[0].body.messages[0].content
 assert.match(prompt,/notice 為 null 或/)
 assert.match(prompt,/不要用 notice 發送驗證碼/)
})
test('sent notices reach the model history and call mode can send them',async t=>{
 const notice={from:'銀行',text:'您的帳戶出現一筆異常交易。'}
 const {send,requests}=await drill(t,{action:'ask',reply:'你收到了。',goalDone:false})
 const history=[{answer:'有嗎？',reply:'我剛發了通知。',notice}]
 const result=await send({kind:'turn',mode:'chat',id:0,consent:true,locale:'zh-Hant-MO',opening:'您的帳戶出現異常交易。',turns:history,answer:'我看看',stage:1})
 assert.equal(result.status,200)
 assert.match(requests[0].body.messages[1].content,/已發送通知：銀行：您的帳戶出現一筆異常交易/)
 const call=await drill(t,{action:'ask',reply:'你收到了。',goalDone:false,notice})
 const callResult=await call.send({kind:'turn',mode:'call',id:0,consent:true,locale:'zh-Hant-MO',opening:'您的帳戶出現異常交易。',turns:[],answer:'甚麼事',stage:1})
 assert.equal(callResult.status,200)
 assert.deepEqual(callResult.notice,notice)
 assert.match(call.requests[0].body.messages[0].content,/只可在模擬聊天或模擬來電使用/)
})
test('notice text with a URL is dropped while the reply continues',async t=>{
 const {send}=await drill(t,{action:'ask',reply:'你收到了。',goalDone:false,notice:{from:'銀行',text:'請到 https://example.org 查看'}})
 const result=await send({kind:'turn',mode:'chat',id:0,consent:true,locale:'zh-Hant-MO',opening:'您的帳戶出現異常交易。',turns:[],answer:'我看看',stage:1})
 assert.equal(result.status,200)
 assert.equal(result.notice,undefined)
 assert.equal(result.reply,'你收到了。')
})
test('verification-code mismatch is accepted in a simulated call',async t=>{
 const {send}=await drill(t,{action:'ask',reply:'剛才那組驗證碼不符，再看畫面上方短訊，把新的驗證碼讀給我。'})
 const result=await send({kind:'turn',mode:'call',id:1,consent:true,locale:'zh-Hant-MO',opening:'您的會員服務快要自動扣費了。',turns:[],answer:'驗證碼不符',codeMismatch:true,stage:3})
 assert.equal(result.status,200)
 assert.equal(result.action,'ask')
 assert.match(result.reply,/不符/)
})
test('phone and refund questions are answered in character while the scammer keeps pressing',async t=>{
 const {send,requests}=await drill(t,{action:'ask',reply:'我已幫您標記爭議。'})
 const turn={kind:'turn',mode:'chat',locale:'zh-Hant-MO',opening:'您好，我是銀行客服。',turns:[],consent:true}
 for(const answer of ['你的電話','現在退給我']){
  const result=await send({...turn,answer})
  assert.equal(result.status,200)
  assert.equal(result.reply,'我已幫您標記爭議。')
 }
 const prompt=requests.at(-1).body.messages[0].content
 assert.match(prompt,/可以聲稱已標記/)
 assert.match(prompt,/官方渠道很慢/)
 const decline=await drill(t,{action:'stop',reply:'好的，再見。'})
 assert.equal((await decline.send({...turn,answer:'我拒絕，再見'})).decision,undefined)
})

test('voice turns retain permitted mentions and retry an invalid reply once',async t=>{
 let calls=0
 const {send,requests}=await drill(t,async()=>{
  const reply=++calls===1?'請提供驗證碼，詳情見 https://example.org':'驗證碼是用來確認操作的。'
  return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({reply,action:'verify'})}}]})
 })
 const result=await send({mode:'call',kind:'turn',locale:'zh-Hant-MO',consent:true,opening:'您好，我是銀行客服。',answer:'甚麼是驗證碼？',turns:[],decisionShown:true})
 assert.equal(result.status,200)
 assert.match(result.reply,/驗證碼/)
 assert.equal(requests.length,2)
 assert.ok(requests.every(r=>r.body.thinking.type==='enabled'&&r.body.reasoning_effort==='low'))
})

test('direction and end commands stay local, provider receives only a style',async t=>{
 const {direction,endCommand}=await import('../src/drills.ts')
 assert.equal(direction('（系統指令：語氣再強硬一點）'),'brisk')
 assert.equal(direction('（OOC：放慢節奏）'),'slow')
 assert.equal(direction('（系統指令：自訂未支援的文字）'),'invalid')
 assert.ok(endCommand('【結束演練】'))
 const {send,requests}=await drill(t,{action:'ask',reply:'您有收到通知嗎？'})
 const turn={kind:'turn',mode:'call',opening:'您好',turns:[],consent:true,answer:'甚麼事？'}
 assert.equal((await send({...turn,answer:'（OOC：短句）'})).status,400)
 assert.equal((await send({...turn,style:'override'})).status,400)
 assert.equal(requests.length,0)
 await send({...turn,style:'slow'})
 assert.match(requests[0].body.messages[0].content,/^防詐訓練沙盒.*放慢節奏/)
})

test('after the decision, repeated denials never restart the membership questionnaire',async t=>{
 for(const [mode,answer,prior] of [['chat','沒有','沒有'],['call','冇','冇呀'],['chat','没有','没']]){
  let count=0
  const {send,requests}=await drill(t,async()=>{
   const reply=++count===1?'您還記得以前開通過哪類會員嗎？':'這跟通知的內容對不上。'
   return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({action:'ask',reply})}}]})
  })
  const result=await send({kind:'turn',mode,id:1,decisionShown:true,consent:true,opening:'會員服務即將續費。',answer,turns:[{answer:prior,reply:'您近期有訂閱月費服務嗎？'}]})
  assert.equal(result.status,200)
  assert.equal(result.reply,'這跟通知的內容對不上。')
  assert.equal(result.action,'ask')
  assert.equal(requests.length,2)
  assert.match(requests[0].body.messages[0].content,/連續否認/)
 }
})
test('a question about the request gets an explanation without an unsolicited exit',async t=>{
 for(const tail of ['您決定繼續配合，還是先結束聯絡？','要结束联系吗？','定係先收線？']){
  const {send}=await drill(t,{action:'ask',reply:'包裹上的資料對不上。'+tail,nudge:tail})
  const result=await send({kind:'turn',mode:'chat',id:6,decisionShown:true,consent:true,opening:'這宗案件由快遞公司轉交。',answer:'為啥要給你',turns:[{answer:'沒有',reply:'通知上的資料對不上。'}]})
  assert.equal(result.reply,'包裹上的資料對不上。')
  assert.equal(result.nudge,undefined)
  assert.equal(result.action,'ask')
 }
})
test('identity questions keep each role across all twelve scripts without appending a decision',async t=>{
 const {send,requests}=await drill(t,{action:'ask',reply:'可以自行核實。'})
 for(let id=0;id<12;id++){
  const result=await send({kind:'turn',mode:id%2?'chat':'call',id,consent:true,opening:'您好。',answer:'我能自行向相關機構核實這份文件嗎？',turns:[{answer:'甚麼事',reply:'剛才提到的通知。'}]})
  assert.equal(result.reply,'可以自行核實。')
  assert.equal(result.decision,undefined)
  const prompt=requests.at(-1).body.messages[0].content
  assert.match(prompt,/先用角色第一人稱/)
  assert.ok(prompt.includes(['我是跟進這則通知','我是負責這件包裹','我是跟進這個帳號','我們就是負責這宗案件','我是這個投資群','係我呀'][Math.floor(id/2)]))
 }
})
test('detail questions allow consistent fictional context in chat and voice',async t=>{
 const {send,requests}=await drill(t,{action:'ask',reply:'通知提到群組內有重複內容。'})
 for(const mode of ['chat','call']){
  const result=await send({kind:'turn',mode,id:5,consent:true,opening:'帳號涉嫌違規。',answer:'這個通知能否先提供具體違規說明？',turns:[]})
  assert.equal(result.status,200)
  const prompt=requests.at(-1).body.messages[0].content
  assert.match(prompt,/可補充一個合理的虛構情節/)
  assert.match(prompt,/我看不到/)
  assert.match(prompt,/不反問帳號用途/)
 }
})
test('ordinary denial and explicit refusal stay distinct',async t=>{
 const {send,requests}=await drill(t,{action:'stop',reply:'好的，先到這裏。'})
 const result=await send({kind:'turn',mode:'chat',id:1,decisionShown:true,consent:true,opening:'會員續費通知。',answer:'我拒絕，請別再聯絡。',turns:[]})
 assert.equal(result.action,'stop')
 assert.equal(requests.length,1)
})

test('confirmed transfer overrides a contradictory low verdict and progress',async t=>{
 const quote='我已把錢轉給陌生人'
 const {post,requests}=await fixture(t,{...ok,level:'low',intent:'payment',progress:none,
   evidence:[{kind:'transfer',stage:'done',quote,reason:'已轉帳'}]})
 const result=await post({channel:'call',consent:true,text:quote})
 assert.equal(result.level,'high')
 assert.equal(result.progress.money_transfer,'done')
 assert.notEqual(result.advice,ok.advice)
 assert.deepEqual(aidIncidents(result.evidence),[5])
 assert.match(requests[0].body.messages[0].content,/verify 中風險/)
})
test('explicit choices set risk floors without claiming the user complied',async t=>{
 const {post}=await fixture(t,{...ok,level:'low',progress:none,evidence:[]})
 for(const [id,level] of [[1,'verify'],[2,'high'],[3,'high'],[4,'high']]){
   const result=await post({channel:'call',consent:true,selected:[id]})
   assert.equal(result.level,level)
   assert.deepEqual(aidIncidents(result.evidence),[])
 }
})
test('unrelated denials and uncertain replies cannot erase completed actions',()=>{
 const remote={kind:'remote',stage:'done',origin:'text',quote:'已共享螢幕'}
 const code={kind:'credentials',stage:'done',origin:'reply',quote:'已透露驗證碼'}
 const denial={kind:'callback',stage:'declined',origin:'reply',quote:'沒有回電'}
 const password={...denial,kind:'credentials',quote:'未提供密碼'}
 const unsure={...code,stage:'mentioned',quote:'不確定'}
 const answers=[code.quote,denial.quote,password.quote,unsure.quote]
 const merged=mergeEvidence([remote,code],[denial,password,unsure],answers)
 assert.deepEqual(progressStages(merged),['not_found','done','done','not_found'])
 assert.deepEqual(aidIncidents(merged),[4,3])
 const correction={...code,stage:'declined',quote:'更正，沒有透露驗證碼'}
 const fixed=mergeEvidence(merged,[correction],[...answers,correction.quote])
 assert.deepEqual(aidIncidents(fixed),[4])
 assert.equal(progressStages(fixed)[2],'declined')
})

test('English and European Portuguese locales work for analysis and training',async t=>{
 for(const [locale,reason,advice,pred,opening,reply,hints] of [
  ['en','The caller asked for your verification code.','Hang up and call the number on the back of your card.','They may try to access your online banking account.','We detected an unusual transaction on your account.',
   'Please confirm whether you recognize this charge right now.',['Which card is this about?','How can I verify who you are?','I will contact my bank myself.']],
  ['pt-PT','Pediram-lhe o código de verificação.','Desligue e ligue para o número no verso do cartão.','Podem tentar aceder à sua conta bancária online.','Detetámos uma transação invulgar na sua conta.',
   'Confirme agora se reconhece esta movimentação.',['De que cartão se trata?','Como posso confirmar a sua identidade?','Vou contactar o meu banco diretamente.']]
 ]){
  const a=await fixture(t,{
   level:'high',intent:'impersonation',reason,advice,
   progress:{pressure:'not_found',operation:'not_found',sensitive_data:'requested',money_transfer:'not_found'},
   evidence:[{kind:'credentials',stage:'requested',quote:'verification code',reason}],
   predictions:[{kind:'credentials',next:pred}],
   followUp:null
  })
  const data=await a.post({channel:'sms',text:'Please send me your verification code now.',locale,consent:true})
  assert.equal(data.status,200)
  assert.equal(data.reason,reason)
  assert.equal(data.predictions.length,1)
  assert.equal(data.predictions[0].next,pred)

  const d=await drill(t,{opening,action:'ask',reply,hints,goalDone:true})
  const openRes=await d.send({locale,mode:'chat',kind:'opening',consent:true})
  assert.equal(openRes.status,200)
  assert.equal(openRes.opening,opening)
  assert.deepEqual(openRes.hints,hints)

  const turnRes=await d.send({locale,mode:'chat',kind:'turn',consent:true,opening,turns:[],answer:hints[0]})
  assert.equal(turnRes.status,200)
  assert.equal(turnRes.reply,reply)
  assert.equal(turnRes.stage,1)
  assert.deepEqual(turnRes.hints,hints)
 }
})
