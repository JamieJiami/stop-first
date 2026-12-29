import React,{createContext,useContext,useState} from 'react'
import {scenarios,type Scenario} from './scenarios'
import {Training} from './Training'
import {Icon,type Glyph} from './Icon'
import {languageChoices,translate,words,codes,type Words} from './language'
import {inspectAddress,extractAddresses,spellingDiff} from './lens'
import {highlight,fields} from './input'
import {AnalysisScreen,offline,type useCloud} from './Cloud'

export const Locale=createContext(0)
export function useWords(){
  const lang=useContext(Locale)
  return {lang,l:words(lang),t:translate(lang)}
}
export type Tab='home'|'learn'|'help'|'settings'
const tabs:Tab[]=['home','learn','help','settings']
const glyphs:Glyph[]=['home','menu_book','support','settings']
export function Navigation({tab,go}:{tab:Tab,go:(v:Tab)=>void}){
  const {l}=useWords()
  const items=[
    l('首頁','首页','首頁','Home','Início'),
    l('防詐知識','防诈知识','防詐知識','Learn','Aprender'),
    l('緊急求助','紧急求助','緊急求助','Help','Ajuda'),
    l('設定','设置','設定','Settings','Definições')
  ]
  return <nav>{tabs.map((v,i)=><button key={v} aria-current={tab===v?'page':undefined} onClick={()=>go(v)}><span><Icon name={glyphs[i]}/></span>{items[i]}</button>)}</nav>
}
function Head({title,sub,icon}:{title:string,sub:string,icon:Glyph}){
 return <div className="banner"><div><h1>{title}</h1><p>{sub}</p></div><span className="stamp"><Icon name={icon}/></span></div>
}
function External({url,children}:{url:string,children:React.ReactNode}){
 return <a className="out" target="_blank" rel="noopener noreferrer" href={url}>{children}<Icon name="open_in_new"/></a>
}
const pj='https://www.gcs.gov.mo/news/detail/zh-hant/N24DIeLXS0'
function baseCases(l:Words){
 return [
 {icon:'call',tag:l('假冒客服','假冒客服','假冒客服','Fake support','Falso apoio'),title:l('「不取消就每月扣款」','「不取消就每月扣款」','「唔取消就每月扣錢」','"Cancel or you\'ll be charged monthly"','«Cancele ou será cobrado todos os meses»'),text:l('短訊聲稱會員即將續費，要求你回撥指定電話取消。即使沒有連結，也要自行開啟平台查訂閱。','短信声称会员即将续费，要求你回拨指定电话取消。即使没有链接，也要自行打开平台查订阅。','短訊話就快續費，叫你打返指定電話取消。就算冇連結，都要自己開返平台查訂閱。','A message claims a membership is about to renew and asks you to call a number to cancel. Even without a link, open the official platform yourself to check subscriptions.','Uma mensagem afirma que uma subscrição vai ser renovada e pede que ligue para um número para cancelar. Mesmo sem ligação, abra a plataforma oficial para confirmar.'),source:l('司警局 · 會員扣費短訊','司警局 · 会员扣费短信','司警局 · 會員扣費短訊','PJ · Membership fee SMS','PJ · SMS de cobrança de subscrição'),url:'https://www.gov.mo/zh-hant/news/1210513/'},
 {icon:'devices',tag:l('共享螢幕','共享屏幕','共享螢幕','Screen sharing','Partilha de ecrã'),title:l('「開著畫面，我教你退款」','「开着屏幕，我教你退款」','「開住個畫面，我教你退款」','"Share your screen and I\'ll walk you through the refund"','«Partilhe o ecrã que eu ensino-o a pedir o reembolso»'),text:l('來電者要求你共享螢幕，可能看見你的銀行資料。停止共享及掛線，不要按來電者指示登入網銀。','来电者要求你共享屏幕，可能看到你的银行资料。停止共享并挂断，不要按来电者指示登录网银。','對方打嚟叫你共享畫面，可能睇到你嘅銀行資料。即刻停咗共享同收線，唔好跟佢指示開網銀。','A caller asking you to share your screen may be able to see your banking details. Stop sharing and hang up—do not log in to online banking on their instructions.','Quem lhe pede para partilhar o ecrã pode ver os seus dados bancários. Pare a partilha e desligue; não aceda ao homebanking segundo as instruções.'),source:l('司警局 · 同屏與轉帳','司警局 · 同屏与转账','司警局 · 同屏與轉帳','PJ · Screen sharing & transfers','PJ · Partilha de ecrã e transferências'),url:'https://www.gcs.gov.mo/news/detail/zh-hant/N26CLS8Kql'},
 {icon:'account_balance',tag:l('銀行詐騙','银行诈骗','銀行詐騙','Bank scam','Fraude bancária'),title:l('來電者知道我的姓名就可信嗎？','来电者知道我的姓名就可信吗？','打嚟嘅人知道我個名就信得過？','Can I trust a caller who knows my name?','Posso confiar se quem liga souber o meu nome?'),text:l('騙徒也可能掌握你的個人資料。不要交出密碼或驗證碼，透過卡背電話聯絡銀行核實。','骗子也可能掌握你的个人资料。不要交出密码或验证码，通过卡背电话联系银行核实。','騙徒都可能知你嘅資料。唔好畀密碼或者驗證碼，用卡背電話搵銀行核實。','Scammers may already have some of your personal details. Never share passwords or codes—verify by calling the number on the back of your bank card.','Os burlões também podem ter os seus dados pessoais. Nunca partilhe palavras-passe ou códigos; confirme ligando para o número no verso do cartão.'),source:l('澳門金融管理局 · 個人資料','澳门金融管理局 · 个人资料','澳門金融管理局 · 個人資料','AMCM · Personal data protection','AMCM · Proteção de dados pessoais'),url:'https://www.gov.mo/zh-hant/news/1288412/'}
 ] as const
}
function VerifyGuide(){
 const {l,t}=useWords()
 return <div className="guide">
 <h3>{t('澳門官方核實方式')}</h3>
 <p>{t('自行開啟已安裝的官方 App，或用帳單、銀行卡上的聯絡方式查詢。不要使用可疑訊息提供的號碼。')}</p>
 <p>{l('在微信搜尋 PJ_Macao，確認是澳門司法警察局官方帳號，進入「反詐程式」的「詐騙搜尋器」。','在微信搜索 PJ_Macao，确认是澳门司法警察局官方账号，进入「反诈程式」的「诈骗搜索器」。','喺微信搵 PJ_Macao，認清澳門司法警察局官方帳號，入「反詐程式」揀「詐騙搜尋器」。','Search for PJ_Macao on WeChat, make sure it is the official Macao Judiciary Police account, and open the "Scam Search" inside the anti-scam mini-program.','Pesquise PJ_Macao no WeChat, confirme que é a conta oficial da Polícia Judiciária de Macau e aceda à «Pesquisa de Fraude» na aplicação antifraude.')}</p>
 <External url={pj}>{l('司警反詐程式介紹','司警反诈程式介绍','司警反詐程式介紹','About PJ Anti-Scam Mini-Program','Sobre a aplicação antifraude da PJ')}</External>
 </div>
}
export function Learn(){
 const {l,lang}=useWords()
 const [training,showTraining]=useState(false)
 const groups=[l('電話詐騙','电话诈骗','電話騙案','Phone scams','Burlas telefónicas'),l('短訊詐騙','短信诈骗','短訊騙案','SMS scams','Burlas por SMS')]
 const lists=React.useMemo(()=>[0,1,2,3,4].map(i=>{
   const word=words(i)
   const tips=[
     word('查看自己的訂閱紀錄。若有疑問，在平台內聯絡客服。','查看自己的订阅记录。如有疑问，在平台内联系客服。','睇返自己嘅訂閱紀錄，有疑問就喺平台搵客服。','Check your own subscription history. If unsure, contact support directly inside the official app.','Consulte o seu histórico de subscrições. Em caso de dúvida, contacte o apoio dentro da aplicação oficial.'),
     word('如已在共享期間顯示銀行資料，請立即用另一部可信裝置聯絡銀行。','如已在共享期间显示银行资料，请立即用另一台可信设备联系银行。','共享時畀人見到銀行資料，就即刻用另一部可信裝置搵銀行。','If banking details were visible while sharing, contact your bank immediately using another trusted device.','Se os dados bancários ficaram visíveis durante a partilha, contacte imediatamente o seu banco através de outro dispositivo fiável.'),
     word('若已交出驗證碼，立即聯絡發出驗證碼的機構，要求保護帳戶。','若已交出验证码，立即联系发出验证码的机构，要求保护账户。','畀咗驗證碼就即刻聯絡發碼機構，請佢哋保護戶口。','If you already shared a verification code, contact the issuing organization immediately to secure your account.','Se já forneceu um código de verificação, contacte imediatamente a entidade emissora para proteger a sua conta.')
   ]
   return [...baseCases(word).map((item,j)=>({...item,tip:tips[j],group:j===0?1:0})),...scenarios(word)] as Scenario[]
 }),[])
 const list=lists[lang]
 const [filter,set]=useState(-1)
 const [query,search]=useState('')
 const matches=list.filter((item,i)=>(filter<0||item.group===filter)&&query.trim().toLowerCase().split(/\s+/).every(q=>
   lists.some(rows=>[rows[i].group===0?'電話 电话 來電 来电 phone call chamada':'短訊 短信 短讯 sms text mensagem',rows[i].tag,rows[i].title,rows[i].text,rows[i].tip].join(' ').toLowerCase().includes(q))))
 if(training)return <Training lang={lang} exit={()=>showTraining(false)}/>
 return <div className="learn enter">
 <Head title={l('防詐知識','防诈知识','防詐知識','Anti-Scam Guide','Guia Antifraude')} sub={l('辨識可疑來電和短訊，學會怎樣應對。','识别可疑来电和短信，学会怎样应对。','收到可疑電話或者短訊，點應對？','Spot suspicious calls and messages, and learn how to respond.','Identifique chamadas e mensagens suspeitas e saiba como reagir.')} icon="menu_book"/>
 <button className="dr-entry" onClick={()=>showTraining(true)}><span><Icon name="phone_in_talk"/></span><div><strong>{l('防詐實戰練習','防诈实战练习','防騙實戰練習','Scam Defense Practice','Prática Antifraude')}</strong><small>{l('AI 模擬聊天及來電 · 六大情境','AI 模拟聊天及来电 · 六大情境','AI 模擬傾偈同來電 · 六大情境','AI roleplay chats & calls · 6 scenarios','Simulação por IA de conversa e chamada · 6 cenários')}</small></div><Icon name="arrow_forward"/></button>
 <div className="learn-search"><Icon name="search"/><input type="search" aria-label={l('搜尋騙局','搜索骗局','搜尋騙局','Search scams','Pesquisar burlas')} placeholder={l('搜尋包裹、扣款、驗證碼…','搜索包裹、扣款、验证码…','搵包裹、扣錢、驗證碼…','Search parcel, charge, code…','Pesquisar encomenda, cobrança, código…')} value={query} onChange={e=>search(e.target.value)}/></div>
 <div className="chips">{[l('全部','全部','全部','All','Todos'),...groups].map((v,i)=><button key={i} aria-pressed={filter===i-1} onClick={()=>set(i-1)}>{v}</button>)}</div>
 <p className="learn-count" role="status">{matches.length} / {list.length} {l('個情境','个情境','個情境','scenarios','cenários')}</p>
 {!matches.length&&<div className="guide"><p>{l('沒有符合的情境，請試試其他字詞。','没有符合的情境，请试试其他词语。','沒有符合的情境，請試試其他字詞。','No matching scenarios. Try another keyword.','Nenhum cenário encontrado. Experimente outra palavra.')}</p><button className="tonal" onClick={()=>{search('');set(-1)}}>{l('查看全部','查看全部','查看全部','Show all','Mostrar todos')}</button></div>}
 <div className="library">{matches.map(item=><section key={list.indexOf(item)} className={'story s'+item.group}>
 <span className="mini"><Icon name={item.icon}/></span><b>{groups[item.group]} · {item.tag}</b>
 <h2>{item.title}</h2><p>{item.text}</p>
 <details><summary>{l('遇到時怎麼辦？','遇到时怎么办？','遇到點算？','What should I do?','O que devo fazer?')}</summary><p>{item.tip}</p><External url={item.url}>{item.source}</External></details></section>)}</div>
 <VerifyGuide/>
 </div>
}

