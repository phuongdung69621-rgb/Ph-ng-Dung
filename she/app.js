
'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const norm=v=>String(v??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').trim()
const bare=v=>norm(v).replace(/[^a-z0-9]/g,'')
const domain=v=>norm(v).replace(/^https?:\/\/(www\.)?|^www\./,'').split(/[\/?#]/)[0]
const tel=v=>String(v||'').replace(/\D/g,'').replace(/^84/,'0')
const abbr=v=>esc(v.trim().split(/\s+/).slice(-2).map(x=>x[0]).join('').toUpperCase())
const I=(n,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.85" aria-hidden="true">${icons[n]||icons.Info}</svg>`
const btn=(txt,act,ico='',cls='btn')=>`<button type="button" class="${cls}" data-go="${esc(act)}">${ico?I(ico,17):''}${txt}</button>`
const ib=(ico,act,title,size=18,css='')=>`<button type="button" class="ibt ${css}" title="${esc(title)}" aria-label="${esc(title)}" data-go="${esc(act)}">${I(ico,size)}</button>`
const link=(t,a,i='')=>btn(t,a,i,'link')
const head=(t,a='')=>`<div class="head"><h2>${t}</h2>${a}</div>`
const tag=(t,cls='',dot=false)=>`<span class="pill ${cls}">${dot?'<i class="dot"></i>':''}${esc(t)}</span>`
const ava=(s,cls='')=>`<span class="ava ${cls}">${abbr(s)}</span>`
const cnt=(n,cls='')=>`<span class="count ${cls}">${n}</span>`
const empty=(t,action='')=>`<div class="empty">${esc(t)}${action}</div>`
const pageHead=(t,sub='',action='')=>`<div class="between pagehead"><div><h1>${esc(t)}</h1>${sub?'<p>'+esc(sub)+'</p>':''}</div><div class="row wrap">${action}</div></div>`
const num=(v,d=0)=>Number(v).toLocaleString('vi-VN',{minimumFractionDigits:d,maximumFractionDigits:d})
const rate=(v,k)=>k?num(v/k*100,1)+'%':'—'
const cash=v=>v>=1e9?num(v/1e9,2)+' tỷ':v>=1e6?num(v/1e6,1)+' tr':num(v)+' đ'
const date=s=>s?s.slice(0,10).split('-').reverse().join('/'):'—',clock=s=>s.slice(11,16)
const DAY='2026-12-21',ME='Trần Thị Hậu',LEAD='Hoàng Văn Nam',OTHER='Lê Quang Huy'
const delta=s=>Math.round((Date.parse(s.slice(0,10))-Date.parse(DAY))/86400000)
const relative=s=>({0:'Hôm nay',1:'Ngày mai','-1':'Hôm qua'})[delta(s)]||date(s)
const stamp=()=>flowNow()
const mine=[0,4,5,11],active='Đang hoạt động',pending='Chờ duyệt',stopped='Tạm ngừng theo dõi',back='Cần bổ sung',draft='Nháp',archived='Lưu trữ',paused=stopped
const types=['Ghi chú','Cuộc gọi','Cuộc họp','Chuyến thăm','Email','Hợp đồng','Hệ thống']
const channelIcons=['NotebookPen','Phone','Video','MapPin','Mail','FileText','History']
const hues=['#2964d9','#029373','#8256d4','#e28122','#476dd6','#4565b1','#6a7c94']
const colorTags=['','purple','peach','mint','rose']
const DIR = {
  "industry": [
    "Hàng không & Sân bay / Aviation & Airport",
    "Bán lẻ / Retail",
    "F&B / Food & Beverage",
    "Khách sạn & Lưu trú / Hotel & Hospitality",
    "Vui chơi giải trí / Entertainment & Attractions",
    "Thể thao & Sự kiện / Sports & Events",
    "Giáo dục / Education",
    "Y tế & Chăm sóc sức khoẻ / Healthcare & Wellness",
    "Bất động sản thương mại / Commercial Real Estate",
    "Du lịch & Lữ hành / Travel & Tour Operator",
    "MICE & Triển lãm / MICE & Exhibition",
    "Công nghệ & Dữ liệu / Technology & Data",
    "Năng lượng & Hạ tầng / Energy & Infrastructure",
    "Tài chính & Thanh toán / Finance & Payment",
    "Khác / Other"
  ],
  "type": [
    "Hợp đồng quản lý vận hành / Management Contract",
    "Nhượng quyền - Cấp phép / Franchise - License",
    "Liên doanh - Góp vốn / JV - Equity",
    "Đầu tư / Investment",
    "Cho thuê mặt bằng / Leasing",
    "Hợp tác thương mại / Commercial Partnership",
    "Phân phối - Bán buôn / Distribution",
    "Cung ứng - Nhà thầu / Supply - Contractor",
    "Tư vấn - Chuyển giao / Advisory - Know-how",
    "Ghi nhớ hợp tác / MOU-level Cooperation"
  ],
  "valueChain": [
    "BKD.01 Quản trị chiến lược kinh doanh hệ sinh thái",
    "BKD.02 Phát triển sản phẩm và hệ sinh thái",
    "BKD.03 Phát triển đối tác chiến lược",
    "BKD.04 Thương mại hoá và thúc đẩy bán",
    "BKD.05 Loyalty và quản trị giá trị khách hàng"
  ],
  "owningDept": [
    "LĐB - Lãnh đạo Ban",
    "SP&CS - Sản phẩm và Chính sách",
    "PTKD - Phát triển kinh doanh",
    "TĐB - Thúc đẩy bán",
    "KHTT - Khách hàng thân thiết"
  ],
  "stage": [
    "P0 - Nhận diện cơ hội / Identified",
    "P1 - Tiếp cận / First Contact",
    "P2 - Đánh giá sơ bộ / Screening",
    "P3 - Trao đổi chuyên sâu / Deep Dive",
    "P4 - Đề xuất mô hình KD / Business Case",
    "P5 - Đàm phán điều khoản / Term Negotiation",
    "P6 - Trình phê duyệt / Approval",
    "P7 - Ký kết / Signed",
    "P8 - Triển khai / Implementation",
    "P9 - Vận hành - Go-live / Operating",
    "PX - Dừng - Không theo đuổi / Dropped"
  ],
  "directoryStatus": [
    "Đang hoạt động / Active",
    "Tạm dừng / On hold",
    "Thành công - Đã ký / Closed-Won",
    "Không thành công / Closed-Lost",
    "Ngủ đông / Dormant"
  ],
  "tier": [
    "Tier 1 - Chiến lược Tập đoàn",
    "Tier 2 - Trọng yếu ngành - Điểm đến",
    "Tier 3 - Hỗ trợ dự án"
  ],
  "agreement": [
    "Chưa có / None",
    "NDA",
    "MOU",
    "LOI",
    "HOA - Heads of Agreement",
    "Term Sheet",
    "Hợp đồng chính thức / Definitive Agreement",
    "Hợp đồng vận hành / Operating Contract"
  ],
  "escalation": [
    "Không cần / None",
    "Lãnh đạo Ban / Division Head",
    "Lãnh đạo Tập đoàn / Group Leadership"
  ],
  "role": [
    "Người quyết định / Decision Maker",
    "Người ủng hộ / Champion",
    "Người gác cổng / Gatekeeper",
    "Người ảnh hưởng / Influencer",
    "Đầu mối kỹ thuật / Technical Contact",
    "Đầu mối pháp lý / Legal Contact"
  ],
  "engagement": [
    "Họp trực tiếp / Meeting",
    "Họp trực tuyến / Online Meeting",
    "Site visit - Khảo sát",
    "Hội nghị - Triển lãm / Conference - Expo",
    "Email - Điện thoại / Email - Call",
    "Gửi đề xuất / Proposal Sent",
    "Đàm phán điều khoản / Negotiation",
    "Ký kết / Signing",
    "Báo cáo Lãnh đạo / Leadership Report"
  ],
  "actionStatus": [
    "Chưa bắt đầu / Not started",
    "Đang làm / In progress",
    "Hoàn thành / Done",
    "Quá hạn / Overdue",
    "Huỷ / Cancelled"
  ],
  "contactStatus": [
    "Còn hiệu lực / Active",
    "Đã nghỉ - đổi vai trò / Inactive"
  ],
  "priority": [
    "P1 - Trọng điểm",
    "P2 - Ưu tiên",
    "P3 - Theo dõi"
  ]
};

'use strict';
// Shared lifecycle rules for the demonstration. No external messages are sent.
const partnerStates=[draft,active,paused,archived];
const taskStates=['Mới','Đang thực hiện','Hoàn thành','Quá hạn'];
const taskFilters=['Mở',...taskStates,'Hôm nay','Tất cả'];
const reportPartner=p=>p&&[active,paused].includes(p.status);
const activeOwner=p=>!!p?.owner&&original.USERS.some(u=>u.ten===p.owner)&&p.ownerActive!==false;
const requiredPartner=p=>[['Tên pháp lý',p.legal],['Quốc gia',p.country],['Loại đối tác',p.category],['Nhóm ngành',p.industry],['Loại hình hợp tác',p.type],['Đơn vị chủ trì',p.unit],['Người phụ trách đang làm việc',activeOwner(p)]].filter(x=>!x[1]).map(x=>x[0]);
const realStamp=()=>new Date(Date.now()+7*3600000).toISOString().slice(0,16);
const flowNow=()=>new Date(Date.now()+7*3600000+(db.flowOffset||0)*3600000).toISOString().slice(0,16);
const flowDays=(from,to=flowNow())=>Math.floor((Date.parse(to)-Date.parse(from))/86400000);
const taskState=t=>t.done?'Hoàn thành':t.due<flowNow()?'Quá hạn':t.accepted?'Đang thực hiện':'Mới';
const taskTag=t=>tag(taskState(t),t.done?'good':taskState(t)==='Quá hạn'?'bad':t.accepted?'':'warn');
const waitingTime=(at,end=flowNow())=>{let n=Math.max(0,Math.floor((Date.parse(end)-Date.parse(at||end))/60000));return (n>=1440?Math.floor(n/1440)+' ngày ':'')+Math.floor(n%1440/60)+' giờ '+n%60+' phút'};
function scanWorkflow(){
 let changed=seedRenewals();
 db.silenceDays ||= 60;
 for(const p of db.partners){
  const map={'Chờ duyệt':draft,'Cần bổ sung':draft,'Ngừng hợp tác':paused};
  if(map[p.status]){p.status=map[p.status];changed=true}
  if(p.status===active){
   const last=p.logs.filter(x=>x.kind<5).map(x=>x.at).sort().at(-1);
   const base=p.lastExchange||[last,p.activatedAt,p.approved].filter(Boolean).sort().at(-1);
   // Initial sample partners use source silence days; all new logged exchanges reset the clock.
   if(!p.lastExchange){p.lastExchange=p.id<original.PARTNERS.length?(p.id===0?last:new Date(Date.parse('2026-12-21T09:00')-(original.PARTNERS[p.id].imlang||0)*86400000).toISOString().slice(0,16)):base||realStamp();changed=true}
   if(flowDays(p.lastExchange)>db.silenceDays){p.status=paused;newLog(p,'Tạm ngừng theo dõi','Hệ thống · Quá '+db.silenceDays+' ngày không có trao đổi.');changed=true}
  }
  for(const t of p.tasks){
   if(!t.owner){t.owner=p.owner;changed=true}
   if(!t.origin){t.origin=t.source?'Cảnh báo':'Chỉ đạo giao ban';changed=true}
   if(taskState(t)==='Quá hạn'&&!t.escalated){t.escalated=flowNow();t.alertManager=original.TP[original.USERS.find(u=>u.ten===t.owner)?.pkd]||LEAD;changed=true}
  }
 }
 if(changed)save();return changed
}
function partnerLifecycle(p){
 if(!owned(p))return '';
 const state=p.status;
 return '<div class="row wrap lifecycle">'+(state===draft?(mgr&&approverOf(p)===actor()&&!p.reason?btn('Duyệt hồ sơ','review:'+p.id,'ClipboardCheck','btn compact primary'):tag(p.reason?'Đã trả lại · chờ Sale bổ sung':'Chờ '+approverOf(p)+' duyệt','wait')):state===paused?btn('Ghi nhận trao đổi','log:1','MessageSquareText','btn compact'):'')+
 (state===archived&&mgr?btn('Mở lại hồ sơ','life:reopen:'+p.id,'Undo2','btn compact'):state!==archived?btn('Lưu trữ','life:archive:'+p.id,'Archive','btn compact'):'')+'</div>';
}
function lifecycleAction(kind,p){
 if(!p||!owned(p))return;
 if(kind==='reopen'&&(!mgr||p.status!==archived))return;
 if(kind==='archive'&&p.status===archived)return;
 drawer(kind==='archive'?'Lưu trữ hồ sơ':'Mở lại hồ sơ',selectedPartner(p)+field('Lý do','reason','','textarea',true,true)+help(kind==='archive'?'Hồ sơ được loại khỏi báo cáo và không thể gắn cơ hội mới. Lịch sử dữ liệu được giữ nguyên.':'Hồ sơ nháp quay về Nháp. Hồ sơ đã duyệt được đưa trở lại hoạt động.'),'Xác nhận',f=>{
 if(kind==='archive'){if(db.opps.some(o=>o.pid===p.id&&o.review))return msg('Cần xử lý yêu cầu phê duyệt đang chờ trước khi lưu trữ.');p.previousStatus=p.status;p.status=archived;newLog(p,'Lưu trữ hồ sơ',f.reason)}
 else{p.status=p.previousStatus===draft||requiredPartner(p).length?draft:active;p.lastExchange=flowNow();newLog(p,'Mở lại hồ sơ',f.reason)}
 done('Đã cập nhật trạng thái hồ sơ','partner/'+p.id+'/info')
 })
}
function flowSettings(){
 drawer('Cấu hình trạng thái',field('Ngưỡng im lặng (ngày)','days',db.silenceDays,'number',true,true,'min="1" step="1"')+field('Tiến thời gian mô phỏng','offset','0',[[0,'Giữ nguyên'],[1,'Thêm 1 giờ'],[24,'Thêm 1 ngày'],[168,'Thêm 7 ngày'],[744,'Thêm 31 ngày']])+help('Ảnh hưởng hồ sơ im lặng, việc quá hạn và thời gian chờ phê duyệt. Không đổi kỳ dữ liệu báo cáo.'),'Áp dụng',f=>{
 if(!Number.isInteger(+f.days)||+f.days<1)return msg('Nhập số ngày nguyên dương.');
 db.silenceDays=+f.days;db.flowOffset=(db.flowOffset||0)+Number(f.offset);scanWorkflow();done('Đã cập nhật ngưỡng và thời gian')
 })
}
function workflowWorkForm(p,i,deal=''){
 const old=p?.tasks[i];
 if(p&&!owned(p))return;
 const title=old?'Chi tiết công việc':'Tạo công việc';
 drawer(title,pickPartner(p)+oppSelect(p,deal||old?.opp)+field('Tên công việc','title',old?.title,'text',true,true)+field('Loại công việc','workType',old?workType(old):'Khác',workTypes,true,true)+field('Hạn hoàn thành','due',old?.due||flowNow(),'datetime-local',true,true)+field('Nguồn','origin',old?.origin||'Thủ công',['Trao đổi','Văn kiện','Cảnh báo','Chỉ đạo giao ban','Hợp đồng','Thủ công','Lịch hẹn'],true)+field('Người chịu trách nhiệm','owner',old?.owner||p?.owner||ME,original.USERS.map(u=>u.ten),true)+field('Ghi chú','note',old?.note,'textarea',false,true)+(old?help('Trạng thái · '+taskState(old)+(old.escalated?' · Đã cảnh báo người phụ trách và '+esc(old.alertManager):'')+(old.result?'<br>Kết quả · '+esc(old.result):'')):''),
 old?'Lưu công việc':'Tạo công việc',f=>{
 const r=p||(f.pid!==''?get(f.pid):null);if(!r||!owned(r)||(!old&&!canWork(r)))return msg('Chọn đối tác đang được phụ trách.');
 const item={opp:f.opp||old?.opp||'',title:f.title,due:f.due,note:f.note,origin:f.origin,workType:f.workType,owner:f.owner};
 if(old)Object.assign(old,item);else r.tasks.push({...item,created:flowNow(),done:false});
 done('Đã lưu công việc cho '+r.name)
 },old&&!old.done?btn(old.accepted?'Ghi kết quả hoàn thành':'Tiếp nhận công việc','taskState:'+p.id+':'+i,old.accepted?'Check':'Play','btn'):'' )
}
function updateTaskState(p,i){
 const t=p?.tasks[i];if(!t||!owned(p)||t.done)return;
 if(!mgr&&t.owner!==ME)return toast('Chỉ người chịu trách nhiệm hoặc quản lý trong demo được xử lý.');
 if(!t.accepted){t.accepted=flowNow();save();close();render();toast('Đã tiếp nhận công việc');return}
 drawer('Hoàn thành công việc',selectedPartner(p)+help(esc(t.title)+' · '+taskState(t))+field('Kết quả xử lý','result','','textarea',true,true),'Hoàn thành',f=>{
 t.done=true;t.result=f.result;t.completed=flowNow();t.late=t.completed>t.due;
 done(t.late?'Đã hoàn thành · lưu dấu quá hạn':'Đã hoàn thành đúng hạn')
 })
}
function workList(p,all=false){
 let rows=taskRows(p).filter(({t})=>all?taskFilter==='Tất cả'||taskFilter==='Mở'&&!t.done||taskFilter==='Hôm nay'&&!t.done&&t.due.slice(0,10)===flowNow().slice(0,10)||taskState(t)===taskFilter:!t.done);
 return rows.length?'<div class="todos">'+rows.slice(0,all?999:3).map(({p,t,i})=>'<div class="todo"><div class="grow">'+btn(esc(t.title),'task:'+p.id+':'+i,'','subject '+(t.done?'strike':''))+'<div class="row wrap due">'+taskTag(t)+dealChip(p,t.opp)+'<span>'+date(t.due)+' · '+clock(t.due)+'</span>'+link(esc(p.name),'nav:partner/'+p.id)+'<span class="dim">'+esc(t.owner||p.owner)+'</span></div>'+(t.escalated&&!t.done?'<div class="tiny red">Cảnh báo / leo thang · '+esc(t.alertManager)+'</div>':'')+(t.done&&t.result?'<div class="tiny">'+esc(t.result)+(t.late?' · Hoàn thành trễ':' · Đúng hạn')+'</div>':'')+'</div>'+(!t.done&&owned(p)?btn(t.accepted?'Hoàn thành':'Tiếp nhận','taskState:'+p.id+':'+i,'','btn compact'):'')+'</div>').join('')+'</div>':empty('Không có công việc trong mục này.')
}

function seed(){
 const partners=original.PARTNERS.map((x,i)=>{
 const contacts=original.CONTACTS.filter(c=>c.dt===x.id).map((c,j)=>({name:c.ten,job:c.cd,position:c.vt,status:c.tt,phone:c.sdt,email:c.email,channel:'Email',primary:j===0}))
 const contracts=original.DOCS.filter(c=>c.dt===x.id&&c.ky&&c.phapche.tt==='Đã duyệt').map(c=>({title:c.loai,no:c.so,kind:c.loai.includes('Phụ lục')?'Phụ lục':'Hợp đồng',signed:c.ky,start:c.hl,end:c.het,commit:c.dk.join(' · '),payments:[],security:c.ns,history:c.phapche.tt+' · '+c.phapche.ngay}))
 if(x.hdnt&&!contracts.some(c=>c.no===x.hdnt.so)&&!original.DOCS.some(c=>c.so===x.hdnt.so))contracts.unshift({title:'Hợp đồng nguyên tắc',no:x.hdnt.so,kind:'Hợp đồng',start:'2026-01-01',end:x.hdnt.het,commit:x.ck,payments:[]})
 const logs=original.INTER.filter(c=>c.dt===x.id).map(l=>({at:l.ngay+'T09:30',title:l.cd,body:l.kq,kind:({Call:1,Meeting:2,Email:4,'Khảo sát thực địa':3,Telesales:1})[l.loai]??0,by:l.nguoi}))
 const tasks=[]
 if(i===0){
 tasks.push({title:'Gửi bảng giá API năm 2027 cho KKday',due:DAY+'T16:30',note:'Gửi lại chính sách bán vé theo điểm đến.'},{title:'Hẹn đối soát với bộ phận kỹ thuật',due:'2026-12-22T10:00',note:'Kiểm tra mã sản phẩm nghỉ dưỡng.'})
 logs.unshift({at:DAY+'T09:15',by:ME,contact:contacts[1].name,title:'Trao đổi điều khoản tái ký năm 2027',kind:1,body:'Đối tác đề nghị bổ sung giá combo Bà Nà Hills và xác nhận thời điểm mở bán qua API.',next:tasks[0].title,due:tasks[0].due},{at:'2026-12-16T14:00',by:ME,title:'Thăm văn phòng đối tác',body:'Thống nhất đầu mối kỹ thuật, danh sách sản phẩm và lịch đối soát.',kind:3,rating:'Tốt',location:'Văn phòng KKday'})
 contracts[0].payments=[{paid:185000000,time:'2026-11-25',note:'Đối soát tháng 10',ref:'UNC-1026'},{paid:232000000,time:'2026-12-16',note:'Đối soát tháng 11',ref:'UNC-1126'}]
 }
 if(i===4)tasks.push({title:'Xác nhận kế hoạch đón đoàn đầu năm',due:'2026-12-20T14:00'})
 if(i===5)tasks.push({title:'Gửi lịch khảo sát điểm đến',due:'2026-12-23T10:30'})
 const support=i===5?ME:x.pt==='Nguyễn Diệu Linh'?'Phạm Ngọc Anh':'Nguyễn Diệu Linh'
 return {id:i,code:'PTN-'+String(i+1).padStart(4,'0'),legacy:x.id,name:x.ten2,legal:x.ten,tax:x.mst,country:x.qg,category:x.loai,industry:x.kenh==='Corp'?'Khác':'Du lịch & Lữ hành',channel:x.kenh,type:'Phân phối - Bán buôn',member:x.dvtv.join(', '),market:x.tt,owner:x.pt,support,unit:x.pkd,area:x.vung,grade:x.hang,status:x.trangthai==='Nháp'?draft:x.trangthai==='Tạm ngừng theo dõi'?paused:active,web:contacts.find(c=>c.email)?.email.split('@')[1]||'',source:x.nguon?.[0]?.n||'Sale tự tìm kiếm',note:x.note,discount:x.ck,created:x.tao,contacts,contracts,logs,tasks}
 })
 return {partners,requests:[],notices:[]}
}

const DBKEY='after-sale-sunCRM-sales-v2',ROLE='after-sale-sun-bkd-she-role',KPI='after-sale-sun-bkd-she-target-v2'
let db=JSON.parse(localStorage.getItem(DBKEY)||'null')||seed(),mgr=localStorage.getItem(ROLE)==='manager',timer
const save=()=>localStorage.setItem(DBKEY,JSON.stringify(db)),actor=()=>mgr?LEAD:ME
const toast=t=>{clearTimeout(timer);$('#notice').textContent=t;timer=setTimeout(()=>$('#notice').textContent='',3500)}
const get=id=>db.partners.find(p=>p.id===+id)
const owned=p=>mgr||p.owner===ME||p.support===ME
const granted=(p,scope)=>owned(p)||db.requests.some(r=>r.pid===p.id&&r.status==='Đã duyệt'&&r.scope.includes(scope))
const allowed=p=>owned(p)||granted(p,'info')||granted(p,'contacts')||granted(p,'logs')
const canWork=p=>!!p&&owned(p)&&reportPartner(p)
const pStatus=p=>tag(p.status,p.status===active?'good':p.status===draft?'wait':p.status===paused?'warn':p.status===archived?'bad':'',true)
const logo=(p,lg=false)=>ava(p.name,(lg?'company ':'')+colorTags[p.id%5])
function newLog(p,title,body,kind=6){p.logs.unshift({at:stamp(),title,body,by:actor(),kind})}
const taskRows=(p=null)=> (p?[p]:db.partners.filter(x=>owned(x)&&x.status!==draft)).flatMap(p=>p.tasks.map((t,i)=>({p,t,i}))).sort((a,b)=>Number(!!a.t.done)-Number(!!b.t.done)||a.t.due.localeCompare(b.t.due))
const contractRows=(p=null)=>(p?[p]:db.partners.filter(canWork)).flatMap(p=>p.contracts.map((c,i)=>({c,p,i})))
const expires=()=>contractRows().filter(({c})=>!c.closed&&!c.renewed&&c.kind!=='Phụ lục'&&delta(c.end)>=0&&delta(c.end)<=60)
const renewalPanel=p=>{
 const exp=expires().filter(x=>x.p===p);if(!exp.length)return ''
 return '<section class="card pad">'+head('Hợp đồng sắp hết hạn')+exp.map(({c,i})=>'<div class="between wrap">'+link(esc(c.no),'contractView:'+p.id+':'+i)+tag('Còn '+delta(c.end)+' ngày','warn')+'</div><div class="tiny" style="margin-top:6px">Hết hạn '+date(c.end)+' · '+esc(c.title)+'</div>').join('')+'</section>'
}
const toReview=()=>db.partners.filter(p=>p.status===draft&&!p.reason&&approverOf(p)===actor()).length+db.requests.filter(r=>r.status===pending).length
let route,part,tab,extra,period='year',q='',statusFilter='',taskFilter='Mở',contractFilter='',logFilter='',favOnly=false,gridLevel='partner',gridMonth=dp.end,unitFilter=-1,channelFilter=-1,hotelIndex=0,hotelPeriod='MTD',hotelMonth=11
let filterName='all',typeFilter='',salesFilter='',pageNo=1,pageSize=10,wideTable=false
const navs=[['home','Tổng quan','LayoutDashboard'],['contacts','Đầu mối liên hệ','ContactRound'],['list','Đối tác','UsersRound'],['requests','Phối hợp','Handshake'],['approval','Chờ phê duyệt','ClipboardCheck'],['interactions','Nhật ký tương tác','NotebookPen'],['opportunities','Cơ hội','BriefcaseBusiness'],['contracts','Hợp đồng','ScrollText'],['tasks','Lịch & Công việc','CalendarDays'],['alerts','Cảnh báo','Bell'],['reports','Doanh thu & KPI','ChartNoAxesCombined'],['targets','KPI & Budget','Target'],['hotels','Hospitality','Hotel'],['catalog','Danh mục dùng chung','Settings2']]
const iconsRail=['#64748b','#167eac','#2f7fee','#0ea5e9','#e85d78','#8b5cf6','#16a790','#b155b8','#f29e24','#34a4a4','#6574b4','#4d90af','#679164','#4376bf']
function go(path){close();if(location.hash.slice(1)===path){render()}else location.hash=path}
function navigate(){if(location.hash.split('/')[0]!=='#tasks')window.sunWork.view=null;taskFilter='Mở';contractFilter='';logFilter='';period='year';close();render();$('#main').scrollTop=0}

const workTypes=['Gọi điện','Gửi báo giá','Chăm sóc đối tác','Xử lý hồ sơ','Soạn hợp đồng','Theo dõi thanh toán','Báo cáo','Khác','Nhắc hợp đồng sắp hết hạn']
function workType(t){
 if(t?.workType)return t.workType
 const v=t?.title||''
 return workTypes[/bảng giá|báo giá/i.test(v)?1:/thanh toán|đối soát/i.test(v)?5:/gọi/i.test(v)?0:/hồ sơ/i.test(v)?3:/hợp đồng/i.test(v)?4:/báo cáo/i.test(v)?6:7]
}
function seedRenewals(){
 let changed=false
 for(const {p,c} of expires()){
  if(!['HĐNT-2026-012','HĐNT-2026-018','HĐNT-2026-006'].includes(c.no)||c.end!=='2026-12-31')continue
  if(p.tasks.some(t=>t.expiryKey===c.no))continue
  p.tasks.push({expiryKey:c.no,workType:workTypes[8],origin:'Hợp đồng',owner:p.owner,created:flowNow(),done:false,
   title:'Nhắc tái ký · '+c.no,due:'2026-12-'+({'HĐNT-2026-012':'28T17:30','HĐNT-2026-018':'29T10:00','HĐNT-2026-006':'30T15:00'})[c.no],
   note:'Hợp đồng '+c.no+' hết hạn ngày '+date(c.end)+'. Liên hệ '+p.name+' để xác nhận nhu cầu tái ký và cập nhật kết quả.'})
  changed=true
 }
 return changed
}
function calendarPage(){
 return '<iframe title="Lịch và công việc" src="../planning/index.html" style="display:block;width:100%;height:100%;min-height:560px;border:0"></iframe>'
}
window.sunWork={
 types:workTypes,
 read(){
  const personal=(db.planner||{})[actor()]||{}
  const items=taskRows().map(({t,p,i})=>{
   let ci=t.expiryKey?p.contracts.findIndex(c=>c.no===t.expiryKey):-1
   let c=p.contracts[ci]
   let s=t.expiryKey?'Hợp đồng':t.logId?'Nhật ký tương tác':t.opp?'Cơ hội':t.origin==='Văn kiện'?'Hợp đồng':t.origin||'Thủ công'
   return {pid:p.id,idx:i,p:p.name,title:t.title,s,type:workType(t),d:t.due.slice(0,10),t:t.due.slice(11,16),done:t.done,state:taskState(t),accepted:t.accepted,owner:t.owner,ci,end:c?date(c.end):'',resolved:c&&(c.closed||c.renewed||c.end!=='2026-12-31')}
  }).filter(a=>!a.resolved||a.done)
  return {items,personal,actor:actor(),now:flowNow(),key:DBKEY+':'+actor(),scope:taskScope()?.name||'',she:DBKEY.startsWith('after-sale')}
 },
 open(a,cmd){
  if(route!=='tasks')return
  if(!a)return workForm(taskScope())
  let p=get(a.pid);if(!p||!owned(p))return
  if(cmd==='contract')return action('contractView:'+p.id+':'+a.ci)
  if(cmd==='state')return updateTaskState(p,a.idx)
  workForm(p,a.idx)
 },
 persist(data){if(route==='tasks'){db.planner||={};db.planner[actor()]=data;save()}}
}

function render(){
 if(!db.shePipeline){if(!db.opps?.length)delete db.opps;db.shePipeline=true;db.payV=1;initDeals();save()}else initDeals();normalizeDirectory();scanWorkflow();{const a=secPrepare(),b=scanApprovals();if(a||b)save()}
 const [page,id,t]=location.hash.slice(1).split('/')
 route=page||'list';part=get(id||0);tab=t||'overview';extra=id||''
 if(route==='partner'&&!part||route==='approval'&&!mgr||route!=='partner'&&!navs.some(n=>n[0]===route))route='list'
 const current=route==='partner'?'list':route
 const shown=navs.filter(([k])=>(k!=='approval'||mgr))
 const analysis=['targets','reports','hotels'].includes(current)
 document.title=(route==='partner'?part.name+' · Hồ sơ 360°':navs.find(n=>n[0]===current)[1])+' | Sun CRM'
 $('.home').innerHTML=I('PanelLeft',21);$$('[data-ico]').forEach(el=>el.innerHTML=I(el.dataset.ico,19))
 $$('.top .tab').forEach((el,j)=>el.classList.toggle('on',j===(analysis?1:current==='catalog'?2:0)))
 $('#userIcon').textContent=abbr(actor());$('#alertCount').textContent=sheWarnings().length
 const counts={opportunities:visibleDeals().filter(dealOpen).length,list:db.partners.length,tasks:taskRows().filter(r=>!r.t.done).length,contracts:contractRows().length,approval:toReview(),requests:db.requests.filter(r=>r.status===pending).length}
 $('#rail').innerHTML=shown.map(([k,n,ic])=>`<button class="rt ${current===k?'on':''}" style="background:${iconsRail[navs.findIndex(z=>z[0]===k)]}" aria-label="Mở ${n}" title="${n}" data-go="nav:${k}">${I(ic,19)}</button>`).join('')
 const menu=key=>{const [k,n,ic]=navs.find(x=>x[0]===key);return `<button class="mi ${current===k?'on':''}" data-go="nav:${k}"><span class="mic">${I(ic,18)}</span>${n}${counts[k]?'<span class="cnt">'+counts[k]+'</span>':''}</button>`}
 $('.side-top').innerHTML=`<div class="navsec">Quản lý đối tác</div>${menu('home')+menu('contacts')+menu('list')+menu('requests')+(mgr?menu('approval'):'')+menu('interactions')}<div class="navsec">Hoạt động kinh doanh</div>${menu('opportunities')+menu('contracts')+menu('tasks')}<div class="navsec">Báo cáo kinh doanh</div>${menu('reports')+menu('targets')+menu('hotels')+menu('alerts')}<div class="navsec">Hệ thống</div>${menu('catalog')}`
 $('.side-bot').innerHTML=btn('Hướng dẫn demo','help','CircleHelp','mi')+`<button class="mi rolebtn" data-go="roles">${ava(actor())}<span class="grow"><b>${actor()}</b><small>${mgr?'Quản lý':'Sale phụ trách'} · Đổi vai</small></span>${I('ChevronDown',15)}</button>`
 const main=$('#main'),isPartner=route==='partner',list=current==='list'
 main.className='main '+(list?'partners':route==='reports'?'report-page':'internal')
 main.style.padding=route==='tasks'?'0':'';main.style.overflow=route==='tasks'?'auto':'';
 main.innerHTML=list?listPage():({opportunities:dealPage,contacts:contactsPage,interactions:interactionsPage,tasks:calendarPage,contracts:contractsPage,requests:requestsPage,approval:approvals,home:home,reports:reports,targets:targets,hotels:sheHotels,alerts:sheAlerts,catalog:catalog})[route]()
 $('#dw').classList.toggle('on',isPartner);$('#dwov').classList.toggle('on',isPartner)
 $('#dw').innerHTML=isPartner?profile():''
 if(isPartner){
 const act=$('.dtab.on');if(act)act.parentElement.scrollLeft=Math.max(0,act.offsetLeft-act.parentElement.offsetLeft-act.parentElement.clientWidth/2)
 }
}
function catalog(){
 return pageHead('Danh mục dùng chung','Danh mục chuẩn BKD và danh mục đơn vị, nhân sự hiện có.')+
 `<div class="col">${standardCatalog()}<section class="card pad">${head('Đơn vị thành viên')+table(['Mã','Tên đơn vị','Vùng','Sản phẩm'],original.DVTV.map(d=>`<tr><td>${d.ma}</td><td>${d.ten}</td><td>${original.VUNG[d.vung]}</td><td>${d.sp}</td></tr>`).join(''))}</section><section class="card pad">${head('Nhân sự kinh doanh')+table(['Họ và tên','Phòng ban','Cấp bậc','Trưởng phòng'],original.USERS.map(d=>`<tr><td>${d.ten}</td><td>${d.pkd}</td><td>${d.cap}</td><td>${original.TP[d.pkd]}</td></tr>`).join(''))}</section></div>`
}

const range=()=>period==='year'?{s:dp.end-11,e:dp.end}:period==='lastyear'?{s:dp.end-23,e:dp.end-12}:period==='quarter'?{s:dp.end-2,e:dp.end}:{s:dp.end,e:dp.end}
const options=(items,v)=>items.map(o=>{const [key,name]=Array.isArray(o)?o:[o,o];return `<option value="${esc(key)}" ${String(key)===String(v)?'selected':''}>${esc(name)}</option>`}).join('')
const select=(id,items,val,label)=>`<select id="${id}" aria-label="${esc(label)}">${options(items,val)}</select>`
const periodPick=()=>`<div class="datepick">${I('CalendarDays',16)}${select('period',[['year','Năm 2026'],['quarter','Quý IV/2026'],['dec','Tháng 12/2026'],['lastyear','Năm 2025']],period,'Kỳ báo cáo')}</div>`
function spark(values,key,color){
 const vs=values.map(x=>x.v[key]),min=Math.min(...vs)*.72,max=Math.max(1,...vs)*1.045
 const xy=vs.map((v,i)=>[2+i*296/(vs.length-1),62-57*(v-min)/(max-min)])
 let path='M'+xy[0].join(' ')
 for(let i=1;i<xy.length;i++){
 const a=xy[i-1],b=xy[i],l=xy[i-2]||a,r=xy[i+1]||b
 path+=` C${a[0]+9} ${a[1]+(b[1]-l[1])*.13} ${b[0]-9} ${b[1]-(r[1]-a[1])*.13} ${b[0]} ${b[1]}`
 }
 return `<div class="spark"><svg viewBox="0 0 300 68" preserveAspectRatio="none"><defs><linearGradient x1="0" y1="0" x2="0" y2="1" id="${key}"><stop stop-color="${color}" stop-opacity=".24"/><stop offset="1" stop-color="${color}" stop-opacity=".018"/></linearGradient></defs><path d="${path} L298 68H2Z" fill="url(#${key})"/><path d="${path}" stroke="${color}" stroke-width="2.6" stroke-linecap="round" vector-effect="non-scaling-stroke" fill="none"/>${xy.map(([x,y],i)=>i===11||i===6?`<circle fill="${color}" stroke="white" stroke-width="1.5" cx="${x}" cy="${y}" r="4"/>`:'').join('')}</svg>${values.map((x,i)=>`<button style="left:${i*100/12}%;width:8.333%" title="" aria-label="Tháng ${dp.ym(x.id)}" data-tip="${dp.ym(x.id)} · ${num(x.v[key])} ${key==='rev'?'đ':'lượt'}" data-go="month:${x.id}"></button>`).join('')}</div>`
}
function performance(p){
 const action=link('Mở báo cáo','nav:reports/'+(p?p.id:'all')+'/'+period)
 if(p&&(!reportPartner(p)||p.id>=13||p.id===11))return `<section class="card pad">${head('Hiệu quả kinh doanh')+empty('Chưa có số liệu từ Data Platform cho đối tác này.')}</section>`
 const data=dp.query({...range(),a:p?[p.id]:[],view:p?'partner':'unit'}),{v,prev}=data.tot
 const metric=(k,t,ico,c)=>{
 let rev=k==='rev',change=prev[k]?v[k]/prev[k]-1:null,fmt=rev?cash:num
 const target=v['k'+k]
 return `<div class="metric" style="--tone:${c}"><div class="row mlabel">${I(ico,19)}${t}</div><div class="row value"><b>${rev?cash(v[k]).replace(/ (tỷ|tr|đ)/,' <small>$1</small>'):num(v[k])}</b>${change===null?'':`<span class="delta ${change<0?'neg':''}" title="So với cùng kỳ năm trước">${I(change<0?'TrendingDown':'TrendingUp',15)}${num(Math.abs(change)*100,1)}%</span>`}</div>
 ${spark(data.trend,k,c)}<div class="between kpibottom"><span>KPI ${target?fmt(target):'chưa giao'}</span><b>${rate(v[k],target)}</b></div></div>`}
 return `<section class="card pad">${head('Hiệu quả kinh doanh',periodPick())}<div class="metrics">${metric('rev','Doanh thu','Wallet','#2566ee')+metric('guests','Lượt khách','UsersRound','#08a489')}</div><div class="between wrap" style="margin-top:17px;padding-top:13px;border-top:1px solid #edf0f5"><span class="tiny">${period==='year'?'Cập nhật 14/12/2026':'Biểu đồ 12 tháng'} · So với cùng kỳ</span>${action}</div></section>`
}
function todos(p,all=false){return workList(p,all)}
const taskPanel=p=>`<section class="card pad">${head('Việc cần làm '+cnt(taskRows(p).filter(x=>!x.t.done).length,'bl'),ib('Plus','task:'+(p?.id??''),'Tạo công việc',20,'blue'))+todos(p)}<div class="barfoot">${link('Xem tất cả công việc','nav:tasks'+(p?'/'+p.id:''))}</div></section>`
const safeUrl=s=>/^https:\/\/[^/\s?#]+/i.test(s||'')?`<a href="${esc(s)}" rel="noopener noreferrer" target="_blank">Mở tài liệu</a>`:'—'
function timeline(p,all=false){
 const logs=p.logs.filter(l=>!all||logFilter===''||+logFilter===l.kind).sort((a,b)=>b.at.localeCompare(a.at))
 return `<section class="card pad events">${head('Nhật ký tương tác',all?'<div class="filters">'+select('logFilter',[['','Tất cả loại'],...types.map((x,i)=>[i,x])],logFilter,'Loại tương tác')+'</div>':link('Xem tất cả','nav:partner/'+p.id+'/logs'))}
 ${canWork(p)?'<div class="quick">'+types.slice(0,4).map((x,i)=>btn(`<span style="color:${hues[i]}">${I(channelIcons[i],17)}</span>${x}`,'log:'+i,'','')).join('')+'</div>':''}
 <div class="timeline">${logs.length?logs.slice(0,all?500:3).map(l=>`<article class="event"><div class="evicon" style="background:${hues[l.kind]}16;color:${hues[l.kind]}">${I(channelIcons[l.kind])}</div><div class="grow"><div class="between start"><b class="evtitle">${engagementOnly(l)?link(esc(l.title),'logView:'+p.id+':'+p.logs.indexOf(l)):esc(l.title)}</b><time class="tiny">${relative(l.at)}, ${clock(l.at)}</time></div><p>${esc(l.body)}</p>${dealChip(p,l.opp)}
 <div class="tiny">${[l.engagementType||types[l.kind],l.by,l.partnerAttendees||l.contact].filter(Boolean).map(esc).join(' · ')}</div>
 ${l.location||l.rating?'<div class="tiny">'+[l.location,l.rating].filter(Boolean).map(esc).join(' · ')+'</div>':''}
 ${l.next&&all?`<div class="tiny blue">Tiếp theo · ${esc(l.next)} · ${date(l.due)} ${clock(l.due)}</div>`:''}${l.file?safeUrl(l.file):''}</div></article>`).join(''):empty('Chưa có tương tác nào.')}</div></section>`
}


function contact(c,p,i,full=false){
 return `<div><div class="person">${ava(c.name,['purple','mint','peach'][i%3])}<div class="grow break"><b class="small">${esc(c.name)}</b><div class="tiny">${esc([c.job,c.position,c.status&&!activeContact(c)?vi(c.status):''].filter(Boolean).join(' · ')||'Đầu mối liên hệ')}</div></div>${full&&canWork(p)?ib('Pencil','contact:'+i,'Sửa đầu mối',16):''}</div>
 ${[['phone','Phone','tel:'],['email','Mail','mailto:']].filter(([k])=>c[k]).map(([k,ico,pre])=>`<div class="contactline">${I(ico,16)}<a class="cut grow" href="${pre}${esc(c[k])}">${esc(c[k])}</a>${ib('Copy','copy:'+i+':'+k,'Sao chép',15)}</div>`).join('')}
 ${full?`<div class="tiny" style="margin-top:9px">${esc(c.code||'')} · ${esc(c.counterpart||'—')} · Gắn kết ${esc(displayNumber(c.strength))}<br>Kênh ưu tiên · ${esc(c.channel)} ${c.primary?tag('Đầu mối chính','good'):''}</div>`:''}</div>`
}
function contacts(p,full=false){
 const choice=p.contacts.findIndex(c=>c.primary),list=full?p.contacts:p.contacts.slice(Math.max(0,choice),Math.max(0,choice)+1)
 return `<section class="card pad">${head(full?'Đầu mối liên hệ':'Đầu mối chính',full?(canWork(p)||granted(p,'add')?btn('Thêm đầu mối','contact','Plus','btn compact'):''):link('Xem tất cả','nav:partner/'+p.id+'/contacts'))}
 <div class="col">${list.length?list.map(c=>`<div class="${full?'related':''}">${contact(c,p,p.contacts.indexOf(c),full)}</div>`).join(''):empty('Chưa có đầu mối.',canWork(p)?link('Thêm đầu mối','contact','Plus'):'')}</div></section>`
}
const info=entries=>`<div class="info">${entries.map(([label,val,raw])=>`<div><span class="label">${label}</span>${raw?val:esc(val||'—')}</div>`).join('')}</div>`
const details=p=>`<section class="card pad">${head('Thông tin pháp nhân',owned(p)?link('Chỉnh sửa','edit','Pencil'):granted(p,'fill')?link('Bổ sung thông tin','edit','Pencil'):'')+info([['Tên pháp lý',p.legal],['Mã số thuế',p.tax],['Quốc gia',p.country],['Tỉnh / Thành phố',p.city],['Địa chỉ đăng ký',p.address],['Website',p.web],['Đại diện pháp luật',p.rep],['Link hồ sơ SharePoint',safeUrl(p.doc),true]])}<div class="subheading" style="margin:22px 0 15px"><b>Thông tin hợp tác</b></div>${info([['Nhóm ngành',p.industry],['Loại hình hợp tác',p.type],['Nguồn tiếp cận',p.source],['Kênh phân phối',p.channel],['Thị trường',p.market],['Đơn vị chủ trì',p.unit],['Ngày duyệt',p.approved?date(p.approved):'—'],['Người duyệt',p.approver]])}</section>`
const owners=p=>`<section class="card pad">${head('Nhân sự phụ trách')}${[['Sale chính',p.owner],['Hỗ trợ',p.support]].filter(x=>x[1]).map(([s,name])=>`<div class="simpleline between"><span class="dim">${s}</span><b>${esc(name)}</b></div>`).join('')}</section>`

function profile(){
 const p=part,own=owned(p),can=canWork(p),see=allowed(p),exp=nearest(p),todo=taskRows(p).filter(x=>!x.t.done)
 let tabs=[['overview','Tổng quan'],['opportunities','Cơ hội',visibleDeals(p).length],['logs','Nhật ký tương tác',p.logs.filter(engagementOnly).length],['contacts','Đầu mối liên hệ',p.contacts.length],['contracts','Hợp đồng',p.contracts.length],['payments','Thanh toán'],['work','Việc cần làm',todo.length],['performance','Hiệu quả KD'],['info','Hồ sơ']].filter(([k])=>REPORTS_ON||k!=='performance')
 if(!own)tabs=tabs.filter(([k])=>granted(p,k))
 else if(!can)tabs=tabs.filter(([k])=>['info','logs'].includes(k))
 if(!tabs.some(([k])=>k===tab))tab=tabs[0]?.[0]
 const nav=k=>'nav:partner/'+p.id+'/'+k
 const card=(title,content,act='')=>`<section class="dcard"><header><h4>${title}</h4><div class="tools">${act}</div></header><div class="cbody">${content}</div></section>`
 const kv=rows=>rows.map(([t,v])=>`<div class="frow"><b>${t}</b><span>${esc(v||'—')}</span></div>`).join('')
 const top=`<div class="dw-head"><div class="dw-title"><span class="brandChip">${initials(p)}</span><div><div class="row tight"><h1>${esc(p.name)}</h1>${pStatus(p)}</div><small>${p.code} · Hồ sơ đối tác 360°</small></div></div><div class="actions">
 ${can?btn('AI Insight','insight','Sparkles','ai-btn')+btn('Tạo công việc','task:'+p.id,'CalendarPlus','bo-b')+btn('Ghi nhận tương tác','log:0','Plus','bp')+ib('Ellipsis','more','Thêm thao tác',20,'ibx'):!own?(see?requestBtn(p):''):p.status!==archived?btn('Sửa hồ sơ','edit','Pencil','bo-b'):''}
 ${ib('X','nav:list','Đóng hồ sơ',21)}</div></div>`
 if(!see)return top+'<div class="dw-body"><div class="card pad">'+empty('Đối tác đã có người phụ trách. Gửi đề nghị để xem thêm thông tin.',requestBtn(p))+'</div></div>'
 const basic=granted(p,'info')?card('Thông tin cơ bản',kv([['Tên pháp lý',p.legal],['Mã số thuế',p.tax],['Quốc gia',p.country],['Tên miền',p.web],['Mã cũ',p.legacy]]),own?ib('Pencil','edit','Sửa thông tin',16):''):''
 const category=granted(p,'info')?card('Phân loại & kênh',kv([['Loại đối tác',p.category],['Kênh bán',p.channel],['Thị trường',p.market],['ĐVTV hợp tác',p.member],['Xếp hạng',p.grade?'Hạng '+p.grade:''],['Chiết khấu',p.discount]])):''
 const primary=can?contacts(p):''
 const left=basic+primary+(own?card('Nhân sự phụ trách',kv([['Sale chính',p.owner],['Hỗ trợ',p.support],['Phòng ban',p.unit],['Trưởng phòng',original.TP[p.unit]]])):'')+category+(own?card('Nguồn đối tác & ghi chú',kv([['Nguồn',p.source],['Nội dung',p.note]])):'')
 const listBar=`<div class="dtabs">${tabs.map(([k,t,n])=>btn(t+(n!==undefined?' '+cnt(n):''),nav(k),'','dtab '+(tab===k?'on':''))).join('')}</div>`
 const summary=()=>{
 const time=exp?delta(exp.end):0
 const renewal=`<div class="summarybox">${head('Hợp đồng',link('Xem tất cả',nav('contracts')))}${exp?`<div class="between wrap">${link(esc(exp.no),'contractView:'+p.id+':'+p.contracts.indexOf(exp))}${tag('Còn '+time+' ngày',time<=60?'warn':'good')}</div><p class="small dim" style="margin-top:7px">Hết hạn ${date(exp.end)}</p>`:'<p class="small dim">Chưa có hợp đồng hiệu lực.</p>'}
 <div class="row wrap" style="margin-top:15px">${exp&&time<=60?btn('Ghi nhận tái ký','contract:'+p.id+':'+p.contracts.indexOf(exp),'FilePlus2','btn compact'):btn('Ghi nhận hợp đồng','contract:'+p.id,'Plus','btn compact')}</div></div>`
 const work=`<div class="summarybox">${head('Việc cần làm '+cnt(todo.length,'bl'),link('Xem tất cả',nav('work')))}${todos(p)}</div>`
 let ribbon=''
 if(reportPartner(p)&&p.id<13&&p.id!==11){
 const v=dp.query({a:[p.id]}).tot.v
 const block=(key,caption,icon,accent,fmt)=>{
 const val=v[key],goal=v['k'+key],prog=goal?Math.max(0,Math.min(val*100/goal,100)):0
 return `<span style="--accent:${accent}"><span class="caption">${I(icon,16)}${caption}</span><span class="figure"><b>${fmt(val)}</b><span>${goal?'/ '+fmt(goal):'Chưa giao KPI'}</span><strong>${goal?rate(val,goal):''}</strong></span><span class="track"><i style="width:${prog}%"></i></span></span>`
 }
 ribbon=`<button class="overviewKpi" data-go="${nav('performance')}" title="Xem hiệu quả kinh doanh theo kỳ">${block('rev','Doanh thu / KPI','Wallet','#216cdf',cash)+block('guests','Lượt khách / KPI','UsersRound','#048875',n=>num(n))}<span class="shortcut">Chi tiết KPI ${I('ChevronRight',15)}<small>Lũy kế đến 14/12/2026</small></span></button>`
 }
 return `${ribbon}${dealSummary(p)}<div class="crm-summary">${work+renewal}</div>${timeline(p)}`
 }
 let content=''
 if(tab==='overview')content=summary()
 else if(tab==='opportunities')content=dealPartnerTab(p)
 else if(tab==='contacts')content='<section class="card pad">'+head('Đầu mối liên hệ',canWork(p)||granted(p,'add')?btn('Thêm đầu mối','contact','Plus','bp'):'')+contactDirectory(p)+'</section>'
 else if(tab==='logs')content='<section class="card pad">'+head('Nhật ký tương tác',canWork(p)?btn('Ghi nhận chuyến thăm','log:3','MapPin','btn compact')+btn('Ghi nhận tương tác','log:2','Plus','btn compact'):'')+interactionDirectory(p)+'</section>'+timeline(p,true)
 else if(tab==='contracts')content=contractList(p)
 else if(tab==='payments')content=payments(p)
 else if(tab==='work')content=`<section class="card pad">${head('Việc cần làm',btn('Tạo công việc','task:'+p.id,'Plus','bp'))}<div class="filters" style="margin-bottom:20px">${select('taskFilter',taskFilters,taskFilter,'Lọc công việc')}</div>${todos(p,true)}</section>`
 else if(tab==='info')content='<div class="col">'+details(p)+directorySummary(p)+'</div>'
 else if(tab==='performance')content=performance(p)+monthly(p)+bookingTable(p)
 return top+`<div class="dw-body"><div class="dw-cols ${!left?'solo':''}">${left?'<div class="dleft">'+left+'</div>':''}<div class="dright">${p.reason&&own?help('Yêu cầu bổ sung · '+esc(p.reason)):''}${own?partnerLifecycle(p):''}${p.status===draft&&db.opps.some(o=>o.pid===p.id)?help('Có '+db.opps.filter(o=>o.pid===p.id).length+' cơ hội cũ đang chờ hồ sơ được duyệt. Không gắn vào danh sách đang xử lý.'):''}${listBar}<div class="dpane">${content}</div></div></div></div>
 <div class="dw-foot">${btn(p.fav?'Đã yêu thích':'Yêu thích','favorite','Star','bo '+(p.fav?'gold':''))}<div class="mid">Dữ liệu minh họa · ${esc(actor())}</div>${btn('Đóng lại','nav:list','','bo')}${can?btn('Ghi nhận hợp đồng','contract:'+p.id,'FilePlus2','bp'):''}</div>`
}
function bookingTable(p){
 const items=original.BOOKINGS.filter(b=>b.dt===p.legacy)
 return !items.length?'':'<div class="card pad">'+head('Lịch sử booking')+table(['Mã PNR','Ngày','Đơn vị','Số lượng','Doanh thu','Nguồn'],items.map(b=>`<tr><td>${b.pnr}</td><td>${date(b.ngay)}</td><td>${b.dvtv}</td><td>${b.sl}</td><td>${num(b.tien)} đ</td><td>${b.nguon}</td></tr>`).join(''))+'</div>'
}
function insight(){
 const p=part,c=nearest(p),tasks=taskRows(p).filter(x=>!x.t.done),primary=p.contacts.find(c=>c.primary)
 const rows=[]
 if(c&&delta(c.end)<=60)rows.push(['Ưu tiên tái ký',c.no+' còn '+delta(c.end)+' ngày. Kiểm tra điều khoản và xác nhận kế hoạch hợp tác với đối tác.','Xem hợp đồng','contractView:'+p.id+':'+p.contracts.indexOf(c)])
 if(tasks.length)rows.push(['Việc gần nhất',tasks[0].t.title+' · '+date(tasks[0].t.due),'Mở công việc','task:'+p.id+':'+tasks[0].i])
 if(!primary||p.contacts.length===1)rows.push(['Bổ sung đầu mối','Nên có cả người quyết định và người phụ trách vận hành.','Thêm đầu mối','contact'])
 if(p.logs.length)rows.push(['Trao đổi gần nhất',p.logs[0].title+' · '+date(p.logs[0].at),'Xem nhật ký','nav:partner/'+p.id+'/logs'])
 drawer('AI Insight',selectedPartner(p)+help('Gợi ý theo quy tắc từ hồ sơ mẫu. Chưa kết nối dịch vụ AI.')+rows.map(([t,d,l,k])=>`<div class="wide related"><h3>${t}</h3><p class="small dim" style="margin:9px 0">${esc(d)}</p>${link(l,k)}</div>`).join(''))
}

const table=(headers,rows)=>`<div class="tablewrap"><table><thead><tr>${headers.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${rows||`<tr><td colspan="${headers.length}">${empty('Không có dữ liệu phù hợp.')}</td></tr>`}</tbody></table></div>`
const partnerLink=p=>link(esc(p.name),'nav:partner/'+p.id)
const taskScope=()=>extra!==''&&part&&canWork(part)?part:null
const findInput=(k,h,v='')=>`<div class="find">${I('Search')}<input id="${k}" value="${esc(v)}" aria-label="${h}" placeholder="${h}" autocomplete="off"></div>`
const searchPartners=s=>db.partners.filter(p=>!s||[p.name,p.code,p.legacy,p.legal,p.web,p.tax,...(granted(p,'contacts')?p.contacts.flatMap(c=>[c.name,c.phone,c.email]):[])].some(x=>bare(x).includes(bare(s))))
const listTabs=[['all','Tất cả'],['mine','Tôi phụ trách'],['OTA','OTA'],['TA — Lữ hành','TA — Lữ hành'],['Đại lý','Đại lý'],['Doanh nghiệp (Corp)','Doanh nghiệp'],['Đối tác API','API'],['Inbound','Inbound']]
function filtered(){
 const r=searchPartners(q).filter(p=>(!favOnly||p.fav)&&(!statusFilter||p.status===statusFilter||statusFilter==='mine'&&owned(p)||statusFilter==='myActive'&&owned(p)&&p.status===active)&&(!typeFilter||p.category===typeFilter)&&(!salesFilter||owned(p)&&p.owner===salesFilter)&&(filterName==='all'||filterName==='mine'&&(p.owner===ME||p.support===ME)||filterName==='Đại lý'&&p.category?.startsWith('Đại lý')||p.category===filterName))
 return r.sort((a,b)=>Number(owned(b))-Number(owned(a))||Number(!!b.fav)-Number(!!a.fav))
}
const daysPill=c=>!c?'—':tag(date(c.end),delta(c.end)<0?'bad':delta(c.end)<=60?'warn':'good')
const nearest=p=>p.contracts.filter(x=>!x.closed&&!x.renewed&&x.kind!=='Phụ lục'&&delta(x.end)>=0).sort((a,b)=>a.end.localeCompare(b.end))[0]
const initials=p=>esc(p.name.split(/\s/).length>1?p.name.split(/\s/).slice(0,2).map(w=>w[0]).join('').toUpperCase():p.name.slice(0,2).toUpperCase())
function listTable(){
 const rows=filtered(),total=Math.max(1,Math.ceil(rows.length/pageSize));pageNo=Math.max(1,Math.min(pageNo,total))
 const items=rows.slice((pageNo-1)*pageSize,pageNo*pageSize)
 const html=items.map(p=>{
 const shown=granted(p,'info'),own=owned(p),ct=nearest(p),open=taskRows(p).filter(x=>!x.t.done),t=open[0]?.t
 const dpData=own&&reportPartner(p)&&p.id<13&&p.id!==11?dp.query({a:[p.id]}).tot.v:null
 const name=`<div class="row"><span class="brandChip ${colorTags[p.id%5]}">${initials(p)}</span><div class="grow">${partnerLink(p)}<small>${p.code}</small></div></div>`
 return `<tr data-go="nav:partner/${p.id}"><td class="c">${ib(allowed(p)?'Eye':'LockKeyhole','nav:partner/'+p.id,allowed(p)?'Xem hồ sơ 360°':'Xem trạng thái',17)}</td><td class="pname">${name}</td>
 <td>${pStatus(p)}</td>${!shown&&!own?`<td colspan="4" class="scopeNote">${I('LockKeyhole',14)} Ngoài phạm vi phụ trách</td>`:`<td>${shown?esc(p.category||'—'):'—'}</td><td>${shown?esc(p.channel||'—'):'—'}</td>
 <td>${own?`<span class="one">${esc(p.owner)}</span><small>${esc(p.unit)}</small>`:'—'}</td>
 <td>${own?daysPill(ct):'—'}</td>`}
 <td>${own?(t?`<button class="job" data-go="task:${p.id}:${open[0].i}" title="${esc(t.title)}">${esc(t.title)}</button><small class="${delta(t.due)<0?'red':delta(t.due)===0?'orange':''}">${delta(t.due)<0?'Quá hạn · ':''}${relative(t.due)}, ${clock(t.due)}</small>`:canWork(p)?link('Thêm việc','task:'+p.id,'Plus'):'—'):requestBtn(p)}</td>
 ${wideTable?`<td>${shown?esc(p.legal):'—'}</td><td>${shown?esc(p.tax||'—'):'—'}</td><td>${shown?esc(p.web||'—'):'—'}</td><td>${shown?esc(vi(p.industry)||'—'):'—'}</td><td>${shown?esc(vi(p.type)||'—'):'—'}</td><td>${shown?esc(vi(p.directoryStage)||'—'):'—'}</td><td>${shown?esc(vi(p.directoryStatus)||'—'):'—'}</td><td>${shown?esc(calcPriority(p)||'—'):'—'}</td><td>${shown?esc(p.market||'—'):'—'}</td><td>${shown?esc(p.member||'—'):'—'}</td><td>${own?esc(p.support||'—'):'—'}</td><td>${own?esc(p.grade||'—'):'—'}</td><td>${dpData?cash(dpData.rev):'—'}</td><td>${dpData?num(dpData.guests):'—'}</td><td>${dpData?rate(dpData.rev,dpData.krev):'—'}</td>`:''}</tr>`
 }).join('')
 return `<div class="twrap"><table class="registry"><thead><tr><th colspan="3">Thông tin cơ bản</th><th colspan="2">Phân loại & kênh</th><th colspan="3">Phụ trách & chăm sóc</th>${wideTable?'<th colspan="12">Hồ sơ chi tiết</th><th colspan="3">Hiệu quả 2026</th>':''}</tr><tr>${['Xem','Đối tác','Trạng thái','Loại đối tác','Kênh bán','Sale phụ trách','HĐ hết hạn','Việc tiếp theo',...(wideTable?['Tên pháp lý','Mã số thuế','Tên miền website','Nhóm ngành','Loại hình hợp tác','Giai đoạn','Trạng thái hợp tác','Ưu tiên','Thị trường','ĐVTV','Hỗ trợ','Hạng','Doanh thu','Lượt khách','% KPI DT']:[])].map(t=>'<th>'+t+'</th>').join('')}</tr></thead>
 <tbody>${html||'<tr><td colspan="8">'+empty('Không tìm thấy đối tác phù hợp.',link('Xóa bộ lọc','clearFilters'))+'</td></tr>'}</tbody></table></div>
 <div class="pag">${ib('ChevronLeft','page:'+Math.max(1,pageNo-1),'Trang trước',16,'pg')}${Array.from({length:total},(_,i)=>btn(i+1,'page:'+(i+1),'','pg '+(i+1===pageNo?'on':''))).join('')}${ib('ChevronRight','page:'+Math.min(total,pageNo+1),'Trang sau',16,'pg')}${select('pageSize',[10,20,50].map(x=>[x,x+' / trang']),pageSize,'Số bản ghi trên trang')}<span class="tiny right">${rows.length?'Hiển thị '+((pageNo-1)*pageSize+1)+'–'+Math.min(pageNo*pageSize,rows.length)+' / ':''}${rows.length} đối tác</span></div>`
}
function listPage(){
 return `<div class="phead"><div class="pico">${I('UsersRound',25)}</div><div><h1>Danh sách đối tác B2B</h1><div class="sub">${db.partners.length} đối tác · ${db.partners.filter(owned).length} hồ sơ trong phạm vi phụ trách</div></div><div class="acts">${btn('Xuất CSV','exportList','Download','bo')+btn('Thêm đối tác mới','new','Plus','bp')}</div></div>
 <div class="ltab">${listTabs.map(([k,t])=>btn(t,'ltab:'+k,'','lt '+(filterName===k?'on':''))).join('')}</div>
 <div class="fbar">${findInput('listSearch','Tên, mã, MST, tên miền, đầu mối…',q)+select('statusFilter',[['','Tất cả trạng thái'],['mine','Được phụ trách'],['myActive','Hoạt động · Phụ trách'],...partnerStates],statusFilter,'Trạng thái')+select('salesFilter',[['','Sale phụ trách'],...original.USERS.map(x=>x.ten)],salesFilter,'Sale phụ trách')+ib('Star','favorites','Đối tác yêu thích',18,'fbtn '+(favOnly?'gold':''))+ib('RotateCcw','clearFilters','Đặt lại bộ lọc',17,'fbtn')+btn(wideTable?'Thu gọn':'Thêm cột','columns','SlidersHorizontal','fbtn right')}</div><div id="listTable">${listTable()}</div>`
}

const stat=(t,n,act,ic='')=>`<button class="card stat" data-go="${act}"><span class="row">${ic?I(ic,18):''}${t}</span><b>${n}</b></button>`
function home(){
 const ps=db.partners.filter(owned),count=ps.filter(p=>p.status===active).length
 return pageHead('Tổng quan công việc','Thứ Hai, 21/12/2026 · '+actor(),btn('Tạo công việc','task:','CalendarPlus')+btn('Thêm đối tác','new','Plus','btn primary'))+
 `<div class="col"><div class="statbox">${stat('Đối tác phụ trách',ps.length,'mine','UsersRound')+stat('Đang hoạt động',count,'active','BadgeCheck')+stat('Việc quá hạn',taskRows().filter(r=>!r.t.done&&taskState(r.t)==='Quá hạn').length,'overdue','Clock3')+stat('Hợp đồng sắp hết hạn',expires().length,'expiring','FileClock')}</div><div class="grid"><div class="col">${REPORTS_ON?performance(null):''}
 <div class="card pad">${head('Theo dõi hợp đồng',link('Xem tất cả','nav:contracts'))}${expires().map(({p,c,i})=>`<div class="simpleline between wrap"><div>${partnerLink(p)}<div class="tiny">${esc(c.no)}</div></div>${tag('Còn '+delta(c.end)+' ngày','warn')+link('Chi tiết','contractView:'+p.id+':'+i)}</div>`).join('')||empty('Chưa có hợp đồng sắp hết hạn.')}</div></div>
 <div class="col"><section class="card pad">${head('Cơ hội đang mở '+cnt(visibleDeals().filter(dealOpen).length),link('Xem tất cả','nav:opportunities'))}${visibleDeals().filter(dealOpen).slice(0,4).map(o=>`<div class="op-home"><div class="grow">${dealLink(o)}<div class="tiny">${esc(dealPartner(o).name)} · ${esc(dealStageLabel(o))}</div></div><b>${cash(o.gt)}</b></div>`).join('')||empty('Chưa có cơ hội.',link('Tạo cơ hội','opp:new'))}</section>${taskPanel(null)}<section class="card pad">${head('Trạng thái đối tác')}${partnerStates.map(s=>`<div class="between simpleline">${s}<b>${ps.filter(p=>p.status===s).length}</b></div>`).join('')}</section></div></div></div>`
}
function tasksPage(){
 const p=taskScope()
 return pageHead('Công việc',p?p.name:'Toàn bộ đối tác phụ trách',btn('Tạo công việc','task:'+(p?.id??''),'Plus','btn primary'))+`<div class="card pad"><div class="filters" style="margin-bottom:22px">${select('taskFilter',taskFilters,taskFilter,'Trạng thái')+select('taskPartner',[['','Tất cả đối tác'],...db.partners.filter(canWork).map(p=>[p.id,p.name])],p?.id??'','Đối tác')}</div>${todos(p,true)}</div>`
}
const contractStatus=c=>c.closed?'Đã chấm dứt':delta(c.end)<0?'Hết hạn':delta(c.start)>0?'Sắp hiệu lực':c.renewed?'Đã tái ký':delta(c.end)<=60?'Sắp hết hạn':'Có hiệu lực'
function contractList(p){
 const rows=contractRows(p).filter(({c})=>p||!contractFilter||contractStatus(c)===contractFilter&&!(contractFilter==='Sắp hết hạn'&&c.kind==='Phụ lục'))
 return `<section class="card"><div class="pad between wrap"><h2>${p?'Hợp đồng và phụ lục':'Danh sách văn kiện'} ${cnt(rows.length)}</h2>${p?btn('Ghi nhận hợp đồng','contract:'+p.id,'Plus','btn primary'):'<div class="filters">'+select('contractFilter',[['','Tất cả trạng thái'],'Có hiệu lực','Sắp hết hạn','Đã tái ký','Hết hạn','Sắp hiệu lực','Đã chấm dứt'],contractFilter,'Trạng thái')+'</div>'}</div>
 ${table(['Văn kiện',...(p?[]:['Đối tác']),'Hiệu lực','Hết hạn','Trạng thái',''],rows.map(({c,i,p:r})=>`<tr data-go="contractView:${r.id}:${i}"><td>${link(esc(c.no),'contractView:'+r.id+':'+i)}<div class="tiny">${esc(c.title)}</div>${dealChip(r,c.opp)}</td>${p?'':'<td>'+partnerLink(r)+'</td>'}<td>${date(c.start)}</td><td>${date(c.end)}</td><td>${tag(contractStatus(c),c.closed||delta(c.end)<0?'bad':contractStatus(c)==='Sắp hết hạn'?'warn':'good')}</td><td>${ib('ChevronRight','contractView:'+r.id+':'+i,'Chi tiết văn kiện')}</td></tr>`).join(''))}</section>`
}
const contractsPage=()=>pageHead('Hợp đồng','Nhắc Sale trước 60 ngày qua ứng dụng và email trong kịch bản demo.',btn('Ghi nhận hợp đồng','contract:','Plus','btn primary'))+contractList()
function payments(p){
 const items=p.contracts.flatMap(c=>c.payments.map(y=>({...y,no:c.no}))).sort((a,b)=>b.time.localeCompare(a.time))
 return `<section class="card"><div class="pad between wrap"><h2>Thanh toán · ${num(items.reduce((s,y)=>s+Number(y.paid),0))} đ</h2>${p.contracts.length?btn('Ghi nhận thanh toán','payment:'+p.id,'Plus','btn primary'):link('Thêm hợp đồng','contract:'+p.id)}</div>${table(['Ngày thanh toán','Hợp đồng','Nội dung','Số tiền (đ)','Chứng từ'],items.map(y=>`<tr><td>${date(y.time)}</td><td>${esc(y.no)}</td><td>${esc(y.note)}</td><td>${num(y.paid)}</td><td>${y.file?safeUrl(y.file):esc(y.ref||'—')}</td></tr>`).join(''))}</section>`
}
const requestBtn=p=>db.requests.some(r=>r.pid===p.id&&r.status===pending)?link('Đã gửi yêu cầu','nav:requests'):btn('Đề nghị phối hợp','request:'+p.id,'Handshake','btn compact')
const scopeMap={info:'Xem thông tin',contacts:'Xem đầu mối',logs:'Xem nhật ký',add:'Thêm đầu mối',fill:'Bổ sung trường trống'}
function requestsPage(){
 return pageHead('Đề nghị phối hợp','Theo dõi quyền truy cập hồ sơ của đơn vị khác.',btn('Tìm đối tác','search','Search','btn primary'))+`<div class="card">${table(['Đối tác','Mục đích','Phạm vi','Ngày gửi','Trạng thái'],db.requests.map(r=>`<tr><td>${partnerLink(get(r.pid))}</td><td>${esc(r.purpose)}</td><td>${r.scope.map(k=>scopeMap[k]).join(', ')}</td><td>${date(r.at)}</td><td>${tag(r.status,r.status==='Đã duyệt'?'good':r.status===pending?'warn':'bad')}<div class="tiny">${esc(r.reason)}</div></td></tr>`).join(''))}</div>`
}
function approvals(){return secApprovals()}


let handler=null
function close(){
 dealBack=null
 $('#layer').innerHTML='';$('#pop').innerHTML='';document.body.classList.remove('open');document.body.style.overflow='';handler=null;$('#hint')?.remove()
}
const field=(label,name,val='',type='text',req=false,wide=false,extra='')=>`<label class="field ${wide?'wide':''}"><span>${label}${req?' <b class="red">*</b>':''}</span>${Array.isArray(type)?`<select name="${name}" ${req?'required':''} ${extra}>${options(type,val)}</select>`:type==='textarea'?`<textarea name="${name}" ${req?'required':''} ${extra}>${esc(val)}</textarea>`:`<input name="${name}" type="${type}" value="${esc(val)}" ${req?'required':''} ${extra}>`}</label>`
const checkField=(label,name,on=false)=>`<label class="row small"><input type="checkbox" name="${name}" ${on?'checked':''}>${label}</label>`
const help=t=>`<div class="help wide">${t}</div>`
const msg=t=>{$('#error').innerHTML=t;$('#error').scrollIntoView({block:'nearest'});return false}
const selectedPartner=p=>`<div class="selection row wide">${logo(p)}<div><b>${esc(p.name)}</b><div class="tiny">${p.code}</div></div></div>`
const pickPartner=p=>p?selectedPartner(p):field('Đối tác','pid','',[['','Chọn đối tác'],...db.partners.filter(canWork).map(p=>[p.id,p.name])],true,true)
function drawer(title,markup,action='',onSubmit=null,buttons=''){
 close();document.body.style.overflow='hidden';handler=onSubmit
 $('#layer').innerHTML=`<div class="backdrop"><form class="drawer" role="dialog" aria-label="${esc(title)}" aria-modal="true"><header><h2>${esc(title)}</h2>${ib('X','close','Đóng',21)}</header><main><div class="form">${markup}</div><div class="error" id="error" role="alert"></div></main>${action||buttons?`<footer>${btn('Đóng','close')}${buttons}${action?`<button class="btn primary" type="submit">${action}</button>`:''}</footer>`:''}</form></div>`
 
 $('.drawer input:not([type=checkbox]),.drawer textarea')?.focus({preventScroll:true})
}
$('#layer').addEventListener('submit',e=>{
 e.preventDefault();$('#error').innerHTML=''
 const f=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,v.trim()]))
 if([...e.target.querySelectorAll('[required]')].some(x=>!x.value.trim()))return msg('Vui lòng nhập đủ các trường bắt buộc.')
 handler?.(f)
})
function done(t,path){if(dealBack&&byDeal(dealBack.id))return finishDeal(byDeal(dealBack.id),t,dealBack.tab);save();close();if(path)go(path);else render();toast(t)}
function oldWorkForm(p,i,deal=''){
 const old=p?.tasks[i]
 drawer(old?'Chi tiết công việc':'Tạo công việc',pickPartner(p)+oppSelect(p,deal||old?.opp)+field('Tên công việc','title',old?.title,'text',true,true,'placeholder="Ví dụ, gửi chính sách giá mới"')+field('Hạn hoàn thành','due',old?.due||DAY+'T17:00','datetime-local',true,true)+field('Ghi chú','note',old?.note,'textarea',false,true)+(old?checkField('Đã hoàn thành','done',old.done):''),'Lưu công việc',f=>{
 const r=p||get(f.pid);if(!canWork(r))return
 const item={opp:f.opp||'',title:f.title,due:f.due,note:f.note,done:!!f.done}
 if(old)Object.assign(old,item);else r.tasks.push(item)
 if(!old)taskFilter='Mở';done('Đã lưu công việc cho '+r.name)
 })
}
function workForm(p,i,deal=''){return workflowWorkForm(p,i,deal)}
function logForm(k,p=part,deal='',index){
 if(!p||!canWork(p))return toast('Hồ sơ chưa cho phép ghi nhận trao đổi.');
 const old=index===undefined?{}:p.logs[index];if(index!==undefined&&(!old||!engagementOnly(old)))return;
 const kind=old.engagementType||(k===0?DIR.engagement[0]:typeForKind(k));
 const existingTask=linkedLogTask(p,old);
 const ownerChoices=standardOptions(original.USERS.map(u=>u.ten),old.actionOwner||p.owner);
 const actionStatus=existingTask?logActionStatus(p,old):old.actionStatus||'';
 drawer(index===undefined?(k===3?'Ghi nhận chuyến thăm':'Ghi nhận tương tác'):'Cập nhật tương tác',selectedPartner(p)+ (old.code?help('Mã tương tác: '+esc(old.code)):'')+oppSelect(p,deal||old.opp)+
 standardField('Loại tương tác','engagementType',kind,DIR.engagement,true,true)+field('Ngày / thời điểm','at',old.at||stamp(),'datetime-local',true,true)+
 field('Nhân sự BKD tham dự','by',old.by||actor(),'text',true,true)+
 field('Đại diện đối tác','partnerAttendees',old.partnerAttendees||old.contact||'','text',false,true,'placeholder="Họ tên các đại diện"')+
 field('Chọn đầu mối đã có','contact',old.contact||'',[['','Chưa chọn'],...p.contacts.map(c=>c.name)])+
 '<div id="visit" class="wide form" '+(kind!==DIR.engagement[2]?'hidden':'')+'>'+field('Địa điểm chuyến thăm','location',old.location)+field('Đánh giá chuyến thăm','rating',old.rating||'Tốt',['Tốt','Đạt','Cần theo dõi'])+'</div>'+
 field('Chủ đề','title',old.title,'text',true,true)+field('Kết quả chính','body',old.body,'textarea',true,true)+
 field('Link biên bản','file',old.file,'url',false,true,'placeholder="https://..."')+
 '<h3 class="subheading">Cam kết và hành động tiếp theo</h3>'+field('Cam kết / Bước tiếp theo','next',old.next,'textarea',false,true)+
 field('Người chịu trách nhiệm','actionOwner',old.actionOwner||p.owner,ownerChoices)+field('Hạn hoàn thành','due',old.due,'datetime-local')+
 standardField('Trạng thái công việc','actionStatus',actionStatus,DIR.actionStatus)+standardField('Giai đoạn sau tương tác','stageAfter',old.stageAfter,DIR.stage,false,true)+
 help('Nếu có cam kết và hạn hoàn thành, hệ thống tạo việc cần làm liên kết. Giai đoạn sau tương tác chỉ là thông tin ghi nhận, không tự động chuyển bước cơ hội.'),'Lưu tương tác',f=>{
 if(f.due&&f.due<=f.at)return msg('Hạn hoàn thành phải sau thời điểm tương tác.');
 if(f.due&&!f.next)return msg('Nhập cam kết / bước tiếp theo nếu có hạn hoàn thành.');
 if(f.next&&f.due&&!f.actionOwner)return msg('Vui lòng chọn người chịu trách nhiệm.');
 if(existingTask&&(!f.next||!f.due))return msg('Tương tác đã gắn công việc: giữ cam kết và hạn, hoặc xử lý công việc trong mục Việc cần làm.');
 f.opp=f.opp??old.opp??deal??'';f.kind=eventKind(f.engagementType);if(f.kind!==3){delete f.location;delete f.rating}
 f.partnerAttendees=f.partnerAttendees||f.contact;f.code=old.code||getCode('LOG',relatedLogs());
 if(index===undefined)p.logs.unshift(f);else Object.assign(old,f);
 if(f.next&&f.due&&f.actionStatus!==DIR.actionStatus[4]){
  const t=existingTask||{logId:f.code,note:'Từ tương tác · '+f.title,origin:'Trao đổi',created:stamp()};
  Object.assign(t,{opp:f.opp,title:f.next,due:f.due,owner:f.actionOwner,cancelled:false,done:f.actionStatus===DIR.actionStatus[2],accepted:f.actionStatus===DIR.actionStatus[1]||f.actionStatus===DIR.actionStatus[2]});
  if(!existingTask)p.tasks.push(t);
 }else if(existingTask&&f.actionStatus===DIR.actionStatus[4]){
  // An action marked cancelled in the engagement stays in the log; retain task history in notes.
  existingTask.done=true;existingTask.cancelled=true;existingTask.note=(existingTask.note||'')+' · Đã huỷ từ nhật ký tương tác';
 }
 if(index===undefined){p.lastExchange=[p.lastExchange,f.at].filter(Boolean).sort().at(-1);if(p.status===paused){p.status=active;p.lastExchange=stamp();newLog(p,'Tự kích hoạt lại','Có trao đổi mới được ghi nhận.')}}
 directoryUpdated(p);logFilter='';done('Đã lưu '+(f.kind===3?'chuyến thăm':'tương tác'),route==='partner'&&tab!=='logs'&&tab!=='overview'?'partner/'+p.id+'/logs':null);
 });
 $('.drawer [name=engagementType]').onchange=e=>$('#visit').hidden=e.target.value!==DIR.engagement[2];
}
function contactForm(i,p=part){
 if(!p||(!canWork(p)&&!(i===undefined&&granted(p,'add')&&reportPartner(p))))return toast('Không có quyền cập nhật đầu mối.');
 const old=p.contacts[i]||{};
 drawer(old.name?'Sửa đầu mối':'Thêm đầu mối',selectedPartner(p)+(old.code?help('Mã liên hệ: '+esc(old.code)):'')+
 field('Họ và tên','name',old.name,'text',true,true)+field('Chức danh','job',old.job)+
 standardField('Vai trò trong deal','position',old.position||old.role,DIR.role)+
 field('Còn hiệu lực?','status',old.status||DIR.contactStatus[0],DIR.contactStatus,true)+
 field('Đầu mối đối ứng BKD','counterpart',old.counterpart||p.owner,standardOptions(original.USERS.map(u=>u.ten),old.counterpart||p.owner))+
 numberField('Mức gắn kết (1–5)','strength',old.strength,1,5)+
 field('Điện thoại công việc','phone',old.phone,'tel')+field('Email công việc','email',old.email,'email')+
 field('Kênh ưu tiên','channel',old.channel||'Email',['Điện thoại','Email','Zalo'])+
 field('Ghi chú','note',old.note,'textarea',false,true)+
 '<div class="wide">'+checkField('Đặt làm đầu mối chính','primary',old.primary||!p.contacts.length)+'</div><div class="wide" id="dupWarning"></div>',
 'Lưu đầu mối',f=>{
 if(f.strength!==''&&!hasNumber(f.strength,1,5))return msg('Mức gắn kết phải từ 1 đến 5.');
 const match=dupe(f);if(match&&match===p)return msg('Đầu mối trùng số điện thoại hoặc email trong hồ sơ này.');
 if(match&&!f.verify){showWarning();return msg('Vui lòng xác nhận đã kiểm tra trường hợp trùng liên hệ.')}
 if(f.primary&&!activeContact(f))return msg('Đầu mối chính phải còn hiệu lực.');
 if(f.primary&&!owned(p)&&p.contacts.length)return msg('Quyền bổ sung không cho phép đổi đầu mối chính.');
 if(f.primary)p.contacts.forEach(c=>c.primary=false);
 f.primary=!!f.primary||activeContact(f)&&!p.contacts.some(c=>c!==old&&c.primary);if(!activeContact(f))f.primary=false;
 f.code=old.code||getCode('CT',relatedContacts());f.updatedAt=stamp();delete f.verify;
 if(old.name)Object.assign(old,f);else p.contacts.push(f);
 newLog(p,(old.name?'Cập nhật':'Thêm')+' đầu mối liên hệ',f.name);directoryUpdated(p);
 done('Đã lưu đầu mối');
 });
 function dupe(f){return [p,...db.partners.filter(o=>o!==p)].find(o=>o.contacts.some(c=>c!==old&&((tel(f.phone)&&tel(f.phone)===tel(c.phone))||(f.email&&norm(f.email)===norm(c.email)))))}
 function showWarning(){const m=dupe(Object.fromEntries(new FormData($('.drawer'))));$('#dupWarning').innerHTML=m?'<div class="help">Trùng số điện thoại hoặc email với đầu mối tại '+esc(m.name)+'. '+(m===p?'Hãy cập nhật đầu mối đã có.':'Hãy kiểm tra khả năng đầu mối chuyển công ty.'+checkField('Đã xác minh và tiếp tục thêm','verify'))+'</div>':''}
 for(const key of ['phone','email'])$('.drawer [name='+key+']').oninput=showWarning;
}
function duplicate(f,p){
 const scored=[]
 for(const x of db.partners){
 if(x===p)continue
 const matches=[]
 if(f.tax&&bare(f.tax)===bare(x.tax||'')&&norm(f.country)===norm(x.country))matches.push(['Mã số thuế',100])
 if(f.tax&&bare(f.tax)===bare(x.tax||'')&&norm(f.country)!==norm(x.country))matches.push(['Cùng MST, khác quốc gia',90])
 if(f.web&&domain(f.web)===domain(x.web))matches.push(['Tên miền',95])
 const name=bare(f.legal||f.name).replace(/^(congty|cty)(cophan|tnhh|cp)?/,'')
 if(name.length>=3)for(const key of [x.legal,x.name]){
 const ref=bare(key).replace(/^(congty|cty)(cophan|tnhh|cp)?/,'')
 if(ref===name){matches.push(['Tên đối tác',100]);break}
 if(name.length>=4&&(ref.includes(name)||name.includes(ref))){matches.push(['Tên gần giống',Math.min(99,Math.round(100*Math.min(ref.length,name.length)/Math.max(ref.length,name.length)))]);break}
 }
 if(f.name&&bare(f.name)===bare(x.name)&&!matches.some(r=>r[0]==='Tên đối tác'))matches.push(['Tên thường gọi',100])
 if(matches.length)scored.push({p:x,m:matches,score:Math.max(...matches.map(x=>x[1]))})
 }
 return scored.sort((a,b)=>b.score-a.score)
}
function partnerForm(p){
 const o=p||{},fill=p&&!owned(p)
 if(fill&&!granted(p,'fill'))return
 const f=(label,key,kind='text',req=false,wide=false,def='',extra='')=>fill&&o[key]?'':field(label,key,o[key]??def,Array.isArray(kind)&&o[key]&&!kind.some(x=>(Array.isArray(x)?x[0]:x)===o[key])?[o[key],...kind]:kind,req,wide,extra)
 const body=f('Tên pháp lý','legal','text',true,true)+f('Tên thường gọi','name')+f('Mã số thuế','tax')+f('Website','web')+f('Quốc gia','country','text',true,false,'Việt Nam')+'<div class="wide" id="dup"></div>'+
 f('Tỉnh / Thành phố','city')+f('Đại diện pháp luật','rep')+f('Địa chỉ đăng ký','address','text',false,true)+f('Link hồ sơ SharePoint','doc','url',false,true)+
 '<h3 class="subheading">Phân công và hợp tác</h3>'+f('Loại đối tác','category',original.CAT.loaidt,true)+f('Đơn vị thành viên','member','text',false,false)+f('Nhóm ngành','industry',standardOptions(DIR.industry,o.industry),true)+f('Loại hình hợp tác','type',standardOptions(DIR.type,o.type),true)+f('Kênh phân phối','channel',original.CAT.kenh)+f('Thị trường','market',[...original.CAT.thitruong,'Quốc tế','Cả hai'])+f('Nguồn tiếp cận','source',['Sale tự tìm kiếm','Lãnh đạo giới thiệu'])+f('Đơn vị chủ trì','unit','text',true,false,'Ban Kinh doanh SHE')+f('Chủ sở hữu BKD (Sale phụ trách)','owner',mgr?original.USERS.map(u=>u.ten):[p?.owner||ME],true)+f('Nhân sự hỗ trợ','support',['',...original.USERS.map(u=>u.ten).filter(n=>n!==(o.owner||ME))])+directoryFormFields(o,f)
 drawer(p?fill?'Bổ sung thông tin':'Cập nhật đối tác':'Thêm đối tác',body,'Lưu thông tin',v=>{
 if((v.signedDate&&v.expiryDate&&v.expiryDate<v.signedDate))return msg('Ngày hết hiệu lực không được trước ngày ký.');
 for(const [k] of directoryFit)if(v[k]!==undefined&&v[k]!==''&&(!hasNumber(v[k],1,5)||!Number.isInteger(+v[k])))return msg('5 FIT phải là số nguyên từ 1 đến 5.');
 for(const [k] of directoryMetric)if(v[k]!==undefined&&v[k]!==''&&(!hasNumber(v[k],0,100)||!Number.isInteger(+v[k])))return msg('Chỉ số đánh giá phải là số nguyên từ 0 đến 100.');
 if(fill){for(let k in v)if(o[k])delete v[k];if(!Object.values(v).some(Boolean))return msg('Vui lòng bổ sung ít nhất một thông tin.')} 
 if(!fill){
 let matches=duplicate(v,p)
 if(matches.some(x=>x.m.some(r=>r[0]==='Mã số thuế')))return msg('Mã số thuế đã có hồ sơ tại quốc gia này. Hãy mở hồ sơ có sẵn.')
 if(matches.length&&!v.verified)return msg('Cần kiểm tra và xác nhận hồ sơ tương tự ở phía trên.')
 v.name=v.name||v.legal
 }
 const rec=p||{id:db.partners.length,code:'PTN-'+String(db.partners.length+1).padStart(4,'0'),contacts:[],logs:[],tasks:[],contracts:[],status:active}
 if(v.owner&&v.owner===v.support)return msg('Sale chính và hỗ trợ cần là hai người khác nhau.');delete v.verified;Object.assign(rec,v);directoryUpdated(rec);if(!p)db.partners.push(rec);if(rec.status===draft)rec.reason=''
 newLog(rec,p?'Cập nhật hồ sơ':'Tạo hồ sơ đối tác',rec.status===draft?'Hồ sơ nháp · Chờ Quản trị dữ liệu duyệt.':'Đã lưu thay đổi thông tin đối tác.')
 done(rec.status===draft?'Đã lưu nháp '+rec.code+' · Chờ duyệt':'Đã lưu thông tin','partner/'+rec.id+'/info')
 })
 if(!fill){
 const check=()=>{
 const matches=duplicate(Object.fromEntries(new FormData($('.drawer'))),p)
 $('#dup').innerHTML=matches.length?help('<b>Hồ sơ tương tự · Điểm khớp tham khảo</b>'+matches.slice(0,4).map(({p,m,score})=>`<div class="simpleline">${partnerLink(p)} · ${score}% · ${m.map(x=>x[0]).join(', ')} ${!allowed(p)?requestBtn(p):''}</div>`).join('')+(matches.some(x=>x.m.some(r=>r[0]==='Mã số thuế'))?'Mã số thuế đã có hồ sơ. Hãy sử dụng hồ sơ hiện có.':checkField('Đã kiểm tra, đây là pháp nhân khác','verified'))):''
 }
 for(let key of ['legal','name','tax','country','web'])$('.drawer [name='+key+']').oninput=check
 }
}





































function review(p){
 if(approverOf(p)!==actor())return toast('Hồ sơ này do '+approverOf(p)+' duyệt')
 const resolve=(pass,reason)=>{
 if(!mgr||p.status!==draft)return
 if(pass&&requiredPartner(p).length)return msg('Thiếu trường bắt buộc: '+requiredPartner(p).map(esc).join(', '));
 p.status=pass?active:draft;if(pass){p.activatedAt=stamp();p.lastExchange=stamp()}p.approver=actor();p.approved=pass?stamp():'';p.reason=reason
 newLog(p,pass?'Phê duyệt hồ sơ':'Trả lại bổ sung',reason||'Đối tác được đưa vào hoạt động.');evPartnerResolved(p,pass,reason)
 done(pass?'Đã duyệt hồ sơ '+p.code:'Đã trả hồ sơ cho Sale')
 }
 drawer('Phê duyệt hồ sơ đối tác',selectedPartner(p)+'<div class="wide">'+info([['Người gửi',p.submittedBy||p.owner],['Gửi lúc',p.submittedAt?date(p.submittedAt)+' '+clock(p.submittedAt):'—'],['Tên pháp lý',p.legal],['Mã số thuế',p.tax],['Quốc gia',p.country],['Ngành',p.industry],['Hợp tác',p.type],['Đơn vị',p.unit],['Phụ trách',p.owner],['Hồ sơ',safeUrl(p.doc),true]])+'</div>'+field('Lý do nếu trả lại','reason','','textarea',false,true),'Phê duyệt',()=>resolve(true,''),btn('Trả lại','reject'))
 $('[data-go=reject]').onclick=e=>{e.stopPropagation();let r=$('[name=reason]').value.trim();return r?resolve(false,r):msg('Cần nhập lý do trả lại.')}
}
function scopeFields(sel,all=false){
 return '<div class="wide col">'+Object.entries(scopeMap).filter(([k])=>all||sel.includes(k)).map(([k,t])=>checkField(t,k,sel.includes(k))).join('')+'</div>'
}
function request(p){
 drawer('Đề nghị phối hợp',selectedPartner(p)+field('Mục đích phối hợp','purpose','','textarea',true,true)+'<h3 class="subheading">Phạm vi đề nghị</h3>'+scopeFields(['info','contacts'],true)+help('Đề nghị gửi đến người phụ trách và quản lý. Quản lý xem xét cấp quyền. Trường hợp trễ hạn được nhắc để xử lý ngoài CRM.'),'Gửi đề nghị',f=>{
 const scope=Object.keys(scopeMap).filter(k=>f[k])
 if(!scope.length||f.add&&!f.contacts||f.fill&&!f.info)return msg('Chọn ít nhất một phạm vi. Quyền bổ sung cần đi kèm quyền xem tương ứng.')
 const r={id:nid(),by:actor(),pid:p.id,at:stamp(),purpose:f.purpose,scope,status:pending};db.requests.unshift(r);evRequestCreated(r)
 done('Đã gửi đề nghị trong bản demo','requests')
 })
}
function permit(r){
 const p=get(r.pid)
 function resolve(ok,reason,scope){
 r.status=ok?'Đã duyệt':'Từ chối';r.reason=reason;r.reviewer=actor();r.reviewed=stamp();if(ok)r.scope=scope
 evRequestResolved(r)
 done('Đã cập nhật kết quả phối hợp')
 }
 drawer('Xét quyền phối hợp',selectedPartner(p)+help(esc(r.by)+' · '+esc(r.purpose))+'<h3 class="subheading">Phạm vi được cấp</h3>'+scopeFields(r.scope)+field('Lý do nếu từ chối','reason','','textarea',false,true),'Cấp quyền',f=>{
 const scope=r.scope.filter(k=>f[k]);if(!scope.length||f.add&&!f.contacts||f.fill&&!f.info)return msg('Chọn quyền xem phù hợp trước khi cấp quyền bổ sung.')
 resolve(true,'',scope)
 },btn('Từ chối','reject'))
 $('[data-go=reject]').onclick=e=>{e.stopPropagation();let r=$('[name=reason]').value.trim();return r?resolve(false,r):msg('Vui lòng nhập lý do từ chối.')}
}


function sheRecord(p,i,deal=''){
 const old=p?.contracts[i]
 drawer(old?'Ghi nhận tái ký':'Ghi nhận hợp đồng',pickPartner(p)+
 field('Số văn kiện','no','','text',true)+field('Loại văn kiện','kind',old?.kind||'Hợp đồng',old?['Hợp đồng']:['Hợp đồng','Phụ lục','MOU'],true)+
 field('Tên văn kiện','title',old?.title||'','text',true,true)+
 `<div class="wide" id="parentBox" hidden></div>`+field('Ngày ký','signed',DAY,'date',true,false,'max="'+DAY+'"')+field('Giá trị (VND)','value',old?.value,'number',false,false,'min="0" step="1"')+field('Ngày hiệu lực','start',old?new Date(Date.parse(old.end)+86400000).toISOString().slice(0,10):DAY,'date',true)+field('Ngày hết hạn','end','','date',true)+field('Cam kết và điều khoản','commit',old?.commit,'textarea',false,true)+field('Link văn kiện gốc trên Drive','file','','url',true,true,'placeholder="https://drive.google.com/..."'),'Lưu văn kiện',f=>{
 const r=p||get(f.pid)
 if(!canWork(r))return

 if(f.end<f.start)return msg('Ngày hết hạn phải từ ngày hiệu lực trở đi.')
 if(r.contracts.some(c=>bare(c.no)===bare(f.no)))return msg('Số văn kiện đã tồn tại. Vui lòng kiểm tra lại.')
 if(!/^https:\/\//i.test(f.file))return msg('Cần link HTTPS tới văn kiện gốc.')
 if(f.kind==='Phụ lục'&&!f.parent)return msg('Chọn hợp đồng gốc của phụ lục.')
 if(old){old.renewed=f.no;f.parent=old.no}
 r.contracts.push({...f,payments:[]})







 newLog(r,old?'Ghi nhận tái ký':'Ghi nhận văn kiện',f.no+' · '+f.title,5);r.logs[0].opp=f.opp;r.tasks.push({title:'Theo dõi nghĩa vụ văn kiện '+f.no,due:f.start+'T17:00',opp:f.opp,origin:'Văn kiện',owner:r.owner})
 done('Đã lưu văn kiện','partner/'+r.id+'/contracts')
 })
 const update=()=>{
 const show=$('[name=kind]').value==='Phụ lục',pid=$('[name=pid]')?.value,r=p||(pid?get(pid):null)
 $('#parentBox').hidden=!show
 $('#parentBox').innerHTML=show?field('Hợp đồng gốc','parent','',[['','Chọn hợp đồng gốc'],...(r?.contracts||[]).filter(c=>c.kind==='Hợp đồng').map(c=>c.no)],true,true):''
 }
 $('[name=kind]').onchange=update;if(!p)$('[name=pid]').onchange=update
}









function contractForm(p,i,deal=''){
 if(!deal)return sheRecord(p,i)
 const old=p?.contracts[i]
 drawer(old?'Ghi nhận tái ký':'Ghi nhận hợp đồng',pickPartner(p)+oppSelect(p,deal)+help('Chỉ ghi nhận văn kiện đã được phê duyệt bên ngoài CRM.'+(old?' Bản mới sẽ liên kết với '+esc(old.no)+'.':''))+
 field('Số văn kiện','no','','text',true)+field('Loại văn kiện','kind',old?.kind||'Hợp đồng',old?['Hợp đồng']:['Hợp đồng','Phụ lục','MOU'],true)+
 field('Tên văn kiện','title',old?.title||byDeal(deal)?.ten||'','text',true,true)+
 `<div class="wide" id="parentBox" hidden></div>`+field('Ngày ký','signed',DAY,'date',true,false,'max="'+DAY+'"')+field('Giá trị (VND)','value',old?.value,'number',false,false,'min="0" step="1"')+field('Ngày hiệu lực','start',old?new Date(Date.parse(old.end)+86400000).toISOString().slice(0,10):DAY,'date',true)+field('Ngày hết hạn','end','','date',true)+field('Cam kết và điều khoản','commit',old?.commit,'textarea',false,true)+field('Link văn kiện gốc trên Drive','file','','url',true,true,'placeholder="https://drive.google.com/..."')+`<div class="wide">${checkField('Đã được phê duyệt ngoài CRM','approved')}</div>`,'Lưu văn kiện',f=>{
 const r=p||get(f.pid)
 if(!canWork(r))return
 if(!f.approved)return msg('Xác nhận văn kiện đã được phê duyệt.')
 if(f.end<f.start)return msg('Ngày hết hạn phải từ ngày hiệu lực trở đi.')
 if(r.contracts.some(c=>bare(c.no)===bare(f.no)))return msg('Số văn kiện đã tồn tại. Vui lòng kiểm tra lại.')
 if(!/^https:\/\//i.test(f.file))return msg('Cần link HTTPS tới văn kiện gốc.')
 if(f.kind==='Phụ lục'&&!f.parent)return msg('Chọn hợp đồng gốc của phụ lục.')
 if(old){old.renewed=f.no;f.parent=old.no}
 r.contracts.push({...f,payments:[]})
 const linked=f.opp&&byDeal(f.opp)
 if(linked&&linked.pid===r.id&&f.kind==='Hợp đồng'){
 linked.files.S5=f.file;linked.gateOK.S5=true
 if(linked.buoc==='S5'){linked.review='';linked.returned=''}
 dealTrail(linked,'Ghi nhận hợp đồng đã duyệt ngoài CRM · '+f.no,{file:f.file})
 }
 if(f.opp&&linked?.flow==='partner'&&linked.buoc==='H5')dealTrail(linked,'Văn kiện số hóa · '+f.no,{file:f.file})
 newLog(r,old?'Ghi nhận tái ký':'Ghi nhận văn kiện',f.no+' · '+f.title,5);r.logs[0].opp=f.opp;r.tasks.push({title:'Theo dõi nghĩa vụ văn kiện '+f.no,due:f.start+'T17:00',opp:f.opp,origin:'Văn kiện',owner:r.owner})
 done('Đã lưu văn kiện','partner/'+r.id+'/contracts')
 })
 const update=()=>{
 const show=$('[name=kind]').value==='Phụ lục',pid=$('[name=pid]')?.value,r=p||(pid?get(pid):null)
 $('#parentBox').hidden=!show
 $('#parentBox').innerHTML=show?field('Hợp đồng gốc','parent','',[['','Chọn hợp đồng gốc'],...(r?.contracts||[]).filter(c=>c.kind==='Hợp đồng').map(c=>c.no)],true,true):''
 }
 $('[name=kind]').onchange=update;if(!p)$('[name=pid]').onchange=update
}
function contractView(p,i){
 const c=p.contracts[i],paid=c.payments.reduce((a,b)=>a+Number(b.paid),0)
 drawer('Chi tiết văn kiện',selectedPartner(p)+`<div class="wide col"><h3>${esc(c.title)}</h3>${info([['Số văn kiện',c.no],['Trạng thái',tag(contractStatus(c),c.closed?'bad':'wait'),true],['Ngày ký',date(c.signed)],['Phụ trách',p.owner],['Ngày hiệu lực',date(c.start)],['Hết hạn',date(c.end)],['Giá trị',c.value?num(c.value)+' đ':'—'],['Đã thanh toán',num(paid)+' đ'],['Văn kiện gốc',c.parent],['Bản tái ký',c.renewed],['Bản lưu',c.file?safeUrl(c.file):'Chưa gắn link',true],['Nhắc hạn',date(new Date(Date.parse(c.end)-60*864e5).toISOString())]])}
 <p class="small break">${esc(c.commit)}</p>${c.closed?help('Đã chấm dứt · '+esc(c.closed)):''}
 ${contractHandoverBlock(p,i)}${contractPayBlock(p,i)}
 <div class="row wrap">${(!c.closed&&!c.renewed?btn('Chấm dứt','endContract:'+p.id+':'+i,'','link red'):'')}</div></div>`,'',null,
 (c.kind==='Hợp đồng'&&!c.closed&&!c.renewed?btn('Ghi nhận tái ký','contract:'+p.id+':'+i,'FilePlus2','btn primary'):''))
}
function endContract(p,i){
 const c=p.contracts[i]
 drawer('Ghi nhận chấm dứt',selectedPartner(p)+help('Thông báo chấm dứt được gửi ngoài CRM. Hệ thống giữ lại lịch sử và các văn kiện khác.')+field('Lý do','reason','','textarea',true,true)+`<div class="wide">${checkField('Chuyển đối tác sang Ngừng hợp tác','stop')}</div>`,'Xác nhận',f=>{
 if(f.stop&&p.contracts.some(x=>x!==c&&x.kind==='Hợp đồng'&&!x.closed&&delta(x.end)>=0))return msg('Còn hợp đồng khác. Bỏ chọn ngừng hợp tác để xử lý riêng văn kiện này.')
 c.closed=f.reason;if(f.stop)p.status=stopped
 newLog(p,'Chấm dứt '+c.no,f.reason,5);done('Đã cập nhật trạng thái')
 })
}
function paymentForm(p,i){
 drawer('Ghi nhận thanh toán',selectedPartner(p)+field('Văn kiện','contract',i??0,p.contracts.map((x,j)=>[j,x.no]),true,true)+field('Ngày thanh toán','time',DAY,'date',true,false,'max="'+DAY+'"')+field('Số tiền (VND)','paid','','number',true,false,'min="1" step="1"')+field('Nội dung thanh toán','note','','text',true,true)+field('Mã chứng từ','ref','', 'text',false,true)+field('Link chứng từ','file','','url',false,true),'Lưu thanh toán',f=>{
 const c=p.contracts[f.contract];if(f.ref&&c.payments.some(y=>y.ref===f.ref))return msg('Mã chứng từ đã được ghi nhận.')
 c.payments.unshift(f);newLog(p,'Thanh toán · '+c.no,num(f.paid)+' đ · '+f.note,5)
 done('Đã lưu thanh toán','partner/'+p.id+'/payments')
 })
}
function reports(){
 const params=new URLSearchParams()
 if(extra==='unit'||extra==='partner'){
 params.set('view',extra);params.set('month',gridMonth)
 if(extra==='unit')params.set('park',+tab)
 else{params.set('partner',+tab);if(unitFilter>=0)params.set('park',unitFilter)}
 if(channelFilter>=0)params.set('channel',channelFilter)
 }else if(extra!==''){
 if(part&&canWork(part)&&part.id<13&&part.id!==11)params.set('partner',part.id)
 if(['lastyear','quarter','dec'].includes(tab))params.set('period',tab)
 if(/^\d+$/.test(tab)&&+tab>=dp.first&&+tab<=dp.end)params.set('month',tab)
 }
 return `<iframe title="Báo cáo Actual và KPI" class="frame" src="actual.html?${esc(params.toString())}"></iframe>`
}
function monthly(p){
 if(!reportPartner(p)||p.id>=13||p.id===11)return ''
 const values=dp.query({...range(),a:[p.id]}).trend
 return `<section class="card"><div class="pad">${head('Doanh thu và lượt khách theo tháng',link('Mở báo cáo chi tiết','nav:reports/'+p.id))}</div>${table(['Tháng','Doanh thu','KPI doanh thu','Tỷ lệ','Lượt khách','KPI lượt khách','Tỷ lệ'],values.map(x=>`<tr><td>${link(dp.ym(x.id),'month:'+x.id)}</td><td>${cash(x.v.rev)}</td><td>${cash(x.v.krev)}</td><td>${rate(x.v.rev,x.v.krev)}</td><td>${num(x.v.guests)}</td><td>${num(x.v.kguests)}</td><td>${rate(x.v.guests,x.v.kguests)}</td></tr>`).join(''))}</section>`
}
const targetRows=()=>JSON.parse(localStorage.getItem(KPI)||'[]')
const keyFor=id=>({m:gridMonth,role:mgr?0:2,level:gridLevel,id,park:gridLevel==='partner'?unitFilter:-1,c:gridLevel==='unit'?channelFilter:-1})
const targetRecord=id=>targetRows().find(o=>Object.entries(keyFor(id)).every(([k,v])=>o[k]===v))
function gridFacts(){
 const unit=gridLevel==='unit',data=dp.query({view:gridLevel,s:gridMonth,e:gridMonth,p:unitFilter>=0?[unitFilter]:[],c:channelFilter>=0?[channelFilter]:[]})
 return data.group[unit?'p':'a'].map(x=>({...x,name:unit?dp.parks[x.id]:dp.agents[x.id],rec:targetRecord(x.id)}))
}
function targets(){
 const unit=gridLevel==='unit',role=dp.roles[mgr?0:2],items=gridFacts()
 const channels=[...new Set(role.a.map(i=>dp.byAgent[i]))].filter(c=>unit||c!==5)
 return pageHead('KPI & Budget','Giao chỉ tiêu theo tháng và đối chiếu với số thực hiện. Số tiền tính bằng VND.',btn('Nhập KPI từ CSV','importPlan','Plus','btn primary')+btn('Xuất CSV','exportKpi','Download'))+
 `<section class="card"><div class="pad filters">${select('level',[['partner','Theo đối tác'],['unit','Theo đơn vị']],gridLevel,'Cấp giao')+select('gridMonth',Array.from({length:24},(_,j)=>[dp.end-j,dp.ym(dp.end-j)]),gridMonth,'Tháng')+(!unit?select('unitFilter',[[-1,'Tất cả công viên'],...role.p.map(i=>[i,dp.parks[i]])],unitFilter,'Công viên'):'')+select('channelFilter',[[-1,'Tất cả kênh'],...channels.map(i=>[i,dp.channels[i]])],channelFilter,'Kênh bán')}</div>
 ${table([unit?'Đơn vị':'Đối tác','Doanh thu / KPI','% KPI','Lượt khách / KPI','% KPI','Ngân sách',''],items.map(({v,id,name,rec})=>`<tr><td>${link(esc(name),'nav:reports/'+gridLevel+'/'+id)}</td><td><b>${cash(v.rev)}</b><div class="tiny">KPI ${v.krev?cash(v.krev):'—'}</div></td><td>${tag(rate(v.rev,v.krev),!v.krev?'':v.rev>=v.krev?'good':'warn')}</td><td><b>${num(v.guests)}</b><div class="tiny">KPI ${v.kguests?num(v.kguests):'—'}</div></td><td>${tag(rate(v.guests,v.kguests),!v.kguests?'':v.guests>=v.kguests?'good':'warn')}</td><td>${rec?.budget!=null?cash(rec.budget):'—'}</td><td>${btn('Cập nhật','kpi:'+id,'Pencil','btn compact')}</td></tr>`).join(''))}
 </section><p class="tiny" style="margin-top:15px">Số liệu demo đến 14/12/2026. Bấm tên để xem báo cáo cùng phạm vi. Ngân sách chưa nhập hiển thị “—”.</p>`
}
function kpiForm(id){
 const item=gridFacts().find(x=>x.id===id),old=item.rec
 if(!item)return
 const f=(t,k)=>field(t,k,item.v[k]??old?.[k]??'','number',false,true,'min="0" step="1"')
 drawer('Cập nhật KPI & Budget',help('<b>'+esc(item.name)+'</b> · '+dp.ym(gridMonth)+'<br>'+(gridLevel==='partner'?(dp.parks[unitFilter]||'Tất cả công viên'):(dp.channels[channelFilter]||'Tất cả kênh')))+f('KPI doanh thu (đ)','krev')+f('KPI lượt khách','kguests')+f('KPI vé bán','ksold')+f('Ngân sách (đ)','budget')+help('Để trống chỉ tiêu để giữ số cũ. Nhập 0 để bỏ đánh giá chỉ tiêu đó.'+(old?'<br>Đã sửa bởi '+esc(old.by)+' · '+date(old.at)+' '+clock(old.at):'')),'Lưu chỉ tiêu',data=>{
 const rows=targetRows(),key=keyFor(id),rec={...old,...key,by:actor(),at:stamp()}
 if(!Object.values(data).some(Boolean))return msg('Nhập ít nhất một giá trị.')
 for(let k of Object.keys(data))if(data[k]!=='')rec[k]=+data[k]
 localStorage.setItem(KPI,JSON.stringify([...rows.filter(o=>!Object.entries(key).every(([k,v])=>o[k]===v)),rec]))
 done('Đã cập nhật KPI cho '+item.name)
 })
}
const hotelsList=['Tất cả khách sạn','Serena Resort Kim Bôi','Khu nghỉ dưỡng Phú Quốc','Khách sạn Đà Nẵng']
function hotelFacts(){
 const vals=(period,month,base)=>{
 let available=0,rn=0,rev=0
 const m0=period==='YTD'?0:month
 for(let j=m0;j<=month;j++)for(let i=1;i<4;i++){
 if(hotelIndex&&i!==hotelIndex)continue
 const days=period==='MTD'||(period==='YTD'&&j===month)?14:new Date(2026,j+1,0).getDate(),inventory=[0,215,326,247][i]*days
 const sold=Math.round(inventory*(base==='budget'?.77:base==='otb'?.53+i*.031:.67+i*.035+Math.sin(j*1.3+i)*.1-(base==='past'?.065:0)))
 rn+=sold;available+=inventory;rev+=sold*(1550000+i*350000+(base==='budget'?120000:base==='past'?-85000:j*7000))
 }
 return [rn,rev,rn/available,rev/available,rev/rn]
 }
 const h=hotelMonth,k=hotelPeriod==='YTD'?'YTD':hotelPeriod==='MTD'?'MTD':'month',last=hotelPeriod==='MoM'
 const actual=vals(k,h,'now'),compare=vals(k,last?(h+11)%12:h,last&&h?'now':'past'),budget=vals(k,h,'budget'),otb=vals('month',h,'otb')
 return ['Đêm phòng (RN)','Doanh thu phòng','Công suất (OCC)','RevPAR','ADR'].map((name,i)=>({name,i,a:actual[i],b:compare[i],budget:budget[i],otb:otb[i]}))
}
function hotels(){
 const vals=hotelFacts(),fmt=(v,i)=>i===2?rate(v,1):i===1?cash(v):i===0?num(v):num(v)+' đ'
 const title=hotelPeriod==='MoM'?'Tháng trước':'Cùng kỳ 2025'
 const intro=hotelPeriod==='YTD'?'01/01 đến 14/'+String(hotelMonth+1).padStart(2,'0')+'/2026':hotelPeriod==='MTD'?'01–14/'+String(hotelMonth+1).padStart(2,'0')+'/2026':'Trọn tháng '+(hotelMonth+1)+'/2026'
 return pageHead('Hospitality','Hiệu quả kinh doanh khách sạn · Dữ liệu minh họa',btn('Xuất CSV','exportHotel','Download'))+
 `<div class="col"><section class="card pad"><div class="filters">${select('hotelIndex',hotelsList.map((n,i)=>[i,n]),hotelIndex,'Khách sạn')+select('hotelPeriod',[['MTD','MTD · Lũy kế tháng'],['YTD','YTD · Lũy kế năm'],['MoM','MoM · So tháng trước'],['YoY','YoY · So với năm trước']],hotelPeriod,'So sánh')+select('hotelMonth',Array.from({length:hotelPeriod.endsWith('TD')?12:11},(_,j)=>[j,'Tháng '+(j+1)+'/2026']).reverse(),hotelMonth,'Tháng')}</div></section>
 <section class="card"><div class="pad"><h2>${intro}</h2></div>${table(['Chỉ số','Thực hiện',title,'Thay đổi','Budget','Đạt ngân sách'],vals.map(({i,name,a,b,budget})=>`<tr><td>${name}</td><td><b>${fmt(a,i)}</b></td><td>${fmt(b,i)}</td><td>${tag((a>=b?'+':'')+(i===2?num((a-b)*100,1)+' đpt':rate(a-b,b)),a>=b?'good':'bad')}</td><td>${fmt(budget,i)}</td><td>${rate(a,budget)}</td></tr>`).join(''))}</section>
 <section class="card pad">${head('Đặt phòng đã ghi nhận (OTB)')}<p class="small dim">Kỳ lưu trú tháng ${hotelMonth+1}/2026 · Chốt tại ngày 01/${String(hotelMonth+1).padStart(2,'0')}/2026</p><div class="statbox" style="margin-top:12px">${vals.slice(0,4).map(({name,i,otb})=>`<div class="stat related">${name}<b>${fmt(otb,i)}</b></div>`).join('')}</div></section>
 <p class="tiny">ADR là giá bình quân mỗi đêm phòng bán được. RevPAR là doanh thu phòng trên mỗi đêm phòng khả dụng. OTB được theo dõi riêng, không cộng vào doanh thu thực hiện.</p></div>`
}
function csv(name,data){
 let tmp=document.createElement('a');tmp.href=URL.createObjectURL(new Blob(['\uFEFF'+data.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));tmp.download=name+'.csv';tmp.click();setTimeout(()=>URL.revokeObjectURL(tmp.href),500)
}


function globalSearch(){
 const results=v=>searchPartners(v).map(p=>`<button class="result" data-go="nav:partner/${p.id}">${logo(p)}<div class="grow"><b>${esc(p.name)}</b><div class="tiny">${p.code}</div></div>${pStatus(p)}${!allowed(p)?I('LockKeyhole',15):''}</button>`).join('')||empty('Chưa tìm thấy hồ sơ phù hợp.',link('Thêm đối tác','new','Plus'))
 drawer('Tìm đối tác','<div class="wide">'+findInput('searchName','Tên, mã đối tác, MST, tên miền hoặc đầu mối')+'<div id="results">'+results('')+'</div></div>','',null,btn('Thêm đối tác','new','Plus','btn primary'))
 $('#searchName').oninput=e=>$('#results').innerHTML=results(e.target.value)
}
function roles(){
 drawer('Vai trò demo',help('Chuyển vai trò để thử quy trình gửi và duyệt trên cùng trình duyệt. Dữ liệu dùng để minh họa.')+[[ME,'Sale phụ trách','Quản lý hồ sơ được giao, gửi đề nghị phối hợp.'],[LEAD,'Quản lý','Trưởng phòng (quản lý trực tiếp): duyệt hồ sơ đối tác, cấp quyền phối hợp. Hồ sơ do vai này tạo được tự động duyệt.']].map(([name,role,desc],i)=>`<button class="choice wide ${+mgr===i?'on':''}" type="button" data-go="role:${i}">${ava(name)}<div class="grow"><b>${role}</b><p>${name}</p><small>${desc}</small></div>${+mgr===i?I('CircleCheck'):''}</button>`).join('')+btn('Hướng dẫn demo','help','CircleHelp','link wide'))
}
function guide(){drawer('Hướng dẫn SHE',help('Mở Đối tác để xem hồ sơ, nhật ký và hợp đồng. Vào KPI & Budget để nhập chỉ tiêu. Trong Báo cáo, chọn bộ lọc trước khi yêu cầu xuất dữ liệu. Dữ liệu mô phỏng lưu riêng trên trình duyệt.'))}
















function notifications(){return secNotifications()}
function oldNotifications(){
 const list=[...expires().map(({p,c,i})=>['Hợp đồng còn '+delta(c.end)+' ngày',p.name+' · '+c.no+' · '+date(c.end)+' · Nhắc trước 60 ngày','contractView:'+p.id+':'+i]),...taskRows().filter(({t})=>!t.done&&(taskState(t)==='Quá hạn'||t.due.slice(0,10)===flowNow().slice(0,10))).map(({p,t,i})=>[taskState(t)==='Quá hạn'?'Công việc quá hạn · leo thang':'Đến hạn hôm nay',p.name+' · '+t.title+(t.escalated?' · '+t.owner+' / '+t.alertManager:''),'task:'+p.id+':'+i])]
 if(mgr&&toReview())list.unshift(['Chờ phê duyệt',toReview()+' yêu cầu cần xem xét','nav:approval'])
 if(!mgr)db.partners.filter(p=>owned(p)&&p.approver).forEach(p=>list.unshift([p.name,p.status+' · '+p.approver,'nav:partner/'+p.id]))
 db.notices.forEach(t=>list.unshift(['Kết quả phối hợp',t,'nav:requests']))
 drawer('Thông báo',list.map(([title,sub,a])=>`<button type="button" class="choice wide" data-go="${a}">${I('BellRing')}<div class="grow"><b>${esc(title)}</b><p class="dim">${esc(sub)}</p></div></button>`).join('')||empty('Không có thông báo.'))
}
function more(el){
 const r=el.getBoundingClientRect()
 $('#pop').innerHTML=`<div class="popup" style="right:${Math.max(12,innerWidth-r.right)}px;top:${Math.min(r.bottom+6,innerHeight-270)}px">${[['Chỉnh sửa hồ sơ','edit','Pencil'],['Thêm đầu mối','contact','UserRoundPlus'],['Ghi nhận hợp đồng','contract:'+part.id,'FilePlus2'],...(part.contracts.length?[['Ghi nhận thanh toán','payment:'+part.id,'CreditCard']]:[]),['Xem thông tin','nav:partner/'+part.id+'/info','Building2']].map(x=>btn(...x,'menuitem')).join('')}</div>`
}
function action(s,el){
 const [act,a,b]=s.split(':'),p=a!==''&&a!=null?get(a):null,i=b==null?undefined:+b
 if(sheAction(act,a,b,el))return; switch(act){

 case 'opp':return dealAction(s)
 case 'life':return lifecycleAction(a,get(b))
 case 'flowSettings':return flowSettings()
 case 'taskState':return updateTaskState(p,i)
 case 'addRecord':return drawer('Thêm mới',btn('Đối tác','new','UserRoundPlus','choice wide')+btn('Cơ hội','opp:new','BriefcaseBusiness','choice wide')+btn('Công việc','task:','CalendarPlus','choice wide')+btn('Hợp đồng','contract:','FilePlus2','choice wide'))
 case 'insight':insight();break
 case 'ltab':filterName=a;pageNo=1;render();break
 case 'columns':wideTable=!wideTable;render();break
 case 'page':pageNo=+a;render();break
 case 'clearFilters':pageNo=1;filterName='all';q=statusFilter=typeFilter=salesFilter='';favOnly=false;render();break
 case 'exportList':{
 const headers=['Mã đối tác','Tên thường gọi','Trạng thái hồ sơ','Tên pháp lý','Mã số thuế','Tên miền website','Quốc gia / Vùng','Nhóm ngành','Loại hình hợp tác','Chuỗi giá trị BKD','Dự án / Điểm đến','Đơn vị thụ hưởng','Phòng phụ trách BKD','Chủ sở hữu BKD','Giai đoạn','Trạng thái hợp tác','Mức chiến lược',...directoryFit.map(x=>x[1]),...directoryMetric.map(x=>x[1]),'Điểm tổng hợp','Ưu tiên','Văn kiện cao nhất','Ngày ký','Ngày hết hiệu lực','Số ngày đến hạn','Giá trị ước tính (tỷ VND)','Mốc tiếp theo','Hạn mốc tiếp theo','Tương tác gần nhất','Số ngày im lặng','Số lần tương tác','Mức leo thang','Hành động khuyến nghị','Rủi ro chính','Ghi chú','Link hồ sơ SharePoint','Người cập nhật','Ngày cập nhật'];
 const rows=filtered().map(p=>{const last=lastEngagement(p);const values=[p.legal,p.tax,p.web,p.country,p.industry,p.type,p.valueChain,p.project,p.beneficiary,p.owningDept,p.owner,p.directoryStage,p.directoryStatus,p.strategicTier,...directoryFit.map(x=>p[x[0]]),...directoryMetric.map(x=>p[x[0]]),calcScore(p),calcPriority(p),p.highestAgreement,p.signedDate,p.expiryDate,p.expiryDate?dayDistance(p.expiryDate,flowNow()):'',p.estimatedValue,p.nextMilestone,p.milestoneDue,last,last?Math.max(0,dayDistance(flowNow(),last)):'',p.logs.filter(engagementOnly).length,p.escalation,p.recommendedAction,p.keyRisk,p.note,p.doc,p.updatedBy,p.updatedAt];return [p.code,p.name,p.status,...(granted(p,'info')?values:values.map(()=>''))]});
 csv('Sun_CRM_Doi_tac',[headers,...rows]);break
 }
 case 'settings':drawer('Cấu hình',btn('Ngưỡng im lặng & đồng hồ mô phỏng','flowSettings','Clock3','choice wide')+btn('Thông báo & email','notifySettings','BellRing','choice wide')+btn('Đổi vai trò demo','roles','UserCog','choice wide')+btn('Danh mục dùng chung','nav:catalog','Settings2','choice wide')+btn('Hướng dẫn demo','help','CircleHelp','choice wide')+'<a href="da-gui.html" class="choice row wide" target="_blank" rel="noopener">'+I('ExternalLink')+' Xem bản đã gửi Sun</a>'+help('Bản đã gửi mở riêng để đối chiếu. Hai bản không dùng chung các thao tác thử.')+btn('Đặt lại dữ liệu demo','reset','RotateCcw','link wide'));break
 case 'shortcut':drawer('Lối tắt',btn('Tìm đối tác','search','Search','choice wide')+btn('Thêm đối tác','new','UserRoundPlus','choice wide')+btn('Tạo cơ hội','opp:new','BriefcaseBusiness','choice wide')+btn('Tạo công việc','task:','CalendarPlus','choice wide')+btn('Ghi nhận hợp đồng','contract:','FilePlus2','choice wide')+btn('Xem việc quá hạn','overdue','Clock3','choice wide')+btn('Xem hợp đồng sắp hết hạn','expiring','FileClock','choice wide'));break

 case 'toggle':document.body.classList.toggle(innerWidth>1050?'slim':'open');break
 case 'nav':go(a);break
 case 'close':goBackDeal();break
 case 'search':globalSearch();break
 case 'notifications':notifications();break
 case 'roles':roles();break
 case 'role':dealFilters.q=dealFilters.kind=dealFilters.who=dealFilters.stage=dealFilters.state='';filterName='all';typeFilter='';salesFilter='';mgr=a==='1';localStorage.setItem(ROLE,mgr?'manager':'sale');unitFilter=channelFilter=-1;go(mgr?'approval':'list');toast('Đã chuyển sang '+(mgr?'Quản lý':'Sale phụ trách'));setTimeout(flushPushes,400);break
 case 'help':guide();break
 case 'more':more(el);break
 case 'reset':drawer('Đặt lại dữ liệu demo',help('Các thay đổi trong bản demo trên trình duyệt này sẽ bị xóa.'),'Đặt lại',()=>{[DBKEY,KPI,ROLE].forEach(k=>localStorage.removeItem(k));db=seed();dealFilters.q=dealFilters.kind=dealFilters.who=dealFilters.stage=dealFilters.state='';mgr=false;unitFilter=channelFilter=-1;go('partner/0')});break
 case 'month':go('reports/'+(route==='partner'?part.id:'all')+'/'+a);break
 case 'favorite':part.fav=!part.fav;save();render();toast(part.fav?'Đã thêm vào yêu thích':'Đã bỏ yêu thích');break
 case 'favorites':favOnly=!favOnly;render();break
 case 'new':partnerForm();break
 case 'edit':partnerForm(part);break
 case 'contact':contactForm(a===undefined?undefined:+a);break
 case 'contactEdit':return contactForm(i,p);
 case 'contactView':return readContact(p,i);
 case 'logView':return logDetails(p,i);
 case 'logEdit':return logForm(0,p,'',i);
 case 'chooseRecord':return chooseRecord(a==='contact'?'contact':'log',a==='visit');
 case 'interactionView':interactionFilters.view=a;interactionFilters.type='';render();break
 case 'copy':navigator.clipboard.writeText(part.contacts[+a][b]).then(()=>toast('Đã sao chép')).catch(()=>toast(part.contacts[+a][b]));break
 case 'task':workForm(p,i);break
 case 'log':logForm(+a);break
 case 'check':return updateTaskState(p,i)
 case 'contract':contractForm(p,i);break
 case 'contractView':sheContract(p,i);break
 case 'payment':paymentForm(p,i);break
 case 'endContract':endContract(p,i);break
 case 'request':request(p);break
 case 'review':if(mgr)review(p);break
 case 'permit':if(mgr)permit(db.requests[+a]);break
 case 'kpi':kpiForm(+a);break
 case 'overdue':window.sunWork.view={key:DBKEY+':'+actor(),tab:2,filter:1};return go('tasks');
 case 'mine':case 'active':case 'expiring':{
 const view=act==='overdue'?'tasks':act==='expiring'?'contracts':'list'
 filterName='all';salesFilter=typeFilter='';history.pushState(null,'','#'+view)
 q='';favOnly=false;statusFilter=act==='active'?'myActive':'mine';taskFilter='Quá hạn';contractFilter='Sắp hết hạn';render();window.scrollTo(0,0);break}
 case 'exportKpi':csv('SHE_KPI_'+dp.ym(gridMonth).replace('/','-'),[['Tháng','Đối tượng','Doanh thu','KPI doanh thu','Lượt khách','KPI lượt khách','KPI vé bán','Ngân sách'],...gridFacts().map(x=>[dp.ym(gridMonth),x.name,x.v.rev,x.v.krev,x.v.guests,x.v.kguests,x.v.ksold,x.rec?.budget])]);break
 case 'exportHotel':csv('Hospitality_'+hotelPeriod+'_'+(hotelMonth+1),[['Khách sạn','Kỳ','Tháng','Chỉ số','Actual','So sánh','Budget','OTB tháng'],...hotelFacts().map(x=>[hotelsList[hotelIndex],hotelPeriod,hotelMonth+1,x.name,x.a,x.b,x.budget,x.otb])]);break
 default:if(typeof extAction==='function')extAction(s,el)
 }
}
document.addEventListener('click',e=>{
 let el=e.target.closest('[data-go]')
 const wasOpen=$('#pop').innerHTML!==''
 $('#pop').innerHTML=''
 if(e.target.classList.contains('backdrop'))return goBackDeal()
 if(!el||el.dataset.go==='more'&&wasOpen)return
 e.preventDefault();$('#hint')?.remove();action(el.dataset.go,el)
})
document.addEventListener('change',e=>{
 const id=e.target.id,v=e.target.value
 switch(id){
 case 'dirContactPartner':contactFilters.pid=v;break
 case 'dirContactStatus':contactFilters.status=v;break
 case 'dirContactRole':contactFilters.role=v;break
 case 'dirLogPartner':interactionFilters.pid=v;break
 case 'dirLogType':interactionFilters.type=v;break
 case 'dirLogFrom':interactionFilters.from=v;break
 case 'dirLogTo':interactionFilters.to=v;break
 case 'pageSize':pageSize=+v;pageNo=1;render();return
 case 'typeFilter':typeFilter=v;pageNo=1;break
 case 'salesFilter':salesFilter=v;pageNo=1;break
 case 'period':period=v;break
 case 'logFilter':logFilter=v;break
 case 'statusFilter':statusFilter=v;break
 case 'taskFilter':taskFilter=v;break
 case 'taskPartner':return go('tasks'+(v!==''?'/'+v:''))
 case 'contractFilter':contractFilter=v;break
 case 'level':gridLevel=v;unitFilter=channelFilter=-1;break
 case 'unitFilter':unitFilter=+v;break
 case 'channelFilter':channelFilter=+v;break
 case 'gridMonth':gridMonth=+v;break
 case 'hotelIndex':hotelIndex=+v;break
 case 'hotelMonth':hotelMonth=+v;break
 case 'hotelPeriod':hotelPeriod=v;if(!v.endsWith('TD')&&hotelMonth===11)hotelMonth=10;break
 default:return
 }
 render()
})
document.addEventListener('input',e=>{if(e.target.id==='dirContactSearch'){contactFilters.q=e.target.value;$('#dirContactResults').innerHTML=contactDirectory();return}if(e.target.id==='dirLogSearch'){interactionFilters.q=e.target.value;$('#dirLogResults').innerHTML=interactionDirectory();return}if(e.target.id==='listSearch'){q=e.target.value;pageNo=1;$('#listTable').innerHTML=listTable()}})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(!$('.drawer')&&route==='partner')go('list');else goBackDeal()}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();globalSearch()}
 if(e.key==='Tab'&&$('.drawer')){
 const all=$$('.drawer button,.drawer input,.drawer select,.drawer textarea,.drawer a').filter(el=>el.getClientRects().length&&!el.disabled)
 if(document.activeElement===all[e.shiftKey?0:all.length-1]){e.preventDefault();all[e.shiftKey?all.length-1:0].focus()}
 }
})
document.addEventListener('pointermove',e=>{
 const el=e.target.closest('[data-tip]');if(!el)return $('#hint')?.remove()
 if(!$('#hint'))document.body.insertAdjacentHTML('beforeend','<div id="hint"></div>')
 const h=$('#hint');h.textContent=el.dataset.tip;h.style.top=(e.clientY-46)+'px';h.style.left=Math.max(6,Math.min(e.clientX-80,innerWidth-h.offsetWidth-10))+'px'
})
// Standard partnership directory (customer's field headers and reference categories only).
// Partner lifecycle and opportunity workflow remain distinct from directory summary status.
const directoryFit=[['strategicFit','Strategic Fit'],['commercialFit','Commercial Fit'],['executionFit','Execution Fit'],['culturalFit','Cultural Fit'],['financialFit','Financial Fit']];
const directoryMetric=[['strategicValue','Strategic Value'],['dealProbability','Deal Probability'],['riskLevel','Risk Level'],['execSupportNeed','Exec Support Need']];
const vi=s=>String(s||'').split(' / ')[0];
const standard=(value,items,aliases={})=>items.find(t=>t===value||vi(t)===value)||aliases[value]||value||'';
const standardOptions=(items,current,placeholder='Chưa chọn')=>[['',placeholder],...(current&&!items.includes(current)?[[current,current+' (dữ liệu cũ)']]:[]),...items];
const standardField=(label,key,val,items,required=false,wide=false)=>field(label,key,val,standardOptions(items,val),required,wide);
const numberField=(label,key,val,min,max)=>field(label,key,val??'','number',false,false,'min="'+min+'" max="'+max+'" step="1"');
const hasNumber=(v,min,max)=>v!==''&&v!=null&&Number.isFinite(+v)&&+v>=min&&+v<=max;
const calcScore=p=>['strategicValue','dealProbability','riskLevel'].every(key=>hasNumber(p[key],0,100))?Math.round(+p.strategicValue*.4 + +p.dealProbability*.35+(100- +p.riskLevel)*.25):null;
const calcPriority=p=>{const score=calcScore(p);return score===null?'':DIR.priority[score>=75?0:score>=55?1:2]};
const dayDistance=(a,b)=>Math.round((Date.parse(a.slice(0,10))-Date.parse(b.slice(0,10)))/86400000);
const activeContact=c=>c.status===DIR.contactStatus[0]||c.status==='Đang giữ vị trí';
const engagementOnly=l=>l.kind<5;
const visitOnly=l=>l.engagementType===DIR.engagement[2]||l.kind===3;
const eventKind=t=>t===DIR.engagement[2]?3: t===DIR.engagement[0]||t===DIR.engagement[1]||t===DIR.engagement[3]||t===DIR.engagement[6]?2:t===DIR.engagement[4]?1:0;
const typeForKind=k=>k===3?DIR.engagement[2]:k===1||k===4?DIR.engagement[4]:k===2?DIR.engagement[0]:'Ghi chú';
const getCode=(prefix,items)=>prefix+'-'+String(1+items.reduce((n,x)=>Math.max(n,Number(String(x.code||'').replace(prefix+'-',''))||0),0)).padStart(4,'0');
const relatedContacts=()=>db.partners.flatMap(p=>p.contacts);
const relatedLogs=()=>db.partners.flatMap(p=>p.logs.filter(engagementOnly));
function normalizeDirectory(){
 let changed=false;
 const set=(o,k,v)=>{if(o[k]!==v){o[k]=v;changed=true}};
 const ids=new Set(),logIds=new Set();
 for(const p of db.partners){
  set(p,'industry',standard(p.industry,DIR.industry));set(p,'type',standard(p.type,DIR.type,{'Nhượng quyền':DIR.type[1]}));
  for(const c of p.contacts){
   if(!c.code||ids.has(c.code))set(c,'code',getCode('CT',relatedContacts()));ids.add(c.code);
   set(c,'position',standard(c.position||c.role,DIR.role,{'Đầu mối kỹ thuật API':DIR.role[4]}));
   set(c,'status',activeContact(c)?DIR.contactStatus[0]:DIR.contactStatus[1]);
   if(c.primary&&!activeContact(c))set(c,'primary',false);
  }
  for(const l of p.logs.filter(engagementOnly)){
   if(!l.code||logIds.has(l.code))set(l,'code',getCode('LOG',relatedLogs()));logIds.add(l.code);
   if(!l.engagementType)set(l,'engagementType',typeForKind(l.kind));
   if(l.next&&l.due&&!p.tasks.some(t=>t.logId===l.code)){const matches=p.tasks.filter(t=>!t.logId&&t.title===l.next&&t.due===l.due);if(matches.length===1)set(matches[0],'logId',l.code)}
  }
 }
 if(changed)save();
}
const directoryUpdated=p=>{p.updatedBy=actor();p.updatedAt=stamp()};
const lastEngagement=p=>p.logs.filter(engagementOnly).map(l=>l.at).filter(Boolean).sort().at(-1)||'';
const displayNumber=v=>v===''||v==null?'—':String(v);
function directorySummary(p){
 const score=calcScore(p),last=lastEngagement(p),today=flowNow();
 const rows=[
  ['Định danh và phân loại',[['Mã đối tác',p.code],['Tên thường gọi',p.name],['Chuỗi giá trị BKD',p.valueChain],['Dự án / Điểm đến',p.project],['Đơn vị thụ hưởng',p.beneficiary],['Phòng phụ trách',p.owningDept],['Chủ sở hữu BKD',p.owner]]],
  ['Giai đoạn và đánh giá',[['Giai đoạn tổng hợp',p.directoryStage],['Trạng thái hợp tác',p.directoryStatus],['Mức chiến lược',p.strategicTier],...directoryFit.map(([k,l])=>[l+' (1–5)',displayNumber(p[k])]),...directoryMetric.map(([k,l])=>[l+' (0–100)',displayNumber(p[k])]),['Điểm tổng hợp',displayNumber(score)],['Ưu tiên',calcPriority(p)]]],
  ['Pháp lý và giá trị',[['Văn kiện cao nhất',p.highestAgreement],['Ngày ký',p.signedDate?date(p.signedDate):'—'],['Ngày hết hiệu lực',p.expiryDate?date(p.expiryDate):'—'],['Số ngày đến hạn',p.expiryDate?String(dayDistance(p.expiryDate,today)):'—'],['Giá trị ước tính (tỷ VND)',displayNumber(p.estimatedValue)],['Mốc tiếp theo',p.nextMilestone],['Hạn mốc tiếp theo',p.milestoneDue?date(p.milestoneDue):'—']]],
  ['Tương tác và quản trị',[['Tương tác gần nhất',last?date(last):'—'],['Số ngày im lặng',last?String(Math.max(0,dayDistance(today,last))):'—'],['Số lần tương tác',String(p.logs.filter(engagementOnly).length)],['Mức leo thang',p.escalation],['Hành động khuyến nghị',p.recommendedAction],['Rủi ro chính',p.keyRisk],['Ghi chú',p.note],['Link hồ sơ SharePoint',safeUrl(p.doc),true],['Người cập nhật',p.updatedBy],['Ngày cập nhật',p.updatedAt?date(p.updatedAt):'—']]]
 ];
 return rows.map(([title,values])=>'<section class="card pad">'+head(title)+info(values)+'</section>').join('');
}
function directoryFormFields(o,f){
 return '<h3 class="subheading">Phân loại theo danh mục chuẩn BKD</h3>'+
 f('Chuỗi giá trị BKD','valueChain',standardOptions(DIR.valueChain,o.valueChain))+
 f('Dự án / Điểm đến','project')+f('Đơn vị thụ hưởng','beneficiary')+
 f('Phòng phụ trách BKD','owningDept',standardOptions(DIR.owningDept,o.owningDept))+
 '<h3 class="subheading">Giai đoạn và mức chiến lược</h3>'+help('Giai đoạn và trạng thái hợp tác là thông tin tổng hợp trên hồ sơ. Không tự chuyển bước cơ hội hoặc thay đổi trạng thái duyệt hồ sơ.')+
 f('Giai đoạn tổng hợp','directoryStage',standardOptions(DIR.stage,o.directoryStage),false,true)+f('Trạng thái hợp tác','directoryStatus',standardOptions(DIR.directoryStatus,o.directoryStatus))+f('Mức chiến lược','strategicTier',standardOptions(DIR.tier,o.strategicTier))+
 '<h3 class="subheading">5 FIT (1–5) và 4 chỉ số (0–100)</h3>'+
 directoryFit.map(([k,l])=>f(l,k,'number',false,false,'','min="1" max="5" step="1"')).join('')+
 directoryMetric.map(([k,l])=>f(l,k,'number',false,false,'','min="0" max="100" step="1"')).join('')+
 help('Điểm tổng hợp = 40% Strategic Value + 35% Deal Probability + 25% (100 − Risk Level). Tự phân loại: P1 ≥ 75, P2 ≥ 55, còn lại P3.')+
 '<h3 class="subheading">Pháp lý, giá trị và mốc tiếp theo</h3>'+f('Văn kiện cao nhất','highestAgreement',standardOptions(DIR.agreement,o.highestAgreement))+f('Giá trị ước tính (tỷ VND)','estimatedValue','number',false,false,'','min="0" step="any"')+
 f('Ngày ký','signedDate','date')+f('Ngày hết hiệu lực','expiryDate','date')+f('Mốc tiếp theo','nextMilestone','text',false,true)+f('Hạn mốc tiếp theo','milestoneDue','date')+
 '<h3 class="subheading">Hành động, rủi ro và quản trị</h3>'+f('Mức leo thang','escalation',standardOptions(DIR.escalation,o.escalation),false,true)+f('Hành động khuyến nghị','recommendedAction','textarea',false,true)+f('Rủi ro chính','keyRisk','textarea',false,true)+f('Ghi chú','note','textarea',false,true);
}
const contactFilters={q:'',pid:'',status:'',role:''};
const interactionFilters={q:'',pid:'',type:'',view:'all',from:'',to:''};
const partnerFilter=(scope,key,value)=>select(key,[['','Tất cả đối tác'],...db.partners.filter(p=>granted(p,scope)).map(p=>[String(p.id),p.name])],value,'Đối tác');
const readContact=(p,i)=>{const c=p.contacts[i];if(!granted(p,'contacts')||!c)return;drawer('Chi tiết đầu mối',selectedPartner(p)+ '<div class="wide">'+info([['Mã liên hệ',c.code],['Mã đối tác',p.code],['Họ và tên',c.name],['Chức danh',c.job],['Vai trò trong deal',c.position],['Email công việc',c.email],['Điện thoại công việc',c.phone],['Đầu mối đối ứng BKD',c.counterpart],['Mức gắn kết (1–5)',displayNumber(c.strength)],['Còn hiệu lực?',c.status],['Ghi chú',c.note],['Ngày cập nhật',c.updatedAt?date(c.updatedAt):'—']])+'</div>','',null,canWork(p)?btn('Chỉnh sửa','contactEdit:'+p.id+':'+i,'Pencil','btn primary'):'')};
function contactRows(p=null){
 if(p)return p.contacts.map((c,i)=>({p,c,i}));
 return db.partners.filter(x=>granted(x,'contacts')).flatMap(p=>p.contacts.map((c,i)=>({p,c,i}))).filter(({p,c})=>!contactFilters.q||[p.name,p.legal,p.code,c.code,c.name,c.job,c.phone,c.email,c.counterpart].some(x=>norm(x).includes(norm(contactFilters.q)))).filter(({p,c})=>(!contactFilters.pid||p.id===+contactFilters.pid)&&(!contactFilters.status||c.status===contactFilters.status)&&(!contactFilters.role||c.position===contactFilters.role));
}
function contactDirectory(p=null){
 const rows=contactRows(p);
 return table(['Mã liên hệ','Họ và tên','Đối tác','Chức danh','Vai trò trong deal','Email công việc','Điện thoại công việc','Đầu mối đối ứng BKD','Gắn kết (1–5)','Còn hiệu lực?','Ngày cập nhật','Thao tác'],rows.map(({p,c,i})=>'<tr><td>'+esc(c.code)+'</td><td>'+link(esc(c.name),'contactView:'+p.id+':'+i)+(c.primary?'<small>Đầu mối chính</small>':'')+'</td><td>'+partnerLink(p)+'<small>'+esc(p.code)+'</small></td><td>'+esc(c.job||'—')+'</td><td>'+esc(vi(c.position)||'—')+'</td><td>'+esc(c.email||'—')+'</td><td>'+esc(c.phone||'—')+'</td><td>'+esc(c.counterpart||'—')+'</td><td>'+esc(displayNumber(c.strength))+'</td><td>'+tag(vi(c.status),activeContact(c)?'good':'warn')+'</td><td>'+date(c.updatedAt)+'</td><td>'+ib('Eye','contactView:'+p.id+':'+i,'Chi tiết')+(canWork(p)?ib('Pencil','contactEdit:'+p.id+':'+i,'Chỉnh sửa'):'')+'</td></tr>').join(''));
}
function contactsPage(){
 return pageHead('Đầu mối liên hệ','Quản lý đầu mối công việc theo từng đối tác.',btn('Thêm đầu mối','chooseRecord:contact','Plus','bp'))+
 '<section class="card pad"><div class="filters">'+findInput('dirContactSearch','Tên, đối tác, mã, email, điện thoại…',contactFilters.q)+partnerFilter('contacts','dirContactPartner',contactFilters.pid)+select('dirContactStatus',[['','Tất cả trạng thái'],...DIR.contactStatus],contactFilters.status,'Trạng thái')+select('dirContactRole',[['','Tất cả vai trò'],...DIR.role],contactFilters.role,'Vai trò')+'</div><div id="dirContactResults">'+contactDirectory()+'</div></section>';
}
function chooseRecord(kind,visit=false){
 const eligible=db.partners.filter(p=>canWork(p)||(kind==='contact'&&granted(p,'add')&&reportPartner(p)));
 if(!eligible.length)return toast('Không có đối tác được phép ghi nhận.');
 drawer(kind==='contact'?'Chọn đối tác để thêm đầu mối':'Chọn đối tác để ghi nhận '+(visit?'chuyến thăm':'tương tác'),field('Đối tác','pid','',[['','Chọn đối tác'],...eligible.map(p=>[p.id,p.name+' · '+p.code])],true,true),'Tiếp tục',f=>{const p=get(f.pid);if(kind==='contact')contactForm(undefined,p);else logForm(visit?3:2,p)});
}
const linkedLogTask=(p,l)=>l.code?p.tasks.find(t=>t.logId===l.code):undefined;
function logActionStatus(p,l){
 const t=linkedLogTask(p,l);
 if(t)return t.cancelled?DIR.actionStatus[4]:t.done?DIR.actionStatus[2]:taskState(t)==='Quá hạn'?DIR.actionStatus[3]:t.accepted?DIR.actionStatus[1]:DIR.actionStatus[0];
 return l.actionStatus||'';
}
function interactionRows(p=null){
 if(p)return p.logs.map((l,i)=>({p,l,i})).filter(({l})=>engagementOnly(l)).sort((a,b)=>b.l.at.localeCompare(a.l.at));
 return db.partners.filter(x=>granted(x,'logs')).flatMap(p=>p.logs.map((l,i)=>({p,l,i}))).filter(({p,l})=>engagementOnly(l)&&(!interactionFilters.q||[p.name,p.code,l.code,l.title,l.body,l.by,l.partnerAttendees,l.contact,l.location,l.actionOwner].some(x=>norm(x).includes(norm(interactionFilters.q))))).filter(({p,l})=>(!interactionFilters.pid||p.id===+interactionFilters.pid)&&(interactionFilters.view!=='visits'||visitOnly(l))&&(!interactionFilters.type||l.engagementType===interactionFilters.type)&&(!interactionFilters.from||l.at.slice(0,10)>=interactionFilters.from)&&(!interactionFilters.to||l.at.slice(0,10)<=interactionFilters.to)).sort((a,b)=>b.l.at.localeCompare(a.l.at));
}
function interactionDirectory(p=null){
 const rows=interactionRows(p);
 return table(['Mã tương tác','Ngày','Đối tác','Loại tương tác','Chủ đề','Nhân sự BKD tham dự','Đại diện đối tác','Kết quả chính','Cam kết / Bước tiếp theo','Người chịu trách nhiệm','Hạn hoàn thành','Trạng thái công việc','Giai đoạn sau tương tác','Biên bản','Thao tác'],rows.map(({p,l,i})=>'<tr><td>'+esc(l.code)+'</td><td>'+date(l.at)+'</td><td>'+partnerLink(p)+'<small>'+esc(p.code)+'</small></td><td>'+esc(vi(l.engagementType))+(visitOnly(l)&&l.location?'<small>'+esc(l.location)+'</small>':'')+'</td><td>'+link(esc(l.title),'logView:'+p.id+':'+i)+'</td><td>'+esc(l.by||'—')+'</td><td>'+esc(l.partnerAttendees||l.contact||'—')+'</td><td style="min-width:220px;max-width:320px;white-space:normal">'+esc(l.body||'—')+'</td><td style="min-width:180px;max-width:260px;white-space:normal">'+esc(l.next||'—')+'</td><td>'+esc(l.actionOwner||'—')+'</td><td>'+date(l.due)+'</td><td>'+esc(vi(logActionStatus(p,l))||'—')+'</td><td>'+esc(vi(l.stageAfter)||'—')+'</td><td>'+safeUrl(l.file)+'</td><td>'+ib('Eye','logView:'+p.id+':'+i,'Chi tiết')+(canWork(p)?ib('Pencil','logEdit:'+p.id+':'+i,'Chỉnh sửa'):'')+'</td></tr>').join(''));
}
function interactionsPage(){
 return pageHead('Nhật ký tương tác','Theo dõi các lần làm việc, cam kết và chuyến thăm.',btn('Ghi nhận tương tác','chooseRecord:log','Plus','bo')+btn('Ghi nhận chuyến thăm','chooseRecord:visit','MapPin','bp'))+
 '<section class="card pad"><div class="ltab">'+btn('Tất cả tương tác','interactionView:all','','lt '+(interactionFilters.view==='all'?'on':''))+btn('Quản lý chuyến thăm','interactionView:visits','','lt '+(interactionFilters.view==='visits'?'on':''))+'</div><div class="filters">'+findInput('dirLogSearch','Tìm chủ đề, đối tác, mã tương tác…',interactionFilters.q)+partnerFilter('logs','dirLogPartner',interactionFilters.pid)+select('dirLogType',[['','Tất cả loại'],...DIR.engagement],interactionFilters.type,'Loại tương tác')+'<label class="tiny">Từ ngày <input id="dirLogFrom" type="date" value="'+esc(interactionFilters.from)+'"></label><label class="tiny">Đến ngày <input id="dirLogTo" type="date" value="'+esc(interactionFilters.to)+'"></label></div><div id="dirLogResults">'+interactionDirectory()+'</div></section>';
}
function logDetails(p,i){
 const l=p.logs[i];if(!l||!granted(p,'logs')||!engagementOnly(l))return;
 drawer('Chi tiết '+(visitOnly(l)?'chuyến thăm':'tương tác'),selectedPartner(p)+'<div class="wide">'+info([['Mã tương tác',l.code],['Ngày',date(l.at)+' '+clock(l.at)],['Mã đối tác',p.code],['Loại tương tác',l.engagementType],['Chủ đề',l.title],['Nhân sự BKD tham dự',l.by],['Đại diện đối tác',l.partnerAttendees||l.contact],['Địa điểm',l.location],['Đánh giá',l.rating],['Kết quả chính',l.body],['Cam kết / Bước tiếp theo',l.next],['Người chịu trách nhiệm',l.actionOwner],['Hạn hoàn thành',date(l.due)],['Trạng thái công việc',logActionStatus(p,l)],['Giai đoạn sau tương tác',l.stageAfter],['Link biên bản',safeUrl(l.file),true]])+'</div>','',null,canWork(p)?btn('Chỉnh sửa','logEdit:'+p.id+':'+i,'Pencil','btn primary'):'');
}
function standardCatalog(){
 const titles={industry:'Nhóm ngành',type:'Loại hình hợp tác',valueChain:'Chuỗi giá trị BKD',owningDept:'Phòng phụ trách BKD',stage:'Giai đoạn tổng hợp',directoryStatus:'Trạng thái hợp tác',tier:'Mức chiến lược',agreement:'Văn kiện cao nhất',escalation:'Mức leo thang',role:'Vai trò trong deal',engagement:'Loại tương tác',actionStatus:'Trạng thái công việc',contactStatus:'Còn hiệu lực?',priority:'Ưu tiên'};
 return '<section class="card pad">'+head('Danh mục chuẩn BKD')+'<p class="tiny">Theo bộ danh mục khách cung cấp. Chủ sở hữu BKD lấy từ danh mục nhân sự hiện có; danh mục chuẩn chỉ hiển thị để tham chiếu.</p><div class="col">'+Object.entries(DIR).map(([k,v])=>'<details class="related"><summary><b>'+esc(titles[k])+'</b> · '+v.length+' giá trị</summary><div style="padding:10px 0">'+v.map(x=>'<div class="simpleline">'+esc(x)+'</div>').join('')+'</div></details>').join('')+'</div></section><section class="card pad">'+head('Tham số chuẩn')+info([['Trọng số Strategic Value','40%'],['Trọng số Deal Probability','35%'],['Trọng số nghịch đảo Risk','25%'],['Ngưỡng P1','75'],['Ngưỡng P2','55'],['Ngưỡng im lặng chuẩn','60 ngày'],['Ngưỡng đang áp dụng',db.silenceDays+' ngày']])+'</section>';
}

window.addEventListener('hashchange',navigate)
window.addEventListener('storage',e=>{if([DBKEY,ROLE,KPI].includes(e.key)){db=JSON.parse(localStorage.getItem(DBKEY)||'null')||seed();mgr=localStorage.getItem(ROLE)==='manager';close();render()}})


setInterval(()=>{if(!$('.drawer')){const changed=scanWorkflow();if((changed||route==='approval')&&!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))render()}},30000)
