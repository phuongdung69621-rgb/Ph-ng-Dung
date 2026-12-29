'use strict'
/* SEC 12/2026: Đối tác, Phối hợp, Hợp đồng. Nạp sau app.js và lich.js. */

/* ---------- KHÓA TRƯỜNG HỢP ĐỒNG (theo cấu hình CRM khách gửi) ----------
   [khóa, nhãn, kiểu, bắt buộc, thuộc tính đang dùng trong demo nếu khác khóa]
   Ảnh cấu hình cắt đuôi 8 khóa: contract_duration_, signing_initial_signe, ticket_transaction_t, contract_signing_st,
   signinghub_contrac, correspondence_nu, effective_start_date, effective_end_date_. Đuôi dưới đây là tạm đặt, cần đối chiếu CRM. */
const ctTypes=['Hợp đồng nguyên tắc','Hợp đồng hợp tác','Hợp đồng dịch vụ','Phụ lục hợp đồng','Phụ lục công nợ','Biên bản ghi nhớ (MOU)']
const ctPartnerTypes=['Đối tác chiến lược','Lữ hành','OTA','API','Khách doanh nghiệp'],ctTickets=['Trực tiếp trên tài khoản','Qua API','Xuất vé tại quầy','Không giao dịch vé']
const signSt=['Chưa ký','Đang ký','Đã ký'],hubSt=['','Chưa gửi','Chờ đối tác ký','Chờ Sun ký','Hoàn tất','Từ chối']
const ctGroups={
 info:['Thông tin hợp đồng',[['contract_type','Phân loại hợp đồng',ctTypes,1],['name','Tên hợp đồng','text',0,'title'],['contract_code','Số hợp đồng/Phụ lục','text',0,'no'],['appendix_no','Số phụ lục HĐ'],['correspondence_number','Số công văn'],['account','Đối tác','ro'],['partner_short_name','Tên đối tác viết tắt'],['code_tax','Mã số thuế','ro'],['partner_type','Loại đối tác',{multi:ctPartnerTypes},1],['ticket_transaction_type','Hình thức giao dịch vé',{multi:ctTickets},1],['sale','Nhân viên','ro'],['extra_info','Thông tin bổ sung','textarea']]],
 sign:['Trạng thái ký',[['contract_signing_status','Trạng thái Ký',signSt,1],['signing_date','Ngày ký','datetime-local',0,'signed'],['initialsign_status','Trạng thái Ký Nháy',['','Chưa ký nháy','Đã ký nháy']],['signing_initial_signed_date','Ngày Ký Nháy trên Signing Hub','datetime-local'],['partner_signing_date','Ngày đối tác ký trên Signing Hub','datetime-local'],['signinghub_contract_id','SigningHub Contract ID'],['signing_hub_status','Signing Hub Trạng thái ký',hubSt],['contractstate','Tình trạng hợp đồng',['','Đang soạn','Đang rà soát pháp chế','Đang thực hiện','Bản gốc đã lưu']],['send_contract_status','Tình trạng hợp đồng (trường ẩn)',['','Chưa gửi','Đã gửi','Đối tác đã nhận']],['contract_files','Files hợp đồng','file',0,'files']]],
 term:['Hiệu lực hợp đồng',[['effective_date','Ngày hiệu lực','date',1,'start'],['end_date','Ngày hết hạn','date',1,'end'],['expiration_date','Ngày hết hạn (kèm giờ)','datetime-local'],['contract_duration_months','Thời hạn hợp đồng (tháng)','number'],['effective_start_date_text','Ngày bắt đầu hiệu lực'],['effective_end_date_text','Ngày kết thúc hiệu lực','text',1]]],
 value:['Giá trị và chính sách',[['contract_value','Giá trị hợp đồng','money',0,'value'],['commission_rate','Tỷ lệ hoa hồng (%)','pct'],['max_trade_discount','Mức CKTM cao nhất','pct'],['kpi_revenue_target','Chỉ tiêu doanh số (KPI)','money']]],
 debt:['Phụ lục Công nợ',[['credit_limit_amount','Hạn mức nợ (bằng số)','money'],['credit_limit_text','Hạn mức nợ (bằng chữ)']]],
 recv:['Người nhận hợp đồng',[['contract_recipient','Người nhận hợp đồng'],['recipient_phone','Số điện thoại người nhận hợp đồng','tel'],['contract_address','Địa chỉ nhận hợp đồng']]]
}
const ctProp=f=>f[4]||f[0]
const ctVal=(p,c,f)=>f[2]==='ro'?({account:p.name,code_tax:p.tax,sale:p.owner})[f[0]]:c[ctProp(f)]
const dmy=d=>d?date(d):'',withTime=(v,t='09:00')=>v&&v.length===10?v+'T'+t:v||''
const months=(a,b)=>a&&b?Math.max(0,Math.round((Date.parse(b)-Date.parse(a)+864e5)/864e5/30.44)):''
function vnWords(n){ // số tiền bằng chữ
 n=Math.round(+n);if(!n)return ''
 const d=['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín'],u=['','nghìn','triệu','tỷ'],g=[]
 for(let x=n;x>0;x=Math.floor(x/1000))g.push(x%1000)
 const three=(x,full)=>{const a=Math.floor(x/100),b=Math.floor(x%100/10),c=x%10,o=[];if(a||full)o.push(d[a],'trăm');if(b>1)o.push(d[b],'mươi');else if(b===1)o.push('mười');else if(c&&(a||full))o.push('linh');if(c)o.push(c===1&&b>1?'mốt':c===5&&b?'lăm':d[c]);return o.join(' ')}
 const s=g.map((x,i)=>x?three(x,i<g.length-1)+(i?' '+(i<4?u[i]:u[i-3]+' tỷ'):''):'').reverse().filter(Boolean).join(' ')+' đồng'
 return s[0].toUpperCase()+s.slice(1)
}

