'use strict';
const dealStages=crmDeals.STAGES.map((s,i)=>({...s,t:s.m==='SX'?'Dừng theo đuổi':s.t,prob:[10,25,45,70,90,100,100,0][i],color:['#2773e8','#6753d7','#bd6a10','#009388','#3e5cbf','#13815f','#06744c','#c34b51'][i]}))
const stageOf=k=>[...dealStages,...partnershipStages].find(s=>s.m===k)||dealStages[0],stIdx=k=>k.startsWith("H")?partnershipStages.findIndex(s=>s.m===k):dealStages.findIndex(s=>s.m===k)
const dealPartner=o=>get(o.pid),dealOpen=o=>!o.closed&&o.buoc!=='SX'
const dealVisible=(o,see=owned)=>!!dealPartner(o)&&see(dealPartner(o))&&dealPartner(o).status!==draft&&!['Chờ duyệt','Cần bổ sung'].includes(dealPartner(o).status)
const visibleDeals=(p=null)=>db.opps.filter(o=>(!p||p.id===o.pid)&&dealVisible(o,p?allowed:owned)&&(SALE_FLOW_ON||o.flow==='partner'))
const canState=o=>!o.closed&&canWork(dealPartner(o))&&dealPartner(o).status===active
const stateBtn=o=>canState(o)?`<button type="button" class="op-state" data-go="opp:state:${o.id}" title="Bấm để đổi trạng thái">${esc(dealStatus(o))}${I('ChevronDown',13)}</button>`:`<span class="op-sub">${esc(dealStatus(o))}</span>`
const canDeal=o=>dealOpen(o)&&canWork(dealPartner(o))&&dealPartner(o).status===active
const byDeal=id=>{const o=db.opps.find(x=>x.id===id),p=o&&dealPartner(o);return p?visibleDeals(p).find(x=>x===o):undefined}
const dealMoney=a=>num(a)+' đ',dealSum=(list,weighted=false)=>list.reduce((n,o)=>n+(weighted?Math.round(o.gt*stageOf(o.buoc).prob/100):o.gt),0)
const destName=ma=>original.DVTV.find(x=>x.ma===ma)?.ten||ma
const dealTypes=['Mới','Tái ký','Mở rộng']
const dealStageLabel=o=>o.closed?'Hoàn tất':stageOf(o.buoc).t
const stageBadge=o=>`<span class="op-pill" style="--st:${stageOf(o.buoc).color}">${dealStageLabel(o)}</span>`
const dealStatus=o=>secDealStatus(o)
const dealPapers=(o)=>dealPartner(o).contracts.filter(c=>c.opp===o.id)
const dealLogs=o=>dealPartner(o).logs.filter(l=>l.opp===o.id)
const dealTasks=o=>dealPartner(o).tasks.filter(l=>l.opp===o.id)
const dealRegion=code=>original.DVTV.find(d=>d.ma===code)?.vung||''
const dealScope=code=>({'VMB':'PKD MB','VMT':'PKD MT','VMN':'PKD MN'}[dealRegion(code)])
const dealStaff=code=>original.USERS.filter(u=>u.pkd===dealScope(code)).map(u=>u.ten)
const dealTrail=(o,note,more={})=>o.history.unshift({by:actor(),at:stamp(),note,...more})
let dealBack=null,dealDrag='',dealFilters={flow:'partner',q:'',who:'',kind:'',state:'',stage:'',view:'list'}
function initDeals(){
 if(Array.isArray(db.opps)){migrateOpportunityFlows();return}
 db.opps=JSON.parse(JSON.stringify(crmDeals.OPPS)).map(o=>{
  const p=db.partners.find(x=>x.legacy===o.dt)
  const rq=crmDeals.REQS.find(x=>x.ch===o.id),quote=crmDeals.QUOTES.find(x=>x.ch===o.id)
  const renew=o.id==='CH-2605'
  const batch=o.ngay+'T09:00'
  o.pid=p.id;o.proj=destName(o.dvtv);o.mode=renew?'Tái ký':'Mới';o.base=renew?p.contracts[0]?.no||'':''
  o.history=[{at:batch,by:o.pt,note:'Mở cơ hội · '+o.ten}]
  o.entered=o.buoc==='S1'?batch:'';o.gateOK=o.gateOK||{};o.files={};o.quotes=quote?quote.ver.map(v=>({...v,code:quote.id,hl:quote.hl})):[]
  if(o.fileName)o.files[o.buoc==='S4'?'S4':'S5']=o.fileName
  if(rq){o.review=rq.cap;o.reviewNote=rq.nd;o.history.unshift({at:rq.ngay+'T09:00',by:rq.trinh,note:'Trình '+rq.cap+' · '+rq.nd})}
  if(o.lydo)o.history.unshift({by:o.pt,note:o.lydo+' · '+o.baihoc,at:''})
  p.logs.forEach(l=>{if(original.INTER.some(x=>x.ch===o.id&&x.cd===l.title)||(renew&&l.title.includes('tái ký năm 2027')))l.opp=o.id})
  p.contracts.forEach(c=>{if(original.DOCS.some(d=>d.ch===o.id&&d.so===c.no))c.opp=o.id})
  for(const t of crmDeals.TASKS.filter(x=>x.ch===o.id)){
   if(![back,pending,draft].includes(p.status))p.tasks.push({opp:o.id,source:t.id,title:t.pl||t.nd,note:t.pl?t.nd:'',due:t.han+'T17:00',done:t.tt==='Hoàn thành'})
  }
  if(renew&&p.tasks[0]?.title.includes('API'))p.tasks[0].opp=o.id
  return o
 });migrateOpportunityFlows()
}
function migrateOpportunityFlows(){
 let dirty=false;for(const o of db.opps){if(!o.flow){o.flow=o.loai.startsWith('Hợp tác kênh')?'partner':'sale';if(o.flow==='partner'){o.oldStep=o.buoc;o.buoc=o.buoc==='SX'?'SX':o.closed?'H10':o.buoc==='S1'?'H1':'H3';o.h={contact:dealPartner(o)?.contacts[0]?.name||'',exchange:dealLogs(o)[0]?.body||'',project:o.proj};if(o.review){o.review='';o.reviewNote=''}dealTrail(o,'Chuyển sang luồng hợp tác · Kiểm tra các điều kiện theo yêu cầu mới. Giữ lịch sử cũ.');}dirty=true}
 if(o.review&&!o.reviewAt){o.reviewAt=o.history.find(h=>h.note.startsWith('Trình '))?.at||stamp();dirty=true} if(o.review&&!o.approvals?.some(a=>a.status==='Chờ duyệt')){(o.approvals||=[]).unshift({id:'YC-'+o.id+'-'+(o.approvals.length+1),level:o.review,note:o.reviewNote,at:o.reviewAt,status:'Chờ duyệt'});dirty=true}}
 if(!db.demoFlowAdded){
 const p=get(0);
 if(p){const h={contact:p.contacts[0]?.name,exchange:'Trao đổi mở rộng kênh API (mẫu)',scores:[4,4,4,4,4,4,4,4,4],total:'4.00',nda:'NDA-DEMO-01',ndaSigned:true,project:'Fansipan Legend',model:'Phân phối vé qua API',offer:'Tái ký phân phối vé năm 2027',ratio:'Sun 85% · Đối tác 15%',duties:'Sun cung cấp tồn vé; đối tác bán và đối soát.',terms:'Đối soát theo tháng.',approvalType:'Tái ký',approvalLevel:'Giám đốc Ban Kinh doanh',docs:approvalDocs['Tái ký'],proof:'Hồ sơ trình DEMO-01'};
 const demo={id:'CH-'+(Math.max(2600,...db.opps.map(o=>Number(o.id.slice(3))))+1),pid:p.id,dt:p.legacy,ten:'[Mẫu] Mở rộng phân phối vé qua API',flow:'partner',buoc:'H7',mode:'Tái ký',loai:original.CAT.loaideal.find(t=>t.startsWith('Hợp tác kênh')),proj:'Fansipan Legend',dvtv:'FSS',pt:p.owner,gt:0,ngay:DAY,entered:stamp(),history:[],quotes:[],files:{},gateOK:{},f:{},h};
 db.opps.unshift(demo);submitReview(demo,h.approvalLevel,h.proof);
 }
 db.demoFlowAdded=true;dirty=true;
 }
 if(dirty)save();
}
function oppSelect(p,sel='',title='Cơ hội liên quan'){
 if(!p||!canWork(p)||p.status!==active)return ''
 const list=visibleDeals(p).filter(o=>dealOpen(o)||o.id===sel)
 return list.length?field(title,'opp',sel,[['','Không gắn cơ hội'],...list.map(o=>[o.id,o.id+' · '+o.ten])],false,true):''
}
function dealChip(p,id){
 const o=id&&byDeal(id);return o&&o.pid===p.id?btn(esc(id),'opp:open:'+id,'Briefcase','op-ref'):''
}
function dealLink(o){return btn(esc(o.ten),'opp:open:'+o.id,'','op-title')}
function dealSummary(p){
 const list=visibleDeals(p).filter(dealOpen),o=list[0]
 return `<div class="card op-line"><div class="op-line-main"><span class="op-ico">${I('BriefcaseBusiness',19)}</span><div class="grow"><button class="op-label" data-go="nav:partner/${p.id}/opportunities">Cơ hội đang mở · ${list.length}</button>${o?dealLink(o):'<span class="small dim">Chưa có cơ hội đang mở</span>'}</div></div>${o?stageBadge(o)+'<b>'+cash(o.gt)+'</b>':''}${list.length>1?link('Xem tất cả','nav:partner/'+p.id+'/opportunities'):owned(p)||canWork(p)?btn('Tạo cơ hội','opp:new:'+p.id,'Plus','btn compact'):''}</div>`
}
function dealPartnerTab(p){
 const list=visibleDeals(p),opened=list.filter(dealOpen)
 return `<section class="card pad">${head('Cơ hội '+cnt(list.length),owned(p)||canWork(p)?btn('Tạo cơ hội','opp:new:'+p.id,'Plus','btn primary'):'')}
 <p class="small dim">${opened.length} đang mở · Tổng giá trị dự kiến <b>${cash(dealSum(opened))}</b></p>
 ${list.map(o=>`<article class="op-partner-row" data-go="opp:open:${o.id}"><div class="between wrap"><span class="op-sub">${o.id} · ${esc(o.mode)} · ${esc(o.loai.split(' —')[0])}</span>${stageBadge(o)}</div>
 <div class="between wrap">${dealLink(o)}<b>${dealMoney(o.gt)}</b></div>
 <div class="op-rowdesc">${I('MapPin',15)}${esc(o.proj)} <span>·</span> ${esc(o.pt)} ${o.target?' · Chốt dự kiến '+date(o.target):''}</div>
 ${dealOpen(o)?stageLine(o):''}
 <div class="between wrap">${stateBtn(o)}${canDeal(o)?btn('Cập nhật tiến trình','opp:step:'+o.id,'ClipboardCheck','btn compact'):link('Chi tiết','opp:open:'+o.id)}</div></article>`).join('')||empty('Chưa có cơ hội. Tạo cơ hội đầu tiên để theo dõi nhu cầu của đối tác.')}
 </section>`
}
function stageLine(o){
 const i=stepIndex(o),stages=stagesFor(o).slice(0,-1)
 return `<div class="op-track" aria-label="Bước ${i+1} trên ${stages.length}">${stages.map((s,j)=>`<i title="${s.t}" style="background:${j<=i?stageOf(o.buoc).color:'#e4eaf2'}"></i>`).join('')}</div>`
}
function dealList(ignoreStage=false){
 const f=dealFilters
 return visibleDeals().filter(o=>o.flow===f.flow&&(!f.who||o.pt===f.who)&&(!f.kind||o.loai===f.kind)&&(ignoreStage||!f.stage||o.buoc===f.stage)&&(!f.state||(f.state==='open'?dealOpen(o):dealStatus(o)===f.state))&&(!f.q||norm([o.id,o.ten,o.pt,o.proj,dealPartner(o).name,o.dvtv].join(' ')).includes(norm(f.q))))
}
function dealPage(){
 const f=dealFilters,list=visibleDeals().filter(o=>o.flow===f.flow)
 return pageHead('Cơ hội kinh doanh',SALE_FLOW_ON?'Quản lý cơ hội hợp tác và cơ hội báo giá đoàn theo từng tiến trình.':'Quản lý cơ hội hợp tác theo 7 bước, từ nhận diện đến vận hành và quản trị.',btn('Xuất CSV','opp:export','Download')+btn('Tạo cơ hội','opp:new','Plus','btn primary'))+
 `<section class="op-wrap"><div class="op-flow-tabs row wrap" ${SALE_FLOW_ON?"":"hidden"}>${btn("Hợp tác · 7 bước","opp:flow:partner","Handshake","btn "+(f.flow==="partner"?"primary":""))}${btn("Báo giá đoàn / FIT · 7 bước","opp:flow:sale","BriefcaseBusiness","btn "+(f.flow==="sale"?"primary":""))}</div><div class="op-tools">${findInput('opSearch','Tìm cơ hội, đối tác…',f.q)}
 ${select('opState',[['','Tất cả trạng thái'],['open','Đang mở (chưa đóng)'],...DEAL_STATES],f.state,'Trạng thái cơ hội')}
 ${select('opWho',[['','Người phụ trách'],...new Set(list.map(o=>o.pt))],f.who,'Người phụ trách')}
 ${select('opKind',[['','Loại thương vụ'],...original.CAT.loaideal.map(x=>[x,x.split(' —')[0]])],f.kind,'Loại thương vụ')}
 ${ib('RotateCcw','opp:clear','Đặt lại bộ lọc')}
 <div class="op-mode">${[['list','Danh sách','List'],['board','Kanban','ChartColumn']].map(([id,n,i])=>btn(n,'opp:view:'+id,i,'op-view '+(id===f.view?'is':'')).replace('<button ','<button aria-pressed="'+(id===f.view)+'" ')).join('')}</div></div>
 <div id="opResult">${dealResults()}</div></section>`
}
function dealResults(){
 const f=dealFilters,items=dealList(),active=items.filter(dealOpen),all=f.stage?dealList(true):items
 const sums=[['Cơ hội đang mở',active.length,'BriefcaseBusiness','#286dea'],['Giá trị dự kiến',cash(dealSum(active)),'Wallet','#6554d9'],['Dự báo theo xác suất',cash(dealSum(active,true)),'ChartNoAxesCombined','#008675'],['Ngủ đông',active.filter(o=>dealStatus(o)==='Ngủ đông').length,'Clock3','#b76902']]
 return `<div class="op-stats">${sums.map(([t,v,i,c])=>`<div style="--st:${c}"><span class="op-ico">${I(i,19)}</span><div><span>${t}</span><b>${v}</b></div></div>`).join('')}</div>
 <div class="op-stages" style="grid-template-columns:repeat(${listStages().length},minmax(115px,1fr))">${listStages().map((s,i)=>{const n=all.filter(o=>o.buoc===s.m).length;return `<button data-go="opp:stage:${s.m}" class="${f.stage===s.m?'is':''}" style="--st:${s.color}" aria-pressed="${f.stage===s.m}"><span><b>${n}</b> ${s.m!=='SX'?s.prob+'%':''}</span>${s.t}</button>`}).join('')}</div>
 ${f.stage?`<div class="between wrap op-sfilter"><span>${stageOf(f.stage).t} · ${items.length} cơ hội</span>${link('Xem mọi giai đoạn','opp:stage','X')}</div>`:''}
 ${!items.length?'<div class="card">'+empty('Không có cơ hội phù hợp.',link('Xoá bộ lọc','opp:clear'))+'</div>':f.view==='board'?dealBoard(items):dealTable(items)}
 <p class="op-tip">${I('Info',16)}${f.view==='board'?'Kéo thẻ sang bước kế tiếp để chuyển bước, hoặc bấm vào trạng thái trên thẻ để đổi trạng thái. ':''}Dự báo bằng tổng giá trị từng cơ hội đang mở nhân với xác suất minh họa ở bước hiện tại. Số này chưa tính vào doanh thu thực hiện.</p>`
}
function dealTable(list){
 return `<div class="card op-table">${table(['Cơ hội / Đối tác','Giai đoạn','Phụ trách','Giá trị dự kiến','Từ / đến',''],list.map(o=>{
 const p=dealPartner(o)
 return `<tr data-go="opp:open:${o.id}"><td><div class="op-sub">${o.id} · ${esc(o.dvtv)} · ${esc(o.mode)}</div>${dealLink(o)}<div>${partnerLink(p)}</div></td><td>${stageBadge(o)}${dealOpen(o)?stageLine(o):''}<div>${stateBtn(o)}</div></td>
 <td><div class="row tight">${ava(o.pt)}<span>${esc(o.pt)}</span></div></td><td><b>${cash(o.gt)}</b><div class="op-sub">${stageOf(o.buoc).prob}% · ${cash(dealSum([o],true))}</div></td><td>${date(o.ci)}<div class="op-sub">${o.co&&o.co!==o.ci?date(o.co):''}</div></td>
 <td>${canDeal(o)?btn('Chuyển bước','opp:step:'+o.id,'','btn compact'):ib('Eye','opp:open:'+o.id,'Chi tiết '+o.id)}</td></tr>`
 }).join(''))}</div>`
}
function dealBoard(items){
 return `<div class="op-board">${listStages().map(s=>{
 const os=items.filter(o=>o.buoc===s.m)
 return `<section class="op-col" data-stage="${s.m}" style="--st:${s.color}"><h3>${s.t} ${cnt(os.length)}</h3><div class="op-sub">${cash(dealSum(os))} · ${s.prob}%</div>
 ${os.map(o=>`<article class="op-card" data-go="opp:open:${o.id}" draggable="${canDeal(o)}" data-deal="${o.id}"><div class="between"><span class="op-sub">${o.id} · ${esc(o.dvtv)}</span>${canDeal(o)?ib('ClipboardCheck','opp:step:'+o.id,'Cập nhật tiến trình '+o.id):''}</div>${dealLink(o)}
 <div>${partnerLink(dealPartner(o))}</div><div class="between wrap"><b>${cash(o.gt)}</b><span class="op-sub">${date(o.ci)}</span></div>
 <div class="between wrap"><span class="row tight">${ava(o.pt)}${esc(o.pt)}</span>${stateBtn(o)}</div></article>`).join('')||'<div class="op-blank">Chưa có cơ hội</div>'}</section>`
 }).join('')}</div>`
}
function changeDeals(){
 const el=$('#opResult');if(el)el.innerHTML=dealResults()
}
document.addEventListener('input',e=>{if(e.target.id==='opSearch'){dealFilters.q=e.target.value;changeDeals()}})
document.addEventListener('change',e=>{
 const key=({opWho:'who',opKind:'kind',opState:'state'})[e.target.id]
 if(key){dealFilters[key]=e.target.value;changeDeals()}
})
document.addEventListener('dragstart',e=>{const tile=e.target.closest('.op-card');if(!tile)return;dealDrag=tile.dataset.deal;e.dataTransfer.setData('text/plain',dealDrag);e.dataTransfer.effectAllowed='move'})
document.addEventListener('dragover',e=>{const col=e.target.closest('.op-col');if(!col||!dealDrag)return;e.preventDefault();col.classList.add('over')})
document.addEventListener('dragleave',e=>e.target.closest('.op-col')?.classList.remove('over'))
document.addEventListener('dragend',()=>{dealDrag='';$$('.op-col.over').forEach(x=>x.classList.remove('over'))})
document.addEventListener('drop',e=>{
 const col=e.target.closest('.op-col'),o=byDeal(dealDrag);if(!col||!o||!canDeal(o))return
 e.preventDefault();col.classList.remove('over');dealDrag=''
 const dest=col.dataset.stage,dir=stagesFor(o).findIndex(s=>s.m===dest)-stepIndex(o)
 if(dest==='SX')return stopDeal(o)
 if(dir===1)return advanceDeal(o)
 if(dir<0)return backDeal(o,dest)
 if(dir>1)toast('Không thể bỏ qua bước '+stagesFor(o)[stepIndex(o)+1].t+'.')
})
function dealNested(o,tab,fn){
 fn();dealBack={id:o.id,tab}
}
function goBackDeal(){
 const prev=dealBack;dealBack=null
 if(prev&&byDeal(prev.id))return showDeal(byDeal(prev.id),prev.tab)
 close()
}
function finishDeal(o,text,tab='overview'){
 save();dealBack=null;close();render();showDeal(o,tab);toast(text)
}
function dealHeader(o){return `<div class="op-mini wide"><b>${esc(o.ten)}</b><div>${o.id} · ${esc(dealPartner(o).name)} · ${esc(dealStageLabel(o))}</div></div>`}


