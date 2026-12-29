'use strict'
// Dữ liệu mô phỏng bổ sung cho 4 module SHE: Đối tác, Hợp đồng, Lịch & Công việc, KPI & Budget.
// Chỉ điền trường còn thiếu, không ghi đè nội dung người dùng đã nhập.
const bpGroups=[
 ['Định danh',[['owner','Nhân viên','user'],['tax','Mã số thuế'],['bpId','Business Partner ID','ro'],['nameVi','Tên doanh nghiệp bằng tiếng Việt'],['legal','Tên pháp lý đầy đủ của công ty bằng Tiếng Việt','text',1],['legalEn','Tên pháp lý đầy đủ của công ty bằng tiếng nước ngoài'],['shortName','Tên công ty viết tắt'],['bpFrom','Hợp đồng từ ngày','date'],['bpTo','Hợp đồng đến ngày','date'],['bpGroupName','BP grouping name']]],
 ['Hồ sơ đính kèm',[['fGpkd','File GPKD','file'],['fTravel','Giấy phép ĐKKD lữ hành','file'],['fLogo','Logo công ty','file'],['fAuth','Giấy ủy quyền','file']]],
 ['Địa chỉ',[['address','Địa chỉ'],['addressEn','Registered address'],['region','Vùng/Miền',['','Miền Bắc','Miền Trung','Miền Nam','Nước ngoài']],['ward','Phường/Xã'],['district','Quận/Huyện'],['city','Tỉnh/TP'],['country','Quốc gia'],['countryEn','Country']]],
 ['Liên hệ',[['mailSign','Email nhận tài khoản Ký hợp đồng','email',1],['mailContact','Email contact','email'],['mailBill','Email nhận hóa đơn','email'],['phone1','Số điện thoại','tel',1],['phone2','SĐT 2','tel']]],
 ['Đại diện pháp luật',[['rep','Đại diện pháp luật'],['repEn','Representative'],['repSex','Giới tính đại diện pháp luật',['','Nam','Nữ']],['repJob','Chức danh đại diện pháp luật'],['repTitle','Title']]],
 ['Phân phối',[['bizName','Tên doanh nghiệp'],['distChannel','Distribution Channel',['','B2B','OTA','API','Corporate']]]]
]
const sapFields=[['sapGroup','Nhóm BP',['','Khách hàng nội địa','Khách hàng nước ngoài'],1],['sapType','BP Type',['','Z001 - Khách lẻ','Z002 - B2B cho doanh nghiệp'],1],['sapGrouping','BP grouping'],['sapKind','Loại hình doanh nghiệp',['','04 Công ty cổ phần','05 Công ty trách nhiệm hữu hạn','09 Pháp nhân nước ngoài'],1],['sapCountry','Mã Quốc gia','text',1],['sapRegion','Region','text',1],['sapTax','taxType',['','Z00003 Mã số thuế','Z00009 Mã số thuế nước ngoài'],1]]
const accTables={
 main:['Tài khoản quản lý',[['name','Họ và tên','text',1],['job','Chức vụ'],['phone','Số điện thoại','tel',1],['email','Email','email']]],
 sub:['Tài khoản phụ',[['name','Họ và tên','text',1],['job','Chức vụ'],['email','Email','email'],['phone','Số điện thoại','tel']]],
 bank:['Tài khoản ngân hàng',[['no','Số tài khoản','text',1],['bank','Ngân hàng','text',1],['holder','Tên chủ tài khoản','text',1]]],
 sap669:['Đồng bộ SAP 669',[['retail','BP khách lẻ',['Không','Có']],['chan','Kênh bán',['B2B','OTA','API','Corporate']],['group','Mã nhóm khách',['Lữ hành','Đại lý','Khách sạn','Doanh nghiệp']],['foc','Nhóm FOC',['Lữ hành/Khách sạn','Đại lý','Không áp dụng']]]]
}
const signStates=['Chưa ký','Đang ký','Đã ký'],hubStates=['','Chưa gửi','Chờ đối tác ký','Chờ Sun ký','Hoàn tất','Từ chối']
const ctClasses=['Bộ hợp đồng nguyên tắc','Phụ lục giá','Phụ lục gia hạn','Hợp đồng dịch vụ','Biên bản ghi nhớ'],ctPartner=['','Đối tác Lữ Hành - Travel Agency Partner','Đối tác OTA - Online Travel Agency','Đối tác API - API Partner','Khách doanh nghiệp - Corporate'],ctTicket=['','Trực tiếp trên Tài Khoản/ Directly on Account','Qua API/ Via API','Xuất vé tại quầy/ At Counter']
const apptTypes=['Gặp trực tiếp','Họp trực tuyến','Gọi điện','Khảo sát / Chuyến thăm','Đón đoàn','Ký kết','Sự kiện / Hội chợ'],apptIcons=['UsersRound','Video','Phone','MapPin','Plane','FileSignature','Megaphone']
const jobPriority=['Cao','Trung bình','Thấp']

