'use strict';
const partnershipStages=[
 ['Nhận diện cơ hội','Hồ sơ có người phụ trách đang làm việc và nhóm ngành'],
 ['Tiếp cận','Ít nhất 1 đầu mối và 1 lần trao đổi được ghi nhận'],
 ['Đánh giá sơ bộ','Đủ 5 nhóm phù hợp, 4 chỉ số, điểm tổng hợp và NDA đã ký'],
 ['Trao đổi chuyên sâu','Gắn dự án hoặc điểm đến, chốt loại hình hợp tác dự kiến'],
 ['Đề xuất mô hình kinh doanh','Đề xuất hợp tác, tỷ lệ phân chia, vai trò trách nhiệm'],
 ['Đàm phán điều khoản','Có điều khoản chính hoặc term sheet đã trao đổi'],
 ['Trình phê duyệt','Đủ danh mục hồ sơ tương ứng loại phê duyệt'],
 ['Ký kết','Văn kiện ký số hóa, ngày hiệu lực, hết hạn và link bản gốc'],
 ['Triển khai','Kế hoạch có mốc và đơn vị chủ trì tiếp nhận'],
 ['Vận hành và quản trị','Biên bản bàn giao cho đơn vị khai thác']
].map(([t,q],i)=>({m:'H'+(i+1),t,q,prob:[10,20,30,40,50,65,80,90,100,100][i],color:['#2773e8','#3867ce','#6555d3','#8051ba','#ad6a13','#ad7c15','#bd7625','#008e84','#14865e','#04734a'][i],sla:''}));
const isPartnership=o=>o.flow==='partner';
const stagesFor=o=>isPartnership(o)?[...partnershipStages,dealStages.at(-1)]:dealStages;
const listStages=()=>dealFilters.flow==='partner'?[...partnershipStages,dealStages.at(-1)]:dealStages;
const stepIndex=o=>stagesFor(o).findIndex(x=>x.m===o.buoc);
const stopReasons=()=>[...original.CAT.lydodung,'Không được phê duyệt','Không phù hợp định hướng','Khác'];
const scoreLabels=['Phù hợp chiến lược','Phù hợp thị trường','Phù hợp sản phẩm','Phù hợp năng lực','Phù hợp hợp tác','Doanh thu tiềm năng','Biên lợi nhuận','Khả năng thanh toán','Tăng trưởng'];
const approvalDocs={'Hợp tác mới':['Hồ sơ đối tác','Đánh giá và NDA','Đề xuất mô hình kinh doanh','Term sheet / điều khoản'],'Tái ký':['Văn kiện gốc','Kết quả hợp tác','Điều khoản tái ký'],'Mở rộng':['Phạm vi hiện tại','Đề xuất mở rộng','Dự toán và điều khoản']};
const totalScore=s=>Array.isArray(s)&&s.length===9&&s.every(x=>Number.isInteger(+x)&&+x>=1&&+x<=5)?(s.reduce((n,x)=>n+Number(x),0)/9).toFixed(2):'';
function partnershipFields(o){
 const p=dealPartner(o),h=o.h||{},getF=(k,label,type='text',val=h[k]||'',req=true)=>field(label,k,val,type,req,true);
 switch(o.buoc){
 case 'H1':return help((activeOwner(p)?'✓ ':'✗ ')+'Người phụ trách đang làm việc · '+esc(p.owner||'Chưa có')+'<br>'+(p.industry?'✓ ':'✗ ')+'Nhóm ngành · '+esc(p.industry||'Chưa có'))+link('Mở hồ sơ','nav:partner/'+p.id+'/info');
 case 'H2':return getF('contact','Đầu mối liên hệ',[['','Chọn đầu mối'],...p.contacts.map(c=>c.name)],h.contact||'')+getF('exchange','Nội dung đã trao đổi','textarea')+help('Khi chuyển bước, lần trao đổi được ghi vào hồ sơ và cơ hội.');
 case 'H3':return help('Thang điểm mẫu 1–5 · Trung bình đều 9 tiêu chí. Danh mục và trọng số sẽ chốt khi triển khai.')+scoreLabels.map((label,i)=>((i===0||i===5)?'<h3 class="subheading">'+(i===0?'5 nhóm phù hợp':'4 chỉ số')+'</h3>':'')+getF('score'+i,label,[['','Chọn điểm'],1,2,3,4,5],h.scores?.[i]||'')).join('')+'<div class="wide help">Điểm tổng hợp <b id="hsTotal">'+esc(totalScore(h.scores)||'Chưa đủ điểm')+'</b></div>'+getF('nda','Mã hoặc link NDA đã ký')+checkField('NDA đã được ký bởi các bên','ndaSigned',h.ndaSigned);
 case 'H4':return getF('project','Dự án hoặc điểm đến','text',h.project||o.proj)+getF('model','Loại hình hợp tác dự kiến');
 case 'H5':return getF('offer','Đề xuất hợp tác','textarea')+getF('model','Loại hình hợp tác')+getF('ratio','Cấu trúc tỷ lệ phân chia')+getF('duties','Vai trò và trách nhiệm các bên','textarea');
 case 'H6':return getF('terms','Điều khoản chính hoặc term sheet đã trao đổi','textarea');
 case 'H7':{
 const mode=h.approvalType||o.mode==='Mới'&&'Hợp tác mới'||o.mode;
 return (o.returned?help('Trả lại bổ sung · '+esc(o.returned))+getF('supplement','Nội dung đã bổ sung','textarea'):'')+getF('approvalType','Loại phê duyệt',Object.keys(approvalDocs),mode)+getF('approvalLevel','Cấp phê duyệt',['Giám đốc Ban Kinh doanh','Trưởng phòng kinh doanh','Ban Tổng giám đốc'],h.approvalLevel||'Giám đốc Ban Kinh doanh')+'<h3 class="subheading">Danh mục hồ sơ (mẫu)</h3><div class="wide col" id="hDocs">'+checklist(mode,h.docs)+'</div>'+getF('proof','Mã hoặc liên kết hồ sơ trình','textarea');
 }
 case 'H8':return getF('doc','Số văn kiện đã ký')+getF('from','Ngày hiệu lực','date')+getF('to','Ngày hết hạn','date')+getF('url','Liên kết bản gốc đã số hóa','url')+checkField('Văn kiện đã ký và đã số hóa','digitized',h.digitized);
 case 'H9':return getF('plan','Kế hoạch và mốc triển khai','textarea')+getF('date','Ngày triển khai','date')+getF('unit','Đơn vị chủ trì tiếp nhận')+checkField('Đơn vị đã tiếp nhận','received',h.received);
 case 'H10':return getF('team','Đơn vị khai thác','text',h.team||h.unit)+getF('delivery','Mã hoặc link biên bản bàn giao')+checkField('Đã bàn giao cho đơn vị khai thác','handed',h.handed);
 default:return '';
 }
}
function checklist(mode,selected=[]){return (approvalDocs[mode]||[]).map((t,i)=>checkField(t,'doc'+i,selected.includes(t))).join('')}
function partnershipMissing(o,h){
 const p=dealPartner(o),need=[];
 const require=(x,t)=>{if(!x)need.push(t)};
 switch(o.buoc){
 case 'H1':require(activeOwner(p),'Người phụ trách đang làm việc');require(p.industry,'Nhóm ngành');break;
 case 'H2':require(p.contacts.some(c=>c.name===h.contact),'Ít nhất 1 đầu mối hợp lệ');require(h.exchange,'Nội dung trao đổi');break;
 case 'H3':require(totalScore(h.scores),'Đủ điểm 5 nhóm và 4 chỉ số');require(h.nda&&h.ndaSigned,'NDA đã ký');break;
 case 'H4':require(h.project,'Dự án hoặc điểm đến');require(h.model,'Loại hợp tác');break;
 case 'H5':require(h.offer,'Đề xuất');require(h.model,'Loại hợp tác');require(h.ratio,'Tỷ lệ phân chia');require(h.duties,'Vai trò và trách nhiệm');break;
 case 'H6':require(h.terms,'Điều khoản / term sheet đã trao đổi');break;
 case 'H7':require(approvalDocs[h.approvalType],'Loại phê duyệt');require(h.proof,'Bộ hồ sơ trình');require(h.approvalLevel,'Cấp phê duyệt');for(const t of approvalDocs[h.approvalType]||[])require(h.docs?.includes(t),t);if(o.returned)require(h.supplement,'Nội dung bổ sung');break;
 case 'H8':require(h.doc&&h.digitized,'Văn kiện ký đã số hóa');require(h.from&&h.to&&h.to>=h.from,'Ngày hiệu lực / hết hạn hợp lệ');require(/^https:\/\/[^\s/]+/.test(h.url||''),'Liên kết HTTPS bản gốc');break;
 case 'H9':require(h.plan&&h.date,'Kế hoạch có mốc');require(h.unit&&h.received,'Đơn vị chủ trì đã tiếp nhận');break;
 case 'H10':require(h.team&&h.delivery&&h.handed,'Biên bản bàn giao cho đơn vị khai thác');break;
 }
 return need;
}
function partnershipAdvance(o){
 if(!canDeal(o))return;
 if(o.review)return mgr?dealRequest(o,true):toast('Yêu cầu đang chờ '+o.review+' duyệt');
 const current=o.buoc,index=stepIndex(o),next=partnershipStages[index+1]?.m||'won';
 let content=dealHeader(o)+help(esc(stageOf(current).q))+partnershipFields(o)+field('Ghi chú chuyển bước','memo','','textarea',false,true);
 dealNested(o,'overview',()=>drawer(stageOf(current).t,content,current==='H7'?'Trình phê duyệt':next==='won'?'Hoàn tất bàn giao':'Chuyển bước',f=>{
 if(current!==o.buoc||!canDeal(o)||o.review)return msg('Trạng thái đã thay đổi. Mở lại cơ hội.');
 const h={...o.h,...f};
 if(current==='H3'){h.scores=scoreLabels.map((_,j)=>Number(f['score'+j]||0));h.total=totalScore(h.scores);h.ndaSigned=!!f.ndaSigned}
 if(current==='H7')h.docs=(approvalDocs[h.approvalType]||[]).filter((_,i)=>f['doc'+i]);
 if(current==='H8')h.digitized=!!f.digitized;
 if(current==='H9')h.received=!!f.received;
 if(current==='H10')h.handed=!!f.handed;
 const missing=partnershipMissing(o,h);if(missing.length)return msg('<b>Chưa đủ điều kiện</b><br>'+missing.map(esc).join('<br>'));
 o.h=h;
 if(current==='H2'){const p=dealPartner(o);p.logs.unshift({opp:o.id,title:'Trao đổi · '+h.contact,body:h.exchange,kind:1,by:actor(),contact:h.contact,at:stamp()});p.lastExchange=stamp()}
 if(current==='H4')o.proj=h.project;
 if(current==='H7'){submitReview(o,h.approvalLevel,h.proof);return finishDeal(o,'Đã trình phê duyệt')}
 if(current==='H8'){
  const p=dealPartner(o),c=p.contracts.find(c=>c.no===h.doc);
  if(c&&c.opp!==o.id)return msg('Số văn kiện đã liên kết hồ sơ khác.');
  if(!c){p.contracts.push({title:o.ten,no:h.doc,kind:'Hợp đồng',signed:DAY,start:h.from,end:h.to,file:h.url,opp:o.id,payments:[]});p.tasks.push({title:'Theo dõi hiệu lực · '+h.doc,origin:'Văn kiện',due:h.from+'T17:00',opp:o.id,owner:p.owner})}
  o.files.H8=h.url;
 }
 moveDeal(o,next,f.memo);
 },btn('Dừng theo đuổi','opp:stop:'+o.id,'','btn op-danger')));
 if(current==='H7')$('[name=approvalType]').onchange=e=>$('#hDocs').innerHTML=checklist(e.target.value);
 if(current==='H3')for(let j=0;j<9;j++)$('[name=score'+j+']').onchange=()=>$('#hsTotal').textContent=totalScore(scoreLabels.map((_,i)=>Number($('[name=score'+i+']').value)))||'Chưa đủ điểm';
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