function dealForm(p,o,base){
 const a=o||base||{},eligible=db.partners.filter(x=>canWork(x)&&x.status===active)
 if(!o&&p&&!eligible.includes(p))return toast('Đối tác cần ở trạng thái đang hoạt động để mở cơ hội.')
 const dest=a.dvtv||p?.member?.split(',')[0]||'',parent=base?.id||o?.base||'',mode=base?'Tái ký':o?.mode||'Mới'
 const pick=p?selectedPartner(p):field('Đối tác','pid','',[['','Chọn đối tác'],...eligible.map(x=>[x.id,x.name])],true,true)
 drawer(o?'Chỉnh sửa cơ hội':'Tạo cơ hội',pick+
 field('Tên cơ hội','ten',o?o.ten:base?'Tái ký · '+a.ten:'','text',true,true,'placeholder="Ví dụ, hợp tác phân phối vé năm 2027"')+
 (!SALE_FLOW_ON?'<input type="hidden" name="flow" value="partner">':o?help('Quy trình · '+(isPartnership(o)?'Hợp tác 7 bước':'Báo giá đoàn 7 bước')):field('Quy trình','flow',base?.flow||dealFilters.flow,[['partner','Hợp tác · 7 bước'],['sale','Báo giá đoàn / FIT · 7 bước']],true,true))+field('Loại cơ hội','mode',mode,dealTypes,true)+field('Loại thương vụ','loai',a.loai||(dealFilters.flow==='partner'?original.CAT.loaideal.find(t=>t.startsWith('Hợp tác kênh')):''),original.CAT.loaideal,true)+
 '<div id="opBase" class="wide" hidden></div>'+
 field('Đơn vị hưởng lợi','dvtv',dest,[['','Chọn đơn vị'],...original.DVTV.map(d=>[d.ma,d.ma+' · '+d.ten])],false,true)+
 field('Dự án hoặc điểm đến','proj',a.proj||destName(dest),'text',false,true)+
 field('Người phụ trách','pt',a.pt||p?.owner||'',[['','Chọn nhân viên']],true)+field('Kênh tiếp nhận','channel',a.channel||'',['Đối tác chủ động','Reservation / hotline','Zalo','Email','Telesales','Khác'])+
 field('Giá trị dự kiến (VND)','gt',a.gt??'','number',false,false,'min="0" step="1" max="9000000000000000"')+field('Ngày dự kiến chốt','target',o?.target||'','date')+
 field('Bắt đầu dịch vụ','ci',o?.ci,'date')+field('Kết thúc dịch vụ','co',o?.co,'date')+
 field('Số phòng','phong',a.phong,'number',false,false,'min="0" step="1"')+field('Số khách','pax',a.pax,'number',false,false,'min="0" step="1"')+
 field('Nhu cầu và đề xuất','need',a.need||'','textarea',false,true,'placeholder="Sản phẩm, dịch vụ, hạng phòng, điều kiện hợp tác…"')+
 '<div class="row wide wrap">'+checkField('Dịch vụ MICE','mice',a.mice)+checkField('Dịch vụ F&B','fnb',a.fnb)+checkField('Chiết khấu vượt khung','vuotkhung',a.vuotkhung)+'</div>',
 o?'Lưu thay đổi':'Tạo cơ hội',f=>{
 const r=p||get(f.pid)
 if(!r||!canWork(r)||(!o&&r.status!==active))return msg('Chọn một đối tác đang hoạt động.')
 if(f.mode!=='Mới'&&!f.base)return msg('Chọn hợp đồng hoặc cơ hội gốc để liên kết.')
 if(f.co&&f.ci&&f.co<f.ci)return msg('Ngày kết thúc phải từ ngày bắt đầu dịch vụ trở đi.')
 if(f.target&&f.target<(o?.ngay||DAY))return msg('Ngày dự kiến chốt phải từ ngày mở cơ hội trở đi.')
 if((o?.flow||f.flow)==='sale'&&(!f.dvtv||!f.proj))return msg('Chọn đơn vị và dự án cho cơ hội báo giá.');
 const fields={...f,pid:r.id,base:f.base||'',gt:+f.gt,phong:+f.phong,pax:+f.pax,vuotkhung:!!f.vuotkhung,mice:!!f.mice,fnb:!!f.fnb}
 if(o){
 if(o.vuotkhung!==fields.vuotkhung||o.gt!==fields.gt){delete o.gateOK.S4;if(o.buoc==='S4'){o.review='';o.reviewNote=''}}
 Object.assign(o,fields);dealTrail(o,'Cập nhật thông tin cơ hội')
 return finishDeal(o,'Đã lưu thay đổi')
 }
 const id='CH-'+(Math.max(2600,...db.opps.map(x=>Number(x.id.slice(3))))+1)
 const n={...fields,id,dt:r.legacy,ngay:DAY,entered:stamp(),buoc:f.flow==='partner'?'H1':'S1',h:{},approvals:[],history:[],f:{sic:0,nhucau:0,tuongtac:0},files:{},quotes:[],gateOK:{}}
 dealTrail(n,'Mở cơ hội · '+n.ten);db.opps.unshift(n);dealFilters.flow=n.flow;dealFilters.q=dealFilters.who=dealFilters.state=dealFilters.kind=dealFilters.stage=''
 finishDeal(n,'Đã tạo '+n.id+' · '+n.pt)
 })
 const inp=k=>$('.drawer [name="'+k+'"]'),peer=()=>p||(inp('pid').value!==''?get(inp('pid').value):null)
 const refreshBase=()=>{
 const r=peer(),box=$('#opBase'),show=inp('mode').value!=='Mới'
 const choices=r?[...visibleDeals(r).filter(x=>x!==o).map(x=>[x.id,x.id+' · '+x.ten]),...r.contracts.map(c=>[c.no,c.no+' · '+c.title])]:[]
 box.hidden=!show;box.innerHTML=show?field('Hợp đồng hoặc cơ hội gốc','base',parent,[['',!r?'Chọn đối tác trước':choices.length?'Chọn hồ sơ gốc':'Chưa có hồ sơ gốc'],...choices],true,true):''
 }
 const updateStaff=(init=false)=>{
 const d=inp('dvtv').value,staff=(inp('flow')?.value||o?.flow||dealFilters.flow)==='partner'||!d?original.USERS.map(u=>u.ten):dealStaff(d)
 if(init&&o&&!staff.includes(o.pt))staff.unshift(o.pt)
 const owner=(init?a.pt:'')||peer()?.owner
 inp('pt').innerHTML=options(staff.length?staff:[['','Chọn đơn vị trước']],owner)
 if(!init)inp('proj').value=destName(d)
 }
 if(!p)inp('pid').onchange=()=>{const r=peer();inp('dvtv').value=r?.member?.split(',')[0]||'';refreshBase();updateStaff()}
 inp('mode').onchange=refreshBase;inp('dvtv').onchange=()=>updateStaff();if(inp('flow'))inp('flow').onchange=()=>updateStaff()
 updateStaff(true);refreshBase();dealFormTidy()
}
function showDeal(o,view='overview'){
 const p=dealPartner(o),st=stageOf(o.buoc),i=stepIndex(o),edit=canDeal(o)
 const logs=dealLogs(o),tasks=dealTasks(o),papers=dealPapers(o)
 const action=(t,a,icon='',c='btn compact')=>btn(t,'opp:'+a+':'+o.id,icon,c)
 const tabs=[['overview','Tổng quan'],...(isPartnership(o)?[]:[['quotes','Báo giá',o.quotes.length]]),['logs','Tương tác',logs.length],['tasks','Việc cần làm',tasks.length],['docs','Hợp đồng',papers.length],...(SALE_FLOW_ON?[['approval','Phê duyệt',o.approvals?.length||0]]:[]),['history','Lịch sử']]
 const top=`<div class="op-detail wide"><div class="between wrap"><span class="op-sub">${o.id} · ${esc(o.mode)} · ${esc(o.loai)}</span>${stageBadge(o)}</div><h2>${esc(o.ten)}</h2>
 <div class="row wrap">${partnerLink(p)}<span>·</span>${esc(o.proj)}<span>·</span>${esc(o.pt)}</div>
 ${o.buoc!=='SX'?`<div class="op-path" style="grid-template-columns:repeat(${stagesFor(o).length-1},minmax(88px,1fr))">${stagesFor(o).slice(0,-1).map((s,j)=>`<span ${edit&&!o.closed?`role="button" tabindex="0" data-go="opp:goto:${o.id}:${s.m}" title="${j<i?'Lùi về':j===i?'Cập nhật':'Chuyển sang'} bước ${esc(s.t)}"`:''} class="${edit?'can ':''}${o.closed||j<i?'passed':j===i?'now':''}"><b>${o.closed||j<i?'✓':j+1}</b>${s.t}</span>`).join('')}</div>`:''}
 <div class="op-tabset">${tabs.map(([id,n,c])=>btn(n+(c!=null?' '+cnt(c):''),'opp:open:'+o.id+':'+id,'',id===view?'is':'')).join('')}</div>`
 const foot=(edit? (i>0?action('Lùi bước','back','Undo2','btn'):'')+action('Dừng theo đuổi','stop','','btn op-danger')+action('Đổi trạng thái','state','Flag','btn')+action('Chuyển bước','step','ClipboardCheck','btn primary'):o.buoc==='SX'&&canState(o)?action('Mở lại cơ hội','state','RotateCcw','btn primary'):p.status===paused&&canWork(p)?btn('Ghi trao đổi để mở lại hồ sơ','logFor:'+p.id+':1','MessageSquareText','btn primary'):p.status===active?action('Tạo cơ hội tái ký','renew','Plus','btn primary'):'')
 let body=''
 if(view==='overview'){
 const deadline=!isPartnership(o)&&dealOpen(o)&&o.entered&&!o.loai.startsWith('Hợp tác kênh')&&i<3?new Date(Date.parse(o.entered+'Z')+[4,24,72][i]*3600000).toISOString():''
 const gates=isPartnership(o)?partnershipChecks(o):checksDeal(o)
 body=`<div class="op-summary"><div><span>Giá trị dự kiến</span><b>${dealMoney(o.gt)}</b></div><div><span>Xác suất</span><b>${st.prob}%</b></div><div><span>Dự báo có trọng số</span><b>${dealMoney(dealSum([o],true))}</b></div></div>
 ${!dealOpen(o)?help(o.closed?'Đã hoàn tất bàn giao / thanh lý ngày '+date(o.end):'<b>Dừng theo đuổi · '+esc(o.lydo)+'</b><p>Bài học · '+esc(o.baihoc)+'</p>'):!edit?help('Hồ sơ đối tác đang ở trạng thái <b>'+esc(p.status)+'</b> nên chưa đổi được bước và trạng thái cơ hội.'+(p.status===paused?' Ghi nhận một trao đổi với đối tác để mở lại.':'')):
 `<div class="op-next">${head('Điều kiện chuyển bước',stateBtn(o))}
 ${gates.map(g=>`<div class="op-gate ${g.ok?'met':''}">${I(g.ok?'CircleCheck':'CircleDashed',17)}<span>${esc(g.t)}</span></div>`).join('')}
 ${o.returned?'<div class="red small">'+esc(o.returned)+'</div>':''}
 <div class="row wrap">${o.review?tag('Chờ duyệt · '+waitingTime(o.reviewAt),'warn'):''}${o.review&&mgr?action('Xem xét yêu cầu','review','ClipboardCheck'):''}${(!isPartnership(o)&&(i===1||i===2))?action('Báo giá','openQuotes','FileText'):''}${action('Ghi tương tác','log','MessageSquareText')+action('Tạo công việc','work','CalendarPlus')}</div></div>`}
 <div class="between wrap"><h3>Thông tin cơ hội</h3>${edit?action('Chỉnh sửa','edit','Pencil','link'):''}</div>
 ${info([['Đơn vị hưởng lợi',o.dvtv+' · '+destName(o.dvtv)],['Đơn vị phụ trách',original.USERS.find(x=>x.ten===o.pt)?.pkd],['Ngày mở',date(o.ngay)],['Dự kiến chốt',date(o.target)],...(isPartnership(o)?[]:[['Thời gian dịch vụ',date(o.ci)+' – '+date(o.co)],['Quy mô',num(o.phong)+' phòng · '+num(o.pax)+' khách'],['Nguồn',o.channel]]),['Hồ sơ gốc',o.base&&byDeal(o.base)?link(esc(o.base),'opp:open:'+o.base):p.contracts.some(c=>c.no===o.base)?link(esc(o.base),'contractView:'+p.id+':'+p.contracts.findIndex(c=>c.no===o.base)):esc(o.base||'—'),true],['Nhu cầu', [o.need,o.mice?'MICE':'',o.fnb?'F&B':'',o.vuotkhung?'Chiết khấu vượt khung':''].filter(Boolean).join(' · ')],...(isPartnership(o)?[]:[['Thời hạn xử lý',deadline?date(deadline)+' '+clock(deadline)+' · '+st.sla:st.sla]]),['Vào bước hiện tại',o.entered?date(o.entered)+' '+clock(o.entered)+' · '+waitingTime(o.entered):'Chưa có dữ liệu lịch sử'],...(isPartnership(o)?[['Trạng thái',dealStatus(o)],['Loại hình hợp tác',o.h?.model],['Đề xuất hợp tác',o.h?.offer],['Tỷ lệ góp vốn',o.h?.capital],['Tỷ lệ chia doanh thu',o.h?.revenue||o.h?.ratio],['Vai trò, trách nhiệm',o.h?.duties],['Điều khoản / term sheet',o.h?.terms],['Ghi chú phê duyệt',o.h?.approvalNote],['Văn kiện đã ký',o.h?.doc],['Kick-off',date(o.h?.kickoff)],['Dự kiến mở cửa',date(o.h?.openDate)],['Đơn vị chủ trì tiếp nhận',o.h?.unit],['Phụ trách triển khai',[o.h?.implOwner,o.h?.implDept].filter(Boolean).join(' · ')],['Biên bản bàn giao',o.h?.delivery],['Đơn vị tiếp nhận',o.h?.team],['Người tiếp nhận chính',o.h?.receiver]]:[])])}`
 }
 if(view==='approval')body=head('Lịch sử yêu cầu phê duyệt')+(reviewHistory(o)||empty('Chưa có yêu cầu.'))+(o.review&&mgr?action('Xem xét yêu cầu','review','ClipboardCheck'):'');
 if(view==='quotes'){
 body=head('Phiên bản báo giá',edit?action('Thêm báo giá','quote','Plus'):'')+
 [...o.quotes].reverse().map((q,j)=>{const n=o.quotes.length-1-j
 return `<div class="op-item"><div class="between wrap"><b>${esc(q.code)} · V${q.v}</b>${tag(q.tt,q.tt==='Chấp nhận'?'good':'wait')}</div>
 <div class="op-sub">${date(q.ngay)} · Hiệu lực đến ${date(q.hl)}</div><p>${esc(q.gc)}</p>
 ${q.lines?.length?'<details><summary>Chi tiết '+q.lines.length+' hạng mục</summary>'+q.lines.map(l=>`<p>${esc(l.hm)} · ${l.sl} × ${l.dem} × ${dealMoney(l.dg)}</p>`).join('')+'</details>':''}
 <div class="between wrap"><b>${dealMoney(q.tong)}</b><span class="row">${q.file?safeUrl(q.file):''}${edit&&q.tt==='Nháp'?btn('Đánh dấu đã gửi','opp:sent:'+o.id+':'+n,'Send','btn compact'):edit&&['Đã gửi','Đang thương lượng'].includes(q.tt)?btn('Khách chấp nhận','opp:accept:'+o.id+':'+n,'Check','btn compact'):''}</span></div></div>`
 }).join('')
 if(!o.quotes.length)body+=empty('Chưa có báo giá được ghi nhận cho cơ hội này.')
 }
 if(view==='logs')body=head('Nhật ký tương tác',edit?action('Ghi nhận tương tác','log','Plus'):'')+(logs.map(l=>`<div class="op-item"><b>${esc(l.title)}</b><div class="op-sub">${types[l.kind]} · ${date(l.at)} · ${esc(l.by)}</div><p>${esc(l.body)}</p></div>`).join('')||empty('Chưa có tương tác gắn với cơ hội.'))
 if(view==='tasks')body=head('Việc cần làm',edit?action('Tạo công việc','work','Plus'):'')+(tasks.map(t=>`<div class="op-item"><div class="between wrap"><b>${esc(t.title)}</b>${taskTag(t)}</div><p>${esc(t.note)}</p>${canWork(p)?link('Cập nhật','opp:work:'+o.id+':'+p.tasks.indexOf(t),'Pencil'):''}</div>`).join('')||empty('Chưa có công việc.'))
 if(view==='docs'){
 const pendingDoc=original.DOCS.find(c=>c.ch===o.id&&!papers.some(d=>d.no===c.so)&&c.phapche.tt!=='Đã duyệt')
 body=head('Văn kiện đã ký',edit?'<div class="row wrap">'+(freePapers(o).length?action('Gắn hợp đồng có sẵn','attach','Link2'):'')+action('Ghi nhận hợp đồng','paper','Plus')+'</div>':'')+(pendingDoc?help(esc(pendingDoc.so)+' · '+(o.gateOK.S5?'Đã duyệt, cần ghi nhận bản ký':esc(pendingDoc.phapche.tt))):'')+
 (papers.map(c=>`<div class="op-item"><b>${esc(c.no)} · ${esc(c.title)}</b><p>${date(c.start)} – ${date(c.end)} · ${contractStatus(c)}</p>${c.file?safeUrl(c.file):''}</div>`).join('')||empty('Chưa có văn kiện đã ký.'))
 body+=Object.entries(o.files).map(([k,v])=>`<div class="op-item">${stageOf(k).t} · ${v.startsWith('https://')?safeUrl(v):esc(v)}</div>`).join('')
 }
 if(view==='history')body=head('Lịch sử cơ hội')+o.history.map(x=>`<div class="op-item"><b>${esc(x.note)}</b><div class="op-sub">${esc(x.by)} · ${date(x.at)} ${x.at?clock(x.at):''}${x.time?' · Ở bước cũ '+esc(x.time):''}</div>${x.file?safeUrl(x.file):''}</div>`).join('')
 drawer('Chi tiết cơ hội',top+body+'</div>','',null,foot)
 $('.drawer').classList.add('op-panel')
}


