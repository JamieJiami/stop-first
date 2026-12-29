import React,{useState,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import Guardian from './Guardian'
import {Icon} from './Icon'
import ImageInput from './ImageInput'
import {aidIncidents,options} from './input'
import './style.css'
import {offline,useCloud} from './Cloud'

import {Locale,Navigation,Learn,Help,Settings,Findings,Lookup,Family,type Tab} from './Extras'
import './pages.css'
type Channel='call'|'sms'|'picture'|'lookup'
type Page='home'|Channel|'result'
function preference(k:string){try{return localStorage.getItem(k)==='1'}catch{return false}}
type Sheet='about'|'verify'
import {LanguageMenu} from './LanguageMenu'
import {codes,translate,words} from './language'
import {PracticeGuard} from './Training'
function App(){
  const [lang,choose]=useState(()=>{
    try{return Math.max(0,codes.indexOf(localStorage.getItem('locale')||''))}catch{return 0}
  })
  const t=translate(lang)
  const l=words(lang)
  const [tab,go]=useState<Tab>('home')
  const practiceGuard=useRef<((proceed:()=>void)=>void)|null>(null)
  function navigate(proceed:()=>void){
    if(practiceGuard.current)practiceGuard.current(proceed)
    else proceed()
  }
  const [image,setImage]=useState('')
  const [care,setCare]=useState(()=>preference('care'))
  useEffect(()=>()=>{if(image)URL.revokeObjectURL(image)},[image])
  useEffect(()=>{
    document.documentElement.lang=codes[lang]
    document.title=t('先停一停')+' · '+t('澳門防詐小幫手')
    try{localStorage.setItem('locale',codes[lang])}catch{}
  },[lang])
  const examples=[t('客服話唔取消就扣錢，叫我讀出驗證碼。'),t('您的漫遊服務已啟用，請自行查看帳單。'),t('提防假客服，切勿向人透露驗證碼。')]

  const [page,setPage]=useState<Page>('home')
  const [channel,setChannel]=useState<Channel>('call')
  const [sheet,setSheet]=useState<Sheet>('about')
  const [large,setLarge]=useState(()=>preference('large'))
  useEffect(()=>{try{localStorage.setItem('care',care?'1':'0');localStorage.setItem('large',large?'1':'0')}catch{}},[large,care])
  const [selected,pick]=useState<number[]>([])
  const [text,write]=useState('')
  const [error,warn]=useState('')
  const modal=useRef<HTMLDialogElement>(null)
  const main=useRef<HTMLElement>(null)
  const cloud=useCloud(lang,channel,text,selected,image,()=>{setPage('result');window.scrollTo(0,0)})
  const result=cloud.result
  const incidents=page==='result'&&result?aidIncidents(result.hits):[]
  const call=channel==='call'
  const home=page==='home'
  function show(s:Sheet){setSheet(s);modal.current?.showModal()}
  function clear(){cloud.clear();setImage('');write('');pick([]);warn('')}
  function reset(){go('home');clear();setPage('home')}
  function start(p:Channel){clear();setChannel(p);setPage(p)}
  function toggle(i:number){
    cloud.clear()
    warn('')
    pick(selected.includes(i)?selected.filter(n=>n!==i):i===6?[6]:[...selected.filter(n=>n!==6),i])
  }
  function analyze(){
    if(!selected.length&&!text.trim()){
      warn('請貼上完整短訊，或講多一點對方叫你做甚麼。');return
    }
    cloud.open()
  }
  useEffect(()=>{window.scrollTo(0,0);main.current?.focus({preventScroll:true})},[page,tab])
  return <Locale.Provider value={lang}><div className={care?'app large care':large?'app large':'app'}>
    <header>
      <button className="brand" onClick={()=>navigate(reset)}><Icon name="verified_user"/>{t('先停一停')}</button>
      <div className="tools">
        <LanguageMenu lang={lang} choose={choose}/>
        <button hidden={care} aria-pressed={large} aria-label={t('放大文字')} title={t('放大文字')} onClick={()=>setLarge(!large)}><Icon name="text_increase"/></button>
        <button aria-label={t('使用說明')} onClick={()=>show('about')}><Icon name="help"/><span className="caption">{t('使用說明')}</span></button>
      </div>
    </header>
    <Navigation tab={tab} go={next=>{if(next!==tab)navigate(()=>go(next))}}/>
    <main ref={main} tabIndex={-1} className={tab==='home'&&!home||tab==='settings'?'inside':''}>
    {tab==='learn'?<PracticeGuard.Provider value={practiceGuard}><Learn/></PracticeGuard.Provider>:tab==='help'?<Help initial={incidents}/>:tab==='settings'?<Settings {...{choose,large,setLarge,care,setCare}}/>:<>
      {home?<div className="enter">
        <section className="hero">
          <div><h1>{t('有懷疑？')}<br/><em>{t('先停一停')}</em></h1>
          <p>{t('先別轉帳，別透露驗證碼。')}<br/>{t('選擇你遇到的情況，一起查清楚。')}</p></div>
          <Guardian/>
        </section>
        <div className={care?"choices care-choices":"choices"}>
          <button className="choice phone" onClick={()=>start('call')}>
            <span className="tile"><Icon name="call"/></span>
            <span><strong>{t('可疑來電')}</strong><small>{t('揀選對方叫你做的事')}</small></span>
            <Icon name="arrow_forward"/>
          </button>
          <button className="choice sms" onClick={()=>start('sms')}>
            <span className="tile"><Icon name="chat"/></span>
            <span><strong>{t('可疑短訊')}</strong><small>{t('貼上短訊或對話內容')}</small></span>
            <Icon name="arrow_forward"/>
          </button>
          <button className="choice picture" onClick={()=>start('picture')}>
            <span className="tile"><Icon name="image"/></span>
            <span><strong>{l('截圖分析','截图分析','截圖分析','Screenshot check','Analisar captura')}</strong><small>{l('選擇可疑截圖','选择可疑截图','揀可疑截圖','Choose a suspicious screenshot','Escolha uma captura suspeita')}</small></span><Icon name="arrow_forward"/>
          </button>
          <button className="choice lookup" onClick={()=>start('lookup')}>
            <span className="tile"><Icon name="manage_search"/></span>
            <span><strong>{l('網址放大鏡','网址放大镜','網址放大鏡','URL Magnifier','Lupa de URL')}</strong><small>{l('AI 辨析網域','AI 辨析域名','AI 幫你睇網址','AI domain inspection','Análise de domínios por IA')}</small></span><Icon name="arrow_forward"/>
          </button>
        </div>
      </div>:<>
        <button className="back" onClick={()=>page==='result'?(cloud.edit(),setPage(channel)):reset()}><Icon name="arrow_back"/>{page==='result'?t('返回修改'):t('返回首頁')}</button>
        {page==='lookup'?<Lookup/>:page!=='result'?<section className="panel enter" key={page}>
          {channel==='picture'?<ImageInput image={image} setImage={v=>{cloud.clear();setImage(v)}} analyze={()=>cloud.open()}/>:<>
          <h1>{call?t('對方叫你做咩？'):t('貼上可疑短訊')}</h1>
          {call?<><p className="hint">{t('可選多項，唔使記得整段對話。')}</p>
            <div className="chips">{options.map((item,i)=><button key={item} aria-pressed={selected.includes(i)} onClick={()=>toggle(i)}>{selected.includes(i)&&<Icon name="check"/>}{t(item)}</button>)}</div>
            <div role="status" className="advice"><Icon name="phone_in_talk"/><div><b>{t('有懷疑就先收線。')}</b><br/>{t('「我自己查返，唔該，再見。」')}</div></div></>:<>
            <p className="hint">{t('請先刪除姓名、電話、密碼及驗證碼等私人資料。')}</p>
            <div className="chips examples">{examples.map((item,i)=><button key={i} disabled={!!text&&text!==item&&!examples.includes(text)} aria-pressed={text===item} onClick={()=>{cloud.clear();write(item);warn('')}}>{[t('扣款例子'),t('漫遊例子'),t('防騙例子')][i]}</button>)}</div></>}
          <label htmlFor="input">{call?t('補充對話（選填）'):t('短訊內容')}</label>
          <textarea id="input" rows={call?2:5} maxLength={4000} placeholder={call?t('例如：佢話係抖音客服…'):t('在此長按貼上或輸入文字…')} value={text} onChange={e=>{cloud.clear();write(e.target.value);warn('')}}/>
          {error&&<p role="alert">{t(error)}</p>}
          <div className="row"><button className="tonal" onClick={clear}><Icon name="delete"/>{t('清除')}</button><button className="primary" onClick={analyze}>{t('查看結果')}<Icon name="arrow_forward"/></button></div>
          </>}
        </section>:result&&<section className="report enter">
          <div aria-live="polite" className={'verdict '+result.level}>
            <div className="eyebrow">{l('AI分析','AI分析','AI分析','AI Analysis','Análise por IA')}</div>
            <h1><Icon name={result.level==='high'?'warning':result.level==='low'?'shield':'info'}/>{t(result.label)}</h1>
            <p lang={result.locale}>{result.reason}</p>
            <strong lang={result.locale}>{result.advice}</strong>
          </div>
          <div className="row"><button className="primary" onClick={()=>show('verify')}>{t('官方核實')}<Icon name="arrow_forward"/></button><button className="tonal" onClick={reset}>{t('清除再查')}</button></div>
          {incidents.length>0&&<button className="emergency" onClick={()=>go('help')}><Icon name="support"/><b>{l('查看對應的緊急求助步驟','查看对应的紧急求助步骤','睇返相關緊急求助步驟','View matching emergency help steps','Ver passos de ajuda urgente correspondentes')}</b><Icon name="chevron_right"/></button>}
          {result.locale!==codes[lang]&&<button className="tonal" disabled={cloud.thread.busy} onClick={()=>cloud.open()}>{l('用目前語言重新分析','用当前语言重新分析','用而家嘅語言再分析','Re-analyze in current language','Reanalisar no idioma atual')}</button>}
          {care&&<Family key={result.history.length} result={result} channel={channel}/>}
          <Findings {...{result,text}} thread={cloud.thread}/>
        </section>}
      </>}
      {!incidents.length&&<button className="emergency" onClick={()=>go('help')}><Icon name="support"/><span>{t('已經轉帳或透露資料？')}<b>{t('立即求助')}</b></span><Icon name="chevron_right"/></button>}
      </>}
      {(!['result','lookup'].includes(page)||tab!=='home')&&<footer><Icon name="lock"/>{t('aiFooter')}</footer>}
      {offline&&<a className="out" href="http://127.0.0.1:5173/">{l('啟動後端後，開啟 AI 版','启动后端后，打开 AI 版','啟動後端後，開啟 AI 版','Start the server to open the AI version','Inicie o servidor para abrir a versão com IA')}</a>}
    </main>
    {cloud.prompt}
    <dialog ref={modal} aria-labelledby="sheet-title" onClick={e=>{if(e.target===modal.current)modal.current.close()}}>
      <article>
        <div className="title"><h2 id="sheet-title">{{about:t('使用說明'),verify:t('澳門官方核實方式')}[sheet]}</h2><button aria-label={t('關閉')} onClick={()=>modal.current?.close()}><Icon name="close"/></button></div>
        {sheet==='about'?<>
          <h3>{t('接到可疑來電')}</h3><p>{t('先掛線，再選「可疑來電」，勾選對方的要求，不需要提供真實號碼。')}</p>
          <h3>{t('收到可疑短訊')}</h3><p>{t('移除私人資料後貼上文字，或選一個例子試試。按「查看結果」了解原因和下一步。')}</p>
          <p className="advice">{t('aiNotice')}</p>
          <button className="primary" onClick={()=>modal.current?.close()}>{t('知道了')}</button>
        </>:<>
          <p>{t('自行開啟已安裝的官方 App，或用帳單、銀行卡上的聯絡方式查詢。不要使用可疑訊息提供的號碼。')}</p>
          <p>{t('以下為澳門司警真實電話，請勿試撥。')}</p>
          <a href="tel:993"><Icon name="call"/>{t('報案熱線　993')}</a>
          <a href="tel:88007777"><Icon name="call"/>{t('防詐騙查詢　8800 7777')}</a>
        </>}
      </article>
    </dialog>
  </div></Locale.Provider>
}
createRoot(document.getElementById('root')!).render(<App/>)
