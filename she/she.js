'use strict'
// SHE after-sales workspace. All state stays on this browser.
function sheHome(){
 const ps=db.partners.filter(owned),count=ps.filter(p=>p.status===active).length
 return pageHead('Tổng quan công việc',date(flowNow())+' · '+actor(),btn('Tạo công việc','task:','CalendarPlus')+btn('Thêm đối tác','new','Plus','btn primary'))+
 `<div class="col"><div class="statbox">${stat('Đối tác phụ trách',ps.length,'mine','UsersRound')+stat('Đang hoạt động',count,'active','BadgeCheck')+stat('Việc quá hạn',taskRows().filter(r=>!r.t.done&&taskState(r.t)==='Quá hạn').length,'overdue','Clock3')+stat('Hợp đồng sắp hết hạn',expires().length,'expiring','FileClock')}</div><div class="grid"><div class="col">
 <div class="card pad">${head('Theo dõi hợp đồng',link('Xem tất cả','nav:contracts'))}${expires().map(({p,c,i})=>`<div class="simpleline between wrap"><div>${partnerLink(p)}<div class="tiny">${esc(c.no)}</div></div>${tag('Còn '+delta(c.end)+' ngày','warn')+link('Chi tiết','contractView:'+p.id+':'+i)}</div>`).join('')||empty('Chưa có hợp đồng sắp hết hạn.')}</div></div>
 <div class="col">${taskPanel(null)}<section class="card pad">${head('Trạng thái đối tác')}${partnerStates.map(s=>`<div class="between simpleline">${s}<b>${ps.filter(p=>p.status===s).length}</b></div>`).join('')}</section></div></div></div>`
}
function sheWarnings(){
 const items=expires().map(({p,c,i})=>['Hợp đồng',p.name+' · '+c.no,'Còn '+delta(c.end)+' ngày','contractView:'+p.id+':'+i])
 for(const p of db.partners.filter(owned)){
  if(p.status===paused)items.push(['Tương tác',p.name,'Tạm ngừng theo dõi · Kiểm tra lần liên hệ gần nhất','nav:partner/'+p.id+'/logs'])
 }
 for(const {p,t,i} of taskRows())if(!t.done&&taskState(t)==='Quá hạn')items.push(['Công việc',p.name,t.title,'task:'+p.id+':'+i])
 const m=dp.end,query=n=>dp.query({s:n,e:n,view:'partner'}).group.a,prior=query(m-1)
 for(const {id,v} of query(m)){
 const prev=prior.find(x=>x.id===id)?.v.rev
 if(v.krev>v.rev)items.push(['KPI',dp.agents[id],rate(v.rev,v.krev)+' KPI tháng 12 · đến 14/12/2026','nav:reports/'+id+'/dec'])
 if(prev>0&&v.rev/14<prev/30)items.push(['Doanh thu',dp.agents[id],'Bình quân ngày giảm '+Math.round(100*(1-v.rev*30/14/prev))+'% so với tháng 11','nav:reports/'+id+'/dec'])
 }
 properties.forEach((name,i)=>{let a=hotelDay(0,i),b=hotelDay(-1,i);if(Math.abs(a.occ-b.occ)>=.1)items.push(['Hospitality',name,'Công suất 01/12 biến động '+Math.round((a.occ-b.occ)*100)+' điểm % so với hôm trước','hotelAlert:'+i])})
 return items
}
let warningFilter=''
function sheAlerts(){
 const all=sheWarnings(),rows=all.filter(x=>!warningFilter||x[0]===warningFilter)
 return pageHead('Cảnh báo','Dữ liệu minh họa · Hợp đồng trong 60 ngày, liên hệ quá hạn, doanh thu, KPI và công suất phòng.')+'<section class="card"><div class="pad filters">'+select('warnType',[['','Tất cả nhóm'],...new Set(all.map(x=>x[0]))],warningFilter,'Nhóm cảnh báo')+'</div>'+table(['Nhóm','Đối tượng','Nội dung',''],rows.map(([k,n,d,a])=>'<tr><td>'+tag(k,'warn')+'</td><td>'+esc(n)+'</td><td>'+esc(d)+'</td><td>'+link('Xem chi tiết',a)+'</td></tr>').join(''))+'</section>'
}
function sheContract(p,i){
 const c=p.contracts[i]
 const view=()=>{const form=$('.paperForm'),v=Object.fromEntries(new FormData(form)),short=v.print==='1'
 $('#paper').innerHTML='<center><small>BẢN MINH HỌA · '+esc(v.no)+'</small><h2>'+esc(short?'Tóm tắt hợp đồng':v.title)+'</h2><p>'+esc(v.kind)+' · '+esc(v.sign)+'</p></center><h3>Thông tin đối tác</h3><b>'+esc(p.legal||p.name)+'</b><p>Mã số thuế: '+esc(p.tax||'—')+'</p><p>Người phụ trách: '+esc(p.owner)+'</p><h3>Thời hạn hợp đồng</h3><p>Ngày ký: '+date(v.signed)+'</p><p>Hiệu lực từ '+date(v.start)+' đến '+date(v.end)+'</p><p>Giá trị: '+(v.value?num(v.value)+' đ':'—')+'</p>'+(short?'':'<h3>Cam kết và điều khoản</h3><p style="white-space:pre-wrap">'+esc(v.commit||'Chưa cập nhật')+'</p>')+'<h3>Thanh toán</h3>'+ (c.payments.map(y=>'<p>'+date(y.time)+' · '+num(y.paid)+' đ · '+esc(y.note||'')+'</p>').join('')||'Chưa ghi nhận thanh toán')
 }
 drawer('Chi tiết hợp đồng', '<div class="wide split"><div class="fields"><h3>Trạng thái ký</h3>'+field('Trạng thái','sign',c.sign||(c.signed?'Đã ký':'Chưa ký'),['Chưa ký','Đang ký','Đã ký'])+field('Link văn kiện gốc','file',c.file||'','url')+safeUrl(c.file)+'<h3>Thông tin hợp đồng</h3>'+field('Số hợp đồng / phụ lục','no',c.no,'text',true)+field('Tên văn kiện','title',c.title,'text',true)+field('Loại','kind',c.kind,'text',false,false,'readonly')+field('Ngày ký','signed',c.signed,'date')+field('Ngày hiệu lực','start',c.start,'date',true)+field('Ngày hết hạn','end',c.end,'date',true)+field('Giá trị (đ)','value',c.value,'number',false,false,'min="0"')+field('Cam kết và điều khoản','commit',c.commit,'textarea')+'<h3>Thông tin đối tác</h3>'+selectedPartner(p)+esc(p.legal)+'<br>'+esc(p.tax||'')+'<div class="row wrap">'+link('Ghi nhận thanh toán','payment:'+p.id+':'+i)+(!c.closed&&!c.renewed?link('Chấm dứt','endContract:'+p.id+':'+i)+link('Tái ký','contract:'+p.id+':'+i):'')+'</div></div><div class="preview"><div class="between">'+field('Bản in','print','0',[['0','Toàn văn minh họa'],['1','Tóm tắt']])+btn('In / Lưu PDF','printDoc','Printer')+'</div><article id="paper"></article></div></div>','Lưu thay đổi',f=>{
 if(f.start>f.end)return msg('Ngày hết hạn phải sau ngày bắt đầu.')
 if(f.file&&!/^https:\/\//i.test(f.file))return msg('Chỉ chấp nhận liên kết HTTPS.')
 if(f.sign==='Đã ký'&&!f.signed)return msg('Nhập ngày ký.')
 if(p.contracts.some(x=>x!==c&&bare(x.no)===bare(f.no)))return msg('Số hợp đồng đã tồn tại.')
 delete f.print;Object.assign(c,f);done('Đã cập nhật hợp đồng')
 })
 const form=$('.drawer');form.classList.add('paperForm');form.oninput=view;form.onchange=view;view()
}
const planCols=['Tháng','Đối tác','Đơn vị','Doanh thu','Lượt khách','Ngân sách']
function importPlan(){
 const menu=[['partner','Đối tác'],['pair','Đối tác theo đơn vị'],['unit','Đơn vị']]
 let pendingRows=[],snapshot=''
 drawer('Nhập KPI & Budget',field('Cấp giao KPI','scope',gridLevel==='unit'?'unit':unitFilter>=0?'pair':'partner',menu,false,true)+help('CSV UTF-8 · Tháng MM/YYYY · Số nguyên không âm, không dùng dấu phân cách hàng nghìn. Dòng trùng kỳ và phạm vi trong hệ thống sẽ được thay thế sau khi xác nhận.')+'<div class="wide">'+btn('Tải mẫu theo cấp đã chọn','planTemplate','Download')+'</div><input class="wide" type="file" accept=".csv" id="planFile"><div class="wide" id="planPreview"></div>','Xác nhận nhập',()=>{
 if(!pendingRows.length)return msg('Hãy chọn tệp hợp lệ.')
 if(snapshot!==localStorage.getItem(KPI))return msg('KPI vừa thay đổi. Hãy chọn lại tệp.')
 const both=pendingRows.flatMap(x=>[{...x,role:0},{...x,role:2}]),out=targetRows().filter(o=>!both.some(x=>samePlan(x,o)))
 localStorage.setItem(KPI,JSON.stringify(out.concat(both)))
 const first=pendingRows[0];gridLevel=first.level;gridMonth=first.m;unitFilter=first.park;channelFilter=-1;done('Đã nhập '+pendingRows.length+' dòng KPI','targets')
 })
 const scope=$('[name=scope]'),file=$('#planFile'),preview=$('#planPreview'),submit=$('.drawer [type=submit]'),role=dp.roles[mgr?0:2]
 submit.disabled=true
 const clear=()=>{pendingRows=[];submit.disabled=true;preview.innerHTML='';$('#error').textContent=''}
 scope.onchange=()=>{file.value='';clear()}
 const samePlan=(x,o)=>['m','role','level','id','park','c'].every(k=>x[k]===o[k])
 $('[data-go=planTemplate]').onclick=e=>{
 e.stopPropagation();const unit=scope.value==='unit',pair=scope.value==='pair'
 const rows=(unit?role.p:role.a.filter(i=>dp.byAgent[i]!==5)).flatMap(id=>(pair?role.p:[-1]).map(j=>[dp.ym(gridMonth),unit?'':dp.agents[id],unit?dp.parks[id]:pair?dp.parks[j]:'','','','']))
 csv('SHE_KPI_'+scope.value,[planCols,...rows])
 }
 file.onchange=async()=>{
 clear();const pick=file.files[0],mode=scope.value
 if(!pick)return
 if(pick.size>2000000)return msg('Tệp quá lớn. Giới hạn 2 MB.')
 const txt=await pick.text();if(file.files[0]!==pick||mode!==scope.value)return
 const lines=txt.replace(/^\uFEFF/,'').trim().split(/\r?\n/),sep=lines[0].includes(';')?';':','
 const read=line=>line.split(sep).map(x=>x.trim().replace(/^"|"$/g,'').replace(/""/g,'"').trim())
 if(read(lines.shift()).join('|')!==planCols.join('|'))return msg('Sai tiêu đề. Hãy tải đúng mẫu CSV.')
 const out=[],errors=[],old=targetRows();snapshot=localStorage.getItem(KPI)
 lines.forEach((l,i)=>{
 if(!l.trim())return
 const a=read(l),[period,partner,park,rev,guests,budget]=a,unit=mode==='unit',pair=mode==='pair'
 const fail=t=>errors.push('Dòng '+(i+2)+': '+t)
 if(a.length!==6)return fail('Cần đủ 6 cột')
 if(!rev&&!guests&&!budget)return
 const [mo,yr]=period.split('/').map(Number),m=yr*12+mo-1
 if(!/^(0[1-9]|1[0-2])\/\d{4}$/.test(period)||m<dp.end-23||m>dp.end)return fail('Tháng ngoài kỳ demo 01/2025–12/2026')
 const pi=dp.parks.indexOf(park),ai=dp.agents.indexOf(partner)
 if(unit?partner||!role.p.includes(pi):!role.a.includes(ai)||dp.byAgent[ai]===5||(pair?!role.p.includes(pi):!!park))return fail('Sai cấp giao, tên hoặc phạm vi phụ trách')
 if(![rev,guests,budget].every(x=>/^\d+$/.test(x)&&Number.isSafeInteger(+x)))return fail('Điền đủ 3 số nguyên không âm')
 const rec={m,role:mgr?0:2,level:unit?'unit':'partner',id:unit?pi:ai,park:pair?pi:-1,c:-1,krev:+rev,kguests:+guests,budget:+budget,by:actor(),at:stamp()}
 if(out.some(x=>samePlan(x,rec)))return fail('Trùng kỳ và đối tượng')
 out.push(rec)
 })
 preview.innerHTML='<b>'+out.length+' dòng hợp lệ · '+out.filter(x=>old.some(y=>samePlan(x,y))).length+' dòng thay thế</b>'+table(['Tháng','Đối tượng','Doanh thu','Khách','Ngân sách'],out.map(x=>'<tr>'+[dp.ym(x.m),x.level==='unit'?dp.parks[x.id]:dp.agents[x.id]+(x.park<0?'':' / '+dp.parks[x.park]),num(x.krev),num(x.kguests),num(x.budget)].map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join(''))
 if(errors.length)return msg(errors.slice(0,10).join('<br>'))
 if(!out.length)return msg('Chưa có dòng nào điền chỉ tiêu.')
 pendingRows=out;submit.disabled=false
 }
}
const properties=['Khách sạn Mây Núi','Resort Vịnh Xanh','Khách sạn Hồ Tây','Khu nghỉ dưỡng Cát Trắng']
const hotelTabs=['Khách sạn 360','Tổng quan','Lịch công suất','Pickup và cảnh báo','Giá và cơ cấu','Vận hành','So sánh cơ sở']
let hs={start:'2026-12-01',end:'2027-03-13',site:0,view:0}
const hDate=n=>new Date(Date.UTC(2026,11,1+n)).toISOString().slice(0,10)
const hNum=d=>Math.round((Date.parse(d)-Date.parse('2026-12-01'))/86400000)
function hotelDay(n,i){
 const cap=[90,162,128,210][i],sold=Math.round(cap*Math.min(.99,Math.max(.13,.72+.17*Math.sin(n*1.1+i*2)-Math.max(n-23,0)*.0035+.08*Math.cos(n*.14+i))))
 const pickup=Math.round(Math.cos(n*.4+i)*5+3),adr=1420000+280000*i+Math.round((1+Math.sin(n*.25+i))*190)*1000,arr=Math.round(sold*.31),out=arr+Math.round(Math.sin(n)*5)
 return {i,n,cap,sold,occ:sold/cap,rev:sold*adr,pickup,arr,out}
}
function hotelData(){
 const rows=[]
 for(let n=hNum(hs.start);n<=hNum(hs.end);n++)properties.forEach((_,i)=>{if(hs.view===6||hs.site<0||hs.site===i)rows.push(hotelDay(n,i))})
 return rows
}
function hotelSum(a){
 const sum=k=>a.reduce((t,v)=>t+v[k],0),cap=sum('cap'),sold=sum('sold'),rev=sum('rev')
 return [num(cap),num(sold),num(sold/cap*100,1)+'%',num(Math.round(rev/sold))+' đ',num(Math.round(rev/cap))+' đ',cash(rev)]
}
function hotelGrid(rows){
 const v=hs.view,groups=new Map()
 for(const r of rows){
 const k=v===6?properties[r.i]:[2,3,5].includes(v)?date(hDate(r.n)):v===1?(r.n<=22?'Đến 23/12/2026':'Đặt trước từ 24/12/2026'):hDate(r.n).slice(0,7)
 if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)
 }
 let cols=[v===6?'Cơ sở':v===1?'Giai đoạn':v===0?'Tháng':'Ngày ở','Đêm phòng khả dụng','Đêm phòng bán','Công suất','ADR','RevPAR','Doanh thu phòng']
 const data=[...groups].map(([k,a])=>{
 const sum=key=>a.reduce((t,x)=>t+x[key],0),x=hotelSum(a)
 if(v===3){cols=['Ngày ở','Đêm đã đặt','Thay đổi 24 giờ','Công suất','Cảnh báo'];return [k,x[1],num(sum('pickup')),x[2],sum('pickup')<0?'Giảm đặt phòng':sum('sold')/sum('cap')>.85?'Công suất cao':'Ổn định']}
 if(v===5){cols=['Ngày ở','Nhận phòng','Trả phòng','Phòng đã bán','Phòng còn trống'];return [k,num(sum('arr')),num(sum('out')),x[1],num(sum('cap')-sum('sold'))]}
 if(v===4){cols=['Tháng','ADR','Trực tiếp','Đại lý','OTA','Tổng đêm bán'];const total=sum('sold'),direct=Math.round(total*.35),agency=Math.round(total*.4);return[k,x[3],num(direct),num(agency),num(total-direct-agency),x[1]]}
 return [k,...x]
 })
 return [cols,...data]
}
function sheHotels(){
 const rows=hotelData(),vals=hotelSum(rows),[headers,...body]=hotelGrid(rows)
 return pageHead('Hospitality','Dữ liệu mô phỏng đến 23/12/2026 · Ngày ở sau mốc này thể hiện số phòng đặt trước.',btn('Xuất CSV','hotelCsv','Download'))+
 '<div class="col hotel"><section class="card pad"><div class="filters">'+field('Ngày ở từ','arrival',hs.start,'date')+field('Đến ngày','departure',hs.end,'date')+field('Cơ sở','hotelChoice',hs.view===6?-1:hs.site,[[-1,'Tất cả cơ sở'],...properties.map((p,i)=>[i,p])],false,false,hs.view===6?'disabled':'')+btn('Xem','hotelApply','Search','btn primary')+'</div><div class="row wrap">'+['Còn lại tháng này','Tháng sau','30 ngày tới','90 ngày tới','Tháng trước'].map((x,i)=>btn(x,'hotelQuick:'+i,'','btn compact')).join('')+'</div><p class="red" id="hError"></p></section><div class="row wrap">'+hotelTabs.map((x,i)=>btn(x,'hotelTab:'+i,'','btn compact '+(i===hs.view?'primary':''))).join('')+'</div><div class="between"><h2>'+esc(hs.view===6?'So sánh tất cả cơ sở':properties[hs.site]||'Tất cả cơ sở')+'</h2><span>'+date(hs.start)+' – '+date(hs.end)+'</span></div><div class="statbox">'+['Công suất','ADR · Giá phòng bình quân','RevPAR · Doanh thu/phòng khả dụng','Doanh thu phòng'].map((x,i)=>'<div class="card stat"><span>'+x+'</span><b>'+vals[i+2]+'</b></div>').join('')+'</div><section class="card pad"><h3>'+['Theo tháng','Phòng đã bán và đặt trước','Công suất từng ngày','Biến động đặt phòng trong 24 giờ','Giá và cơ cấu theo kênh','Nhận và trả phòng dự kiến','Hiệu quả từng cơ sở'][hs.view]+'</h3>'+table(headers,body.map(row=>'<tr>'+row.map((x,j)=>'<td>'+esc(x)+(j===3&&hs.view===2?'<div class="hbar" style="width:'+parseFloat(x.replace(',','.'))+'%"></div>':'')+'</td>').join('')+'</tr>').join(''))+'</section></div>'
}
function sheAction(act,a){
 switch(act){
 case 'importPlan':importPlan();break
 case 'printDoc':window.print();break
 case 'hotelCsv':csv('Hospitality_'+hs.start+'_'+hs.end,hotelGrid(hotelData()));break
 case 'hotelAlert':hs={site:+a,view:2,start:hDate(0),end:hDate(6)};go('hotels');break
 case 'hotelTab':hs.view=+a;render();break
 case 'hotelQuick':{const [x,y]=[[23,30],[31,61],[23,52],[23,112],[-30,-1]][+a];hs.start=hDate(x);hs.end=hDate(y);if(hs.view!==6)hs.site=+$('[name=hotelChoice]').value;render();break}
 case 'hotelApply':{const start=$('[name=arrival]').value,end=$('[name=departure]').value
 if(!start||!end||end<start||hNum(end)-hNum(start)>365){$('#hError').textContent='Chọn khoảng ngày hợp lệ, tối đa 366 ngày.';return true}
 Object.assign(hs,{start,end});if(hs.view!==6)hs.site=+$('[name=hotelChoice]').value;render();break}
 default:return false
 }
 return true
}
document.addEventListener('change',e=>{if(e.target.id==='warnType'){warningFilter=e.target.value;render()}})
render()