function quoteForm(o){
 const q=o.quotes.at(-1)
 dealNested(o,'quotes',()=>drawer('Ghi nhận báo giá',dealHeader(o)+field('Mã báo giá','code',q?.code||'BG-'+o.id.slice(3),'text',true)+field('Trạng thái','tt','Đã gửi',['Nháp','Đã gửi','Đang thương lượng','Chấp nhận'],true)+field('Giá trị báo giá (VND)','amount',q?.tong??o.gt,'number',true,false,'min="0" step="1"')+field('Hiệu lực đến','hl','','date',true,false,'min="'+DAY+'"')+field('Nội dung báo giá','gc','','textarea',true,true)+field('Link báo giá','file','','url',false,true,'placeholder="https://…"')+help('Lưu phiên bản để theo dõi trong CRM. Demo không gửi email cho khách.'),'Lưu báo giá',f=>{
 if(f.file&&!/^https:\/\//i.test(f.file))return msg('Dùng liên kết HTTPS để lưu báo giá.')
 const v=1+o.quotes.filter(x=>x.code===f.code).length
 const item={...f,v,ngay:DAY,tong:+f.amount}
 o.quotes.push(item);if(f.tt==='Chấp nhận')acceptQuote(o,item)
 dealTrail(o,'Ghi nhận '+f.code+' · V'+v+' · '+f.tt)
 finishDeal(o,'Đã lưu báo giá','quotes')
 }))
}
function acceptQuote(o,q){
 o.quotes.forEach(x=>{if(x!==q&&x.tt==='Chấp nhận')x.tt='Thay thế'})
 q.tt='Chấp nhận';o.gt=q.tong
}
const dealGate=o=>isPartnership(o)?'':o.buoc==='S4'&&o.vuotkhung?'Trưởng phòng':o.buoc==='S5'?'Pháp chế':''
function checksDeal(o){
 const sent=o.quotes.filter(q=>['Đã gửi','Đang thương lượng','Chấp nhận','Thay thế'].includes(q.tt))
 const accepted=o.quotes.some(q=>q.tt==='Chấp nhận'),f=o.f
 const first=sent.map(q=>q.sent||q.ngay).sort()[0],hasLog=first&&dealLogs(o).some(l=>l.at.slice(0,10)>=first)
 const signed=dealPapers(o).find(x=>x.kind==='Hợp đồng'&&x.signed&&!x.closed)
 const self=(t,k,ok)=>({t,k,ok:!!(ok||f[k])}),fixed=(t,ok,action='',label='')=>({t,ok:!!ok,action,label})
 let checks=[]
 switch(o.buoc){
 case 'S1':checks=[self('Đã xác nhận người phụ trách theo vùng','sic'),self('Đã xác nhận đầy đủ nhu cầu và dịch vụ','nhucau')];break
 case 'S2':checks=[fixed('Có ít nhất một báo giá đã gửi khách',sent.length,'openQuotes','Xem báo giá')];break
 case 'S3':checks=[fixed('Có tương tác tư vấn sau khi gửi báo giá',hasLog||first&&first<DAY&&f.tuongtac>0,'log','Ghi tương tác'),fixed('Khách chấp nhận một phiên bản báo giá',accepted,'openQuotes','Xem báo giá')];break
 case 'S4':checks=[self('Đã gửi xác nhận đặt dịch vụ cho khách','confirm')];break
 case 'S5':checks=[fixed('Đã ghi nhận hợp đồng có chữ ký hai bên',signed,'paper','Ghi hợp đồng'),self('Đã nhận cọc hoặc thanh toán theo điều khoản','coc',signed?.payments?.some(x=>+x.paid>0))];break
 case 'S6':checks=[self('Đã hoàn thành dịch vụ và đối chiếu booking thực tế','checkout')];break
 case 'S7':checks=[self('Đã đối soát doanh thu với đơn vị thành viên','settled')];break
 }
 const file={S4:'Xác nhận đặt dịch vụ',S7:'Biên bản thanh lý'}[o.buoc]
 if(file)checks.push({t:file+' đính kèm',ok:!!o.files[o.buoc],file})
 const gate=dealGate(o)
 if(gate)checks.push(fixed('Có kết quả duyệt của '+gate,o.gateOK[o.buoc]||signed&&o.buoc==='S5',o.review?mgr?'review':'':'submit',o.review?'Xem xét':'Trình duyệt'))
 return checks
}
function moveDeal(o,to,note,file=''){
 const previous=o.buoc,t=stamp(),mins=o.entered?Math.max(0,Math.round((Date.parse(t)-Date.parse(o.entered))/60000)):null
 const time=mins===null?'':mins<60?mins+' phút':Math.floor(mins/60)+' giờ '+mins%60+' phút'
 const from=stageOf(previous).t
 if(to==='won'){o.closed=true;o.end=DAY}
 else {if(to==='SX')o.prevStep=previous;o.buoc=to;o.entered=t;if(to==='SX')o.end=DAY}
 o.review='';o.reviewNote='';o.returned=''
 const text=from+' → '+dealStageLabel(o)+(note?' · '+note:'')
 dealTrail(o,text,{time,file})
 if(previous==='S1'&&to==='S2'||previous==='S2'&&to==='S3'){
  dealTasks(o).filter(t=>t.source&&t.title.startsWith('SLA')&&!t.done).forEach(t=>{t.note=(t.note||'')+' · Đã chuyển bước, cần ghi kết quả.'})
 }
 if(to==='S7'&&!dealTasks(o).some(x=>x.settle))dealPartner(o).tasks.push({title:'Lập biên bản thanh lý · '+o.ten,due:'2026-12-22T17:00',opp:o.id,settle:true,origin:'Cảnh báo',owner:o.pt})
 
 dealFilters.stage='';finishDeal(o,dealOpen(o)?'Đã chuyển sang '+dealStageLabel(o):'Đã đóng '+o.id)
}
function advanceDeal(o){
 if(isPartnership(o))return partnershipAdvance(o);
 const i=stIdx(o.buoc),to=i===6?'won':dealStages[i+1].m,st=stageOf(o.buoc)
 const need=checksDeal(o)
 const body=dealHeader(o)+`<div class="wide"><h3>${st.t}</h3><p class="small dim">Tiếp theo · ${to==='won'?'Hoàn tất':stageOf(to).t}</p></div>`+
 need.map(g=>`<div class="op-gate wide ${g.ok?'met':''}">${g.ok?I('CircleCheck')+'<span>'+esc(g.t)+'</span>':g.file?field(g.file+' · Link tài liệu','file','','url',false,true,'placeholder="https://drive.google.com/…"'):g.k?checkField(g.t,g.k):I('CircleDashed')+'<span>'+esc(g.t)+'</span>'+(g.action?btn(g.label,'opp:'+g.action+':'+o.id,'','link'):'')}</div>`).join('')+
 (o.review?help('Đang chờ '+esc(o.review)+' duyệt. Có thể đổi vai Quản lý để mô phỏng quyết định.'):'')+(o.returned?help('Cần bổ sung · '+esc(o.returned)):'')+
 field('Ghi chú chuyển bước','memo','','textarea',false,true)
 dealNested(o,'overview',()=>drawer('Cập nhật tiến trình',body,to==='won'?'Hoàn tất':'Chuyển bước',f=>{
 if(f.file&&!/^https:\/\//i.test(f.file))return msg('Vui lòng dùng link HTTPS.')
 const missing=need.filter(g=>!g.ok&&!(g.k&&f[g.k])&&!(g.file&&f.file))
 if(missing.length)return msg('<b>Chưa thể chuyển bước</b><br>'+missing.map(g=>'• '+esc(g.t)).join('<br>'))
 need.forEach(g=>{if(g.k&&f[g.k])o.f[g.k]=1})
 if(f.file)o.files[o.buoc]=f.file
 moveDeal(o,to,f.memo,f.file)
 },btn('Dừng theo đuổi','opp:stop:'+o.id,'','btn op-danger')))
}
function stopDeal(o){
 if(o.review)return toast('Hãy xử lý yêu cầu đang chờ duyệt trước.');
 dealNested(o,'overview',()=>drawer('Dừng theo đuổi',dealHeader(o)+field('Lý do dừng','lydo','',[['','Chọn lý do'],...stopReasons()],true,true)+field('Bài học rút ra','baihoc','','textarea',false,true)+help('Cơ hội chuyển sang Không thành công. Có thể mở lại bằng Đổi trạng thái.'),'Xác nhận dừng',f=>{o.lydo=f.lydo;o.baihoc=f.baihoc;moveDeal(o,'SX',f.lydo+' · '+f.baihoc)}))
}
function backDeal(o,dest){
 if(o.review)return toast('Hãy xử lý yêu cầu đang chờ duyệt trước.');
 const stages=stagesFor(o),i=stepIndex(o);if(i<=0)return
 dealNested(o,'overview',()=>drawer('Lùi bước',dealHeader(o)+field('Quay lại bước','dest',dest||stages[i-1].m,stages.slice(0,i).map(s=>[s.m,s.t]),true,true)+field('Lý do lùi bước','note','','textarea',true,true)+help('Thời gian và lịch sử các bước trước vẫn được giữ lại.'),'Xác nhận lùi',f=>{
 if(stages.findIndex(s=>s.m===f.dest)<0||stages.findIndex(s=>s.m===f.dest)>=i)return msg('Chọn một bước trước bước hiện tại.')
 if(!isPartnership(o))for(const k of ['S4','S5'])if(stIdx(f.dest)<=stIdx(k))delete o.gateOK[k]
 moveDeal(o,f.dest,'Lùi bước · '+f.note)
 }))
}
function dealRequest(o,review){
 const gate=dealGate(o);if(!gate||review&&(!mgr||!o.review))return;if(isPartnership(o)&&!review)return partnershipAdvance(o)
 const fields=review?help(esc(o.reviewNote))+
 field('Kết quả','result','Đồng ý',['Đồng ý','Trả lại bổ sung','Từ chối'],true,true)+field('Lý do dừng nếu từ chối','reason','',[['','Chọn lý do'],...stopReasons()],false,true)+field('Ý kiến xử lý','note','','textarea',false,true)+field('Minh chứng quyết định','file','','url',false,true)+help('Vai Quản lý mô phỏng kết quả của '+gate+'. Không gửi yêu cầu ra ngoài CRM.'):field('Nội dung đề nghị','note','','textarea',true,true)+help('Yêu cầu sẽ hiển thị trong mục Chờ phê duyệt ở vai Quản lý.')
 dealNested(o,'overview',()=>drawer(review?'Xem xét yêu cầu':'Trình '+gate+' duyệt',dealHeader(o)+fields,review?'Lưu kết quả':'Gửi yêu cầu',f=>{
 if(review){
 if(f.result==='Trả lại bổ sung'&&!f.note)return msg('Ghi rõ phần cần bổ sung.');if(f.result==='Từ chối'&&!stopReasons().includes(f.reason))return msg('Chọn lý do dừng từ danh mục.');
 if(f.file&&!/^https:\/\//i.test(f.file))return msg('Cần link HTTPS.')
 recordDecision(o,f.result,f.note,f.reason);if(f.result==='Từ chối'){o.lydo=f.reason;o.baihoc=f.note;return moveDeal(o,'SX','Từ chối · '+f.reason)}
 o.gateOK[o.buoc]=f.result==='Đồng ý';o.returned=f.result==='Trả lại bổ sung'?f.note:'';o.review='';if(isPartnership(o)&&f.result==='Đồng ý')return moveDeal(o,'H8','Đã phê duyệt',f.file)
 dealTrail(o,gate+' · '+f.result+' · '+f.note,{file:f.file})
 }else{submitReview(o,gate,f.note)}
 finishDeal(o,review?'Đã lưu kết quả':'Đã chuyển yêu cầu duyệt')
 }))
}
function dealReviews(){
 const rows=visibleDeals().filter(o=>o.review),past=visibleDeals().filter(o=>o.approvals?.some(a=>a.status!=='Chờ duyệt'))
 return `<section class="card pad">${head('Yêu cầu từ cơ hội '+cnt(rows.length))}${rows.map(o=>`<div class="between simpleline wrap"><div class="grow">${dealLink(o)}<p class="small dim">${o.id} · ${esc(o.review)} · ${esc(o.reviewNote)} · Chờ ${waitingTime(o.reviewAt)}</p></div>${btn('Xem xét','opp:review:'+o.id,'ClipboardCheck')}</div>`).join('')||empty('Không có cơ hội chờ duyệt.')}</section><section class="card pad">${head('Lịch sử quyết định')}${past.map(o=>'<div class="simpleline">'+dealLink(o)+reviewHistory(o)+'</div>').join('')||empty('Chưa có quyết định.')}</section>`
}
function dealAction(s){
 const [,k,a,b]=s.split(':'),o=byDeal(a),p=o&&dealPartner(o)
 if(k==='flow'){dealFilters.flow=a;dealFilters.stage=dealFilters.kind=dealFilters.state='';return render()}
 if(k==='new')return dealForm(a!==undefined?get(a):null)
 if(k==='view'){dealFilters.view=a;dealFilters.stage='';return render()}
 if(k==='clear'){dealFilters.q=dealFilters.kind=dealFilters.state=dealFilters.who=dealFilters.stage='';return render()}
 if(k==='stage'){
 if(dealFilters.view==='board'&&a&&$('.op-col[data-stage="'+a+'"]'))return $('.op-col[data-stage="'+a+'"]').scrollIntoView({block:'nearest',inline:'start',behavior:'smooth'})
 dealFilters.stage=a&&dealFilters.stage!==a?a:'';return changeDeals()
 }
 if(k==='export')return csv('Sun_CRM_Co_hoi',[['Mã','Đối tác','Tên cơ hội','Loại','Dự án','Phụ trách','Giá trị (VND)','Bước','Trạng thái','Xác suất (%)','Dự báo (VND)'],...dealList().map(x=>[x.id,dealPartner(x).name,x.ten,x.mode,x.proj,x.pt,x.gt,dealStageLabel(x),dealStatus(x),stageOf(x.buoc).prob,dealSum([x],true)].map(v=>typeof v==='string'&&/^[=+@-]/.test(v)?"'"+v:v))])
 if(!o)return toast('Cơ hội nằm ngoài phạm vi phụ trách hoặc đang chờ duyệt hồ sơ.')
 if(k==='open'||k==='openQuotes')return showDeal(o,k==='openQuotes'?'quotes':b)
 if(k==='renew')return dealNested(o,'overview',()=>dealForm(p,null,o))
 if(k==='review'&&mgr&&o.review)return dealRequest(o,true)
 if(k==='work'&&canWork(p))return dealNested(o,'tasks',()=>workForm(p,b==null?undefined:+b,o.id))
 if(k==='state')return canState(o)?dealStateForm(o):toast(o.closed?'Cơ hội đã hoàn tất, không đổi trạng thái.':'Hồ sơ đối tác '+p.name+' đang '+p.status.toLowerCase()+', chưa đổi được trạng thái cơ hội.')
 if(!canDeal(o))return toast(dealOpen(o)?'Hồ sơ đối tác '+p.name+' đang '+p.status.toLowerCase()+', chưa chuyển được bước.':'Cơ hội đã đóng.')
 switch(k){
 case 'goto':{const st=stagesFor(o),d=st.findIndex(x=>x.m===b)-stepIndex(o);return d<0?backDeal(o,b):d<=1?advanceDeal(o):toast('Cần qua bước '+st[stepIndex(o)+1].t+' trước.')}
 case 'attach':return attachPaper(o)
 case 'edit':return dealNested(o,'overview',()=>dealForm(p,o))
 case 'log':return dealNested(o,'logs',()=>logForm(1,p,o.id))
 case 'paper':return dealNested(o,'docs',()=>contractForm(p,undefined,o.id))
 case 'quote':return quoteForm(o)
 case 'sent':case 'accept':{
 const q=o.quotes[+b];if(!q)return
 if(k==='sent'){q.tt='Đã gửi';q.sent=DAY}else acceptQuote(o,q)
 dealTrail(o,q.code+' · V'+q.v+' · '+q.tt)
 return finishDeal(o,'Đã ghi nhận trạng thái báo giá','quotes')
 }
 case 'submit':return dealRequest(o,false)
 case 'review':return dealRequest(o,true)
 case 'step':return advanceDeal(o)
 case 'stop':return stopDeal(o)
 case 'back':return backDeal(o)
 }
}

