'use strict';
/* Pipeline cơ hội hợp tác SEC – theo tài liệu "Điều kiện chuyển bước" (12/2026).
   Gộp bước 3–6 cũ thành Đàm phán hợp tác. Trình phê duyệt làm ngoài CRM.
   Ký kết, Vận hành tự chuyển theo thông tin hợp đồng; Triển khai tự chuyển khi đủ kế hoạch. */
const SALE_FLOW_ON=false; // luồng Báo giá đoàn / FIT (SHE) – ẩn ở demo SEC
const partnershipStages=[
 ['Nhận diện cơ hội','Hồ sơ có người phụ trách đang làm việc và nhóm ngành','Mặc định bắt đầu'],
 ['Tiếp cận','Tối thiểu 1 đầu mối liên hệ và 1 lần trao đổi được ghi nhận','Thủ công'],
 ['Đàm phán hợp tác','Gắn dự án hoặc điểm đến, loại hình hợp tác, đề xuất hợp tác (tỷ lệ góp vốn, tỷ lệ chia doanh thu, vai trò trách nhiệm) và bộ điều khoản chính / term sheet đã trao đổi','Thủ công'],
 ['Trình phê duyệt','Phê duyệt thực hiện ở hệ thống khác, CRM không kiểm tra điều kiện','Thủ công'],
 ['Ký kết','Văn kiện đã ký được số hóa, có ngày hiệu lực, ngày hết hạn và liên kết bản gốc','Tự động theo hợp đồng'],
 ['Triển khai','Kế hoạch triển khai có ngày kick-off, ngày dự kiến mở cửa, đơn vị chủ trì tiếp nhận, người và bộ phận phụ trách','Tự động khi đủ kế hoạch'],
 ['Vận hành và quản trị','Biên bản bàn giao, đơn vị tiếp nhận và người tiếp nhận chính (Sale nhập ở hợp đồng)','Tự động theo hợp đồng']
].map(([t,q,how],i)=>({m:'H'+(i+1),t,q,how,prob:[10,25,50,70,90,100,100][i],color:['#2773e8','#3867ce','#6555d3','#bd7625','#008e84','#14865e','#04734a'][i],sla:''}));
const isPartnership=o=>o.flow==='partner';
const stagesFor=o=>isPartnership(o)?[...partnershipStages,dealStages.at(-1)]:dealStages;
const listStages=()=>dealFilters.flow==='partner'?[...partnershipStages,dealStages.at(-1)]:dealStages;
const stepIndex=o=>stagesFor(o).findIndex(x=>x.m===o.buoc);
// giữ lại cho dữ liệu mẫu cũ (không dùng trong luồng 7 bước)
const scoreLabels=['Phù hợp chiến lược','Phù hợp thị trường','Phù hợp sản phẩm','Phù hợp năng lực','Phù hợp hợp tác','Doanh thu tiềm năng','Biên lợi nhuận','Khả năng thanh toán','Tăng trưởng'];
const approvalDocs={'Hợp tác mới':['Hồ sơ đối tác','Đánh giá và NDA','Đề xuất mô hình kinh doanh','Term sheet / điều khoản'],'Tái ký':['Văn kiện gốc','Kết quả hợp tác','Điều khoản tái ký'],'Mở rộng':['Phạm vi hiện tại','Đề xuất mở rộng','Dự toán và điều khoản']};
const stopReasons=()=>[...original.CAT.lydodung,'Không được phê duyệt','Không phù hợp định hướng','Khác'];
/* ---- trạng thái cơ hội (chuyển tay; Ngủ đông tự động khi ≥ 2 tháng không cập nhật) ---- */
const DEAL_STATES=['Đang hoạt động','Tạm dừng','Thành công – đã ký','Không thành công','Ngủ đông'];
const DEAL_MANUAL=DEAL_STATES.slice(0,4),FREEZE_DAYS=60;
const dealLastUpdate=o=>[...o.history.map(h=>h.at),...dealLogs(o).map(l=>l.at),o.entered,o.ngay].filter(Boolean).sort().at(-1)||DAY;
function secDealStatus(o){
 if(o.buoc==='SX')return 'Không thành công';
 const s=o.state||(o.closed?'Thành công – đã ký':'Đang hoạt động');
 if(s==='Đang hoạt động'&&dealOpen(o)&&flowDays(dealLastUpdate(o))>=FREEZE_DAYS)return 'Ngủ đông';
 return s;
}
function dealStateForm(o){
 const stopped=o.buoc==='SX',lost=DEAL_MANUAL[3],now=stopped?lost:DEAL_MANUAL.includes(o.state)?o.state:DEAL_MANUAL[0];
 dealNested(o,'overview',()=>drawer(stopped?'Mở lại cơ hội':'Đổi trạng thái cơ hội',dealHeader(o)+field('Trạng thái','state',stopped?DEAL_MANUAL[0]:now,stopped?DEAL_MANUAL.slice(0,2):DEAL_MANUAL,true,true)+'<div class="wide" id="lostBox" hidden>'+field('Lý do không thành công','lydo','',[['','Chọn lý do'],...stopReasons()],false,true)+'</div>'+field('Ghi chú','note','','textarea',false,true)+help(stopped?'Cơ hội quay lại bước '+esc(stageOf(o.prevStep||'H1').t)+'.':'Không thành công sẽ đóng cơ hội, có thể mở lại sau. "Ngủ đông" do hệ thống tự gắn khi từ 2 tháng trở lên không có cập nhật.'),'Lưu trạng thái',f=>{
  if(f.state===lost){if(!f.lydo)return msg('Chọn lý do không thành công.');o.state='';o.lydo=f.lydo;o.baihoc=f.note;return moveDeal(o,'SX',f.lydo+(f.note?' · '+f.note:''))}
  o.state=f.state;
  if(stopped){o.lydo=o.baihoc=o.end='';dealTrail(o,'Mở lại cơ hội');return moveDeal(o,o.prevStep||'H1','Trạng thái '+f.state+(f.note?' · '+f.note:''))}
  dealTrail(o,'Trạng thái → '+f.state+(f.note?' · '+f.note:''));finishDeal(o,'Đã đổi trạng thái: '+f.state)
 }));
 const s=$('.drawer [name=state]');s.onchange=()=>$('#lostBox').hidden=s.value!==lost;
}
/* ---- gắn hợp đồng đã có trên hồ sơ vào cơ hội ---- */
const freePapers=o=>dealPartner(o).contracts.filter(c=>!c.opp&&!c.closed&&!c.renewed&&c.kind==='Hợp đồng'&&ctSigned(c));
function attachPaper(o){
 const p=dealPartner(o),list=freePapers(o);if(!list.length)return toast('Đối tác chưa có hợp đồng đã ký nào để gắn.');
 dealNested(o,'overview',()=>drawer('Gắn hợp đồng có sẵn',dealHeader(o)+field('Hợp đồng đã ký','no',list[0].no,list.map(c=>[c.no,c.no+' · '+date(c.start)+' – '+date(c.end)]),true,true)+field('Liên kết bản gốc đã số hóa','file',list[0].file||'','url',true,true,'placeholder="https://drive.google.com/…"'),'Gắn hợp đồng',f=>{
  if(!/^https:\/\/[^\s/]+/.test(f.file))return msg('Cần liên kết HTTPS tới bản gốc.');
  const c=list.find(x=>x.no===f.no);c.opp=o.id;c.file=f.file;c.signed||=c.start;dealTrail(o,'Gắn hợp đồng '+c.no,{file:f.file});
  const moved=syncDealAuto(o);finishDeal(o,moved?'Đã gắn '+c.no+' · cơ hội chuyển sang '+dealStageLabel(o):'Đã gắn '+c.no)
 }));
 const s=$('.drawer [name=no]');s.onchange=()=>$('.drawer [name=file]').value=list.find(c=>c.no===s.value).file||''
}
/* ---- điều kiện từng bước ---- */
const signedPaper=o=>dealPapers(o).find(c=>c.kind==='Hợp đồng'&&c.signed&&c.start&&c.end&&c.end>=c.start&&/^https:\/\/[^\s/]+/.test(c.file||'')&&!c.closed);
const handoverPaper=o=>dealPapers(o).find(c=>c.handover?.record&&c.handover?.unit&&c.handover?.receiver);
function partnershipChecks(o,h=o.h||{}){
 const p=dealPartner(o),c=(t,ok)=>({t,ok:!!ok});
 switch(o.buoc){
 case 'H1':return [c('Hồ sơ có người phụ trách đang làm việc',activeOwner(p)),c('Hồ sơ có nhóm ngành',p.industry)];
 case 'H2':return [c('Tối thiểu 1 đầu mối liên hệ',p.contacts.length),c('Tối thiểu 1 lần trao đổi được ghi nhận',dealLogs(o).length||h.exchange)];
 case 'H3':return [c('Gắn dự án hoặc điểm đến',h.project),c('Loại hình hợp tác',h.model),c('Đề xuất hợp tác',h.offer),c('Tỷ lệ góp vốn',h.capital),c('Tỷ lệ chia doanh thu',h.revenue),c('Vai trò, trách nhiệm của mỗi bên',h.duties),c('Bộ điều khoản chính / term sheet (thương mại và pháp lý)',h.terms)];
 case 'H4':return [c('Phê duyệt ở hệ thống khác · không kiểm tra trên CRM',true)];
 case 'H5':{const x=signedPaper(o);return [c('Văn kiện đã ký, gắn với cơ hội'+(x?' · '+x.no:''),x),c('Có ngày hiệu lực và ngày hết hạn',x),c('Có liên kết bản gốc đã số hóa',x)]}
 case 'H6':return [c('Ngày kick-off',h.kickoff),c('Ngày dự kiến mở cửa',h.openDate),c('Đơn vị chủ trì tiếp nhận',h.unit),c('Người phụ trách triển khai',h.implOwner),c('Bộ phận phụ trách triển khai',h.implDept)];
 case 'H7':{const x=handoverPaper(o);return [c('Biên bản bàn giao (nhập ở hợp đồng)',x),c('Thông tin đơn vị tiếp nhận',x),c('Người tiếp nhận chính',x)]}
 default:return [];
 }
}
function partnershipFields(o){
 const p=dealPartner(o),h=o.h||{},getF=(k,label,type='text',val=h[k]||'',req=true,extra='')=>field(label,k,val,type,req,true,extra);
 switch(o.buoc){
 case 'H1':return help((activeOwner(p)?'✓ ':'✗ ')+'Người phụ trách đang làm việc · '+esc(p.owner||'Chưa có')+'<br>'+(p.industry?'✓ ':'✗ ')+'Nhóm ngành · '+esc(p.industry||'Chưa có'))+link('Mở hồ sơ','nav:partner/'+p.id+'/info');
 case 'H2':return (p.contacts.length?getF('contact','Đầu mối liên hệ',[['','Chọn đầu mối'],...p.contacts.map(c=>c.name)],h.contact||p.contacts[0].name,false):help('Hồ sơ chưa có đầu mối liên hệ. Thêm đầu mối trên hồ sơ trước.'))+getF('exchange','Nội dung trao đổi',dealLogs(o).length?'textarea':'textarea','',!dealLogs(o).length)+help(dealLogs(o).length?'Đã có '+dealLogs(o).length+' lần trao đổi gắn cơ hội. Có thể ghi thêm.':'Lần trao đổi sẽ được ghi vào nhật ký của hồ sơ và cơ hội.');
 case 'H3':return '<h3 class="subheading wide">Dự án và loại hình</h3>'+getF('project','Dự án hoặc điểm đến','text',h.project||o.proj)+getF('model','Loại hình hợp tác','text',h.model||'',true,'placeholder="Ví dụ, phân phối vé qua API"')+
  '<h3 class="subheading wide">Đề xuất hợp tác</h3>'+getF('offer','Nội dung đề xuất hợp tác','textarea')+field('Tỷ lệ góp vốn','capital',h.capital||'','text',true,false,'placeholder="Ví dụ, Sun 60% · Đối tác 40% hoặc Không góp vốn"')+field('Tỷ lệ chia doanh thu','revenue',h.revenue||'','text',true,false,'placeholder="Ví dụ, Sun 85% · Đối tác 15%"')+getF('duties','Vai trò, trách nhiệm của mỗi bên','textarea')+
  '<h3 class="subheading wide">Điều khoản</h3>'+getF('terms','Bộ điều khoản chính / term sheet đã trao đổi (thương mại và pháp lý)','textarea')+getF('termsLink','Link term sheet','url',h.termsLink||'',false,'placeholder="https://"');
 case 'H4':return help('Hồ sơ trình phê duyệt thực hiện trên hệ thống khác. CRM không có dữ liệu nên không kiểm tra điều kiện ở bước này.')+getF('approvalNote','Ghi chú kết quả phê duyệt (nếu có)','textarea','',false);
 case 'H5':{const x=signedPaper(o);return x?help('✓ Đã có văn kiện '+esc(x.no)+' · hiệu lực '+date(x.start)+' – '+date(x.end)+'. Cơ hội tự chuyển sang Triển khai.'):help('Bước này tự chuyển khi Sale ghi nhận hợp đồng gắn cơ hội. Nhập thông tin hợp đồng dưới đây'+(freePapers(o).length?' hoặc gắn hợp đồng đã có trên hồ sơ.':'.'))+(freePapers(o).length?'<div class="wide">'+btn('Gắn hợp đồng có sẵn','opp:attach:'+o.id,'Link2','btn compact')+'</div>':'')+getF('doc','Số văn kiện đã ký')+field('Ngày ký','signed',DAY,'date',true,false,'max="'+DAY+'"')+field('Ngày hiệu lực','from','','date',true)+field('Ngày hết hạn','to','','date',true)+getF('url','Liên kết bản gốc đã số hóa','url','',true,'placeholder="https://drive.google.com/…"')+'<label class="field wide"><span>File hợp đồng đính kèm</span><input id="oppFile" type="file" accept=".pdf,.docx,.png,.jpg"></label>'}
 case 'H6':return getF('kickoff','Ngày kick-off','date')+getF('openDate','Ngày dự kiến mở cửa','date')+getF('unit','Đơn vị chủ trì tiếp nhận (triển khai dự án)')+getF('implOwner','Người phụ trách triển khai')+getF('implDept','Bộ phận phụ trách triển khai')+getF('plan','Ghi chú kế hoạch','textarea','',false)+help('Đủ thông tin kế hoạch thì cơ hội tự chuyển sang Vận hành và quản trị.');
 case 'H7':{const x=handoverPaper(o),c=dealPapers(o)[0];return x?help('✓ Biên bản '+esc(x.handover.record)+' · '+esc(x.handover.unit)+' · '+esc(x.handover.receiver)):help('Dữ liệu bàn giao do Sale nhập ở hợp đồng và tự điền sang cơ hội.')+(c?link('Ghi nhận bàn giao trên '+esc(c.no),'handover:'+p.id+':'+p.contracts.indexOf(c),'FileCheck2'):help('Cơ hội chưa gắn hợp đồng.')+(freePapers(o).length?btn('Gắn hợp đồng có sẵn','opp:attach:'+o.id,'Link2','btn compact'):''))}
 default:return '';
 }
}
function partnershipMissing(o,h){return partnershipChecks({...o,h},h).filter(x=>!x.ok).map(x=>x.t)}
function partnershipAdvance(o){
 if(!canDeal(o))return;
 const current=o.buoc,index=stepIndex(o),next=partnershipStages[index+1]?.m||'won',st=stageOf(current);
 const auto=['H5','H7'].includes(current)&&!partnershipMissing(o,o.h||{}).length;
 if(auto){syncDealAuto(o);return finishDeal(o,'Cơ hội đã tự chuyển bước theo hợp đồng')}
 const label=current==='H5'?'Lưu hợp đồng':current==='H6'?'Lưu kế hoạch':current==='H7'?'':'Chuyển bước';
 let content=dealHeader(o)+help('<b>Điều kiện thoát</b> · '+esc(st.q)+'<br><span class="tiny">Cách chuyển: '+esc(st.how)+'</span>')+partnershipFields(o)+(label?field('Ghi chú chuyển bước','memo','','textarea',false,true):'');
 dealNested(o,'overview',()=>drawer(st.t,content,label,f=>{
 if(current!==o.buoc||!canDeal(o))return msg('Trạng thái đã thay đổi. Mở lại cơ hội.');
 const h={...o.h,...f};delete h.memo;
 const missing=partnershipMissing(o,h);
 if(current==='H5'){
  if(!f.doc||!f.from||!f.to||f.to<f.from||!/^https:\/\/[^\s/]+/.test(f.url||''))return msg('<b>Chưa đủ thông tin hợp đồng</b><br>Số văn kiện, ngày hiệu lực ≤ ngày hết hạn, liên kết HTTPS bản gốc.');
  const p=dealPartner(o);if(p.contracts.some(c=>bare(c.no)===bare(f.doc)))return msg('Số văn kiện đã tồn tại. Dùng nút Gắn hợp đồng có sẵn.');
  const file=$('#oppFile')?.files?.[0];
  p.contracts.push({title:o.ten,no:f.doc,kind:'Hợp đồng',signed:f.signed,start:f.from,end:f.to,file:f.url,opp:o.id,payments:[],plan:[],fileName:file?.name||''});
  p.tasks.push({title:'Theo dõi hiệu lực · '+f.doc,origin:'Văn kiện',due:f.from+'T17:00',opp:o.id,owner:p.owner});
  o.files.H5=f.url;newLog(p,'Ghi nhận hợp đồng · '+f.doc,'Từ cơ hội '+o.id,5);
  syncDealAuto(o);return finishDeal(o,'Đã lưu hợp đồng · cơ hội tự chuyển sang Triển khai');
 }
 if(missing.length)return msg('<b>Chưa đủ điều kiện</b><br>'+missing.map(esc).join('<br>'));
 o.h=h;
 if(current==='H2'&&f.exchange){const p=dealPartner(o);p.logs.unshift({opp:o.id,title:'Trao đổi'+(h.contact?' · '+h.contact:''),body:f.exchange,kind:1,by:actor(),contact:h.contact,at:stamp()});p.lastExchange=stamp()}
 if(current==='H3')o.proj=h.project;
 moveDeal(o,next,(current==='H6'?'Tự động · đủ kế hoạch triển khai':'')+(f.memo?' · '+f.memo:''));
 },btn('Dừng theo đuổi','opp:stop:'+o.id,'','btn op-danger')));
}
/* ---- tự chuyển bước theo hợp đồng ---- */
function syncDealAuto(o){
 if(!isPartnership(o)||!dealOpen(o))return false;
 let moved=false;
 if(o.buoc==='H5'){const c=signedPaper(o);if(c){o.h={...o.h,doc:c.no,from:c.start,to:c.end,url:c.file};o.buoc='H6';o.entered=stamp();dealTrail(o,'Ký kết → Triển khai · Tự động theo hợp đồng '+c.no);moved=true}}
 if(o.buoc==='H7'){const c=handoverPaper(o);if(c){o.h={...o.h,delivery:c.handover.record,team:c.handover.unit,receiver:c.handover.receiver};o.closed=true;o.end=DAY;if(!o.state)o.state='Thành công – đã ký';dealTrail(o,'Vận hành và quản trị · Hoàn tất · Tự động theo biên bản bàn giao '+c.handover.record);moved=true}}
 return moved;
}
function syncAllDeals(){let ch=false;for(const o of db.opps||[])if(syncDealAuto(o))ch=true;return ch}
/* ---- chuyển dữ liệu cũ (10 bước) sang 7 bước ---- */
function migratePipelineV2(){
 if(db.oppV===2||!Array.isArray(db.opps))return false;
 const map={H1:'H1',H2:'H2',H3:'H3',H4:'H3',H5:'H3',H6:'H3',H7:'H4',H8:'H5',H9:'H6',H10:'H7'};
 for(const o of db.opps){
  if(o.flow!=='partner')continue;
  if(map[o.buoc])o.buoc=map[o.buoc];
  o.review='';o.reviewNote='';o.returned='';
  const h=o.h||(o.h={});if(h.ratio&&!h.revenue)h.revenue=h.ratio;if(h.date&&!h.kickoff)h.kickoff=h.date;
 }
 db.oppV=2;return true;
}
function submitReview(o,level,note){
 o.review=level;o.reviewNote=note;o.reviewAt=stamp();o.returned='';
 (o.approvals||=[]).unshift({id:'YC-'+o.id+'-'+(o.approvals.length+1),level,note,at:o.reviewAt,status:'Chờ duyệt'});
 dealTrail(o,'Trình '+level+' · '+note);
}
function recordDecision(o,status,note,reason){
 let a=o.approvals?.find(x=>x.status==='Chờ duyệt');
 if(!a){(o.approvals||=[]).unshift(a={id:'YC-'+o.id+'-'+(o.approvals.length+1),level:o.review,note:o.reviewNote,at:o.reviewAt||stamp()})}
 Object.assign(a,{status,decision:note,reason,decided:stamp(),by:actor()});
 if(status==='Trả lại bổ sung'){const p=dealPartner(o);p.tasks.push({title:'Bổ sung hồ sơ trình · '+o.id,origin:'Cảnh báo',note,opp:o.id,owner:o.pt||p.owner,due:new Date(Date.parse(flowNow())+86400000).toISOString().slice(0,16)})}
}
function reviewHistory(o){
 return (o.approvals||[]).map(a=>'<div class="op-item"><div class="between wrap"><b>'+esc(a.id)+'</b>'+tag(a.status,a.status==='Đồng ý'?'good':a.status==='Từ chối'?'bad':'warn')+'</div><div class="op-sub">'+esc(a.level)+' · '+date(a.at)+' '+clock(a.at)+' · '+waitingTime(a.at,a.decided||flowNow())+(a.decided?' (đã xử lý)':' đang chờ')+'</div><p>'+esc(a.decision||a.note)+(a.reason?' · '+esc(a.reason):'')+'</p></div>').join('')
}