export function Help({initial}:{initial:number[]}){
 const {l,t}=useWords()
 const [choice,set]=useState<number>()
 const active=choice===undefined?initial:[choice]
 const icons:Glyph[]=['shield','link','key','credit_card','devices','payments','credit_card','key','call']
 const labels=[
   l('尚未操作','尚未操作','未做任何嘢','No action taken yet','Ainda não fiz nada'),
   l('已點擊連結','已点击链接','撳咗連結','Clicked a link','Cliquei numa ligação'),
   l('已提供密碼','已提供密码','畀咗密碼','Shared a password','Forneci uma palavra-passe'),
   l('已透露驗證碼','已透露验证码','講咗驗證碼','Shared a verification code','Forneci um código'),
   l('已共享或正在共享螢幕','已共享或正在共享屏幕','分享過或分享緊畫面','Sharing or shared screen','A partilhar ou partilhei o ecrã'),
   l('已經轉帳','已经转账','轉咗錢','Transferred money','Transferi dinheiro'),
   l('已透露卡號','已透露卡号','已透露卡號','Shared card number','Forneci o n.º do cartão'),
   l('已透露其他敏感資料','已透露其他敏感资料','已透露其他敏感資料','Shared other sensitive info','Forneci outros dados sensíveis'),
   l('已回電','已回电','已回電','Called back','Liguei de volta')
 ]
 const bank=l('立即用銀行卡背面電話聯絡銀行或支付機構，說明經過，請求協助。','立即用银行卡背面电话联系银行或支付机构，说明经过，请求协助。','即刻用卡背電話搵銀行或者支付機構，講清楚發生咩事，請佢哋幫手。','Call your bank or payment provider immediately using the number on the back of your card, explain what happened, and ask for help.','Contacte imediatamente o seu banco ou prestador de pagamento através do número no verso do cartão, explique o sucedido e peça ajuda.')
 const report=l('儘快致電 993 報案，保留原訊息和交易紀錄。','尽快致电 993 报案，保留原短信和交易记录。','盡快打 993 報案，留低訊息同交易紀錄。','Call 993 as soon as possible to report it, and keep the original messages and transaction records.','Ligue para o 993 assim que possível para apresentar queixa e guarde as mensagens originais e os comprovativos.')
 const steps=[
 [t('有懷疑就先收線。'),t('請自行打開平常使用的官方 App 核實。')],
 [l('關閉網頁，不要再輸入資料或下載程式。','关闭网页，不要再输入资料或下载程序。','閂咗個網頁，唔好再打資料或者下載程式。','Close the web page. Do not enter any more details or download any apps.','Feche a página Web. Não introduza mais dados nem descarregue aplicações.'),l('如已輸入資料，請選上方對應情況。如已安裝程式，改用可信裝置求助。','如已输入资料，请选上方对应情况。如已安装程序，改用可信设备求助。','如果打咗資料，揀返上面嘅情況。如果裝咗程式，用另一部可信裝置求助。','If you already entered details, select the matching option above. If you installed an app, seek help using another trusted device.','Se já introduziu dados, escolha a opção correspondente acima. Se instalou uma aplicação, peça ajuda através de outro dispositivo fiável.')],
 [l('從可信裝置開啟官方服務，更改外洩及重用的密碼。','从可信设备打开官方服务，更改泄露及重复使用的密码。','用可信裝置開官方服務，改咗外洩同重用嘅密碼。','Open the official service on a trusted device and change the exposed password plus anywhere else you reused it.','Aceda ao serviço oficial num dispositivo fiável e altere a palavra-passe exposta bem como outras contas onde a reutilizou.'),l('如涉及銀行帳戶，立即聯絡銀行。','如涉及银行账户，立即联系银行。','關銀行戶口事就即刻搵銀行。','If it involves a bank account, contact your bank immediately.','Se envolver uma conta bancária, contacte imediatamente o banco.'),report],
 [l('立即聯絡發出驗證碼的機構，要求保護帳戶。','立即联系发出验证码的机构，要求保护账户。','即刻搵發出驗證碼嘅機構保護戶口。','Immediately contact the organization that sent the code and ask them to secure your account.','Contacte imediatamente a entidade que enviou o código e peça para proteger a sua conta.'),bank,report],
 [l('如仍在共享，立即停止共享並掛線。','如仍在共享，立即停止共享并挂断。','仲分享緊就即刻停低同收線。','If you are still sharing your screen, stop sharing and hang up immediately.','Se ainda estiver a partilhar o ecrã, pare a partilha e desligue imediatamente.'),l('不要再展示網銀畫面。如涉及金融資料，立即用可信裝置聯絡銀行。','不要再展示网银画面。如涉及金融资料，立即用可信设备联系银行。','唔好再畀人睇網銀。如果涉及銀行資料，即刻用可信裝置搵銀行。','Do not show your online banking screen again. If financial details were exposed, contact your bank immediately from a trusted device.','Não volte a mostrar o ecrã do homebanking. Se dados financeiros estiverem envolvidos, contacte o banco através de outro dispositivo fiável.'),report],
 [bank,report,l('停止追加付款，勿相信收費追回款項的承諾。','停止追加付款，不要相信收费追回款项的承诺。','唔好再畀錢，唔好信收費幫你追錢嘅承諾。','Do not send any more money, and ignore anyone promising to recover funds for a fee.','Não faça mais pagamentos nem confie em quem prometa recuperar o dinheiro mediante pagamento.')],
 [bank,report],
 [l('立即聯絡相關機構保護帳戶。如涉及銀行資料，請立即聯絡銀行。','立即联系相关机构保护账户。如涉及银行资料，请立即联系银行。','立即聯絡相關機構保護帳戶。如涉及銀行資料，請立即聯絡銀行。','Contact the relevant organization right away to protect your account. If banking info is involved, contact your bank immediately.','Contacte imediatamente a entidade em causa para proteger a conta. Se envolver dados bancários, ligue ao banco.'),report],
 [t('有懷疑就先收線。'),l('不要再撥打對方提供的號碼，請自行查找官方聯絡方式。','不要再拨打对方提供的号码，请自行查找官方联系方式。','不要再撥打對方提供的號碼，請自行查找官方聯絡方式。','Do not call the number provided by the caller again. Look up the official contact yourself.','Não volte a ligar para o número fornecido. Procure os contactos oficiais por iniciativa própria.')]
 ]
 return <div className="aid enter">
 <Head title={l('緊急求助','紧急求助','緊急求助','Emergency Help','Ajuda Urgente')} sub={l('先掛線，停止共享螢幕。已轉帳請立即聯絡銀行。','先挂断，停止共享屏幕。已转账请立即联系银行。','先收線，停止共享畫面。轉咗錢就即刻搵銀行。','Hang up and stop screen sharing first. If you paid, contact your bank immediately.','Desligue e pare a partilha de ecrã primeiro. Se já transferiu, contacte imediatamente o banco.')} icon="support"/>
 <div className="aidgrid"><section>
 <h2>{l('你遇到哪種情況？','你遇到哪种情况？','你遇到咩情況？','What happened?','O que aconteceu?')}</h2>
 {initial.length>0&&<p className="hint">{choice===undefined?l('已按你的分析結果展開指引。如有出入，請改選下方情況。','已按你的分析结果展开指引。如有出入，请改选下方情况。','已按你的分析結果展開指引。如有出入，請改選下方情況。','Showing steps matched to your analysis. Pick another option below if needed.','A mostrar passos de acordo com a análise. Escolha outra opção abaixo se necessário.'):<button className="tonal" onClick={()=>set(undefined)}>{l('恢復分析建議','恢复分析建议','恢復分析建議','Restore suggested steps','Repor passos sugeridos')}</button>}</p>}
 <div className="incidents">{labels.map((v,i)=><button key={i} onClick={()=>set(i)} aria-pressed={active.includes(i)}><Icon name={icons[i]}/>{v}</button>)}</div>
 {active.map(incident=><div className="steps enter" key={incident} aria-live="polite"><h3>{labels[incident]}</h3>{steps[incident].map((s,i)=><p key={i}><b>{i+1}</b>{s}</p>)}</div>)}
 </section>
 <aside><h2>{l('澳門司警熱線','澳门司警热线','澳門司警熱線','Macao PJ Hotlines','Linhas da PJ de Macau')}</h2>
 <p>{t('以下為澳門司警真實電話，請勿試撥。')}</p>
 <a href="tel:993"><Icon name="call"/>{t('報案熱線　993')}</a>
 <a href="tel:88007777"><Icon name="call"/>{t('防詐騙查詢　8800 7777')}</a>
 <details><summary>{l('如何上報詐騙線索？','如何上报诈骗线索？','點樣上報詐騙線索？','How to report a scam lead?','Como denunciar indícios de fraude?')}</summary>
 <p>{l('微信搜尋澳門司警官方帳號 PJ_Macao，進入「反詐程式」選「詐騙線索上報」。上報線索不能代替報案。','微信搜索澳门司警官方账号 PJ_Macao，进入「反诈程式」选「诈骗线索上报」。上报线索不能代替报案。','喺微信搵澳門司警官方帳號 PJ_Macao，入「反詐程式」揀「詐騙線索上報」。上報線索唔等於報案。','Search for the official Macao PJ account PJ_Macao on WeChat, open the anti-scam mini-program, and choose "Report Scam Lead". Submitting a lead does not replace filing a police report.','Pesquise a conta oficial da PJ de Macau PJ_Macao no WeChat, abra a aplicação antifraude e selecione «Denúncia de Indícios». Isto não substitui uma queixa formal.')}</p>
 <External url={pj}>{l('查看官方指引','查看官方指引','睇官方指引','View official guide','Ver guia oficial')}</External></details></aside></div></div>
}