/* ---------- DỮ LIỆU MẪU (tên và số liệu tự đặt) ---------- */
function secSeed(){
 let changed=false
 if(!db.secSeed){
  db.secSeed=1;changed=true
  // Bổ sung phân loại cho các hồ sơ đã có
  const proj=['Fansipan Legend','Hạ Long','Bà Nà Hills','Bà Đen','Fansipan Legend','Hạ Long','Cát Bà','Bà Nà Hills','Hòn Thơm','Bà Nà Hills','Vũng Tàu','Serena Kim Bôi','Hòn Thơm','Hạ Long','Fansipan Legend']
  db.partners.forEach(p=>{if(p.id<original.PARTNERS.length){p.valueChain||=DIR.valueChain[3];p.project||=proj[p.id];p.directoryStatus||=DIR.directoryStatus[0]}})
  let id=Math.max(...db.partners.map(p=>p.id)),linh='Nguyễn Diệu Linh',huy='Lê Quang Huy'
  const N=(name,legal,country,tax,ind,type,vc,project,owner,stage,web,more={})=>{
   id++;const p={id,code:'PTN-'+String(id+1).padStart(4,'0'),name,legal,country,tax,web,category:'Kênh 3S (SWG-SHG-SPG)',industry:DIR.industry[ind],type:DIR.type[type],valueChain:DIR.valueChain[vc],project,owner,support:owner===ME?linh:'',unit:userPkd(owner),channel:'B2B offline',member:'',market:'Cả hai',source:'Lãnh đạo giới thiệu',status:active,created:'2026-10-05',activatedAt:'2026-10-06T09:00',approved:'2026-10-06T09:00',approver:managerOf(owner),lastExchange:'2026-12-15T10:00',owningDept:DIR.owningDept[2],directoryStage:DIR.stage[stage],directoryStatus:DIR.directoryStatus[0],strategicTier:DIR.tier[1],strategicValue:80,dealProbability:60,riskLevel:30,contacts:[],logs:[],tasks:[],contracts:[],appts:[],...more}
   p.contacts=[{name:'Đại diện '+name,job:'Giám đốc phát triển',position:DIR.role[0],status:DIR.contactStatus[0],phone:'0900 0'+(10+id)+' 100',email:'lienhe@'+web,channel:'Email',primary:true}]
   p.logs=[{at:'2026-12-15T10:00',title:'Họp trao đổi phạm vi hợp tác',body:'Hai bên thống nhất danh mục thông tin cần cung cấp.',kind:2,by:owner,partnerAttendees:'Đại diện '+name}]
   db.partners.push(p);return p
  }
  const C=(p,c)=>p.contracts.push({kind:'Hợp đồng',signed:'',payments:[],plan:[],commit:'Điều khoản minh họa.',...c})
  const siam=N('Siamora','Siamora Retail Public Company Limited','Thái Lan','TH-0107500001',1,2,2,'Khu trung tâm Đà Nẵng',linh,8,'siamora.example')
  const hanb=N('Hanbora','Hanbora Properties Vietnam','Hàn Quốc','0399000002',8,0,2,'Trung tâm thương mại đảo',ME,8,'hanbora.example')
  const adler=N('Adlerhof','Adlerhof Reisen Group','Đức','DE-990000003',9,5,3,'Đảo Ngọc',ME,7,'adlerhof.example')
  const merl=N('Merlina','Merlina Airport Services','Singapore','SG-2099000004',0,8,1,'Nhà ga hành khách mới',huy,3,'merlina.example')
  const khue=N('Khuê Văn Edu','Khuê Văn Education','Việt Nam','0199000005',6,2,1,'Đảo Ngọc',ME,1,'khuevan.example',{lastExchange:'2026-11-02T10:00'})
  const lum=N('Lumora','Lumora Expo','Pháp','FR-99000006',10,0,2,'Trung tâm hội nghị đảo',ME,5,'lumora.example')
  khue.logs[0].at='2026-11-02T10:00'
  C(hanb,{no:'HĐHT-2026-041',title:'Hợp đồng quản lý vận hành trung tâm thương mại',signed:'2026-11-20',start:'2026-12-01',end:'2031-11-30',value:48000000000,file:'https://drive.google.com/mau-hanbora',credit_limit_amount:2000000000,plan:[{id:'hb1',name:'Đợt 1 · Đặt cọc',due:'2026-12-10',amount:2400000000,note:'Theo điều khoản đặt cọc'}]})
  C(adler,{no:'HĐHT-2026-052',title:'Hợp đồng hợp tác đưa khách châu Âu',signed:'2026-12-10',start:'2026-12-15',end:'2027-12-14',value:12000000000,file:'https://drive.google.com/mau-adlerhof'})
  C(siam,{no:'HĐLD-2026-018',title:'Hợp đồng liên doanh khu bán lẻ',signed:'2026-06-10',start:'2026-07-01',end:'2036-06-30',value:150000000000,file:'https://drive.google.com/mau-siamora'})
  C(lum,{no:'HĐHT-2027-003',title:'Hợp đồng vận hành trung tâm hội nghị',contract_signing_status:'Đang ký',sent:'2026-12-08',signing_hub_status:'Chờ đối tác ký',start:'2027-01-05',end:'2032-01-04',value:36000000000})
  const p0=get(0),p4=get(4),p11=get(11)
  if(p0&&!p0.contracts.some(c=>c.no==='HĐNT-2027-001'))C(p0,{no:'HĐNT-2027-001',title:'Hợp đồng nguyên tắc năm 2027',contract_signing_status:'Đang ký',sent:'2026-12-10',signing_hub_status:'Chờ đối tác ký',start:'2027-01-01',end:'2027-12-31'})
  if(p11)C(p11,{no:'HĐDV-2026-031',title:'Hợp đồng dịch vụ hội nghị khách hàng',contract_type:ctTypes[2],contract_signing_status:'Chưa ký',start:'2026-12-15',end:'2027-03-31'})
  // Cơ hội mẫu ở các bước còn trống
  let n=Math.max(2600,...db.opps.map(o=>+o.id.slice(3)||0))
  const O=(p,ten,buoc,gt,h={},more={})=>{const o={id:'CH-'+(++n),pid:p.id,dt:'',ten,flow:'partner',buoc,mode:'Mới',loai:original.CAT.loaideal.find(t=>t.startsWith('Hợp tác kênh')),proj:p.project,dvtv:'HTI',pt:p.owner,gt,ngay:'2026-10-08',entered:'2026-12-14T09:00',history:[{at:'2026-12-14T09:00',by:p.owner,note:'Cập nhật bước '+stageOf(buoc).t}],quotes:[],files:{},gateOK:{},f:{},approvals:[],h:{project:p.project,...h},...more};db.opps.push(o);return o}
  const full={model:'Hợp tác thương mại',offer:'Đề xuất hợp tác bản 2',capital:'Không góp vốn',revenue:'Sun 80% · Đối tác 20%',duties:'Sun cung cấp mặt bằng, đối tác vận hành.',terms:'Term sheet bản 2'}
  O(khue,'Trường kỹ năng du lịch tại Đảo Ngọc','H1',8000000000,{},{entered:'2026-10-08T09:00',history:[{at:'2026-10-08T09:00',by:ME,note:'Mở cơ hội'}]})
  O(merl,'Tư vấn vận hành nhà ga','H2',15000000000)
  O(lum,'Vận hành trung tâm hội nghị','H4',36000000000,full)
  O(adler,'Hợp tác đưa khách châu Âu 2027','H5',12000000000,full)
  const oh=O(hanb,'Quản lý vận hành trung tâm thương mại','H6',48000000000,full);hanb.contracts[0].opp=oh.id
  const os=O(siam,'Liên doanh khu bán lẻ Đà Nẵng','H7',150000000000,full);siam.contracts[0].opp=os.id
  // Đề nghị phối hợp mẫu
  const R=(by,pid,at,purpose,status,more={})=>db.requests.push({id:nid(),by,pid,at,purpose,scope:[],status,...more})
  R(huy,0,'2026-12-20T15:10','Phối hợp tổ chức chương trình khuyến mại vé Bà Nà Hills cùng KKday.',pending)
  R(ME,2,'2026-12-10T09:20','Giới thiệu sản phẩm Fansipan cho tuyến miền Nam của Vietravel.','Đã duyệt',{scope:['info','contacts'],reviewer:LEAD,reviewed:'2026-12-10T14:05'})
  R(ME,3,'2026-12-03T10:00','Xin đầu mối để mời dự sự kiện.','Từ chối',{reason:'Đã có kế hoạch mời chung từ PKD MN.',reviewer:LEAD,reviewed:'2026-12-04T08:30'})
  // Lịch hẹn mẫu
  const A=(p,title,t,s,e,st,more={})=>p&&(p.appts??=[]).push({title,type:apptTypes[t],start:'2026-12-'+s,end:'2026-12-'+s.slice(0,3)+e,place:t===1?'Phòng họp trực tuyến':t===2?'Điện thoại':'Văn phòng đối tác',owner:p.owner,remind:'30',note:'',st,...more})
  const ok={done:true,result:'Pass, còn tiềm năng'}
  A(p0,'Họp chốt điều khoản 2027',1,'21T10:00','11:00','confirmed',{contract:'HĐNT-2027-001'});A(p0,'Gọi nhắc ký trên SigningHub',2,'22T09:00','09:20','pending');A(p0,'Đối soát kỹ thuật API',1,'10T14:00','15:00','confirmed',ok);A(p0,'Họp tổng kết quý IV',0,'29T14:00','15:30','pending')
  A(lum,'Khảo sát trung tâm hội nghị',3,'23T08:30','11:30','confirmed',{place:'Trung tâm hội nghị đảo'});A(lum,'Họp phương án vận hành',0,'16T14:00','16:00','confirmed');A(lum,'Trình bày mô hình kinh doanh',1,'08T09:30','11:00','confirmed',ok)
  A(hanb,'Họp kick-off triển khai',0,'21T15:00','16:30','pending');A(hanb,'Ký biên bản đặt cọc',5,'04T10:00','11:00','confirmed',ok);A(hanb,'Rà tiến độ mặt bằng',3,'28T09:00','11:00','confirmed')
  A(adler,'Đón đoàn khảo sát châu Âu',4,'24T08:00','16:00','confirmed',{place:'Đảo Ngọc'});A(adler,'Họp chính sách giá 2027',1,'14T15:30','16:30','confirmed',{noshow:true,result:'Đối tác báo bận sát giờ'});A(khue,'Gặp lại sau thời gian tạm ngưng',0,'22T14:00','15:00','pending')
  A(siam,'Họp chuyển giao vận hành',0,'22T10:00','11:30','confirmed');A(p4,'Trao đổi kế hoạch đón đoàn',2,'21T16:30','17:00','pending');A(p11,'Rà soát dự thảo hợp đồng hội nghị',1,'18T14:00','15:00','confirmed',{cancelled:true,result:'Trùng lịch'});A(get(5),'Khảo sát điểm đến cùng đại lý',3,'30T08:30','12:00','confirmed')
  const J=(p,title,workType,due,more={})=>p&&p.tasks.push({title,workType,due:'2026-12-'+due,owner:p.owner,origin:'Thủ công',created:'2026-12-18T09:00',done:false,priority:'Trung bình',...more})
  J(lum,'Đôn đốc đối tác ký hợp đồng vận hành','Soạn hợp đồng','21T17:00',{priority:'Cao',origin:'Hợp đồng',contract:'HĐHT-2027-003'});J(hanb,'Gửi kế hoạch triển khai chi tiết','Xử lý hồ sơ','23T17:00',{opp:oh.id});J(hanb,'Nhắc thanh toán đặt cọc','Theo dõi thanh toán','18T17:00',{priority:'Cao'});J(adler,'Gửi bộ tài liệu bán hàng tiếng Đức','Chăm sóc đối tác','28T17:00')
 }
 for(const p of db.partners){
  p.appts??=[]
  p.contracts.forEach((c,i)=>{
   if(c.sec1)return
   changed=true;c.sec1=1;c.plan??=[];c.payments??=[]
   c.contract_signing_status??='Đã ký';const s=c.contract_signing_status==='Đã ký',old=p.id<original.PARTNERS.length
   if(s)c.signed||='2025-12-26'
   const put={contract_type:c.kind==='Phụ lục'?ctTypes[3]:c.kind==='MOU'?ctTypes[5]:/nguyên tắc/i.test(c.title)?ctTypes[0]:ctTypes[1],appendix_no:c.kind==='Phụ lục'?c.no:'',extra_info:'',partner_short_name:p.name,
    partner_signing_date:s?withTime(c.signed,'10:30'):'',initialsign_status:s?'Đã ký nháy':'Chưa ký nháy',signing_initial_signed_date:s?withTime(c.signed,'08:30'):'',signinghub_contract_id:s||c.sent?'SH-26'+String(p.id*100+i).padStart(4,'0'):'',signing_hub_status:s?'Hoàn tất':'Chưa gửi',contractstate:s?'Đang thực hiện':'Đang soạn',send_contract_status:s?'Đã gửi':'Chưa gửi',
    expiration_date:withTime(c.end,'23:59'),contract_duration_months:months(c.start,c.end),effective_start_date_text:dmy(c.start),effective_end_date_text:dmy(c.end),
    commission_rate:old&&s?8:'',max_trade_discount:old&&s?12:'',kpi_revenue_target:old&&s?25000000000:'',credit_limit_amount:'',credit_limit_text:'',correspondence_number:'',
    contract_recipient:p.contacts.find(x=>x.primary)?.name||'',recipient_phone:p.contacts.find(x=>x.primary)?.phone||'',contract_address:p.address||''}
   for(const k in put)c[k]??=put[k]
   if(c.no==='HĐDV-2026-031'){c.partner_type=[];c.ticket_transaction_type=[]}
   c.partner_type??=old?[p.channel==='API'?'API':p.category==='OTA'?'OTA':p.channel==='Corp'?'Khách doanh nghiệp':'Lữ hành']:c.opp||!old&&p.category?.startsWith('Kênh 3S')?['Đối tác chiến lược']:[]
   c.ticket_transaction_type??=old?[p.channel==='API'?'Qua API':'Trực tiếp trên tài khoản']:p.category?.startsWith('Kênh 3S')?['Không giao dịch vé']:[]
   if(c.credit_limit_amount)c.credit_limit_text||=vnWords(c.credit_limit_amount)
   c.files??=c.file?[c.file]:s&&old?[c.no.replace(/[^\w-]/g,'_')+'_ban_ky.pdf']:[]
   c.notes??=[];c.hist??=[{at:withTime(c.sent||c.signed||DAY),by:p.owner,text:c.sent?'Gửi hồ sơ ký lên SigningHub':s?'Cập nhật trạng thái ký: Đã ký':'Tạo hợp đồng'}]
  })
 }
 if(changed)save()
 return changed
}

