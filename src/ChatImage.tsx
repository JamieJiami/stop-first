import React from 'react'
import type {ChatImageData} from './chatTemplates'
import {Icon} from './Icon'
import './chatImages.css'

const copy={
 workId:['工作證','工作证','工作證','Staff ID','Cartão de funcionário'],
 issuingOrg:['發證機構','发证机构','發證機構','Issuing Org','Entidade emissora'],
 department:['部門','部门','部門','Department','Departamento'],
 name:['姓名','姓名','姓名','Name','Nome'],
 position:['職位','职位','職位','Title','Cargo'],
 idNo:['證件編號','证件编号','證件編號','ID No.','N.º de identificação'],
 issueDate:['簽發日期','签发日期','簽發日期','Issue Date','Data de emissão'],
 note:['備註','备注','備註','Note','Nota'],
 arrestWarrant:['刑事拘捕令','刑事拘捕令','刑事拘捕令','Arrest Warrant','Mandado de Detenção'],
 agency:['簽發機關','签发机关','簽發機關','Agency','Entidade'],
 caseNo:['案號','案号','案號','Case No.','Processo n.º'],
 arrestee:['被拘捕人','被拘捕人','被拘捕人','Subject','Visado'],
 charge:['涉嫌','涉嫌','涉嫌','Charge','Acusação'],
 signer:['簽發人','签发人','簽發人','Issued by','Emitido por'],
 body:['命令正文','命令正文','命令正文','Order','Ordem'],
 seal:['印章','印章','印章','Seal','Selo'],
 freezeOrder:['凍結管收執行命令','冻结管收执行命令','凍結管收執行命令','Account Freeze Order','Ordem de Congelamento'],
 holder:['帳戶持有人','账户持有人','帳戶持有人','Account Holder','Titular da conta'],
 account:['帳戶','账户','帳戶','Account','Conta'],
 freezeAmount:['凍結金額','冻结金额','凍結金額','Frozen Amount','Montante congelado'],
 deadline:['執行期限','执行期限','執行期限','Deadline','Prazo'],
 executor:['執行人','执行人','執行人','Officer','Agente'],
 classified:['機密','机密','機密','CONFIDENTIAL','CONFIDENCIAL'],
 classifiedDoc:['機密案件公文','机密案件公文','機密案件公文','Confidential Case Notice','Ofício Confidencial'],
 subject:['涉案人員／主題','涉案人员／主题','涉案人員／主題','Subject','Assunto'],
 summary:['案情摘要','案情摘要','案情摘要','Summary','Resumo'],
 handler:['承辦人','承办人','承辦人','Handler','Responsável'],
 systemBackend:['系統異常後台','系统异常后台','系統異常後台','System Alert Console','Consola de Alerta do Sistema'],
 platform:['平台','平台','平台','Platform','Plataforma'],
 status:['狀態','状态','狀態','Status','Estado'],
 time:['時間','时间','時間','Time','Hora'],
 alertTitle:['系統提示','系统提示','系統提示','System Alert','Alerta do Sistema'],
 monitoring:['監控中','监控中','監控中','Monitoring','A monitorizar'],
 investment:['投資帳戶','投资账户','投資帳戶','Investment Account','Conta de Investimento'],
 balance:['餘額','余额','餘額','Balance','Saldo'],
 profit:['累計收益','累计收益','累計收益','Total Profit','Lucro acumulado'],
 withdrawStatus:['提款狀態','提款状态','提款狀態','Withdrawal Status','Estado do levantamento'],
 date:['日期','日期','日期','Date','Data'],
 customs:['海關扣留通知','海关扣留通知','海關扣留通知','Customs Detention Notice','Aviso de Retenção Alfandegária'],
 tracking:['追蹤編號','追踪编号','追蹤編號','Tracking No.','N.º de seguimento'],
 item:['物品','物品','物品','Item','Artigo'],
 customsFee:['應繳費用','应缴费用','應繳費用','Fee Due','Taxa a pagar'],
 customsDeadline:['期限','期限','期限','Deadline','Prazo'],
 hospital:['醫院','医院','醫院','Hospital','Hospital'],
 bill:['住院費用催繳單','住院费用催缴单','住院費用催繳單','Hospital Payment Notice','Aviso de Pagamento Hospitalar'],
 patient:['病人','病人','病人','Patient','Doente'],
 diagnosis:['診斷','诊断','診斷','Diagnosis','Diagnóstico'],
 hospitalAmount:['應繳金額','应缴金额','應繳金額','Amount Due','Valor em dívida'],
 feeDue:['繳費期限','缴费期限','繳費期限','Due Date','Data limite'],
 doctor:['主診醫生','主诊医生','主診醫生','Doctor','Médico']
} as const
type CopyKey=keyof typeof copy
const tx=(lang:number,key:CopyKey)=>copy[key][lang]??copy[key][0]
const get=(fields:Record<string,string>,key:string)=>fields[key]||''

