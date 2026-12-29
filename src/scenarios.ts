import type {Glyph} from './Icon'
import type {Words} from './language'

const hintsBase='https://www.pj.gov.mo/Web//Policia/hint01/'
export type Scenario={group:0|1;icon:Glyph;tag:string;title:string;text:string;tip:string;source:string;url:string}
export function scenarios(l:Words):Scenario[]{
 const articles={
  agency:['20160709/4120',l('電話騙局 · 假冒機關','电话骗局 · 假冒机关','電話騙局 · 假冒機關','Phone scam · Fake authority','Burla telefónica · Falsa autoridade'),'作案手法一：假冒內地國家機關工作人員'],
  phishing:['20160202/635',l('網絡釣魚陷阱','网络钓鱼陷阱','網絡釣魚陷阱','Phishing traps','Armadilhas de phishing')],
  relative:['20160709/4120',l('電話騙局 · 猜猜我是誰','电话骗局 · 猜猜我是谁','電話騙局 · 猜猜我是誰','Phone scam · Guess who','Burla telefónica · Adivinha quem é'),'作案手法三：猜猜我是誰'],
  malware:['20160216/1254',l('手機木馬程式詐騙','手机木马程序诈骗','手機木馬程式詐騙','Mobile malware scams','Burlas com malware móvel')],
  prize:['20160505/2255',l('中獎短訊騙局','中奖短信骗局','中獎短訊騙局','Prize SMS scams','Burlas de SMS premiada')],
  ransom:['20160709/4120',l('電話騙局 · 追討欠款','电话骗局 · 追讨欠款','電話騙局 · 追討欠款','Phone scam · Debt extortion','Burla telefónica · Extorsão de dívida'),'作案手法二：追討欠款']
 } as const
 const entries:[keyof typeof articles,0|1,Glyph,string,string,string,string][]=[
 ['agency',0,'account_balance',
  l('假冒公檢法','假冒公检法','假冒公檢法','Fake police/officials','Falsas autoridades'),
  l('包裹被扣，快遞員要轉駁公安？','包裹被扣，快递员要转驳公安？','包裹被扣，快遞員話幫你駁去公安？','Parcel detained—courier transferring you to police?','Encomenda retida e o estafeta vai passá-lo à polícia?'),
  l('來電者說包裹涉及案件，再由另一人出示有你照片的文件，要求把存款轉去指定戶口接受審查。','来电者说包裹涉及案件，再由另一人出示有你照片的文件，要求把存款转去指定户口接受审查。','對方話包裹涉案，另一個人再畀你睇有你相嘅文件，叫你轉錢去指定戶口查數。','A caller claims your parcel is linked to a crime, then another person shows a document with your photo and demands you move funds to a designated account for inspection.','Dizem que a sua encomenda está ligada a um crime, depois outra pessoa mostra um documento com a sua foto e exige que transfira poupanças para uma conta indicada para averiguação.'),
  l('掛線後自行聯絡快遞公司查件。不要按電話指示轉帳或繳付保證金。','挂线后自行联络快递公司查件。不要按电话指示转帐或缴付保证金。','收線後自己搵快遞公司查件，唔好跟電話指示轉帳或交保證金。','Hang up and contact the courier directly to check your parcel. Never transfer money or pay a deposit based on a phone call.','Desligue e contacte diretamente a transportadora. Nunca transfira dinheiro nem pague cauções por indicação telefónica.')],
 ['phishing',1,'link',
  l('網絡釣魚','网络钓鱼','網絡釣魚','Phishing','Phishing'),
  l('帳戶今晚凍結，要立即登入？','帐户今晚冻结，要立即登入？','今晚凍結戶口，要即刻登入？','Account freezing tonight—log in right now?','A conta vai ser congelada hoje — iniciar sessão já?'),
  l('短訊聲稱銀行更新保安系統，要你從附帶連結登入。頁面即使有銀行標誌，也可能是仿製的。','短信声称银行更新保安系统，要你从附带连结登入。页面即使有银行标志，也可能是仿制的。','短訊話銀行要更新保安系統，叫你撳連結登入。個網頁有銀行標誌都可能係假。','A text claims your bank is upgrading security and urges you to log in via a link. Even if the page displays the bank logo, it can be fake.','Uma SMS afirma que o banco está a atualizar a segurança e pede para entrar através de uma ligação. Mesmo com o logótipo do banco, a página pode ser falsa.'),
  l('關閉頁面，自行打開平日使用的銀行應用程式查閱通知。若已輸入密碼，立即聯絡銀行。','关闭页面，自行打开平日使用的银行应用程式查阅通知。若已输入密码，立即联络银行。','閂咗個網頁，自己開平時用嘅銀行程式睇通知。入咗密碼就即刻聯絡銀行。','Close the page and open the banking app you normally use to check for alerts. If you entered your password, contact your bank immediately.','Feche a página e abra a aplicação do seu banco habitual para ver notificações. Se já introduziu a palavra-passe, contacte imediatamente o banco.')],
 ['relative',0,'person',
  l('假冒親友','假冒亲友','假冒親友','Fake relative/friend','Falso familiar/amigo'),
  l('「我換了號碼，先存起來」','「我换了号码，先存起来」','「我轉咗電話，記低呢個號碼」','"I changed my number—save this new one"','«Mudei de número, guarda este»'),
  l('第一次來電只叫你更新通訊錄。幾天後，同一人聲稱遇到交通意外，急需借錢賠償。','第一次来电只叫你更新通讯录。几天后，同一人声称遇到交通意外，急需借钱赔偿。','第一次只係叫你改電話簿。過幾日佢話撞咗車，趕住借錢賠畀人。','The first call only asks you to update your contacts. Days later, the same person claims to be in an accident and urgently needs to borrow money.','A primeira chamada pede apenas para atualizar o contacto. Dias depois, a mesma pessoa alega um acidente e pede dinheiro emprestado com urgência.'),
  l('保留舊號碼，先打舊號碼核對。聯絡不上就找另一位親友確認。','保留旧号码，先打旧号码核对。联络不上就找另一位亲友确认。','唔好刪舊號碼，打返舊號碼問清楚。搵唔到就問其他親友。','Keep the old number and call it first to verify. If unreachable, check with another family member or friend.','Mantenha o número antigo e ligue para lá primeiro para confirmar. Se não conseguir contacto, confirme com outro familiar ou amigo.')],
 ['malware',1,'devices',
  l('手機木馬','手机木马','手機木馬','Mobile malware','Malware móvel'),
  l('電訊公司發短訊叫你安裝程式？','电讯公司发短讯叫你安装程式？','電訊公司傳短訊叫你裝程式？','Telecom text asking you to install an app?','SMS da operadora a pedir para instalar uma app?'),
  l('短訊把你帶到下載頁，聲稱要安裝工具才能處理服務問題。惡意程式可能截取銀行驗證短訊。','短讯把你带到下载页，声称要安装工具才能处理服务问题。恶意程式可能截取银行验证短讯。','短訊帶你去下載頁，話要裝工具先處理到問題。惡意程式可能截走銀行驗證短訊。','A text leads to a download page claiming you need a tool to fix a service issue. Malicious apps can intercept bank verification codes.','Uma SMS leva a uma página de transferência alegando que precisa de uma ferramenta para resolver um problema. Aplicações maliciosas podem intercetar códigos bancários.'),
  l('不要從短訊連結安裝程式。若已安裝可疑程式，改用另一部可信裝置聯絡銀行和更改密碼。','不要从短讯连结安装程式。若已安装可疑程式，改用另一部可信装置聯絡银行和更改密码。','唔好撳短訊連結裝程式。裝咗可疑程式就用另一部可信裝置搵銀行同改密碼。','Never install apps from SMS links. If you already installed one, use another trusted device to contact your bank and change passwords.','Não instale aplicações através de ligações em SMS. Se já instalou, use outro dispositivo fiável para contactar o banco e alterar palavras-passe.')],
 ['prize',1,'chat',
  l('中獎短訊','中奖短讯','中獎短訊','Prize SMS','SMS premiada'),
  l('領獎之前要先付稅款？','领奖之前要先付税款？','攞獎前要先交稅？','Need to pay tax before claiming a prize?','É preciso pagar impostos para receber um prémio?'),
  l('中獎短訊要求你回電，對方再索取收款帳戶，再要求支付手續費，甚至聲稱多付了獎金，要你退回差額。','中奖短信要求你回电，对方再索取收款账户，再要求支付手续费，甚至声称多付了奖金，要你退回差额。','中獎短訊叫你打返去，對方再問你攞戶口資料，再要你交手續費，甚至話入多咗獎金，要你退返差額。','A winning message asks you to call back, requests your bank account, demands handling fees, or claims they overpaid and asks you to refund the difference.','A mensagem pede para ligar de volta, solicita a sua conta, exige taxas de processamento ou alega que pagou a mais e pede devolução da diferença.'),
  l('想想自己有沒有參加抽獎。用原本的抽獎券找主辦方核實，不按短訊指示付款。','想想自己有没有参加抽奖。用原本的抽奖券找主办方核实，不按短讯指示付款。','諗吓有冇參加過抽獎。用張抽獎券搵主辦方問清楚，唔好跟短訊畀錢。','Think about whether you even entered a draw. Verify with the organizer using your original ticket—never pay as instructed by SMS.','Pense se realmente participou em algum sorteio. Confirme com o organizador usando o bilhete original e nunca pague segundo a SMS.')],
 ['ransom',0,'call',
  l('假綁架','假绑架','假綁架','Fake kidnapping','Falso rapto'),
  l('電話中有人哭救，對方催你交錢？','电话中有人哭救，对方催你交钱？','電話有人喊救命，對方催你交錢？','Cries for help on the phone and demands for cash?','Alguém a chorar ao telefone a exigir dinheiro?'),
  l('來電者說家人欠債被扣留，讓你聽見短暫的求救聲，隨即威脅你馬上交錢。','来电者说家人欠债被扣留，让你听见短暂的求救声，随即威胁你马上交钱。','對方話屋企人欠債畀人扣住，畀你聽一陣求救聲，就逼你即刻交錢。','The caller claims a family member is held over a debt, plays brief cries for help, and threatens you to pay immediately.','Quem liga diz que um familiar está detido por dívidas, faz ouvir um curto pedido de socorro e ameaça para pagar imediatamente.'),
  l('立即向警方求助。請身旁的人同步用平日的聯絡方式確認家人安全，切勿交錢。','立即向警方求助。请身旁的人同步用平日的联络方式确认家人安全，切勿交钱。','即刻報警，請身邊嘅人同時用平時嘅方法搵屋企人，唔好交錢。','Call the police immediately. Ask someone nearby to check on your family member using your normal contact details, and never pay.','Contacte imediatamente a polícia. Peça a alguém perto de si para verificar a segurança do familiar pelos meios habituais. Não pague.')],
 ]
 const prefix=l('司警局 · ','司警局 · ','司警局 · ','PJ · ','PJ · ')
 return entries.map(([key,group,icon,tag,title,text,tip])=>{
   const [path,label,section]=articles[key]
   const url=hintsBase+path+'.html'+(section?'#:~:text='+encodeURIComponent(section):'')
   return {group,icon,tag,title,text,tip,source:prefix+label,url}
 })
}