/* ---------- ĐỐI TÁC ---------- */
const countryEn={'Việt Nam':'','Pháp':'France','Singapore':'','Đức':'Germany','Hàn Quốc':'Korea','Thái Lan':'Thailand','Đài Loan':'Taiwan','Hồng Kông':'Hong Kong','Indonesia':'','Ấn Độ':'India','Trung Quốc':'China','Nhật Bản':'Japan'}
const country2=v=>v?v+(countryEn[v]?' / '+countryEn[v]:''):''
const picked=new Set()
const listTabs2=[['all','Tất cả'],['mine','Tôi phụ trách'],['warn','Có cảnh báo']]
/** Cảnh báo của một đối tác, dùng ở danh sách và trong hồ sơ. */
function bpWarn(p){
 if(!owned(p)||p.status===archived)return []
 const out=[],add=(lv,t,d,act,label)=>out.push({lv,t,d,act,label})
 if(p.status===draft){if(p.reason)add('bad','Hồ sơ bị trả lại',p.reason,'editP:'+p.id,'Bổ sung');return out}
 p.contracts.forEach((c,i)=>{const w=ctWarn(p,c,i).filter(x=>x.lv!=='info')[0];if(w)add(w.lv,c.no+': '+w.t.toLowerCase(),w.d,'contractView:'+p.id+':'+i,'Xem hợp đồng')})
 const late=wsItems().filter(x=>x.p===p&&wsLate(x)),ap=late.filter(x=>x.kind==='appt'),jb=late.filter(x=>x.kind==='job')
 if(jb.length)add('bad',jb.length+' công việc quá hạn',jb[0].title+', hạn '+date(jb[0].at)+'.','nav:partner/'+p.id+'/work','Xem việc')
 if(ap.length)add('warn',ap.length+' lịch hẹn chưa ghi kết quả',ap[0].title+', '+date(ap[0].at)+'.','nav:partner/'+p.id+'/work','Ghi kết quả')
 const quiet=p.lastExchange?flowDays(p.lastExchange):0
 if(p.status===paused)add('bad','Hồ sơ đang tạm ngừng theo dõi','Quá '+db.silenceDays+' ngày không có trao đổi, cơ hội tạm khóa. Ghi nhận một trao đổi để mở lại.','logFor:'+p.id+':1','Ghi trao đổi')
 else if(quiet>=db.silenceDays*.75)add('warn',quiet+' ngày chưa có trao đổi','Quá '+db.silenceDays+' ngày hồ sơ sẽ tự chuyển sang Tạm ngừng theo dõi.','logFor:'+p.id+':1','Ghi trao đổi')
 visibleDeals(p).filter(o=>dealStatus(o)==='Ngủ đông').forEach(o=>add('warn','Cơ hội '+o.id+' đang ngủ đông','Từ 2 tháng trở lên không có cập nhật.','opp:open:'+o.id,'Mở cơ hội'))
 const miss=requiredPartner(p).map(x=>x.toLowerCase()).concat(p.tax?[]:['mã số thuế'])
 if(miss.length)add('warn','Thiếu thông tin hồ sơ','Cần bổ sung '+miss.join(', ')+'.','editP:'+p.id,'Bổ sung')
 if(!p.contacts.some(c=>c.primary))add('info','Chưa có đầu mối chính','Thêm đầu mối để liên hệ.','nav:partner/'+p.id+'/contacts','Thêm đầu mối')
 return out.sort((a,b)=>'bwi'.indexOf(a.lv[0])-'bwi'.indexOf(b.lv[0]))
}
function filtered(){
 return searchPartners(q).filter(p=>(!favOnly||p.fav)&&(!statusFilter||p.status===statusFilter||statusFilter==='myActive'&&owned(p)&&p.status===active)&&(!typeFilter||p.industry===typeFilter)&&(!salesFilter||owned(p)&&p.owner===salesFilter)&&(filterName==='all'||filterName==='mine'&&owned(p)||filterName==='warn'&&bpWarn(p).length)).sort((a,b)=>Number(owned(b))-Number(owned(a))||Number(!!b.fav)-Number(!!a.fav)||b.code.localeCompare(a.code))
}
const moreCols=[
 ['PHỤ TRÁCH / OWNERSHIP',[['Đơn vị thụ hưởng',p=>p.beneficiary],['Phòng phụ trách BKD',p=>p.owningDept]]],
 ['GIAI ĐOẠN VÀ ĐÁNH GIÁ / STAGE',[['Giai đoạn',p=>p.directoryStage],['Trạng thái hợp tác',p=>p.directoryStatus],['Mức chiến lược',p=>p.strategicTier],['Điểm tổng hợp',p=>calcScore(p)],['Ưu tiên',p=>calcPriority(p)]]],
 ['PHÁP LÝ VÀ GIÁ TRỊ / LEGAL & VALUE',[['Mã số thuế',p=>p.tax],['Tên miền',p=>p.web],['Văn kiện cao nhất',p=>p.highestAgreement],['HĐ hết hạn',p=>{const c=nearest(p);return c?date(c.end):''}],['Giá trị ước tính (tỷ VND)',p=>p.estimatedValue]]],
 ['TƯƠNG TÁC / ENGAGEMENT',[['Tương tác gần nhất',p=>{const l=lastEngagement(p);return l?date(l):''}],['Số lần tương tác',p=>p.logs.filter(engagementOnly).length],['Mốc tiếp theo',p=>p.nextMilestone]]]
]
function listTable(){
 const rows=filtered(),total=Math.max(1,Math.ceil(rows.length/pageSize));pageNo=Math.max(1,Math.min(pageNo,total))
 const from=(pageNo-1)*pageSize,items=rows.slice(from,from+pageSize),extra=wideTable?moreCols:[],extraN=extra.reduce((n,g)=>n+g[1].length,0)
 const v=x=>x===''||x==null?'—':esc(x)
 const html=items.map((p,i)=>{
  const see=granted(p,'info'),own=owned(p),w=own?bpWarn(p):[]
  return `<tr data-go="nav:partner/${p.id}"><td class="one"><label class="row tight"><input type="checkbox" data-pick="${p.id}" aria-label="Chọn ${esc(p.name)}" ${picked.has(p.id)?'checked':''}> ${from+i+1}</label></td><td class="c">${ib(see?'Eye':'LockKeyhole','nav:partner/'+p.id,see?'Xem hồ sơ':'Ngoài phạm vi phụ trách',17)}</td>
  <td>${link(p.code,'nav:partner/'+p.id)}</td>${see?`<td class="legal">${link(esc(p.legal),'nav:partner/'+p.id)}</td><td>${esc(p.name)}</td><td>${v(country2(p.country))}</td><td class="wrapc">${v(p.industry)}</td><td class="wrapc">${v(p.type)}</td><td class="wrapc">${v(p.valueChain)}</td><td class="wrapc">${v(p.project)}</td>`:`<td class="legal scopeNote">${I('LockKeyhole',14)} Ngoài phạm vi</td><td>${esc(p.name)}</td><td colspan="5" class="scopeNote">Gửi đề nghị phối hợp để xem thông tin ${requestBtn(p)}</td>`}
  <td>${pStatus(p)}</td><td>${own?esc(p.owner):'—'}</td><td class="ws-wcell">${w.length?`<div class="ws-inline ${w[0].lv}">${I(lvIcon[w[0].lv],16)}<span>${esc(w[0].t)}</span></div>${w.length>1?`<div class="tiny">và ${w.length-1} cảnh báo khác</div>`:''}`:own?'<span class="ws-none">Không có</span>':'—'}</td>${extra.flatMap(g=>g[1]).map(([,f])=>`<td class="wrapc">${see?v(f(p)):'—'}</td>`).join('')}</tr>`
 }).join('')
 const all=items.length&&items.every(p=>picked.has(p.id))
 return `${picked.size?`<div class="sec-bulk"><b>Đã chọn ${picked.size} đối tác</b>${btn('Xuất CSV mục đã chọn','exportPicked','Download','btn compact')}${btn('Bỏ chọn','pickNone','','link')}</div>`:''}<div class="twrap"><table class="registry sec-reg"><thead><tr><th colspan="2"></th><th colspan="4">ĐỊNH DANH / IDENTITY</th><th colspan="4">PHÂN LOẠI / CLASSIFICATION</th><th colspan="3">THEO DÕI / TRACKING</th>${extra.map(g=>`<th colspan="${g[1].length}">${g[0]}</th>`).join('')}</tr>
 <tr><th><input type="checkbox" data-pickall aria-label="Chọn cả trang" ${all?'checked':''}></th>${['Xem','Mã đối tác','Tên pháp lý','Tên thường gọi','Quốc gia / Vùng','Nhóm ngành','Loại hình hợp tác','Chuỗi giá trị BKD','Dự án / Điểm đến','Trạng thái','Người phụ trách','Cảnh báo',...extra.flatMap(g=>g[1].map(c=>c[0]))].map(t=>'<th>'+t+'</th>').join('')}</tr></thead>
 <tbody>${html||`<tr><td colspan="${13+extraN}">${empty('Không tìm thấy đối tác phù hợp.',link('Xóa bộ lọc','clearFilters'))}</td></tr>`}</tbody></table></div>
 <div class="pag">${ib('ChevronLeft','page:'+Math.max(1,pageNo-1),'Trang trước',16,'pg')}${Array.from({length:total},(_,i)=>btn(i+1,'page:'+(i+1),'','pg '+(i+1===pageNo?'on':''))).join('')}${ib('ChevronRight','page:'+Math.min(total,pageNo+1),'Trang sau',16,'pg')}${select('pageSize',[10,20,50].map(x=>[x,x+' / trang']),pageSize,'Số bản ghi trên trang')}<span class="tiny right">${rows.length} đối tác</span></div>`
}
function listPage(){
 const n={all:db.partners.length,mine:db.partners.filter(owned).length,warn:db.partners.filter(p=>bpWarn(p).length).length}
 return `<div class="phead"><div class="pico">${I('UsersRound',25)}</div><div><h1>Danh sách đối tác B2B</h1><div class="sub">${n.all} đối tác · ${n.mine} hồ sơ trong phạm vi ${mgr?'bộ phận':'phụ trách'}</div></div><div class="acts">${btn('Xuất CSV','exportList','Download','bo')+btn('Thêm đối tác mới','new','Plus','bp')}</div></div>
 <div class="ltab">${listTabs2.map(([k,t])=>btn((k==='mine'&&mgr?'Bộ phận tôi phụ trách':t)+' '+cnt(n[k]),'ltab:'+k,'','lt '+(filterName===k?'on':''))).join('')}</div>
 <div class="fbar">${findInput('listSearch','Tên, mã, MST, tên miền, đầu mối…',q)+select('statusFilter',[['','Tất cả trạng thái'],['myActive','Hoạt động · Phụ trách'],...partnerStates],statusFilter,'Trạng thái')+select('typeFilter',[['','Tất cả nhóm ngành'],...DIR.industry],typeFilter,'Nhóm ngành')+(mgr?select('salesFilter',[['','Người phụ trách'],...deptStaff()],salesFilter,'Người phụ trách'):'')+ib('Star','favorites','Đối tác yêu thích',18,'fbtn '+(favOnly?'gold':''))+ib('RotateCcw','clearFilters','Đặt lại bộ lọc',17,'fbtn')+btn(wideTable?'Thu gọn':'Thêm cột','columns','SlidersHorizontal','fbtn right')}</div><div id="listTable">${listTable()}</div>`
}
function partnerWarnings(p){
 const w=bpWarn(p);if(!w.length)return ''
 return `<section class="card pad ws-topwarn">${head('Cảnh báo '+cnt(w.length))}${warnList(wsv.cardAll?w:w.slice(0,2))}${w.length>2?link(wsv.cardAll?'Thu gọn':'Xem thêm '+(w.length-2)+' cảnh báo','warnAll'):''}</section>`
}
/** Nhật ký chỉ còn tiến trình; bấm tiêu đề để xem chi tiết và chỉnh sửa. */
const partnerLogs=p=>timeline(p,true)
function partnerVisits(p){
 const rows=interactionRows(p).filter(x=>visitOnly(x.l))
 return `<section class="card pad">${head('Nhật ký chuyến thăm '+cnt(rows.length),canWork(p)?btn('Ghi nhận chuyến thăm','log:3','MapPin','bp'):'')}${table(['Ngày','Chủ đề','Địa điểm','Nhân sự BKD tham dự','Đại diện đối tác','Kết quả chính','Đánh giá','Bước tiếp theo','Hạn','Biên bản',''],rows.map(({l,i})=>`<tr><td class="one">${date(l.at)}<div class="tiny">${esc(l.code)}</div></td><td>${link(esc(l.title),'logView:'+p.id+':'+i)}</td><td>${esc(l.location||'—')}</td><td>${esc(l.by||'—')}</td><td>${esc(l.partnerAttendees||l.contact||'—')}</td><td style="min-width:220px;white-space:normal">${esc(l.body||'—')}</td><td>${l.rating?tag(l.rating,l.rating==='Tốt'?'good':l.rating==='Cần theo dõi'?'warn':''):'—'}</td><td style="min-width:160px;white-space:normal">${esc(l.next||'—')}</td><td>${date(l.due)}</td><td>${safeUrl(l.file)}</td><td>${canWork(p)?ib('Pencil','logEdit:'+p.id+':'+i,'Chỉnh sửa'):''}</td></tr>`).join(''))}</section>`
}
function partnerWork(p){
 const rows=wsItems().filter(x=>x.p===p),can=canWork(p)
 return `<section class="card pad">${head('Lịch hẹn và công việc '+cnt(rows.filter(x=>!x.done).length),can?'<div class="row wrap">'+btn('Lịch hẹn','wsNew:appt:'+p.id,'CalendarPlus','btn compact')+btn('Công việc','wsNew:job:'+p.id,'Plus','btn compact')+'</div>':'')}${rows.map(x=>wsRow(x,true)).join('')||empty('Chưa có lịch hẹn hoặc công việc.')}</section>`
}