type Props={fields:Record<string,string>,lang:number}
function Shot({label,className,children}:{label:string,className:string,children:React.ReactNode}){
 return <div className={'dr-shot '+className} role="img" aria-label={label}>{children}</div>
}
function Row({k,v,strong}:{k:string,v?:string,strong?:boolean}){
 if(!v)return null
 return <div className={'shot-row'+(strong?' shot-row-strong':'')}><span className="shot-k">{k}</span><span className="shot-v">{v}</span></div>
}
function Head({left,right}:{left:string,right?:string}){
 return <div className="shot-doc-head"><span>{left}</span>{right&&<span>{right}</span>}</div>
}
function Foot({left,right}:{left?:string,right?:string}){
 if(!left&&!right)return null
 return <div className="shot-doc-foot">{left&&<span>{left}</span>}{right&&<span>{right}</span>}</div>
}
function Stamp({text}:{text?:string}){return text?<span className="shot-stamp" aria-hidden="true">{text}</span>:null}

function WorkId({fields,lang}:Props){
 const name=get(fields,'name'),department=get(fields,'department'),title=get(fields,'title'),badge=get(fields,'badge'),date=get(fields,'date'),note=get(fields,'note')
 return <Shot className="shot-id" label={`${tx(lang,'workId')}: ${name}`}>
  <div className="shot-id-top">
   <div><div className="shot-id-org">{get(fields,'org')}</div><div className="shot-id-kind">{tx(lang,'workId')}</div></div>
   {department&&<span className="shot-id-chip">{department}</span>}
  </div>
  <div className="shot-id-main">
   <div className="shot-id-photo" aria-hidden="true"><Icon name="person"/><span className="shot-id-holo"/></div>
   <div className="shot-id-info">
    <div className="shot-id-name">{name}</div>
    {title&&<div className="shot-id-title">{title}</div>}
    {badge&&<div className="shot-id-line"><span>{tx(lang,'idNo')}</span><strong>{badge}</strong></div>}
    {date&&<div className="shot-id-line"><span>{tx(lang,'issueDate')}</span><strong>{date}</strong></div>}
   </div>
  </div>
  {note&&<div className="shot-id-note">{note}</div>}
 </Shot>
}
function ArrestWarrant({fields,lang}:Props){
 const title=get(fields,'title')||tx(lang,'arrestWarrant')
 return <Shot className="shot-paper shot-warrant" label={`${title}: ${get(fields,'name')}`}>
  <Head left={get(fields,'agency')} right={get(fields,'caseNo')?`${tx(lang,'caseNo')} ${get(fields,'caseNo')}`:''}/>
  <div className="shot-doc-title shot-red">{title}</div>
  <Row k={tx(lang,'arrestee')} v={get(fields,'name')} strong/>
  <Row k={tx(lang,'charge')} v={get(fields,'charge')}/>
  {get(fields,'body')&&<div className="shot-doc-body">{get(fields,'body')}</div>}
  <Foot left={get(fields,'date')} right={get(fields,'officer')?`${tx(lang,'signer')}: ${get(fields,'officer')}`:''}/>
  <Stamp text={get(fields,'seal')}/>
 </Shot>
}
function FreezeOrder({fields,lang}:Props){
 const title=get(fields,'title')||tx(lang,'freezeOrder')
 return <Shot className="shot-paper shot-freeze" label={`${title}: ${get(fields,'name')}`}>
  <Head left={get(fields,'agency')} right={get(fields,'caseNo')?`${tx(lang,'caseNo')} ${get(fields,'caseNo')}`:''}/>
  <div className="shot-doc-title shot-red">{title}</div>
  <Row k={tx(lang,'holder')} v={get(fields,'name')} strong/>
  <Row k={tx(lang,'account')} v={get(fields,'account')}/>
  <Row k={tx(lang,'freezeAmount')} v={get(fields,'amount')}/>
  <Row k={tx(lang,'deadline')} v={get(fields,'deadline')}/>
  {get(fields,'body')&&<div className="shot-doc-body">{get(fields,'body')}</div>}
  <Foot left={get(fields,'date')} right={get(fields,'officer')?`${tx(lang,'executor')}: ${get(fields,'officer')}`:''}/>
  <Stamp text={get(fields,'seal')}/>
 </Shot>
}
function ClassifiedCase({fields,lang}:Props){
 const title=get(fields,'title')||tx(lang,'classifiedDoc')
 return <Shot className="shot-paper shot-classified" label={`${title}: ${get(fields,'subject')}`}>
  <div className="shot-secret">{get(fields,'classification')||tx(lang,'classified')}</div>
  <Head left={get(fields,'agency')} right={get(fields,'caseNo')?`${tx(lang,'caseNo')} ${get(fields,'caseNo')}`:''}/>
  <div className="shot-doc-title shot-red">{title}</div>
  <Row k={tx(lang,'subject')} v={get(fields,'subject')} strong/>
  {get(fields,'summary')&&<div className="shot-doc-body">{get(fields,'summary')}</div>}
  <Foot left={get(fields,'date')} right={get(fields,'officer')?`${tx(lang,'handler')}: ${get(fields,'officer')}`:''}/>
  <Stamp text={get(fields,'seal')}/>
 </Shot>
}
function SystemBackend({fields,lang}:Props){
 const status=get(fields,'status')||tx(lang,'monitoring')
 return <Shot className="shot-screen" label={`${tx(lang,'systemBackend')}: ${get(fields,'platform')}`}>
  <div className="shot-screen-bar">
   <span className="shot-dots" aria-hidden="true"><i/><i/><i/></span>
   <span>{get(fields,'title')||tx(lang,'systemBackend')}</span>
   <span className="shot-live">{status}</span>
  </div>
  <div className="shot-screen-alert"><span className="shot-pulse" aria-hidden="true"/>{get(fields,'alert')||tx(lang,'alertTitle')}</div>
  <div className="shot-screen-main">
   <div className="shot-screen-platform">{get(fields,'platform')}</div>
   <div className="shot-screen-message">{get(fields,'message')}</div>
   {get(fields,'account')&&<div className="shot-screen-row"><span>{tx(lang,'account')}</span><code>{get(fields,'account')}</code></div>}
   {get(fields,'time')&&<div className="shot-screen-row"><span>{tx(lang,'time')}</span><code>{get(fields,'time')}</code></div>}
   {get(fields,'note')&&<div className="shot-screen-note">{get(fields,'note')}</div>}
  </div>
 </Shot>
}
function InvestmentRecord({fields,lang}:Props){
 const profit=get(fields,'profit')
 const profitText=profit&&/^[+＋]/.test(profit)?profit:'+'+profit
 return <Shot className="shot-app shot-invest" label={`${tx(lang,'investment')}: ${get(fields,'platform')}`}>
  <div className="shot-app-head"><span>{get(fields,'platform')}</span><span>{get(fields,'title')||tx(lang,'investment')}</span></div>
  <div className="shot-invest-balance"><span>{tx(lang,'balance')}</span><strong>{get(fields,'balance')}</strong></div>
  {profit&&<div className="shot-invest-profit">{profitText}</div>}
  <div className="shot-bars" aria-hidden="true">{Array.from({length:9},(_,i)=><span key={i}/>)}</div>
  <div className="shot-app-rows">
   <Row k={tx(lang,'account')} v={get(fields,'account')}/>
   <Row k={tx(lang,'withdrawStatus')} v={get(fields,'status')}/>
   <Row k={tx(lang,'date')} v={get(fields,'date')}/>
  </div>
  {get(fields,'note')&&<div className="shot-app-note">{get(fields,'note')}</div>}
 </Shot>
}
function CustomsNotice({fields,lang}:Props){
 const title=get(fields,'title')||tx(lang,'customs')
 return <Shot className="shot-paper shot-customs" label={`${title}: ${get(fields,'item')}`}>
  <Head left={get(fields,'agency')} right={get(fields,'tracking')?`${tx(lang,'tracking')} ${get(fields,'tracking')}`:''}/>
  <div className="shot-doc-title shot-blue">{title}</div>
  <Row k={tx(lang,'item')} v={get(fields,'item')} strong/>
  <Row k={tx(lang,'customsFee')} v={get(fields,'fee')}/>
  <Row k={tx(lang,'customsDeadline')} v={get(fields,'deadline')}/>
  <Row k={tx(lang,'status')} v={get(fields,'status')}/>
  {get(fields,'note')&&<div className="shot-doc-body">{get(fields,'note')}</div>}
  <Foot/>
  <Stamp text={get(fields,'seal')}/>
 </Shot>
}
function HospitalBill({fields,lang}:Props){
 const title=get(fields,'title')||tx(lang,'bill')
 return <Shot className="shot-paper shot-bill" label={`${title}: ${get(fields,'patient')}`}>
  <Head left={get(fields,'hospital')} right={get(fields,'date')||''}/>
  <div className="shot-doc-title shot-blue">{title}</div>
  <Row k={tx(lang,'patient')} v={get(fields,'patient')} strong/>
  <Row k={tx(lang,'diagnosis')} v={get(fields,'diagnosis')}/>
  <div className="shot-bill-amount"><span>{tx(lang,'hospitalAmount')}</span><strong>{get(fields,'amount')}</strong></div>
  <Row k={tx(lang,'feeDue')} v={get(fields,'due')}/>
  {get(fields,'note')&&<div className="shot-doc-body">{get(fields,'note')}</div>}
  <Foot left={get(fields,'doctor')?`${tx(lang,'doctor')}: ${get(fields,'doctor')}`:''} right=""/>
 </Shot>
}
export function ChatImage({image,lang}:{image:ChatImageData,lang:number}){
 switch(image.template){
  case 'work_id':return <WorkId fields={image.fields} lang={lang}/>
  case 'arrest_warrant':return <ArrestWarrant fields={image.fields} lang={lang}/>
  case 'freeze_order':return <FreezeOrder fields={image.fields} lang={lang}/>
  case 'classified_case':return <ClassifiedCase fields={image.fields} lang={lang}/>
  case 'system_backend':return <SystemBackend fields={image.fields} lang={lang}/>
  case 'investment_record':return <InvestmentRecord fields={image.fields} lang={lang}/>
  case 'customs_notice':return <CustomsNotice fields={image.fields} lang={lang}/>
  case 'hospital_bill':return <HospitalBill fields={image.fields} lang={lang}/>
  default:return null
 }
}