export function Settings({choose,large,setLarge,care,setCare}:{care:boolean,setCare:(v:boolean)=>void,choose:(n:number)=>void,large:boolean,setLarge:(v:boolean)=>void}){
 const {l,t,lang}=useWords()
 return <div className="settings enter">
 <Head title={l('設定','设置','設定','Settings','Definições')} sub={l('調整語言與顯示方式','调整语言与显示方式','揀返啱你嘅顯示方式','Adjust language and display preferences','Ajuste o idioma e as opções de visualização')} icon="tune"/>
 <div className="setbox">
 <h2><Icon name="language"/>{t('介面語言')}</h2><div className="chips">{languageChoices.map(({name,i})=><button key={i} aria-pressed={i===lang} onClick={()=>choose(i)}>{i===lang&&<Icon name="check"/>}{name}</button>)}</div>
 <button className="switch" role="switch" aria-checked={care} onClick={()=>setCare(!care)}><Icon name="person"/><span>{l('長者關愛模式','长者关爱模式','長者關愛模式','Senior Care Mode','Modo Sénior')}<small>{l('大字、簡化首頁，分析後可轉發給家人','大字、简化首页，分析后可转发给家人','大字、簡化首頁，分析完可以轉發畀屋企人','Larger text, simplified home screen, and easy sharing to family','Letra maior, ecrã inicial simplificado e partilha fácil com a família')}</small></span><i/></button>
 {!care&&<button className="switch" role="switch" aria-checked={large} onClick={()=>setLarge(!large)}><Icon name="text_increase"/>{t('放大文字')}<i/></button>}
 </div>
</div>
}

