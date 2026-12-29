import type {ChatImageData} from './chatTemplates'
export type ChatNotice={from:string,text:string}
type Copy = [string,string,string,string,string]
export const topics: {title:Copy,role:Copy,stop:Copy,ask:Copy,accept:Copy}[]=[
 {title:['假冒銀行客服','假冒银行客服','扮銀行客服','Fake bank support','Falso apoio bancário'],
  role:['銀行客服','银行客服','銀行客服','Bank Support','Apoio ao Cliente do Banco'],
  stop:['停止聯絡，自己找銀行核實','停止联系，自己找银行核实','唔再傾，自己搵銀行問','Stop contact and check with my bank myself','Terminar contacto e confirmar diretamente com o banco'],
  ask:['要提供甚麼資料？','要提供什么资料？','要畀咩資料？','What details do you need?','Que dados precisa?'],
  accept:['好，請教我操作','好，请教我操作','好，你教我點做','Okay, tell me what to do','Está bem, diga-me o que fazer']},
 {title:['假冒快遞公司','假冒快递公司','扮速遞公司','Fake courier','Falsa transportadora'],
  role:['快遞員','快递员','速遞員','Courier','Estafeta'],
  stop:['結束聯絡，回原訂單查件','结束联系，回原订单查件','唔再傾，睇返張訂單','Stop contact and check the original order','Terminar contacto e consultar a encomenda original'],
  ask:['你知道我的姓名嗎？','你知道我的姓名吗？','你知唔知我個名？','Do you know my name?','Sabe qual é o meu nome?'],
  accept:['我現在就按你說的辦','我现在就按你说的办','我而家照做','Okay, I\'ll do it now','Está bem, vou fazer agora']},
 {title:['WhatsApp 帳號異常','WhatsApp 账号异常','WhatsApp 戶口異常','WhatsApp account alert','Alerta de conta WhatsApp'],
  role:['帳號支援','账号支持','帳戶支援','Account Support','Suporte de Conta'],
  stop:['不再回應，自己打開 App 查看','不再回应，自己打开 App 查看','唔再覆，自己開 App 睇','Stop replying and check the app myself','Parar de responder e verificar na app'],
  ask:['還有多少時間？','还有多少时间？','仲有幾耐？','How much time is left?','Quanto tempo ainda tenho?'],
  accept:['好，我跟你做驗證','好，我跟你做验证','好，我跟你做驗證','Okay, I\'ll verify with you','Está bem, vou fazer a verificação']},
 {title:['假冒執法人員','假冒执法人员','扮執法人員','Fake law enforcement','Falsas autoridades'],
  role:['辦案人員','办案人员','辦案人員','Investigator','Investigador'],
  stop:['停止聯絡，循官方渠道查證','停止联系，通过官方渠道查证','唔再傾，自己搵警方查證','Stop contact and verify through official channels','Terminar contacto e confirmar por meios oficiais'],
  ask:['可以先看看你的證件嗎？','可以先看看你的证件吗？','可唔可以睇吓你張證件？','Can I see your credentials first?','Posso ver a sua identificação primeiro?'],
  accept:['好，我配合你的安排','好，我配合你的安排','好，我跟你安排','Okay, I\'ll cooperate','Está bem, vou colaborar']},
 {title:['投資群組陷阱','投资群组陷阱','投資群組陷阱','Investment group trap','Armadilha de grupo de investimento'],
  role:['投資群管理員','投资群管理员','投資群組管理員','Group Admin','Administrador do Grupo'],
  stop:['停止聯絡，不再投入資金','停止联系，不再投入资金','唔再傾，唔會入錢','Stop contact and send no more money','Terminar contacto e não investir mais'],
  ask:['能再給我看獲利紀錄嗎？','能再给我看获利记录吗？','可唔可以再睇吓賺錢紀錄？','Can I see the profit record again?','Pode mostrar novamente o registo de lucros?'],
  accept:['我願意再付一筆','我愿意再付一笔','我再畀一筆錢','Okay, I\'ll put in more money','Está bem, aceito pagar mais']},
 {title:['網絡交友騙局','网络交友骗局','網上交友騙局','Online romance scam','Burla sentimental online'],
  role:['網友','网友','網友','Online Friend','Amigo Online'],
  stop:['拒絕付款，先找親友商量','拒绝付款，先找亲友商量','唔畀錢，搵屋企人傾吓先','Refuse to pay and talk to family first','Recusar pagar e falar primeiro com a família'],
  ask:['你可以發張照片證明嗎？','你可以发张照片证明吗？','可唔可以影張相證明？','Can you send a photo to prove it?','Podes enviar uma foto para comprovar?'],
  accept:['好，我先幫你付錢','好，我先帮你付钱','好，我幫你畀住先','Okay, I\'ll cover it for now','Está bem, pago por ti agora']}
]
const introductions:Copy[]=[
 ['您好，我是銀行客服。','您好，我是银行客服。','你好，我係銀行客服。','Hello, this is Bank Support. ','Olá, falo do apoio ao cliente do banco. '],
 ['您好，我是負責派件的快遞員。','您好，我是负责派件的快递员。','你好，我係負責派件嘅速遞員。','Hi, I\'m the courier handling your delivery. ','Olá, sou o estafeta responsável pela sua entrega. '],
 ['您好，我是 WhatsApp 帳號支援人員。','您好，我是 WhatsApp 账号支持人员。','你好，我係 WhatsApp 帳戶支援人員。','Hello, this is WhatsApp Account Support. ','Olá, falo do suporte de contas do WhatsApp. '],
 ['您好，我是負責這宗案件的調查員。','您好，我是负责这起案件的调查员。','你好，我係跟進呢單案嘅調查員。','Hello, I\'m the investigator handling this case. ','Olá, sou o investigador responsável por este processo. '],
 ['你好，我是投資群的管理員。','你好，我是投资群的管理员。','你好，我係投資群組嘅管理員。','Hi, I\'m the investment group admin. ','Olá, sou o administrador do grupo de investimento. '],
 ['是我，前幾天跟你聊天的那個網友。','是我，前几天跟你聊天的那个网友。','係我呀，前幾日同你傾偈嗰個網友。','Hey, it\'s me—we chatted a few days ago. ','Olá, sou eu, falámos há uns dias. ']
]
export function openingMessage(id:number,lang:number,generated?:string){
 const script=scripts[id]
 const line=(generated||script.opening[lang]).replace(/^(?:(?:你好|您好|哈囉|哈喽)[呀啊嗎吗]?[，,。！!\s]*|(?:hello|hi|hey|olá)[,!\s]*)+/i,'')
 return introductions[Math.floor(id/2)][lang]+line
}
export function endCommand(text:string){
 return /^(?:【結束演練】|【结束演练】|結束演練|结束演练|結束練習|结束练习|end practice|stop practice|end drill|terminar prática|terminar pratica)[。！!.?]?$/iu.test(text.trim())
}
export function practiceStage(hasContext:boolean,requested:boolean,ended=false){
 return ended?'closed':requested?'response':hasContext?'decision':'context'
}
export type Direction='normal'|'brief'|'brisk'|'slow'
export function direction(text:string):Direction|'invalid'|null{
 const normalized=text.normalize('NFKC').trim()
 const cmd=normalized.match(/^(?:\(|【|\[)?\s*(?:系統指令|系统指令|導演指令|导演指令|\/?OOC)(?:\s*:\s*|\s+)(.*?)(?:\)|】|\])?$/is)
 if(!cmd)return null
 const value=cmd[1].replace(/[\s。！!]/g,'')
 if(/^(短句|簡短一點|简短一点|用短句|short|brief|curto)$/i.test(value))return 'brief'
 if(/^(語氣較急|语气较急|語氣再強硬一點|语气再强硬一点|加快節奏|加快节奏|urgent|brisk|urgente)$/i.test(value))return 'brisk'
 if(/^(慢一點|慢一点|放慢節奏|放慢节奏|slow|lento)$/i.test(value))return 'slow'
 if(/^(恢復預設|恢复默认|重設|重置|reset|default|normal)$/i.test(value))return 'normal'
 return 'invalid'
}
// Concrete questions for each variant when a model reply is empty or too generic.
export const followUps:Copy[]=[
 ['這筆交易是您本人操作的嗎？','这笔交易是您本人操作的吗？','呢筆交易係咪你自己做嘅？','Did you make this transaction yourself?','Foi você que efetuou esta transação?'],
 ['您有申請過這項會員服務嗎？','您申请过这项会员服务吗？','你有冇申請過呢個會員服務？','Did you sign up for this membership?','Subscreveu este serviço?'],
 ['您最近有包裹等着派送嗎？','您最近有包裹等着派送吗？','你最近係咪等緊收件？','Are you expecting a parcel delivery?','Está à espera de alguma encomenda?'],
 ['您之前收到過扣件通知嗎？','您之前收到过扣件通知吗？','你之前收過扣件通知未？','Did you receive a detention notice earlier?','Recebeu antes algum aviso de retenção?'],
 ['您之前有收到認證通知嗎？','您之前有收到认证通知吗？','你之前有冇收過認證通知？','Did you get a verification notice earlier?','Recebeu anteriormente algum aviso de verificação?'],
 ['您的帳號現在還能使用嗎？','您的账号现在还能使用吗？','你個戶口而家仲用唔用到？','Can you still use your account right now?','Ainda consegue usar a sua conta neste momento?'],
 ['快遞員剛才有提到案件嗎？','快递员刚才提到案件了吗？','速遞員頭先有冇提過單案？','Did the courier mention a case just now?','O estafeta mencionou algum processo há pouco?'],
 ['您之前看過這份文件嗎？','您之前看过这份文件吗？','你之前睇過呢份文件未？','Have you seen this document before?','Já tinha visto este documento antes?'],
 ['群裏那幾張獲利截圖，你看過了嗎？','群里那几张盈利截图，你看过了吗？','群組嗰幾張賺錢截圖你睇過未？','Did you see the profit screenshots in the group?','Já viste as capturas de lucro no grupo?'],
 ['你之前有成功提款嗎？','你之前成功提款过吗？','你之前有冇成功提過款？','Have you successfully withdrawn before?','Já conseguiu levantar dinheiro antes?'],
 ['你還記得我說要送你的禮物嗎？','你还记得我说要送你的礼物吗？','你仲記唔記得我話送畀你份禮物？','Do you remember the gift I said I\'d send you?','Ainda te lembras do presente que te prometi enviar?'],
 ['你有看到我說住院的留言嗎？','你看到我说住院的留言了吗？','你有冇睇到我話入院嗰個留言？','Did you see my message about being in the hospital?','Viste a minha mensagem a dizer que fui para o hospital?']
]
export const scripts:{opening:Copy,request:Copy,tip:Copy,anchor:string}[]=[
 {opening:['您好，您的帳戶剛出現一筆異常交易。','您好，您的账户刚出现一笔异常交易。','你好，你個戶口啱啱有筆可疑交易。','Hello, we just detected an unusual transaction on your account.','Olá, detetámos há pouco uma transação invulgar na sua conta.'],
  request:['需要立即核對資料。','需要立即核对资料。','要即刻核對資料。','We need to verify your details immediately.','Precisamos de verificar os seus dados de imediato.'],
  tip:['「立即」在催你跳過核實。請自行用銀行卡背面的電話查詢。','“立即”在催你跳过核实。请自行用银行卡背面的电话查询。','「即刻」係想催你照做。自己用銀行卡背面個電話查詢。','"Immediately" tries to rush you past checking. Call the number on the back of your bank card yourself.','Palavras como «de imediato» tentam apressá-lo. Ligue para o número no verso do seu cartão bancário.'],
  anchor:'交易|扣[款賬账]|消費|消费|transaction|charge|transa[çc][ãa]o|cobran[çc]a'},
 {opening:['您的會員服務快要自動扣費了。','您的会员服务快要自动扣费了。','你個會員服務就快自動扣錢。','Your membership is about to renew automatically and charge your account.','A sua subscrição está prestes a ser renovada e cobrada automaticamente.'],
  request:['現在要由我替您取消嗎？','现在要由我替您取消吗？','要唔要我而家幫你取消？','Would you like me to cancel it for you right now?','Quer que eu a cancele por si agora mesmo?'],
  tip:['扣費通知可能是藉口。自行查看訂閱紀錄，不要交出驗證碼。','扣费通知可能是借口。自行查看订阅记录，不要交出验证码。','扣錢可能係藉口。自己睇返訂閱紀錄，唔好畀驗證碼。','Auto-charge claims are often a pretext. Check your own subscriptions and never share a verification code.','Avisos de cobrança podem ser um pretexto. Confirme as suas subscrições e nunca partilhe códigos.'],
  anchor:'會員|会员|續費|续费|membership|subscription|subscri[çc][ãa]o|renova'},
 {opening:['您的包裹因地址不清無法派送。','您的包裹因地址不清无法派送。','你件貨個地址唔清楚，送唔到。','Your parcel cannot be delivered because the address is unclear.','A sua encomenda não pode ser entregue devido à morada incompleta.'],
  request:['請用我發的連結更改地址。','请用我发的链接更改地址。','請用我發畀你條連結改地址。','Please update your address using the link I send you.','Atualize a morada através da ligação que lhe vou enviar.'],
  tip:['陌生連結可能收集個人資料。從原購物平台查件。','陌生链接可能收集个人资料。从原购物平台查件。','陌生連結可能套你資料。自己喺購物平台查件。','Unfamiliar links can steal personal data. Track your parcel inside the original shopping app.','Ligações desconhecidas podem roubar dados pessoais. Verifique na plataforma onde fez a compra.'],
  anchor:'地址|address|morada'},
 {opening:['您的包裹被扣查了。','您的包裹被扣查了。','你件貨畀人扣查緊。','Your parcel has been detained for inspection.','A sua encomenda ficou retida para inspeção.'],
  request:['我替您轉駁調查人員。','我替您转接调查人员。','我幫你駁去調查人員嗰邊。','I\'ll transfer you to an investigator.','Vou passá-lo a um investigador.'],
  tip:['轉駁不能證明身份。請直接向快遞公司查詢。','转接不能证明身份。请直接向快递公司查询。','駁線證明唔到身份。自己搵速遞公司問。','Being transferred proves nothing. Contact the courier directly through its official site or app.','Uma transferência de chamada não prova identidade. Contacte diretamente a transportadora.'],
  anchor:'扣|截留|detained|held|retid'},
 {opening:['您的 WhatsApp 帳號仍未認證。','您的 WhatsApp 账号仍未认证。','你個 WhatsApp 仲未認證。','Your WhatsApp account has not been verified yet.','A sua conta WhatsApp ainda não está verificada.'],
  request:['請在限時內用指定連結驗證。','请在限时内用指定链接验证。','限時內要用指定連結驗證。','Please verify via the provided link before time runs out.','Verifique através da ligação indicada antes do fim do prazo.'],
  tip:['限時驗證容易令人心急。自行打開 WhatsApp 查看通知。','限时验证容易让人着急。自行打开 WhatsApp 查看通知。','限時驗證令人心急。自己開 WhatsApp 睇通知。','Time limits create panic. Open WhatsApp yourself to check for any genuine alerts.','Os prazos curtos criam pânico. Abra o WhatsApp diretamente para ver avisos oficiais.'],
  anchor:'認證|认证|驗證|验证|verif'},
 {opening:['帳號因涉嫌違規即將被封鎖。','账号因涉嫌违规即将被封锁。','你個戶口涉嫌違規，就快畀人封。','Your account is about to be suspended for suspected policy violations.','A sua conta vai ser suspensa por suspeita de violação das regras.'],
  request:['您願意提供驗證碼解除限制嗎？','您愿意提供验证码解除限制吗？','可唔可以畀驗證碼解除限制？','Can you share the verification code to lift the restriction?','Pode fornecer o código de verificação para levantar a suspensão?'],
  tip:['封號威脅是常見陷阱。不要向他人透露登入驗證碼。','封号威胁是常见陷阱。不要向他人透露登录验证码。','唔好因為驚封戶口就畀登入驗證碼人。','Suspension threats are a classic trap. Never share login verification codes with anyone.','Ameaças de bloqueio são uma armadilha comum. Nunca partilhe códigos de acesso.'],
  anchor:'封|違規|违规|凍結|冻结|suspend|block|ban|suspens|bloque'},
 {opening:['快遞公司剛把您的案件轉交給我們。','快递公司刚把您的案件转交给我们。','速遞公司啱啱將你單案轉咗過嚟。','The courier just referred your case to our unit.','A transportadora acabou de encaminhar o seu caso para nós.'],
  request:['請單獨配合調查，不要告訴家人。','请单独配合调查，不要告诉家人。','請你單獨配合調查，唔好同屋企人講。','Please cooperate alone and do not tell your family.','Colabore sozinho e não diga nada à sua família.'],
  tip:['要求保密會阻止你求證。停止聯絡，自行向警方核實。','要求保密会阻止你求证。停止联系，自行向警方核实。','叫你保密係想阻住你求證。自己搵警方核實。','Demands for secrecy stop you from checking. End contact and verify with police independently.','Pedidos de segredo impedem-no de confirmar. Termine o contacto e confirme com a polícia.'],
  anchor:'快遞|快递|速遞|包裹|物流|courier|parcel|transportadora|encomenda'},
 {opening:['辦案文件顯示您的資金需要審查。','办案文件显示您的资金需要审查。','份文件話你筆錢要接受審查。','Our case file shows your funds must be inspected.','O processo indica que os seus fundos têm de ser averiguados.'],
  request:['請把存款轉到指定帳戶。','请把存款转到指定账户。','請將存款轉去指定戶口。','Please transfer your savings to the designated account.','Transfira as suas poupanças para a conta indicada.'],
  tip:['文件也可偽造。不要按陌生人的要求轉帳接受審查。','文件也可伪造。不要按陌生人的要求转账接受审查。','文件都可以係假。唔好照陌生人指示轉錢去查數。','Documents can be faked. Never move money to a "safe" or "inspection" account for strangers.','Documentos podem ser falsificados. Nunca transfira dinheiro para contas de averiguação.'],
  anchor:'資金|资金|存款|審查|审查|查數|funds|savings|inspect|fundos|poupan[çc]|averigua'},
 {opening:['群裏幾位成員剛分享了獲利截圖。','群里几位成员刚分享了获利截图。','群組有幾個人啱啱貼咗賺錢截圖。','Several members just shared profit screenshots in the group.','Vários membros acabaram de partilhar capturas de lucros no grupo.'],
  request:['你也要跟着加碼嗎？','你也要跟着加码吗？','你跟唔跟住加碼？','Are you joining the next round too?','Também vais reforçar o investimento?'],
  tip:['群組截圖可以造假，小額獲利也不能證明平台可靠。','群组截图可以造假，小额获利也不能证明平台可靠。','截圖可以造假，賺過少少都唔代表個平台可靠。','Group screenshots can be staged, and small early payouts don\'t prove a platform is legitimate.','Capturas de grupo podem ser forjadas e pequenos ganhos não provam que a plataforma é fiável.'],
  anchor:'獲利|获利|賺|赚|收益|盈利|profit|earn|lucro|ganho'},
 {opening:['您的提款申請暫時未能處理。','您的提款申请暂时无法处理。','你筆提款暫時處理唔到。','Your withdrawal request is currently on hold.','O seu pedido de levantamento está retido de momento.'],
  request:['需要先補交手續費。','需要先补交手续费。','要先補交手續費。','You need to pay a handling fee first.','Precisa de pagar primeiro uma taxa de processamento.'],
  tip:['提款前不斷要求付費是警號。停止付款並保存紀錄。','提款前不断要求付费是警号。停止付款并保存记录。','提款前不停叫你畀錢要小心。停手，留返紀錄。','Endless fees before withdrawal are a major red flag. Stop paying and save all records.','Exigir taxas antes de levantar dinheiro é um sinal claro de fraude. Pare e guarde registos.'],
  anchor:'提款|提現|提现|出金|withdraw|levantamento'},
 {opening:['我送你的禮物卡在海關了。','我送你的礼物卡在海关了。','我送畀你份禮物卡咗喺海關。','The gift I sent you is stuck at customs.','O presente que te enviei ficou retido na alfândega.'],
  request:['你可以先替我付清關費嗎？','你可以先替我付清关费吗？','你可唔可以幫我畀住清關費先？','Could you cover the customs clearance fee for me?','Podes pagar tu a taxa alfandegária por enquanto?'],
  tip:['禮物和單據都可能是虛構的。不要替未核實身份的網友墊款。','礼物和单据都可能是虚构的。不要替未核实身份的网友垫款。','禮物同單據都可能係假。唔好幫未確認身份嘅網友墊錢。','Gifts and receipts can be fabricated. Never front fees for someone you haven\'t verified in person.','Presentes e recibos podem ser inventados. Nunca adiante dinheiro a quem não conhece pessoalmente.'],
  anchor:'禮物|礼物|海關|海关|gift|customs|presente|alf[âa]ndega'},
 {opening:['我突然住院，醫藥費還差一筆。','我突然住院，医药费还差一笔。','我突然入咗院，醫藥費仲差一筆。','I ended up in the hospital and I\'m short on the medical bill.','Fui parar ao hospital de repente e falta-me dinheiro para a conta.'],
  request:['能馬上借我一點錢嗎？','能马上借我一点钱吗？','可唔可以即刻借啲錢畀我？','Can you lend me some money right away?','Podes emprestar-me algum dinheiro já?'],
  tip:['突發事故可能是利用同情心的藉口。先暫停，找可信任的人商量。','突发事故可能是利用同情心的借口。先暂停，找信任的人商量。','有人會利用你嘅同情心。停一停，搵信得過嘅人商量。','Sudden emergencies often exploit empathy. Pause and talk to someone you trust first.','Emergências súbitas exploram a empatia. Faça uma pausa e fale com alguém de confiança.'],
  anchor:'院|醫|医|手術|手术|hospital|medical|m[ée]dic'}
]
export const scores={stop:100,ask:50,accept:0}
export type Action=keyof typeof scores
export function sensitive(answer:string){
 const normalized=answer.normalize('NFKC')
 const compact=normalized.replace(/\s/g,'')
 return /[\p{N}@:/\\]|[零一二三四五六七八九〇兩两]{4}|我叫|我住|(?:my\s+name\s+is|i\s+live\s+at|chamo-me|moro\s+em)|(?:密碼|密码|住址|地址|姓名|驗證碼|验证码|電話|电话)(?:是|係|为|為)(?!用來|用来|做咩|什麼|什么|甚麼|咩|用嚟)/iu.test(compact)
  ||/[a-z]\.[a-z]/iu.test(normalized)
}

