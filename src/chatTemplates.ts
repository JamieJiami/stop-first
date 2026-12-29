// AI 在模擬聊天中可附上的 HTML 文件截圖。只傳模板 ID 與文字欄位，前端負責畫成圖片。
export type TemplateId=
 'work_id'|'arrest_warrant'|'freeze_order'|'classified_case'|
 'system_backend'|'investment_record'|'customs_notice'|'hospital_bill'
export type ChatImageData={template:TemplateId,fields:Record<string,string>}
export const templateSpecs:Record<TemplateId,{label:string,fields:Record<string,string>,required:string[]}>={
 work_id:{
  label:'工作證',
  fields:{org:'發證機構或公司',department:'部門',name:'持證人姓名',title:'職位或職銜',badge:'證件編號',date:'簽發或有效日期',note:'備註'},
  required:['org','name']
 },
 arrest_warrant:{
  label:'刑事拘捕令',
  fields:{agency:'簽發機關',title:'文件標題',caseNo:'案件編號',name:'被拘捕人姓名',charge:'涉嫌罪名',date:'簽發日期',officer:'簽發人員',body:'命令正文',seal:'印章文字'},
  required:['agency','name']
 },
 freeze_order:{
  label:'凍結管收執行命令',
  fields:{agency:'簽發機關',title:'文件標題',caseNo:'案件編號',name:'帳戶持有人',account:'帳戶或卡號（可部分遮蔽）',amount:'凍結金額',date:'簽發日期',deadline:'執行期限',officer:'執行人',body:'命令正文',seal:'印章文字'},
  required:['agency','name']
 },
 classified_case:{
  label:'機密案件公文',
  fields:{agency:'簽發機關',classification:'密級（例如機密）',title:'文件標題',caseNo:'案件編號',subject:'涉案人員或主題',summary:'案情摘要',date:'簽發日期',officer:'承辦人',seal:'印章文字'},
  required:['agency','subject']
 },
 system_backend:{
  label:'系統異常後台',
  fields:{platform:'平台或機構',title:'後台標題',message:'系統訊息或異常內容',account:'受影響帳戶（可部分遮蔽）',status:'狀態',time:'時間',alert:'警示標題',note:'備註'},
  required:['platform','message']
 },
 investment_record:{
  label:'投資帳戶紀錄',
  fields:{platform:'平台名稱',title:'帳戶標題',account:'帳戶（可部分遮蔽）',balance:'餘額',profit:'累計收益',status:'提款或審核狀態',date:'日期',note:'備註'},
  required:['platform','balance']
 },
 customs_notice:{
  label:'海關扣留通知',
  fields:{agency:'簽發機關',title:'文件標題',tracking:'追蹤或案件編號',item:'物品名稱',fee:'應繳費用',deadline:'期限',status:'狀態',note:'備註',seal:'印章文字'},
  required:['agency','item']
 },
 hospital_bill:{
  label:'住院費用催繳單',
  fields:{hospital:'醫院名稱',title:'文件標題',patient:'病人姓名',diagnosis:'診斷',amount:'應繳金額',due:'繳費期限',note:'備註',doctor:'主診醫生'},
  required:['hospital','patient']
 }
}