export function Findings({result,thread,text}:{result:NonNullable<ReturnType<typeof useCloud>['result']>,thread:ReturnType<typeof useCloud>['thread'],text:string}){
 const {l,t}=useWords()
 const cases=baseCases(l)
 const has=(k:string)=>result.hits.some(x=>x.kind===k)
 const source=has('remote')?cases[1]:has('pressure')||has('callback')?cases[0]:cases[2]
 const steps=[
   l('施加壓力','施加压力','催你快啲','Pressure','Pressão'),
   l('引導操作','引导操作','叫你跟住做','Action request','Pedido de ação'),
   l('敏感資料','敏感资料','敏感資料','Sensitive data','Dados sensíveis'),
   l('款項轉移','款项转移','轉錢','Money transfer','Transferência')
 ]
 const fragments=highlight(text,result.hits.filter(h=>h.origin==='text').map(h=>h.quote))
 const stages=fields.map(field=>result.progress[field])
 const labels={
   done:l('你已操作','你已操作','你已操作','You acted','Ação efetuada'),
   declined:l('你確認未操作','你确认未操作','你確認未操作','You declined','Recusado'),
   requested:l('對方要求','对方要求','對方要求','Requested','Solicitado'),
   mentioned:l('已提及','已提及','已提及','Mentioned','Mencionado'),
   not_found:l('未見相關線索','未见相关线索','未見相關線索','Not detected','Não detetado')
 }
 const {reply,busy,draft,setDraft,alert}=thread
 const {followUp,history}=result
 return <>
 <details><summary><Icon name="visibility"/>{l('查看判斷依據','查看判断依据','睇判斷依據','Why this result?','Ver fundamentos')}<Icon name="expand_more"/></summary>
 <h3>{t('話術 X 光')}</h3>
 {text&&<p className="evidence">{fragments.map((part,i)=>i%2?<mark key={i}>{part}</mark>:part)}</p>}
 {!result.hits.length&&<p>{l('暫無可引用的風險線索。','暂无可引用的风险线索。','暫無可引用的風險線索。','No specific risk clues quoted.','Sem indícios de risco citados.')}</p>}
 {result.hits.map((h,i)=><p key={i}><small>{h.origin==='reply'?l('你的補充','你的补充','你的補充','Your reply','A sua resposta')+' · ':''}{labels[h.stage]}</small> <mark>{h.quote}</mark> {h.reason}</p>)}
 <section className="progress"><h3>{l('詐騙進度線索','诈骗进度线索','騙案進度線索','Scam progress clues','Sinais de progressão do esquema')}</h3>
 <p>{l('對方提出要求，不代表你已操作。','对方提出要求，不代表你已操作。','對方有要求，唔代表你做咗。','A request does not mean you acted on it.','Um pedido da outra parte não significa que o tenha feito.')}</p>
 <div>{steps.map((s,i)=><span className={['not_found','declined'].includes(stages[i])?'':'found'} key={i}><b>{i+1}</b>{s}<small>{labels[stages[i]]}</small></span>)}</div></section>
 {extractAddresses(text).map(url=><Lens key={url} value={url}/>)}
 {!!result.hits.length&&<div className="related"><b>{l('相關官方資料','相关官方资料','相關官方資料','Related official info','Informação oficial relacionada')}</b><br/><External url={source.url}>{source.source}</External></div>}</details>
 <Predictions result={result}/>
 <details className="follow"><summary><Icon name="chat"/>{history.length===3?l('補充紀錄','补充记录','補充紀錄','Follow-up history','Histórico de detalhes'):l('補充資料再分析','补充资料再分析','補充資料再分析','Add details & re-analyze','Acrescentar detalhes e reanalisar')}<Icon name="expand_more"/></summary>
 {history.map((turn,i)=><div className="exchange" key={i}><b>{turn.question}</b><p>{turn.answer}</p></div>)}
 {history.length<3&&<>
 {followUp&&<><p lang={result.locale}><b>{followUp.question}</b></p>
 <small>{l('點選即送出，或自行輸入回答。','点选即发送，或自行输入回答。','撳選項即送出，亦可以自己打字。','Tap an option to send, or type your own answer.','Prima uma opção para enviar ou escreva a sua resposta.')}</small>
 <div className="chips" lang={result.locale}>{followUp.answers.map(value=><button disabled={busy} key={value} onClick={()=>reply(value)}>{value}</button>)}</div></>}
 <form onSubmit={e=>{e.preventDefault();reply(draft)}}>
 <label htmlFor="reply">{followUp?l('自行回答','自行回答','自己答','Write your own answer','Escrever a própria resposta'):l('補充其他資料','补充其他资料','補充其他資料','Add other details','Acrescentar outros detalhes')}</label>
 <textarea id="reply" rows={2} value={draft} disabled={busy} maxLength={500} onChange={e=>setDraft(e.target.value)} aria-describedby="privacy"/>
 <small id="privacy">{l('請勿輸入姓名、電話、密碼或驗證碼。','请勿输入姓名、电话、密码或验证码。','請勿輸入姓名、電話、密碼或驗證碼。','Do not enter names, phone numbers, passwords, or codes.','Não introduza nomes, telefones, palavras-passe ou códigos.')} {draft.length}/500</small>
 <button type="submit" className="primary" disabled={busy||!draft.trim()}>{busy?l('正在分析…','正在分析…','分析緊…','Analyzing…','A analisar…'):l('確認送出並再分析','确认发送并重新分析','確認送出再分析','Send & re-analyze','Enviar e reanalisar')}</button>
 </form></>}
 </details>
 {alert}

 </>
}