/* ---------- PHỐI HỢP ---------- */
const co={tab:'list',q:'',seg:'all',st:'',dir:'all'}
const inDept=n=>managerOf(n)===LEAD
const myReq=r=>mgr?inDept(r.by):r.by===ME
const toUs=r=>{const p=get(r.pid);return !!p&&owned(p)&&!myReq(r)}
const coReqs=()=>db.requests.filter(r=>myReq(r)||toUs(r)||mgr&&r.status===pending).sort((a,b)=>b.at.localeCompare(a.at))
const keyTag=p=>owned(p)?`<span class="key-mine">${I('UserCheck',14)}${mgr?'Bộ phận tôi':'Tôi phụ trách'}</span>`:`<span class="key-other">${I('LockKeyhole',13)}${mgr?'Bộ phận khác':'Không phụ trách'}</span>`
const openReq=p=>db.requests.find(r=>r.pid===p.id&&r.status===pending&&r.by===actor())
function requestBtn(p){return openReq(p)?link('Đã gửi đề nghị','coTab:req'):btn('Đề nghị phối hợp','request:'+p.id,'Handshake','btn compact')}
const coMatch=p=>!co.q||[p.name,p.legal,p.code,p.tax,p.web].some(x=>bare(x).includes(bare(co.q)))
function coTable(){
 const ps=db.partners.filter(p=>p.status!==archived&&coMatch(p)&&(co.seg==='all'||(co.seg==='mine')===owned(p))).sort((a,b)=>a.name.localeCompare(b.name,'vi'))
 const row=p=>{const own=owned(p),ok=!own&&allowed(p);return `<tr class="co-row ${own?'mine':'other'}"><td>${own||ok?partnerLink(p):`<b>${esc(p.name)}</b>`}</td><td>${p.code}</td><td>${esc(p.tax||'—')}</td><td>${esc(p.web||'—')}</td><td>${pStatus(p)}</td><td>${keyTag(p)}</td><td>${own?link('Mở hồ sơ','nav:partner/'+p.id):ok?tag('Đã được cấp quyền','good')+' '+link('Mở hồ sơ','nav:partner/'+p.id):requestBtn(p)}</td></tr>`}
 const a=ps.filter(owned),b=ps.filter(p=>!owned(p)),grp=(t,l)=>l.length?`<tr class="co-group"><td colspan="7">${t} · ${l.length}</td></tr>`+l.map(row).join(''):''
 return table(['Tên đối tác','Mã đối tác','Mã số thuế','Tên miền','Trạng thái','Phân loại',''],grp(mgr?'Đối tác bộ phận tôi phụ trách':'Đối tác tôi phụ trách',a)+grp(mgr?'Đối tác bộ phận khác phụ trách':'Đối tác tôi không phụ trách',b))
}
function coHistory(){
 const rows=coReqs().filter(r=>(!co.st||r.status===co.st)&&(co.dir==='all'||(co.dir==='sent')===myReq(r)))
 return table(['Đối tác','Mục đích phối hợp','Người gửi','Ngày gửi','Trạng thái','Kết quả',''],rows.map(r=>{const p=get(r.pid),mine=r.by===actor();return `<tr><td>${allowed(p)?partnerLink(p):`<b>${esc(p.name)}</b>`}<div class="tiny">${p.code}</div></td><td style="min-width:240px;white-space:normal">${esc(r.purpose)}</td><td>${esc(r.by)}<div class="tiny">${myReq(r)?mine?'Tôi gửi':'Bộ phận tôi gửi':'Gửi đến '+(mgr?'bộ phận tôi':'đối tác tôi phụ trách')}</div></td><td class="one">${date(r.at)}<div class="tiny">${clock(r.at)}</div></td><td>${tag(r.status,r.status==='Đã duyệt'?'good':r.status===pending?'warn':'bad')}</td><td style="min-width:180px;white-space:normal">${r.status===pending?'Chờ '+esc(reqApprover(r))+' duyệt':r.status==='Đã duyệt'?'Được cấp: '+r.scope.map(k=>scopeMap[k].toLowerCase()).join(', '):esc(r.reason)}${r.reviewed?`<div class="tiny">${esc(r.reviewer)} · ${date(r.reviewed)}</div>`:''}</td><td>${r.status===pending&&mgr?btn(mine?'Mô phỏng phản hồi':'Xem xét','permitId:'+r.id,'','btn compact'):''}</td></tr>`}).join(''))
}
const reqApprover=r=>r.by===LEAD?managerOf(get(r.pid).owner):LEAD
function requestsPage(){
 const ps=db.partners.filter(p=>p.status!==archived),a=ps.filter(owned).length,rq=coReqs()
 const list=`<section class="card"><div class="pad filters">${findInput('coQ','Tên, mã đối tác, MST, tên miền…',co.q)}${seg([['all','Tất cả',ps.length],['mine',mgr?'Bộ phận tôi':'Tôi phụ trách',a],['other',mgr?'Bộ phận khác':'Không phụ trách',ps.length-a]],co.seg,'coSeg')}</div><div id="coList">${coTable()}</div></section>`
 const hist=`<section class="card"><div class="pad filters">${seg([['all','Tất cả'],['sent',mgr?'Bộ phận tôi gửi':'Tôi gửi'],['recv','Nhận được']],co.dir,'coDir')}${select('coSt',[['','Tất cả trạng thái'],pending,'Đã duyệt','Từ chối'],co.st,'Trạng thái')}</div>${coHistory()}</section>`
 return pageHead('Phối hợp',mgr?'Quản lý xem hồ sơ của bộ phận mình. Đối tác của bộ phận khác cần gửi đề nghị phối hợp.':'Tra cứu đối tác toàn Ban và gửi đề nghị khi cần làm việc với đối tác bạn không phụ trách.',btn('Tạo đề nghị phối hợp','request:','Plus','btn primary'))+
 `<div class="ltab sec-ltab">${[['list','Danh sách đối tác',ps.length],['req',mgr?'Đề nghị phối hợp':'Lịch sử đề nghị phối hợp',rq.length]].map(([k,t,n])=>`<button type="button" class="lt ${co.tab===k?'on':''}" data-go="coTab:${k}">${t} ${cnt(n)}</button>`).join('')}</div>`+(co.tab==='list'?list:hist)
}
function request(p){
 const others=db.partners.filter(x=>!owned(x)&&x.status!==archived&&!openReq(x))
 if(p&&openReq(p))return toast('Đã có đề nghị đang chờ duyệt cho đối tác này.')
 drawer('Đề nghị phối hợp',(p?selectedPartner(p):field('Đối tác','pid','',[['','Chọn đối tác bạn không phụ trách'],...others.map(x=>[x.id,x.name+' · '+x.code])],true,true))+field('Mục đích phối hợp','purpose','','textarea',true,true,'rows="5" placeholder="Nêu việc cần phối hợp và kết quả mong muốn"')+help('Quản lý xem xét đề nghị và quyết định thông tin được chia sẻ.'),'Gửi đề nghị',f=>{
  const r={id:nid(),by:actor(),pid:p?p.id:+f.pid,at:stamp(),purpose:f.purpose,scope:[],status:pending};db.requests.unshift(r);evRequestCreated(r)
  co.tab='req';co.st='';co.dir='all';done('Đã gửi đề nghị phối hợp','requests')
 })
}
function permit(r){
 const p=get(r.pid),who=reqApprover(r)
 const resolve=(ok,reason,scope)=>{Object.assign(r,{status:ok?'Đã duyệt':'Từ chối',reason,reviewer:who,reviewed:stamp()});if(ok)r.scope=scope;evRequestResolved(r);done('Đã cập nhật kết quả phối hợp')}
 drawer(who===actor()?'Xét đề nghị phối hợp':'Mô phỏng phản hồi của '+who,selectedPartner(p)+help(esc(r.by)+' · '+esc(r.purpose))+'<h3 class="subheading">Phạm vi được cấp</h3>'+scopeFields(r.scope.length?r.scope:['info','contacts'],true)+field('Lý do nếu từ chối','reason','','textarea',false,true),'Cấp quyền',f=>{
  const scope=Object.keys(scopeMap).filter(k=>f[k]);if(!scope.length||f.add&&!f.contacts||f.fill&&!f.info)return msg('Chọn quyền xem phù hợp trước khi cấp quyền bổ sung.')
  resolve(true,'',scope)
 },btn('Từ chối','reject'))
 $('[data-go=reject]').onclick=e=>{e.stopPropagation();const x=$('[name=reason]').value.trim();return x?resolve(false,x):msg('Vui lòng nhập lý do từ chối.')}
}