function wsSeed(){
 let changed=false
 const rep=[['Lê Minh An','Le Minh An','Nam'],['Phạm Thu Giang','Pham Thu Giang','Nữ'],['Đặng Quốc Bảo','Dang Quoc Bao','Nam'],['Vũ Khánh Chi','Vu Khanh Chi','Nữ'],['Bùi Đức Long','Bui Duc Long','Nam'],['Hồ Mai Phương','Ho Mai Phuong','Nữ']]
 const place=[['Phường Mẫu 1','Hà Nội','Miền Bắc','100000'],['Phường Mẫu 2','Đà Nẵng','Miền Trung','550000'],['Phường Mẫu 3','TP. Hồ Chí Minh','Miền Nam','700000']]
 const banks=['Ngân hàng Mẫu A','Ngân hàng Mẫu B','Ngân hàng Mẫu C']
 for(const p of db.partners){
  if(p.ws)continue
  changed=true;p.ws=1
  for(const k in accTables)p[k]??=[]
  if(p.id>=original.PARTNERS.length)continue
  const n=p.id,r=rep[n%6],vn=p.country==='Việt Nam',o=original.PARTNERS[n],g=place[{VMB:0,VMT:1,VMN:2}[o.vung]??0]
  const slug=bare(p.name).slice(0,14),mail=x=>x+'@'+slug+'.example',ph=k=>'0900 '+String(n+1).padStart(3,'0')+' '+String(k).padStart(3,'0')
  const put=v=>{for(const k in v)if(!p[k])p[k]=v[k]}
  const noBp=[4,11,13,14].includes(n),noFile=[5,11,13].includes(n)
  put({bpId:noBp?'':'10'+String(20260+n*37),nameVi:p.legal,legalEn:p.name.toUpperCase()+' COMPANY LIMITED',shortName:p.name,bpFrom:'2026-01-01',bpTo:o.hdnt?.het||'',bpGroupName:vn?'Lữ hành trong nước':'Đối tác quốc tế',
   fGpkd:noFile?'':'GPKD_'+slug+'_mau.pdf',fTravel:n%3===0?'GP_lu_hanh_'+slug+'_mau.pdf':'',fLogo:n%4===0?'logo_'+slug+'.png':'',
   address:(12+n*7)+' Đường Minh Họa, '+g[0]+', '+g[1],addressEn:(12+n*7)+' Minh Hoa Street, Sample Ward '+g[0].slice(-1)+', '+norm(g[1]).replace(/\b[a-z]/g,x=>x.toUpperCase()),region:g[2],ward:g[0],city:g[1],countryEn:vn?'Vietnam':'',
   mailSign:n===11?'':mail('kyhopdong'),mailBill:mail('hoadon'),mailContact:n%2?mail('lienhe'):'',phone1:ph(100),phone2:n%3?'':ph(200),
   rep:r[0],repEn:r[1],repSex:r[2],repJob:'Giám đốc',repTitle:'Director',bizName:p.name,distChannel:{OTA:'OTA',API:'API',Corp:'Corporate'}[p.channel]||'B2B',
   sapGroup:n===4?'':vn?'Khách hàng nội địa':'Khách hàng nước ngoài',sapType:'Z002 - B2B cho doanh nghiệp',sapGrouping:'',sapKind:/CP |CỔ PHẦN/.test(p.legal)?'04 Công ty cổ phần':'05 Công ty trách nhiệm hữu hạn',sapCountry:'VN',sapRegion:g[3],sapTax:'Z00003 Mã số thuế',syncB2B:'2026-12-20T22:00'})
  const q=rep[(n+2)%6],s=rep[(n+4)%6]
  p.main=[{name:q[0],job:'Trưởng phòng kinh doanh',phone:ph(300),email:mail('quanly')}]
  p.sub=[{name:s[0],job:'Điều hành tour',email:mail('dieuhanh'),phone:ph(400)}]
  if(n%2===0)p.sub.push({name:rep[(n+5)%6][0],job:'Kế toán',email:mail('ketoan'),phone:ph(500)})
  p.bank=n===11?[]:[{no:'0000 0000 '+String(1001+n),bank:banks[n%3],holder:p.legal}]
  p.sap669=noBp?[]:[{retail:'Không',chan:p.distChannel,group:p.channel==='Corp'?'Doanh nghiệp':/Đại lý/.test(p.category)?'Đại lý':'Lữ hành',foc:'Lữ hành/Khách sạn'}]
  const extra={
   0:[{no:'HĐNT-2027-001',title:'Hợp đồng nguyên tắc năm 2027',sign:'Đang ký',hubId:'SH-270001',hub:'Chờ đối tác ký',sent:'2026-12-10',initial:'Đã ký nháy',initialAt:'2026-12-09',start:'2027-01-01',startEn:'2027-01-01',end:'2027-12-31',files:['HDNT_2027_KKday_du_thao.pdf']}],
   4:[{no:'HĐNT-2027-004',title:'Hợp đồng nguyên tắc năm 2027',sign:'Chưa ký',hub:'Chưa gửi',start:'2027-01-01',startEn:'2027-01-10',end:'2027-12-31',files:[],ptype:'',ticket:''}],
   11:[{no:'HĐDV-2026-031',title:'Hợp đồng dịch vụ hội nghị khách hàng',cls:ctClasses[3],sign:'Chưa ký',hub:'Chưa gửi',start:'2026-12-15',startEn:'2026-12-15',end:'2027-03-31',files:['HDDV_du_thao_v3.docx']}]
  }[n]||[]
  for(const c of extra)if(!p.contracts.some(x=>x.no===c.no))p.contracts.push({kind:'Hợp đồng',signed:'',commit:'Điều khoản minh họa.',payments:[],...c})
  p.contracts.forEach((c,i)=>{
   if(!c.sign){c.sign='Đã ký';c.signed||='2025-12-26'}
   const signed=c.sign==='Đã ký'
   c.files??=n===5&&i===0?[]:[c.no.replace(/[^\w-]/g,'_')+'_ban_ky.pdf']
   c.hubId??=signed?'SH-26'+String(n*100+i).padStart(4,'0'):'';c.hub??=signed?'Hoàn tất':'';c.initial??=signed?'Đã ký nháy':'';c.initialAt??=c.signed||''
   c.condition??=signed?'Bản gốc đã lưu':'';c.cls??=c.kind==='Phụ lục'?ctClasses[1]:ctClasses[0];c.info??='';c.startEn??=c.start
   c.ptype??=ctPartner[p.channel==='API'?3:p.category==='OTA'?2:p.channel==='Corp'?4:1];c.ticket??=ctTicket[p.channel==='API'?2:1];c.annex??=''
   c.notes??=i===0&&n===0?[{at:'2026-12-18T10:20',by:ME,text:'Đối tác đề nghị giữ hạn mức công nợ như năm 2026. Đã chuyển Pháp chế xem.',tags:'tái ký, công nợ',star:true}]:[]
   c.hist??=[{at:(c.sent||c.signed||'2026-12-14')+'T09:00',by:p.owner,text:c.sent?'Gửi hồ sơ ký lên SigningHub':signed?'Cập nhật trạng thái ký: Đã ký':'Tạo hợp đồng'}]
  })
  const A=(title,type,day,from,to,place,more={})=>({title,type:apptTypes[type],start:'2026-12-'+day+'T'+from,end:'2026-12-'+day+'T'+to,place,owner:p.owner,remind:'30',note:'',...more})
  p.appts=({
   0:[A('Họp chốt giá API năm 2027',1,21,'10:00','11:00','Phòng họp trực tuyến',{contact:p.contacts[0]?.name,note:'Chuẩn bị bảng giá và danh sách sản phẩm mở bán.'}),A('Gọi nhắc ký hợp đồng 2027 trên SigningHub',2,22,'09:00','09:20','Điện thoại',{contract:'HĐNT-2027-001'}),A('Gặp bộ phận kỹ thuật kiểm tra mã sản phẩm',0,17,'14:00','15:30','Văn phòng đối tác')],
   4:[A('Đón đoàn khảo sát Fansipan',4,23,'08:00','16:30','Ga đi cáp treo Fansipan'),A('Trao đổi điều khoản hợp đồng 2027',0,21,'15:00','16:00','Văn phòng Ban Kinh doanh SHE',{contract:'HĐNT-2027-004'})],
   5:[A('Khảo sát điểm đến Hạ Long cùng đại lý',3,24,'08:30','12:00','Hạ Long'),A('Ký phụ lục giá quý I/2027',5,29,'10:00','10:30','Văn phòng đối tác')],
   11:[A('Rà soát dự thảo hợp đồng sự kiện',1,22,'14:00','15:00','Phòng họp trực tuyến',{contract:'HĐDV-2026-031'})],
   1:[A('Họp tổng kết chiến dịch cuối năm',1,21,'14:00','15:00','Phòng họp trực tuyến')],
   2:[A('Gặp trao đổi chính sách đoàn 2027',0,22,'10:00','11:30','TP. Hồ Chí Minh')],
   3:[A('Gọi đối soát công nợ',2,23,'09:30','10:00','Điện thoại')]
  })[n]||[]
  const J=(title,workType,due,more={})=>({title,workType,due,owner:p.owner,origin:'Thủ công',created:'2026-12-18T09:00',done:false,priority:'Trung bình',...more})
  const jobs={0:[J('Gọi nhắc đối tác ký hợp đồng 2027','Gọi điện','2026-12-22T17:00',{priority:'Cao',origin:'Hợp đồng',contract:'HĐNT-2027-001'}),J('Tổng hợp sản lượng tháng 11','Báo cáo','2026-12-18T17:00',{done:true,accepted:'2026-12-17T09:00',completed:'2026-12-18T15:00',result:'Đã gửi đối tác.'})],
   4:[J('Bổ sung thông tin tạo BP trên SAP','Xử lý hồ sơ','2026-12-21T17:00',{priority:'Cao',origin:'Cảnh báo'})],5:[J('Xin bản GPKD mới nhất','Xử lý hồ sơ','2026-12-23T17:00')],
   11:[J('Đôn đốc ký hợp đồng dịch vụ','Soạn hợp đồng','2026-12-19T17:00',{priority:'Cao',origin:'Hợp đồng',contract:'HĐDV-2026-031'})]}[n]||[]
  for(const j of jobs)if(!p.tasks.some(t=>t.title===j.title))p.tasks.push(j)
 }
 // Lịch hẹn mẫu rải trong tháng để màn lịch có đủ các trạng thái.
 if(!db.lhSeed){
  changed=true;db.lhSeed=1
  const T=[['Chăm sóc định kỳ',0],['Họp đối soát sản lượng',1],['Gọi xác nhận nhu cầu Tết',2],['Khảo sát dịch vụ',3],['Đón đoàn famtrip',4],['Trao đổi chính sách giá 2027',1],['Gặp giới thiệu sản phẩm mới',0],['Mời dự sự kiện tri ân đối tác',6]],H=['08:30','09:30','10:30','14:00','15:30','16:30']
  let k=0
  db.partners.filter(p=>p.id<original.PARTNERS.length&&p.status!==draft).forEach(p=>{
   const own=[p.owner,p.support].includes(ME);p.appts??=[]
   p.appts.forEach((o,i)=>{o.st??=i%2?'pending':'confirmed'})
   for(let j=0;j<(own?8:3);j++,k++){
    const d=1+(k*11)%30,w=new Date(Date.UTC(2026,11,d)).getUTCDay();if(w===0||d===21)continue
    const [title,t]=T[(k+j)%8],h=H[(k+Math.floor(k/6))%6],past=d<21,day='2026-12-'+String(d).padStart(2,'0')
    p.appts.push({title,type:apptTypes[t],start:day+'T'+h,end:day+'T'+String(+h.slice(0,2)+1).padStart(2,'0')+h.slice(2),place:t===2?'Điện thoại':t===1?'Phòng họp trực tuyến':'Văn phòng đối tác',owner:p.owner,remind:'30',note:'',st:k%3?'confirmed':'pending',...(past?(k%9===4?{noshow:true,result:'Khách quên lịch'}:k%9===7?{cancelled:true,result:'Trùng lịch'}:k%5===2?{}:{done:true,result:'Pass, còn tiềm năng'}):{})})
   }
  })
 }
 for(const p of db.partners){
  p.appts??=[]
  p.contracts.forEach(c=>{if(c.files)return;changed=true;Object.assign(c,{files:c.file?[c.file]:[],hub:'',hubId:'',initial:'',initialAt:'',condition:'',cls:c.kind==='Phụ lục'?ctClasses[1]:ctClasses[0],info:'',startEn:c.start,ptype:'',ticket:'',annex:'',notes:[],hist:[{at:stamp(),by:actor(),text:'Ghi nhận hợp đồng'}],sign:c.sign||(c.signed?'Đã ký':'Chưa ký')})})
 }
 if(changed)save()
}