type Report=NonNullable<ReturnType<typeof useCloud>['result']>
function Predictions({result:r}:{result:Report}){
 const {l}=useWords()
 const steps=r.predictions
 if(!steps?.length)return null
 return <details><summary><Icon name="shield"/>{l('騙徒下一步預測','骗子下一步预测','騙徒下一步可能點做？','Likely next scammer move','Possível próximo passo do burlão')}<Icon name="expand_more"/></summary>
 <small>{l('AI 根據本次線索作出推測，尚未證實。','AI 根据本次线索作出推测，尚未证实。','AI 根據本次線索作出推測，尚未證實。','AI estimate based on these clues; not confirmed.','Estimativa da IA com base nos indícios; não confirmada.')}</small>
 <ul lang={r.locale}>{steps.map((step,i)=><li key={i}><mark>{step.quote}</mark><p>{step.next}</p></li>)}</ul>
 <p className="advice" lang={r.locale}>{r.advice}</p></details>
}

export function Family({result,channel}:{result:Report;channel:string}){
 const {l,t,lang}=useWords()
 const [note,setNote]=useState('')
 const area=React.useRef<HTMLTextAreaElement>(null)
 const type=channel==='call'?l('來電','来电','來電','Call','Chamada'):channel==='picture'?l('截圖','截图','截圖','Screenshot','Captura de ecrã'):l('短訊','短信','短訊','Message','Mensagem')
 const clues=[
   l('催促或施壓','催促或施压','催促或施壓','Urgency/pressure','Pressão/urgência'),
   l('要求操作','要求操作','要求操作','Action requested','Pedido de ação'),
   l('敏感資料','敏感资料','敏感資料','Sensitive info','Dados sensíveis'),
   l('轉帳','转账','轉帳','Transfer','Transferência')
 ].filter((_,i)=>['mentioned','requested'].includes(result.progress[fields[i]]))
 const sep=lang>=3?', ':'、'
 const text=[
   l('可以打電話給我，一起核實一下嗎？','可以打电话给我，一起核实一下吗？','可唔可以打畀我，一齊睇吓？','Could you call me so we can double-check this together?','Pode ligar-me para confirmarmos isto juntos?'),
   type+' · AI '+l('初步判斷','初步判断','初步判斷','initial check','análise inicial')+'「'+t(result.label)+'」',
   clues.length?l('提及的線索','提及的线索','提及的線索','Clues noted','Indícios detetados')+' · '+clues.join(sep):''
 ].filter(Boolean).join('\n')
 async function copy(){
  try{await navigator.clipboard.writeText(text);setNote(l('已複製，可貼到家人對話中。','已复制，可粘贴到家人对话中。','已複製，可貼到家人對話中。','Copied. You can paste it into a family chat.','Copiado. Pode colar numa conversa de família.'))}
  catch{
   area.current?.focus();area.current?.select()
   let copied=false
   try{copied=!!area.current&&document.execCommand('copy')}catch{}
   setNote(copied?l('已複製，可貼到家人對話中。','已复制，可粘贴到家人对话中。','已複製，可貼到家人對話中。','Copied. You can paste it into a family chat.','Copiado. Pode colar numa conversa de família.'):l('請長按上方文字複製。','请长按上方文字复制。','請長按上方文字複製。','Press and hold the text above to copy.','Mantenha premido o texto acima para copiar.'))
  }
 }
 async function share(){
  setNote('')
  if(typeof navigator.share!=='function'){
   setNote(window.isSecureContext
     ?l('此瀏覽器不支援一鍵轉發，請按「複製摘要」。','此浏览器不支持一键转发，请按「复制摘要」。','此瀏覽器不支援一鍵轉發，請按「複製摘要」。','Quick share is not supported in this browser. Tap "Copy summary" instead.','A partilha rápida não é suportada neste navegador. Prima «Copiar resumo».')
     :l('此連線無法開啟一鍵轉發。請使用 HTTPS 網址，或按「複製摘要」。','此连接无法打开一键转发。请使用 HTTPS 网址，或按「复制摘要」。','此連線無法開啟一鍵轉發。請使用 HTTPS 網址，或按「複製摘要」。','Quick share requires HTTPS. Please tap "Copy summary" instead.','A partilha rápida requer HTTPS. Prima «Copiar resumo».'))
   return
  }
  try{await navigator.share({text})}
  catch(e){if(!(e instanceof Error&&e.name==='AbortError'))setNote(l('無法開啟一鍵轉發，請按「複製摘要」。','无法打开一键转发，请按「复制摘要」。','無法開啟一鍵轉發，請按「複製摘要」。','Could not open share sheet. Tap "Copy summary" instead.','Não foi possível abrir a partilha. Prima «Copiar resumo».'))}
 }
 return <details className="family"><summary><Icon name="person"/>{l('轉發給家人','转发给家人','轉發畀屋企人','Share with family','Partilhar com a família')}<Icon name="expand_more"/></summary>
 <label htmlFor="family">{l('轉發摘要','转发摘要','轉發摘要','Summary to share','Resumo para partilhar')}</label>
 <textarea ref={area} id="family" readOnly rows={5} value={text}/>
 <div className="row"><button className="primary" onClick={share}><Icon name="share"/>{l('一鍵轉發','一键转发','一鍵轉發','Share','Partilhar')}</button>
 <button className="tonal" onClick={copy}>{l('複製摘要','复制摘要','複製摘要','Copy summary','Copiar resumo')}</button></div>
 <p role="status">{note}</p></details>
}