/* ---------- HỢP ĐỒNG ---------- */
const ctSigned=c=>(c.contract_signing_status||'Đã ký')==='Đã ký'
const ctState=c=>c.closed?'Đã chấm dứt':!ctSigned(c)?c.contract_signing_status:contractStatus(c)
const ctCls=s=>['Đã chấm dứt','Hết hạn'].includes(s)?'bad':['Chưa ký','Sắp hết hạn'].includes(s)?'warn':['Đang ký','Sắp hiệu lực'].includes(s)?'wait':'good'
function ctWarn(p,c,i=p.contracts.indexOf(c)){
 const out=[],at=p.id+':'+i,add=(lv,t,d,act,label)=>out.push({lv,t,d,act,label})
 if(c.closed||c.renewed)return out
 const signed=ctSigned(c),left=ddiff(c.end),begin=ddiff(c.start),edit=k=>'ctEdit:'+at+':'+k
 if(!signed&&begin<=0)add('bad','Đã đến ngày hiệu lực nhưng chưa ký','Hiệu lực từ '+date(c.start)+', trạng thái ký hiện là '+c.contract_signing_status.toLowerCase()+'.',edit('sign'),'Cập nhật ký')
 else if(!signed&&begin<=30)add('warn','Còn '+begin+' ngày đến ngày hiệu lực, chưa ký xong','Hiệu lực từ '+date(c.start)+'.','ctRemind:'+at,'Tạo việc nhắc ký')
 if(signed&&c.kind!=='Phụ lục'){
  const next=p.contracts.find(x=>x!==c&&!x.closed&&x.kind==='Hợp đồng'&&x.start>c.end)
  if(left<0)add('bad','Hợp đồng đã hết hạn','Hết hạn từ '+date(c.end)+'.','contract:'+at,'Tái ký')
  else if(left<=60)add(left<=15&&!next?'bad':'warn','Còn '+left+' ngày hết hạn',next?'Hợp đồng kế tiếp '+next.no+' đang ở trạng thái '+next.contract_signing_status.toLowerCase()+'.':'Hết hạn '+date(c.end)+', chưa có hợp đồng kế tiếp.',next?'contractView:'+p.id+':'+p.contracts.indexOf(next):'contract:'+at,next?'Mở hợp đồng mới':'Tái ký')
 }
 const wait=c.sent&&c.contract_signing_status==='Đang ký'?-ddiff(c.sent):0
 if(wait>=7)add('warn','SigningHub chờ ký đã '+wait+' ngày',(c.signing_hub_status||'Chờ ký')+', gửi từ '+date(c.sent)+'.','ctRemind:'+at,'Tạo việc nhắc ký')
 if(c.signing_hub_status==='Từ chối')add('bad','Đối tác từ chối ký trên SigningHub','Cần xác nhận lý do và gửi lại.',edit('sign'),'Cập nhật ký')
 const due=(c.plan||[]).filter(x=>x.due<DAY&&planPaid(c,x)<x.amount),owe=due.reduce((n,x)=>n+x.amount-planPaid(c,x),0)
 if(due.length)add('bad',due.length+' đợt thanh toán quá hạn','Còn '+num(owe)+' đ, đợt sớm nhất hạn '+date(due[0].due)+'.','payment:'+at,'Ghi nhận thanh toán')
 if(+c.credit_limit_amount&&owe>+c.credit_limit_amount)add('bad','Công nợ quá hạn vượt hạn mức nợ','Đang nợ '+num(owe)+' đ, hạn mức '+num(c.credit_limit_amount)+' đ.',edit('debt'),'Xem hạn mức')
 const diff=[]
 if(c.expiration_date&&c.expiration_date.slice(0,10)!==c.end)diff.push('ngày hết hạn kèm giờ là '+date(c.expiration_date))
 if(c.effective_start_date_text&&c.effective_start_date_text!==dmy(c.start))diff.push('ngày bắt đầu hiệu lực ghi '+c.effective_start_date_text)
 if(c.effective_end_date_text&&c.effective_end_date_text!==dmy(c.end))diff.push('ngày kết thúc hiệu lực ghi '+c.effective_end_date_text)
 if(diff.length)add('bad','Ngày hiệu lực giữa các trường không khớp','Thời hạn '+date(c.start)+' – '+date(c.end)+' nhưng '+diff.join(', ')+'.',edit('term'),'Sửa ngày')
 const miss=Object.entries(ctGroups).flatMap(([k,g])=>g[1].filter(f=>f[3]&&!ctVal(p,c,f)?.toString().length).map(f=>[k,f[1]]))
 if(miss.length)add('warn','Thiếu thông tin bắt buộc',miss.map(x=>x[1]).join(', ')+'.',edit(miss[0][0]),'Bổ sung')
 if(!c.files?.length)add('warn','Chưa có file hợp đồng',signed?'Hợp đồng đã ký nhưng chưa lưu bản ký.':'Cần file trước khi gửi ký.',edit('sign'),'Thêm file')
 if(!p.tax)add('warn','Đối tác chưa có mã số thuế','Cần cho hồ sơ ký.','editP:'+p.id,'Bổ sung')
 if(!c.contract_recipient||!c.contract_address)add('info','Chưa đủ thông tin người nhận hợp đồng','Cần tên người nhận và địa chỉ để gửi bản gốc.',edit('recv'),'Bổ sung')
 return out.sort((a,b)=>'bwi'.indexOf(a.lv[0])-'bwi'.indexOf(b.lv[0]))
}
const ctAll=()=>contractRows().map(r=>({...r,w:ctWarn(r.p,r.c,r.i)}))
const ctTests={all:()=>true,bad:r=>r.w.some(w=>w.lv==='bad'),warn:r=>r.w.some(w=>w.lv!=='info'),exp:r=>ctSigned(r.c)&&contractStatus(r.c)==='Sắp hết hạn'&&r.c.kind!=='Phụ lục',sign:r=>!r.c.closed&&!ctSigned(r.c)}
const ctScore=r=>r.w.reduce((s,w)=>s+({bad:100,warn:10,info:1})[w.lv],0)
const ctFilter=()=>ctAll().filter(r=>ctTests[wsv.ctTab](r)&&(!wsv.ctOwner||r.p.owner===wsv.ctOwner)&&(!wsv.ctQ||[r.c.no,r.c.title,r.p.name,r.p.legal,r.p.tax].some(x=>bare(x).includes(bare(wsv.ctQ))))).sort((a,b)=>ctScore(b)-ctScore(a)||a.c.end.localeCompare(b.c.end))
function contractsPage(){
 const all=ctAll(),n=k=>all.filter(ctTests[k]).length
 return pageHead('Hợp đồng','Hợp đồng có cảnh báo được xếp lên đầu.',btn('Ghi nhận hợp đồng','contract:','Plus','btn primary'))+
 `<div class="ws-tiles">${[['bad','Cần xử lý ngay','CircleAlert'],['warn','Có cảnh báo','AlertTriangle'],['exp','Hết hạn trong 60 ngày','FileClock'],['sign','Chưa ký xong','FileSignature'],['all','Tất cả hợp đồng','ScrollText']].map(([k,t,ic])=>`<button class="ws-tile ${k} ${wsv.ctTab===k?'on':''}" aria-pressed="${wsv.ctTab===k}" data-go="ctTab:${k}">${I(ic,18)}<b>${n(k)}</b><span>${t}</span></button>`).join('')}</div>
 <section class="card"><div class="pad filters">${findInput('ctQ','Số hợp đồng, đối tác, mã số thuế…',wsv.ctQ)+(mgr?select('ctOwner',[['','Tất cả nhân viên'],...deptStaff()],wsv.ctOwner,'Nhân viên'):'')}</div><div id="ctTable">${ctTable(ctFilter())}</div></section>`
}
function ctTable(rows,inside=false){
 return table(['Hợp đồng',...(inside?[]:['Đối tác']),'Thời hạn','Trạng thái ký','Giá trị','Cảnh báo',''],rows.map(({c,p,i})=>{
  const w=ctWarn(p,c,i),m=w[0],s=ctState(c),left=ddiff(c.end)
  return `<tr data-go="contractView:${p.id}:${i}"><td>${link(esc(c.no),'contractView:'+p.id+':'+i)}<div class="tiny">${esc(c.contract_type||c.title)}</div>${dealChip(p,c.opp)}</td>${inside?'':`<td>${partnerLink(p)}<div class="tiny">${esc(p.owner)}</div></td>`}<td class="one">${date(c.start)} – ${date(c.end)}<div class="tiny">${c.closed?'Đã chấm dứt':left<0?'Quá hạn '+-left+' ngày':'Còn '+num(left)+' ngày'}</div></td><td>${tag(s,ctCls(s))}<div class="tiny">${c.signing_hub_status?'SigningHub: '+esc(c.signing_hub_status):''}</div></td><td class="one">${+c.value?cash(+c.value):'—'}</td>
  <td class="ws-wcell">${m?`<div class="ws-inline ${m.lv}">${I(lvIcon[m.lv],16)}<span>${esc(m.t)}</span></div>${w.length>1?`<div class="tiny">và ${w.length-1} cảnh báo khác</div>`:''}`:'<span class="ws-none">Không có</span>'}</td><td>${ib('ChevronRight','contractView:'+p.id+':'+i,'Chi tiết')}</td></tr>`
 }).join(''))
}
const contractList=p=>`<section class="card"><div class="pad between wrap"><h2>Hợp đồng và phụ lục ${cnt(p.contracts.length)}</h2>${canWork(p)?btn('Ghi nhận hợp đồng','contract:'+p.id,'Plus','btn primary'):''}</div>${ctTable(contractRows(p),true)}</section>`
const fileLine=x=>/^https:/i.test(x)?safeUrl(x):`<span class="ws-file">${I('FileText',15)}<span class="cut">${esc(x)}</span></span>`
function ctShow(p,c,f){
 const v=ctVal(p,c,f),t=f[2]
 if(v==null||v===''||Array.isArray(v)&&!v.length)return '—'
 return f[0]==='account'?partnerLink(p):t==='file'?v.map(fileLine).join('<br>'):Array.isArray(v)?v.map(esc).join('<br>'):t==='date'?date(v):t==='datetime-local'?date(v)+(v.length>10?' '+clock(v):''):t==='money'?num(v)+' đ':t==='pct'?num(v,v%1?1:0)+'%':esc(v)
}
const ctRows=(p,c,k)=>ctGroups[k][1].filter(f=>f[0]!=='send_contract_status'||wsv.keys).map(f=>`<div class="frow"><b>${f[1]}${f[3]?' <i class="red">*</i>':''}${wsv.keys?`<span class="ct-key">${f[0]}</span>`:''}</b><span>${ctShow(p,c,f)}</span></div>`).join('')
function contractPage(p,i){
 const c=p.contracts[i],w=ctWarn(p,c,i),can=canWork(p),n=wsv.ctSide,at=p.id+':'+i,s=ctState(c)
 const rel=wsItems().filter(x=>x.p===p&&(x.o.contract===c.no||x.o.expiryKey===c.no||c.opp&&x.o.opp===c.opp))
 const cardOf=k=>`<section class="dcard"><header><h4>${ctGroups[k][0]}</h4><div class="tools">${can?ib('Pencil','ctEdit:'+at+':'+k,'Sửa '+ctGroups[k][0].toLowerCase(),16):''}</div></header><div class="cbody">${ctRows(p,c,k)}</div></section>`
 const tabs=[['work','Lịch hẹn & Công việc',rel.length],['pay','Thanh toán',c.payments.length],['hand','Bàn giao'],['notes','Ghi chú',c.notes.length],['hist','Thay đổi gần đây',c.hist.length]]
 const side=n==='pay'?contractPayBlock(p,i):n==='hand'?contractHandoverBlock(p,i)||empty('Chỉ áp dụng cho hợp đồng chính.')
 :n==='notes'?(can?`<div class="ws-note"><textarea id="ctNoteText" placeholder="Nhập ghi chú cho hợp đồng này" aria-label="Ghi chú"></textarea><div>${btn('Lưu ghi chú','ctNote:'+at,'','btn primary')}</div></div>`:'')+(c.notes.map(x=>`<article class="ws-noteitem"><p>${esc(x.text)}</p><small>${esc(x.by)} · ${date(x.at)} ${clock(x.at)}</small></article>`).join('')||empty('Chưa có ghi chú.'))
 :n==='hist'?c.hist.map(x=>`<div class="simpleline"><b class="small">${esc(x.text)}</b><div class="tiny">${esc(x.by)} · ${date(x.at)} ${clock(x.at)}</div></div>`).join('')
 :(can?`<div class="row wrap" style="margin-bottom:12px">${btn('Lịch hẹn',`wsNew:appt:${at}`,'CalendarPlus','btn compact')+btn('Công việc',`wsNew:job:${at}`,'Plus','btn compact')}</div>`:'')+(rel.map(x=>wsRow(x,true)).join('')||empty('Chưa có lịch hẹn hoặc công việc gắn với hợp đồng này.'))
 return `<div class="dw-head"><div class="dw-title"><div><div class="row tight wrap"><h1>${esc(c.no)}</h1>${tag(s,ctCls(s))}</div><small>${esc(c.title)} · ${esc(p.name)}</small></div></div><div class="actions">${btn(wsv.keys?'Ẩn khóa trường':'Hiện khóa trường','ctKeys','KeyRound','bo')}${can&&!c.closed&&!c.renewed?btn('Chấm dứt','endContract:'+at,'','bo')+(ctSigned(c)?c.kind==='Hợp đồng'?btn('Ghi nhận tái ký','contract:'+at,'FilePlus2','bp'):'':btn('Cập nhật ký','ctEdit:'+at+':sign','PenLine','bp')):''}${ib('X','ctBack','Đóng hợp đồng',21)}</div></div>
 <div class="dw-body">${w.length?`<section class="card pad ws-topwarn">${head('Cảnh báo '+cnt(w.length),'<span class="tiny">Tự ẩn khi đã xử lý xong</span>')}${warnList(w)}</section>`:`<div class="ws-ok">${I('CircleCheck',17)} Hợp đồng không có cảnh báo.</div>`}
 ${c.closed?help('Đã chấm dứt · '+esc(c.closed)):''}${c.renewed?help('Đã tái ký bằng '+esc(c.renewed)):''}${c.commit?`<p class="small" style="margin:0 0 14px"><b>Cam kết và điều khoản:</b> ${esc(c.commit)}${c.parent?' · Văn kiện gốc '+esc(c.parent):''}</p>`:''}
 <div class="ws-ct"><div>${['info','sign','term'].map(cardOf).join('')}</div><div>${['value','debt','recv'].map(cardOf).join('')}<section class="card ws-side"><nav>${tabs.map(([k,t,m])=>btn(t+(m?' '+cnt(m):''),'ctSide:'+k,'',n===k?'on':'')).join('')}</nav><div class="pad" style="min-width:0">${side}</div></section></div></div></div>`
}
function ctEdit(p,i,k){
 const c=p?.contracts[i];if(!c||!canWork(p)||!ctGroups[k])return
 const [title,fs]=ctGroups[k]
 const one=f=>{const v=ctVal(p,c,f),t=f[2],n=f[0],req=!!f[3]
  if(t==='ro')return field(f[1],n,v,'text',false,false,'disabled')
  if(t?.multi)return `<fieldset class="field wide" style="border:0"><span>${f[1]}${req?' <b class="red">*</b>':''}</span><div class="ct-multi">${t.multi.map((x,j)=>checkField(x,'m.'+n+'.'+j,(v||[]).includes(x))).join('')}</div></fieldset>`
  if(t==='file')return `<label class="field wide"><span>${f[1]}</span><input type="file" id="ctFile" accept=".pdf,.docx,.png,.jpg">${v?.length?`<small>Đang có: ${v.map(esc).join(', ')}</small>`:''}</label>`
  if(t==='money')return field(f[1]+' (đ)',n,v,'number',req,false,'min="0" step="1"')
  if(t==='pct')return field(f[1]+(f[1].includes('%')?'':' (%)'),n,v,'number',req,false,'min="0" max="100" step="0.1"')
  if(Array.isArray(t))return pick(n,f[1],v||'',t,req)
  return field(f[1],n,t==='datetime-local'?withTime(v):v,t==='number'?'number':t||'text',req,['name','extra_info','contract_address','credit_limit_text'].includes(n))}
 drawer(title,selectedPartner(p)+fs.map(one).join(''),'Lưu',f=>{
  const out={}
  for(const d of fs){const t=d[2],n=d[0]
   if(t==='ro')continue
   if(t?.multi){out[ctProp(d)]=t.multi.filter((x,j)=>f['m.'+n+'.'+j]);if(d[3]&&!out[ctProp(d)].length)return msg('Chọn ít nhất một mục ở '+d[1]+'.');continue}
   if(t==='file'){const x=$('#ctFile').files[0];if(x)out.files=[x.name,...(c.files||[])];continue}
   out[ctProp(d)]=['money','pct','number'].includes(t)?f[n]===''?'':+f[n]:f[n]
  }
  if(k==='info'){if(!out.no)return msg('Nhập số hợp đồng.');if(p.contracts.some(x=>x!==c&&bare(x.no)===bare(out.no)))return msg('Số hợp đồng đã tồn tại.')}
  if(k==='term'&&out.end<out.start)return msg('Ngày hết hạn phải sau ngày hiệu lực.')
  if(k==='sign'){
   if(out.contract_signing_status==='Đã ký'&&!out.signed)return msg('Nhập ngày ký khi chuyển sang Đã ký.')
   if(out.contract_signing_status!==c.contract_signing_status){if(out.contract_signing_status==='Đang ký'){c.sent=DAY;if(['','Chưa gửi'].includes(out.signing_hub_status))out.signing_hub_status='Chờ đối tác ký'}if(out.contract_signing_status==='Đã ký')out.signing_hub_status='Hoàn tất'}
  }
  const lab=Object.fromEntries(fs.map(d=>[ctProp(d),d[1]])),diff=Object.keys(out).filter(x=>String(out[x])!==String((x==='signed'||fs.some(d=>ctProp(d)===x&&d[2]==='datetime-local')?withTime(c[x]):c[x])??''))
  if(!diff.length)return close()
  const was=c.no;Object.assign(c,out);if(was!==c.no){p.contracts.forEach(x=>{if(x.parent===was)x.parent=c.no;if(x.renewed===was)x.renewed=c.no});[...p.tasks,...p.appts].forEach(x=>{if(x.contract===was)x.contract=c.no})}
  c.hist.unshift({at:stamp(),by:actor(),text:'Cập nhật '+diff.map(x=>lab[x]).join(', ')});done('Đã cập nhật hợp đồng')
 })
 const el=n=>$('.drawer [name="'+n+'"]')
 if(k==='term')for(const n of ['effective_date','end_date'])el(n).onchange=()=>{const a=el('effective_date').value,b=el('end_date').value;el('effective_start_date_text').value=dmy(a);el('effective_end_date_text').value=dmy(b);el('expiration_date').value=withTime(b,'23:59');el('contract_duration_months').value=months(a,b)}
 if(k==='debt')el('credit_limit_amount').oninput=e=>el('credit_limit_text').value=vnWords(e.target.value)
}