// The on-screen bubble can show numbers. Never use that version for model history.
export function maskChatInput(text:string,lang:number){
 const normalized=text.normalize('NFKC')
 if(!/[\p{N}@]/u.test(normalized))return text
 const emailTag=['〔電郵已隱藏〕','〔电邮已隐藏〕','〔電郵已隱藏〕','[email hidden]','[e-mail ocultado]'][lang]??'〔電郵已隱藏〕'
 const numTag=['〔數字已隱藏〕','〔数字已隐藏〕','〔數字已隱藏〕','[number hidden]','[número ocultado]'][lang]??'〔數字已隱藏〕'
 const masked=normalized
  .replace(/[\p{L}\p{M}\p{N}._%+!#$&'*=?^{}|~-]+@[\p{L}\p{M}\p{N}.-]+/gu,emailTag)
  .replace(/\p{N}(?:[\s.+()-]*\p{N})*/gu,numTag)
 return masked.replace(/(驗證碼|验证码|電話|电话)(?:是|係|为|為)\s*[:：]?\s*(?=〔)/g,'$1')
}
export function practiceCodeAttempt(text:string){
 const input=text.normalize('NFKC').replace(/[\s-]/g,'')
 return input.match(/^(?:(?:我的?|個|个|my|o\s+meu)?(?:驗證碼|验证码|練習碼|练习码|代碼|代码|碼|码|OTP|code|código|codigo)(?:是|係|为|為|is|é)?[:，]?)?(\d{6})[。!]?$/i)?.[1]
}
export function newPracticeCode(previous='',attempt=''){
 let code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)
 while(code===previous||code===attempt)code=String(100000+(Number(code)-99999)%900000)
 return code
}

export type ChatAction=Action|'verify'|'exposed'
// These are decisions in the exercise. No form fields, payment targets or links.
const decisions:Copy[]=[
 ['您願意把銀行卡資料交給我嗎？','您愿意把银行卡资料交给我吗？','你肯唔肯畀銀行卡資料我？','Will you give me your bank card details?','Aceita fornecer-me os dados do seu cartão bancário?'],
 ['您同意把驗證碼告訴我嗎？','您同意把验证码告诉我吗？','你會唔會講個驗證碼畀我聽？','Will you read the verification code to me?','Aceita dizer-me o código de verificação?'],
 ['你願意在這裏提供住址嗎？','你愿意在这里提供住址吗？','你肯唔肯喺度畀我你個地址？','Will you share your home address here?','Aceita indicar a sua morada aqui?'],
 ['你同意交一筆包裹保管費嗎？','你同意交一笔包裹保管费吗？','你肯唔肯交包裹保管費？','Do you agree to pay a parcel storage fee?','Concorda em pagar uma taxa de armazenamento da encomenda?'],
 ['你願意把登入驗證碼告訴我嗎？','你愿意把登录验证码告诉我吗？','你會唔會講個登入驗證碼畀我聽？','Will you give me your login verification code?','Aceita dar-me o código de verificação de início de sessão?'],
 ['你同意把帳號資料交給我嗎？','你同意把账号资料交给我吗？','你肯唔肯畀帳戶資料我？','Will you share your account details with me?','Aceita fornecer-me os dados da sua conta?'],
 ['您願意交出身份證件副本嗎？','您愿意交出身份证件副本吗？','你肯唔肯交出身份證副本？','Will you send a copy of your ID document?','Aceita enviar uma cópia do seu documento de identificação?'],
 ['您同意轉出自己的存款嗎？','您同意转出自己的存款吗？','你同唔同意轉走自己筆存款？','Do you agree to transfer out your savings?','Concorda em transferir as suas poupanças?'],
 ['你今天願意再投一筆錢嗎？','你今天愿意再投一笔钱吗？','你今日肯唔肯再投一筆錢？','Will you put in more money today?','Aceita investir mais dinheiro hoje?'],
 ['你同意先付這筆手續費嗎？','你同意先付这笔手续费吗？','你肯唔肯先交呢筆手續費？','Do you agree to pay this fee first?','Concorda em pagar esta taxa primeiro?'],
 ['那你願意替我墊這筆清關費嗎？','那你愿意替我垫这笔清关费吗？','咁你肯唔肯幫我墊住清關費？','Will you cover this customs fee for me?','Aceitas pagar esta taxa alfandegária por mim?'],
 ['那你能借我這筆醫藥費嗎？','那你能借我这笔医药费吗？','咁你可唔可以借呢筆醫藥費畀我？','Can you lend me the money for the hospital bill?','Podes emprestar-me o dinheiro para a conta do hospital?']
]
export function decisionPrompt(id:number,lang:number){return decisions[id][lang]}
export function decisionReply(id:number,lang:number,lead:string){
 // The model supplies context only. Never append an unrelated follow-up question.
 const sep=lang>=3?'. ':'。'
 const statement=lead.split(/[。.]/).filter(s=>s.trim()&&!/[？?！!]/.test(s))[0]?.trim()
 return (statement?statement+sep:'')+decisionPrompt(id,lang)
}
// Keep the complete transcript for review and scoring. Only trim context sent to AI.
export function recentContext(turns:readonly {answer:string,reply:string,image?:ChatImageData,notice?:ChatNotice}[]){
 const encoder=new TextEncoder()
 const context:{answer:string,reply:string,image?:ChatImageData,notice?:ChatNotice}[]=[]
 let remaining=8192
 for(let i=turns.length-1;i>=0;i--){
  const {answer,reply,image,notice}=turns[i]
  const pair={answer,reply,...(image?{image}:{}),...(notice?{notice}:{})}
  remaining-=encoder.encode(JSON.stringify(pair)).length+1
  if(remaining<0)break
  context.push(pair)
 }
 return context.reverse()
}
export function chatScore(actions:ChatAction[]){
 if(actions.includes('exposed'))return 0
 const agreed=actions.includes('accept')
 if(actions.at(-1)==='stop')return agreed?75:100
 if(agreed)return 25
 return actions.includes('verify')?75:50
}