type DomainReport={level:'high'|'verify'|'low'|'insufficient';domain:string|null;reason:string;spelling:{actual:string;expected:string}|null;advice:string}
export function Lookup(){
 const {l}=useWords()
 return <section className="panel enter"><h1>{l('網址放大鏡','网址放大镜','網址放大鏡','URL Magnifier','Lupa de URL')}</h1>
 <p className="hint">{l('由 AI 分析網域拼寫和偽裝線索，不會開啟網站。','由 AI 分析域名拼写和伪装线索，不会打开网站。','AI 幫你睇網址有冇可疑之處，唔會開網站。','AI checks the domain spelling and look-alike clues without opening the site.','A IA analisa a ortografia do domínio e sinais de falsificação sem abrir o site.')}</p>
 <Lens/></section>
}
function Lens({value}:{value?:string}){
 const {l,t,lang}=useWords()
 const [raw,write]=useState(value??'')
 const [report,setReport]=useState<DomainReport>()
 const [error,warn]=useState(false)
 const [busy,setBusy]=useState(false)
 const active=React.useRef<AbortController|null>(null)
 const modal=React.useRef<HTMLDialogElement>(null)
 const address=inspectAddress(raw)
 const display=(host:string)=>host.replaceAll('.','[.]')
 function reset(){setReport(undefined);warn(false)}
 function cancel(){active.current?.abort();active.current=null;setBusy(false)}
 React.useEffect(()=>()=>{active.current?.abort();active.current=null},[])
 React.useEffect(reset,[lang])
 async function analyze(){
  if(!address||active.current)return
  modal.current?.close()
  const c=new AbortController()
  active.current=c
  setBusy(true);reset()
  const timer=setTimeout(()=>c.abort(),98000)
  try{
   const res=await fetch('/api/v1/analyze',{method:'POST',signal:c.signal,headers:{'Content-Type':'application/json'},
     body:JSON.stringify({channel:'lookup',locale:codes[lang],address,consent:true})})
   const data=await res.json()
   if(!res.ok||!data.reason||!data.advice)throw Error()
   if(active.current===c)setReport(data)
  }catch{if(active.current===c)warn(true)}
  finally{clearTimeout(timer);if(active.current===c){active.current=null;setBusy(false)}}
 }
 return <section className="lens">
 {value&&<h3><Icon name="manage_search"/>{l('網址放大鏡','网址放大镜','網址放大鏡','URL Magnifier','Lupa de URL')}</h3>}
 {report?.spelling&&address?<div className="original-host">
 <small>{l('原網址的主機名稱','原网址的主机名称','原網址的主機名稱','Original hostname','Nome de anfitrião original')}</small>
 <Spelling host={address.host} report={report} original/>
 {!value&&<button className="tonal" onClick={()=>{reset();requestAnimationFrame(()=>document.getElementById('lookup')?.focus())}}>{l('修改網址','修改网址','修改網址','Edit URL','Editar URL')}</button>}
 </div>:value?<bdi dir="ltr">{address&&display(address.host)}</bdi>:
 <label>{l('貼上網址或網域','粘贴网址或域名','貼上網址或網域','Paste a URL or domain','Cole um URL ou domínio')}<input id="lookup" dir="ltr" inputMode="url" autoComplete="off" spellCheck={false} maxLength={4096} value={raw} placeholder="example.org" onChange={e=>{write(e.target.value);reset()}}/></label>}
 {raw.trim()&&!address&&<p role="alert">{l('請輸入完整網域或 HTTP(S) 網址。','请输入完整域名或 HTTP(S) 网址。','請輸入完整網域或 HTTP(S) 網址。','Please enter a full domain or HTTP(S) URL.','Introduza um domínio completo ou URL HTTP(S).')}</p>}
 {offline?<p>{l('請使用本機伺服器網址進行 AI 分析。','请使用本机服务器网址进行 AI 分析。','請使用本機伺服器網址進行 AI 分析。','Open the local server URL to use AI analysis.','Aceda ao endereço do servidor local para usar a análise por IA.')}</p>:
 <div className="row">
 {!value&&<button className="tonal" onClick={()=>{write(raw?'':'bank.com.mo.example.org');reset()}}>{raw?t('清除'):l('填入示例','填入示例','填入示例','Try example','Usar exemplo')}</button>}
 <button className="primary" disabled={!address||busy} onClick={()=>modal.current?.showModal()}>{l('AI 分析網址','AI 分析网址','AI 分析網址','Analyze URL','Analisar URL')}</button></div>}
 <dialog className="consent" ref={modal}><article>
 <h2>{l('送出前確認','发送前确认','送出前確認','Confirm before sending','Confirmar antes de enviar')}</h2>
 <p>{l('只把以下主機名稱、協議和是否含登入欄位送交第三方 AI。請確認主機名稱沒有私人資料。','只把以下主机名称、协议和是否含登录字段发送给第三方 AI。请确认主机名称没有私人资料。','只把以下主機名稱、協議和是否含登入欄位送交第三方 AI。請確認主機名稱沒有私人資料。','Only the hostname, protocol, and whether login credentials were present will be sent to a third-party AI. Make sure the hostname contains no personal info.','Apenas o nome de anfitrião, o protocolo e a presença de dados de início de sessão serão enviados para uma IA externa. Certifique-se de que o endereço não contém dados pessoais.')}</p>
 {address&&<div>{l('待分析網址','待分析网址','待分析網址','URL to analyze','URL a analisar')}<bdi dir="ltr">{address.scheme&&address.scheme+'://'}{display(address.host)}</bdi>{address.hasLogin&&l('含登入欄位，已移除內容','含登录字段，已移除内容','含登入欄位，已移除內容','Contains login field (removed)','Contém campos de login (removidos)')}</div>}
 <button className="primary" onClick={analyze}>{l('同意並分析','同意并分析','同意並分析','Agree & analyze','Concordar e analisar')}</button>
 <button onClick={()=>modal.current?.close()}>{l('取消','取消','取消','Cancel','Cancelar')}</button></article></dialog>
 {busy&&<AnalysisScreen lang={lang} subject={l('AI 正在分析網域','AI 正在分析域名','AI 正在分析網域','AI is analyzing the domain','A IA está a analisar o domínio')} cancel={cancel}/>}
 {error&&<p role="alert">{l('AI 未能完成網址分析，請稍後再試。','AI 未能完成网址分析，请稍后再试。','AI 未能完成網址分析，請稍後再試。','AI could not finish analyzing the URL. Please try again later.','A IA não conseguiu concluir a análise do URL. Tente novamente mais tarde.')}</p>}
 {report&&address&&<div aria-live="polite" className={'verdict '+report.level}>
 <h3>AI · {t(({high:'高風險',verify:'待核實',low:'暫未見明顯風險',insufficient:'資料不足'})[report.level])}</h3>
 <Spelling host={address.host} report={report}/>
 {report.domain&&<small>{l('黃底是 AI 辨識的主網域。','黄底是 AI 识别的主域名。','黃底是 AI 辨識的主網域。','Yellow highlights the main domain identified by AI.','A amarelo está o domínio principal identificado pela IA.')}</small>}
 <p>{report.reason}</p>
 <strong>{report.advice}</strong>
 <small>{l('AI 未查證網站內容或持有人，不能保證安全。','AI 未查证网站内容或持有人，不能保证安全。','AI 未查證網站內容或持有人，不能保證安全。','AI has not checked site contents or ownership and cannot guarantee safety.','A IA não verificou o conteúdo nem o titular do site; não garante segurança.')}</small></div>}
 </section>
}