/* ---------- ĐIỀU PHỐI ---------- */
function secAction(s){
 const args=s.split(':'),[act,a,b]=args,p=a&&/^\d+$/.test(a)?get(a):null,i=b==null||b===''?undefined:+b,x=/^(appt|job)\./.test(a||'')?wsGet(a):null
 if(act.startsWith('lh'))return lhAction(act,a,b)
 const keep=(s,f)=>{const y=$(s)?.scrollTop||0;f();render();if($(s))$(s).scrollTop=y}
 switch(act){
 case 'mine':case 'active':q='';favOnly=false;typeFilter=salesFilter='';filterName='mine';statusFilter=act==='active'?'myActive':'';pageNo=1;go('list');break
 case 'overdue':Object.assign(lh,{q:'',own:'',kind:'job',cat:'',hide:{jnew:1,jdoing:1,jdone:1},view:'list',sel:DAY,cur:DAY,open:''});go('tasks');break
 case 'expiring':wsv.ctTab='exp';wsv.ctQ=wsv.ctOwner='';go('contracts');break
 case 'exportPicked':{pickExport=[...picked];action('exportList');pickExport=null;break}
 case 'pickNone':picked.clear();$('#listTable').innerHTML=listTable();break
 case 'warnAll':keep('.dw-body',()=>wsv.cardAll=!wsv.cardAll);break
 case 'editP':partnerForm(p);break
 case 'logFor':logForm(i,p);break
 case 'coTab':co.tab=a;route==='requests'?render():go('requests');break
 case 'coSeg':co.seg=a;render();break
 case 'coDir':co.dir=a;render();break
 case 'ctTab':wsv.ctTab=a;render();break
 case 'ctKeys':keep('.dw-body',()=>wsv.keys=!wsv.keys);break
 case 'ctSide':keep('.dw-body',()=>wsv.ctSide=a);break
 case 'contractView':if(!p?.contracts[i]||!owned(p))break;wsv.back=route==='partner'?location.hash.slice(1):route==='contracts'&&extra!==''?wsv.back||'contracts':route;wsv.ctSide='work';go('contracts/'+p.id+'/'+i);break
 case 'ctBack':go(wsv.back||'contracts');break
 case 'ctEdit':ctEdit(p,i,args[3]);break
 case 'ctRemind':wsForm('job',{p,ci:i,title:'Nhắc ký '+p.contracts[i].no,workType:'Gọi điện',origin:'Hợp đồng',day:addDay(DAY,1)});break
 case 'ctNote':{const t=$('#ctNoteText').value.trim();if(!t){toast('Nhập nội dung ghi chú.');break}keep('.dw-body',()=>{p.contracts[i].notes.unshift({at:stamp(),by:actor(),text:t});save()});toast('Đã lưu ghi chú');break}
 case 'wsNew':{const r=args[2]?get(args[2]):null;wsForm(a,{p:r,ci:args[3]==null?undefined:+args[3]});break}
 case 'wsEdit':if(x)wsForm(x.kind,{p:x.p,i:x.i});break
 case 'apptDone':if(x)apptDone(x);break
 case 'taskState':case 'check':{const y=$('.dw-body')?.scrollTop;updateTaskState(p,i);if($('.dw-body'))$('.dw-body').scrollTop=y;break}
 default:return false
 }
 return true
}
let pickExport=null
function workForm(p,i,deal=''){return wsForm('job',{p,i,opp:deal})}
document.addEventListener('input',e=>{
 if(e.target.id==='coQ'){co.q=e.target.value;$('#coList').innerHTML=coTable()}
 if(e.target.id==='ctQ'){wsv.ctQ=e.target.value;$('#ctTable').innerHTML=ctTable(ctFilter())}
})
document.addEventListener('change',e=>{
 const t=e.target
 if(t.id==='coSt'){co.st=t.value;render()}
 if(t.id==='ctOwner'){wsv.ctOwner=t.value;render()}
 if(t.dataset.pick){t.checked?picked.add(+t.dataset.pick):picked.delete(+t.dataset.pick);$('#listTable').innerHTML=listTable()}
 if('pickall' in t.dataset){$$('[data-pick]').forEach(x=>t.checked?picked.add(+x.dataset.pick):picked.delete(+x.dataset.pick));$('#listTable').innerHTML=listTable()}
})
// bấm vào ô chọn không mở hồ sơ
document.addEventListener('click',e=>{if(e.target.closest('.sec-reg label,.sec-reg [data-pickall]'))e.stopPropagation()},true)
render()