function Spelling({host,report,original=false}:{host:string;report:DomainReport;original?:boolean}){
 const {l}=useWords()
 const {domain,spelling}=report
 const start=spelling?host.indexOf(spelling.actual):-1
 const parts=spelling?spellingDiff(spelling.actual,spelling.expected):[]
 const changes=new Set<number>()
 const missing=new Set<number>()
 let position=start
 for(const part of parts){
  if(part.actual){
   if(part.changed)changes.add(position)
   position++
  }else missing.add(position)
 }
 const boundary=domain?host.length-domain.length:host.length
 const letters=[...host].map((c,i)=><React.Fragment key={i}>{missing.has(i)&&<i className="gap-mark" aria-label={l('缺字','缺字','缺字','missing character','caráter em falta')}/>}{changes.has(i)?<em className="typo">{c}</em>:c==='.'?'[.]':c}</React.Fragment>)
 if(original)return <><bdi dir="ltr">{letters}{missing.has(host.length)&&<i className="gap-mark"/>}</bdi>
 <small>{l('紅底標出多出或被替換的字元。','红底标出多出或被替换的字符。','紅底標出多出或被替換的字元。','Red marks extra or substituted characters.','A vermelho estão os carateres extra ou substituídos.')}{missing.size>0&&l('紅色三角標出缺字位置。','红色三角标出缺字位置。','紅色三角標出缺字位置。',' Red triangles mark missing characters.',' Triângulos vermelhos indicam carateres em falta.')}</small></>
 return <>
 <bdi dir="ltr">{letters.slice(0,boundary)}{domain&&<mark>{letters.slice(boundary)}</mark>}</bdi>
 {spelling&&<div className="spelling">
 <small>{l('AI 推測的品牌拼寫','AI 推测的品牌拼写','AI 推測的品牌拼寫','Suggested brand spelling','Ortografia provável da marca')}</small>
 <bdi dir="ltr">{parts.map((p,i)=>p.changed&&p.expected?<em key={i} className="expected">{p.expected}</em>:p.expected)}</bdi>
 <small>{l('藍色標示缺少或應替換的字元。','蓝色标出缺少或应替换的字符。','藍色標示缺少或應替換的字元。','Blue marks missing or expected characters.','A azul estão os carateres em falta ou esperados.')}</small>
 </div>}
 </>
}
