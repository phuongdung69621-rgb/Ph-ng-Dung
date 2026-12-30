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
// Hospitality: một màn Khách sạn 360, so với cùng kỳ hoặc khoảng tự chọn, có KPI theo tháng cho từng khách sạn.
const properties=['Khách sạn Mây Núi','Resort Vịnh Xanh','Khách sạn Hồ Tây','Khu nghỉ dưỡng Cát Trắng']
const hotelCap=[90,162,128,210],HKPI='after-sale-sun-bkd-she-hotel-kpi-v1'
// Cùng bộ lọc thời gian với màn Doanh thu & KPI. s, e là số thứ tự tháng (năm * 12 + tháng - 1).
const hEndM=2026*12+11,hFirst='2024-01-01',hLast='2027-03-31',hToday='2026-12-23'
const hStart=()=>({time:'month',s:hEndM,e:hEndM,start:'2026-12-01',end:'2026-12-31',site:-1,two:false,b0:'',b1:''})
let hs=hStart(),ht=null,hkMonth='2026-12'
const hDate=n=>new Date(Date.UTC(2026,11,1+n)).toISOString().slice(0,10)
const hNum=d=>Math.round((Date.parse(d)-Date.parse('2026-12-01'))/86400000)
const hEnd=ym=>new Date(Date.UTC(+ym.slice(0,4),+ym.slice(5,7),0)).toISOString().slice(0,10)
const hShift=(ym,n)=>new Date(Date.UTC(+ym.slice(0,4),+ym.slice(5,7)-1+n,1)).toISOString().slice(0,7)
const hLastYear=d=>{const m=+d.slice(0,4)-1+d.slice(4,7),z=hEnd(m);return m+d.slice(7)>z?z:m+d.slice(7)}
const hMonthName=ym=>ym.slice(5)+'/'+ym.slice(0,4)
const hSpan=([a,b])=>a===b?date(a):date(a)+' – '+date(b)
const hShort=([a,b])=>a===b?date(a):(a.slice(0,4)===b.slice(0,4)?date(a).slice(0,5):date(a))+' – '+date(b)
const hKey=m=>Math.floor(m/12)+'-'+String(m%12+1).padStart(2,'0')
const hName=z=>z.time==='day'?(z.start===z.end?'Ngày '+date(z.start):hShort([z.start,z.end])):z.time==='month'?'Tháng '+hMonthName(hKey(z.e)):z.time==='quarter'?'Quý '+(Math.floor(z.e%12/3)+1)+'/'+Math.floor(z.e/12):z.time==='year'?'Năm '+Math.floor(z.e/12):hMonthName(hKey(z.s))+' – '+hMonthName(hKey(z.e))
const hDays=([a,b])=>hNum(b)-hNum(a)+1
// Khoảng liền trước: tròn tháng thì lùi đủ số tháng, còn lại lùi đúng số ngày.
function hBefore([a,b]){
 let r
 if(a.endsWith('-01')&&b===hEnd(b.slice(0,7))){const n=(+b.slice(0,4)-+a.slice(0,4))*12+ +b.slice(5,7)-+a.slice(5,7)+1;r=[hShift(a.slice(0,7),-n)+'-01',hEnd(hShift(b.slice(0,7),-n))]}
 else r=[hDate(hNum(a)-hDays([a,b])),hDate(hNum(a)-1)]
 return r[1]<hFirst?[a,b]:[r[0]<hFirst?hFirst:r[0],r[1]]
}
// KPI giao theo tháng gồm công suất và ADR. RevPAR và doanh thu phòng tính ra từ hai số này.
const hotelKpiRows=()=>JSON.parse(localStorage.getItem(HKPI)||'{}')
function hotelKpi(i,ym,saved=hotelKpiRows()){
 const own=saved[i+'|'+ym];if(own)return own
 const m=+ym.slice(5,7)-1,y=+ym.slice(0,4)
 return {occ:Math.round(([72,70,74,68][i]+[0,1,-2,-1,1,4,6,5,-1,-2,-1,2][m]+(y-2026))*10)/10,adr:Math.round((1620000+285000*i)*(1+[0,.02,-.01,0,.02,.05,.06,.05,-.01,-.02,0,.03][m])*(1+.05*(y-2026))/10000)*10000}
}
function hotelDay(n,i){
 const cap=hotelCap[i],old=Math.max(0,2026-+hDate(n).slice(0,4)),sold=Math.round(cap*Math.min(.99,Math.max(.13,.72+.17*Math.sin(n*1.1+i*2)-Math.max(n-23,0)*.0035+.08*Math.cos(n*.14+i)-.035*old)))
 const adr=Math.round((1420000+280000*i+Math.round((1+Math.sin(n*.25+i))*190)*1000)*(1-.06*old)/1000)*1000
 return {i,n,cap,sold,occ:sold/cap,rev:sold*adr}
}
function hotelData([a,b],site=hs.site){
 const rows=[],saved=hotelKpiRows(),memo={}
 for(let n=hNum(a);n<=hNum(b);n++)properties.forEach((_,i)=>{
  if(site>=0&&site!==i)return
  const ym=hDate(n).slice(0,7),k=memo[i+ym]||(memo[i+ym]=hotelKpi(i,ym,saved)),r=hotelDay(n,i)
  rows.push({...r,ym,ksold:r.cap*k.occ/100,krev:r.cap*k.occ/100*k.adr})
 })
 return rows
}
// Cộng số đêm và doanh thu trước rồi mới chia, nên gộp nhiều ngày hay nhiều khách sạn vẫn đúng.
function hotelSum(a){
 const sum=k=>a.reduce((t,v)=>t+v[k],0),cap=sum('cap'),sold=sum('sold'),rev=sum('rev'),ks=sum('ksold'),kr=sum('krev')
 return {cap,sold,occ:sold/cap,adr:sold?rev/sold:0,revpar:rev/cap,rev,k:{occ:ks/cap,adr:kr/ks,revpar:kr/cap,rev:kr}}
}
const hMoney=v=>num(Math.round(v))+' đ',hPct=v=>num(v*100,1)+'%'
const hMetrics=[['occ','Công suất',hPct],['adr','ADR · Giá phòng bình quân',hMoney],['revpar','RevPAR · Doanh thu/phòng khả dụng',hMoney],['rev','Doanh thu phòng',cash]]
// Tròn tháng thì cùng kỳ cũng lấy trọn tháng, kể cả tháng 2 năm nhuận.
const hLastYears=({time,start,end})=>[hLastYear(start),time!=='day'&&end===hEnd(end.slice(0,7))?hEnd(hLastYear(end.slice(0,7)+'-01').slice(0,7)):hLastYear(end)]
const hOld=()=>hs.two?[hs.b0,hs.b1]:hLastYears(hs)
const hDiff=(k,a,b)=>k==='occ'?a-b:b?a/b-1:0
const hDiffText=(k,a,b)=>{const d=hDiff(k,a,b),flat=Math.abs(d)<.0005;return (flat?'':d>0?'+':'−')+num(flat?0:Math.abs(d)*100,1)+(k==='occ'?' điểm %':'%')}
const hDelta=(k,a,b)=>{const d=hDiff(k,a,b);return `<span class="hdelta ${Math.abs(d)<.0005?'':d>0?'up':'down'}">${hDiffText(k,a,b)}</span>`}
const hReach=(v,k)=>tag(rate(v,k),v>=k?'good':'warn')
const hGroup=(rows,by)=>{const m=new Map();for(const r of rows){if(!m.has(r[by]))m.set(r[by],[]);m.get(r[by]).push(r)}return [...m].map(([k,a])=>[k,hotelSum(a)])}
const hSeg=(act,items,val)=>`<div class="ws-seg" role="group">${items.map(([v,t])=>`<button type="button" class="${v===val?'on':''}" aria-pressed="${v===val}" data-go="${act}:${v}">${t}</button>`).join('')}</div>`
const hChips=[['Ngày mới nhất',22,22],['7 ngày gần nhất',16,22],['30 ngày gần nhất',-7,22],['30 ngày tới',23,52],['90 ngày tới',23,112]]
const hPop=()=>$('#htPop')
function hClose(){const p=hPop();if(p){p.hidden=true;p.innerHTML='';$('#htBtn').setAttribute('aria-expanded','false')}ht=null}
function hPanel(){
 const z=ht,k=z.time,opt=(v,t,sel)=>`<option value="${v}" ${v===sel?'selected':''}>${t}</option>`,lastM=+hLast.slice(0,4)*12+ +hLast.slice(5,7)-1
 const day=(id,l,v)=>`<label>${l}<input id="${id}" type="date" min="${hFirst}" max="${hLast}" value="${v}" required></label>`
 const months=(id,l,v)=>`<label>${l}<select id="${id}">${Array.from({length:lastM-2024*12+1},(_,j)=>opt(lastM-j,hMonthName(hKey(lastM-j)),v)).join('')}</select></label>`
 // Khoảng so sánh dùng cùng đơn vị với kỳ đang xem: tháng với tháng, quý với quý, năm với năm.
 const period=(x,s,e)=>`<div class="ht-line">${k==='range'?months(x+'M0','Từ tháng',s)+months(x+'M1','Đến tháng',e):(k==='year'?'':`<label>${k==='month'?'Tháng':'Quý'}<select id="${x}P">${Array.from({length:k==='month'?12:4},(_,i)=>opt(i,(k==='month'?'Tháng ':'Quý ')+(i+1),k==='month'?e%12:Math.floor(e%12/3))).join('')}</select></label>`)+`<label>Năm<select id="${x}Y">${[2027,2026,2025,2024].map(v=>opt(v,v,Math.floor(e/12))).join('')}</select></label>`}</div>`
 const pick=k==='day'?`<div class="ht-chips">${hChips.map(([t,a,b],i)=>`<button type="button" data-go="htDays:${i}" class="${z.start===hDate(a)&&z.end===hDate(b)?'on':''}">${t}</button>`).join('')}</div><div class="ht-line">${day('htA0','Từ ngày',z.start)+day('htA1','Đến ngày',z.end)}</div>`
 :period('ht',z.s,z.e)
 hPop().innerHTML=`<div class="between"><b>Kỳ báo cáo</b>${link('Tháng này','htNow')}</div>${hSeg('htKind',[['day','Ngày'],['month','Tháng'],['quarter','Quý'],['year','Năm'],['range','Khoảng tháng']],k)}${pick}<div class="ht-cmp"><b>So sánh với</b>${hSeg('htMode',[['year','Cùng kỳ năm trước'],['two','Khoảng tự chọn']],z.two?'two':'year')}${!z.two?'':k==='day'?`<div class="ht-line">${day('htB0','Từ ngày',z.b0)+day('htB1','Đến ngày',z.b1)}</div>`:period('htB',z.bs,z.be)}<div id="htText"></div></div><div id="htErr" class="red" role="alert"></div><div class="between ht-foot">${link('Hủy','htCancel')}${btn('Áp dụng','htApply','','btn primary')}</div>`
 hSync()
}
function hSync(){
 const z=ht,k=z.time,n=k==='month'?1:k==='quarter'?3:12
 const span=x=>{if(k==='range')return [+$('#'+x+'M0').value,+$('#'+x+'M1').value];const m=+$('#'+x+'Y').value*12+ +($('#'+x+'P')?.value||0)*n;return [m,m+n-1]}
 const days=(a,b)=>{const x=hKey(a)+'-01',y=hEnd(hKey(b));return [x,y>hLast&&x<=hLast?hLast:y]}
 const bad=(a,b)=>!a||!b?'Vui lòng chọn đủ ngày.':a>b?'Ngày kết thúc phải từ ngày bắt đầu trở đi.':a<hFirst||b>hLast?'Dữ liệu có từ '+date(hFirst)+' đến '+date(hLast)+'.':''
 let err=''
 if(k==='day'){z.start=$('#htA0').value;z.end=$('#htA1').value;err=bad(z.start,z.end);if(!err){const m=d=>+d.slice(0,4)*12+ +d.slice(5,7)-1;z.s=m(z.start);z.e=m(z.end)}}
 else{
  [z.s,z.e]=span('ht');[z.start,z.end]=days(z.s,z.e)
  err=z.s>z.e?'Tháng kết thúc phải từ tháng bắt đầu trở đi.':bad(z.start,z.end)
 }
 if(!err&&z.two){
  if(k==='day'){
   if(!z.kept){[z.b0,z.b1]=hBefore([z.start,z.end]);$('#htB0').value=z.b0;$('#htB1').value=z.b1}
   else{z.b0=$('#htB0').value;z.b1=$('#htB1').value}
   err=bad(z.b0,z.b1)
  }else{
   if(!z.kept){
    const len=z.e-z.s+1,back=z.s-len<2024*12?0:len;z.bs=z.s-back;z.be=z.e-back
    if(k==='range'){$('#htBM0').value=z.bs;$('#htBM1').value=z.be}
    else{$('#htBY').value=Math.floor(z.be/12);if($('#htBP'))$('#htBP').value=z.bs%12/n}
   }else [z.bs,z.be]=span('htB')
   ;[z.b0,z.b1]=days(z.bs,z.be);err=z.bs>z.be?'Tháng kết thúc phải từ tháng bắt đầu trở đi.':bad(z.b0,z.b1)
  }
  if(err)err='Khoảng so sánh: '+err[0].toLowerCase()+err.slice(1)
 }
 $('#htErr').textContent=err;$('[data-go=htApply]').disabled=!!err
 $('#htText').textContent=err?'':hShort([z.start,z.end])+' so với '+hShort(z.two?[z.b0,z.b1]:hLastYears(z))
}
document.addEventListener('input',e=>{if(!ht||!e.target.closest?.('#htPop'))return;if(e.target.id.startsWith('htB'))ht.kept=true;hSync();if(/^htA/.test(e.target.id))$$('.ht-chips .on').forEach(b=>b.classList.remove('on'))})
document.addEventListener('change',e=>{if(e.target.id==='htSite'){hs.site=+e.target.value;render()}})
document.addEventListener('click',e=>{if(ht&&!e.composedPath().some(n=>n.id==='htPop'||n.id==='htBtn'))hClose()},true)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ht){hClose();$('#htBtn')?.focus()}})
// Cột ghép theo ngày, tuần hoặc tháng thứ n của mỗi kỳ, nên hai kỳ lệch lịch vẫn đặt cạnh nhau được.
let hChart='occ'
function hBuckets(A,B,ra,rb){
 const whole=([a,b])=>a.endsWith('-01')&&b===hEnd(b.slice(0,7)),most=Math.max(hDays(A),hDays(B)),step=most<=31?'day':most>182||whole(A)&&whole(B)?'month':'week'
 const mi=d=>+d.slice(0,4)*12+ +d.slice(5,7)-1,list=[]
 for(const [key,[from],rows] of [['a',A,ra],['b',B,rb]]){
  const at=new Map()
  for(const x of rows){
   let i=at.get(x.n)
   if(i==null){const d=hDate(x.n);i=step==='month'?mi(d)-mi(from):Math.floor((x.n-hNum(from))/(step==='week'?7:1));at.set(x.n,i)}
   const q=(list[i]||(list[i]={}))[key]||(list[i][key]={rows:[],from:x.n,to:x.n});q.rows.push(x);q.to=x.n
  }
 }
 return {step,list:list.map(q=>Object.fromEntries(Object.entries(q).map(([k,v])=>[k,{...hotelSum(v.rows),span:hShort([hDate(v.from),hDate(v.to)]),d:hDate(v.from)}])))}
}
function hotelChart(k,{step,list},tone,controls=''){
 const [,name,f]=hMetrics.find(x=>x[0]===k),title=name.split(' · ')[0],[div,unit]=k==='occ'?[.01,'%']:k==='rev'?(Math.max(...list.map(q=>Math.max(q.a?.rev||0,q.b?.rev||0,q.a?.k.rev||0)))>=1e9?[1e9,'tỷ đồng']:[1e6,'triệu đồng']):[1e6,'triệu đồng']
 const peak=Math.max(...list.flatMap(q=>[q.a?.[k]||0,q.b?.[k]||0,q.a?.k[k]||0]))/div,p=10**Math.floor(Math.log10(peak/4)),tick=k==='occ'&&peak>60?25:[1,1.25,1.5,2,2.5,3,4,5,6,8,10].map(x=>x*p).find(x=>x*4>=peak)||10*p,top=tick*4*div,h=v=>Math.min(100,v/top*100)
 const old=hs.two?'Kỳ so sánh':'Cùng kỳ',each={day:'ngày',week:'tuần',month:'tháng'}[step]
 const label=(q,i)=>hs.two||step==='week'||!q.a?i+1:step==='day'?+q.a.d.slice(8):'T'+ +q.a.d.slice(5,7)
 const tip=q=>[title,'Kỳ này '+(q.a?q.a.span+': '+f(q.a[k]):'—'),old+' '+(q.b?q.b.span+': '+f(q.b[k]):'—'),q.a&&q.b?'Thay đổi '+hDiffText(k,q.a[k],q.b[k]):'',q.a?'KPI '+f(q.a.k[k])+' · đạt '+rate(q.a[k],q.a.k[k]):''].filter(Boolean).join('\n')
 return `<section class="card pad hc ${tone}"><div class="between wrap"><h3>${title} theo ${each}</h3>${controls||''}</div><div class="between wrap hc-legend"><span><i class="a"></i>Kỳ này</span><span><i class="b"></i>${old}</span><span><i class="k"></i>KPI</span><em>Đơn vị: ${unit}</em></div>
 <div class="hc-plot"><div class="hc-axis">${[4,3,2,1,0].map(i=>`<span>${i?num(tick*i,tick%1?(tick*10%1?2:1):0):0}</span>`).join('')}</div><div class="hc-scroll"><div class="hc-cols" style="min-width:${list.length*(step==='day'?15:20)}px">${list.map((q,i)=>`<div class="hc-col" tabindex="0" role="img" data-tip="${esc(tip(q))}" aria-label="${esc(tip(q).replaceAll('\n','. '))}"><div class="hc-bars"><i class="a" style="height:${h(q.a?.[k]||0)}%"></i><i class="b" style="height:${h(q.b?.[k]||0)}%"></i>${q.a?`<u style="bottom:${h(q.a.k[k])}%"></u>`:''}</div><span>${label(q,i)}</span></div>`).join('')}</div></div></div></section>`
}
function sheHotels(){
 const A=[hs.start,hs.end],B=hOld(),ra=hotelData(A),rb=hotelData(B),a=hotelSum(ra),b=hotelSum(rb),two=hs.two,old=two?'Kỳ so sánh':'Cùng kỳ',vs=two?'so với kỳ so sánh':'so với cùng kỳ'
 const pair=(v,k,f)=>`<td><b>${f(v)}</b><div class="tiny">KPI ${f(k)}</div></td>`
 const chart=hBuckets(A,B,ra,rb)
 const uneven=two&&hDays(A)!==hDays(B)
 const byHotel=hs.site<0?`<section class="card"><div class="pad"><h3>KPI từng khách sạn${two?' · Kỳ này':''}</h3></div>${table(['Khách sạn','Công suất','ADR','RevPAR','Doanh thu phòng','% KPI doanh thu',old,'Thay đổi'],hGroup(ra,'i').map(([i,x])=>{const o=hotelSum(rb.filter(r=>r.i===i));return `<tr><td>${link(properties[i],'hotelSite:'+i)}</td>${pair(x.occ,x.k.occ,hPct)+pair(x.adr,x.k.adr,hMoney)+pair(x.revpar,x.k.revpar,hMoney)+pair(x.rev,x.k.rev,cash)}<td>${hReach(x.rev,x.k.rev)}</td><td>${cash(o.rev)}</td><td>${hDelta('rev',x.rev,o.rev)}</td></tr>`}).join(''))}</section>`:''
 const sideBySide=two?`<section class="card"><div class="pad"><h3>So sánh hai kỳ và KPI</h3></div>${table(['Chỉ số','Kỳ này','KPI','% KPI','Kỳ so sánh','KPI','% KPI','Thay đổi'],hMetrics.map(([k,n,f])=>`<tr><td>${n}</td><td><b>${f(a[k])}</b></td><td>${f(a.k[k])}</td><td>${hReach(a[k],a.k[k])}</td><td><b>${f(b[k])}</b></td><td>${f(b.k[k])}</td><td>${hReach(b[k],b.k[k])}</td><td>${hDelta(k,a[k],b[k])}</td></tr>`).join(''))}</section>`:''
 const months=(rows,name)=>hGroup(rows,'ym').map(([m,x])=>{const o=two?null:hotelSum(rb.filter(r=>r.ym===hLastYear(m+'-01').slice(0,7)));return `<tr>${two?`<td>${name}</td>`:''}<td>${hMonthName(m)}</td><td>${num(x.cap)}</td><td>${num(x.sold)}</td><td>${hPct(x.occ)}</td><td>${hMoney(x.adr)}</td><td>${hMoney(x.revpar)}</td><td><b>${cash(x.rev)}</b></td>${two?'':`<td>${cash(o.rev)}</td><td>${hDelta('rev',x.rev,o.rev)}</td>`}<td>${cash(x.k.rev)}</td><td>${hReach(x.rev,x.k.rev)}</td></tr>`}).join('')
 return pageHead('Hospitality','Khách sạn 360 · Dữ liệu mô phỏng đến 23/12/2026, ngày ở sau mốc này là số phòng đặt trước.',(mgr?btn('Giao KPI','hotelKpi','Pencil'):'')+btn('Xuất CSV','hotelCsv','Download'))+
 `<div class="col hotel"><div class="ht-bar"><div class="ht-wrap"><button type="button" class="ht-filter time ${two?'on':''}" id="htBtn" data-go="htOpen" aria-expanded="false" aria-label="Thời gian · ${hName(hs)}">${I('CalendarDays',17)}<span>${hName(hs)}</span>${I('ChevronDown',15)}</button><div id="htPop" hidden></div></div>
 <select id="htSite" class="ht-filter" aria-label="Cơ sở">${[[-1,'Tất cả cơ sở ('+properties.length+')'],...properties.map((p,i)=>[i,p])].map(([v,t])=>`<option value="${v}" ${v===hs.site?'selected':''}>${t}</option>`).join('')}</select>${link('Đặt lại','htReset','RotateCcw')}
 <div class="hdates"><b>${hSpan(A)}</b><br>${two?'So với':'Cùng kỳ'} ${hSpan(B)}</div></div>
 ${uneven?`<p class="hnote">Kỳ này có ${hDays(A)} ngày, kỳ so sánh có ${hDays(B)} ngày. Công suất, ADR và RevPAR là số bình quân nên so trực tiếp được. Doanh thu phòng bình quân mỗi ngày: <b>${cash(a.rev/hDays(A))}</b> so với <b>${cash(b.rev/hDays(B))}</b> ${hDelta('rev',a.rev/hDays(A),b.rev/hDays(B))}</p>`:''}
 <div class="statbox">${hMetrics.map(([k,n,f])=>`<div class="card stat"><span>${n}</span><b>${f(a[k])}</b><span class="hvs">${hDelta(k,a[k],b[k])} ${vs} (${f(b[k])})</span><div class="hkpi"><span>KPI ${f(a.k[k])}</span><strong class="${a[k]>=a.k[k]?'up':'down'}">${rate(a[k],a.k[k])}</strong></div><div class="ws-prog ${a[k]>=a.k[k]?'good':'warn'}"><i style="width:${Math.min(100,a[k]/a.k[k]*100)}%"></i></div></div>`).join('')}</div>
 <div class="hc-pair">${hotelChart('rev',chart,'')}${hotelChart(hChart,chart,'hc2',hSeg('hotelChart',[['occ','Công suất'],['adr','ADR'],['revpar','RevPAR']],hChart))}</div>
 ${sideBySide}${byHotel}<section class="card"><div class="pad"><h3>Theo tháng</h3></div>${table([...(two?['Kỳ']:[]),'Tháng','Đêm phòng khả dụng','Đêm phòng bán','Công suất','ADR','RevPAR','Doanh thu phòng',...(two?[]:['Cùng kỳ','Thay đổi']),'KPI doanh thu','% KPI'],months(ra,'Kỳ này')+(two?months(rb,'Kỳ so sánh'):''))}</section>
 <p class="tiny">KPI minh họa, giao theo tháng cho từng khách sạn. Khoảng không tròn tháng lấy phần KPI doanh thu tương ứng số ngày.</p></div>`
}
function hotelCsvRows(){
 const A=[hs.start,hs.end],B=hOld(),ra=hotelData(A),rb=hotelData(B),old=hs.two?'Kỳ so sánh':'Cùng kỳ',n=(k,v)=>k==='occ'?num(v*100,1)+'%':Math.round(v),names=hMetrics.map(x=>x[1].split(' · ')[0])
 const line=(name,x,o)=>[...name,...hMetrics.flatMap(([k])=>[n(k,x[k]),n(k,x.k[k]),rate(x[k],x.k[k]),...(o?[n(k,o[k]),hDiffText(k,x[k],o[k])]:[])])]
 const heads=(first,o)=>[...first,...names.flatMap(t=>[t,'KPI '+t,'% KPI '+t,...(o?[t+' '+old.toLowerCase(),'Thay đổi']:[])])]
 const sites=hs.site<0?properties.map((_,i)=>i):[hs.site]
 return [['Hospitality · Khách sạn 360','Dữ liệu minh họa'],[hs.two?'Kỳ này':'Kỳ',hSpan(A),old,hSpan(B)],['Cơ sở',properties[hs.site]||'Tất cả cơ sở'],[],
 heads(['Khách sạn'],true),...sites.map(i=>line([properties[i]],hotelSum(ra.filter(r=>r.i===i)),hotelSum(rb.filter(r=>r.i===i)))),...(hs.site<0?[line(['Tất cả cơ sở'],hotelSum(ra),hotelSum(rb))]:[]),[],
 heads(['Kỳ','Tháng','Đêm phòng khả dụng','Đêm phòng bán']),...[[hs.two?'Kỳ này':'Kỳ này',ra],[old,rb]].flatMap(([t,rows])=>hGroup(rows,'ym').map(([m,x])=>line([t,hMonthName(m),x.cap,x.sold],x)))]
}
function hotelKpiForm(){
 const saved=hotelKpiRows()
 drawer('Giao KPI khách sạn',`<label class="field wide"><span>Tháng</span><input type="month" name="month" value="${hkMonth}" required></label>`+help('Nhập công suất và ADR. RevPAR và doanh thu phòng được tính theo.')+`<div class="wide hkform">${table(['Khách sạn','Công suất (%)','ADR (đ)','Doanh thu phòng'],properties.map((p,i)=>{const k=hotelKpi(i,hkMonth,saved);return `<tr><td>${p}</td><td><input type="number" name="occ${i}" min="1" max="100" step="0.1" value="${k.occ}" required aria-label="Công suất ${p}"></td><td><input type="number" name="adr${i}" min="1000" step="1000" value="${k.adr}" required aria-label="ADR ${p}"></td><td id="hk${i}"></td></tr>`}).join(''))}</div>`,'Lưu KPI',f=>{
  const all=hotelKpiRows();properties.forEach((_,i)=>all[i+'|'+f.month]={occ:+f['occ'+i],adr:+f['adr'+i]})
  localStorage.setItem(HKPI,JSON.stringify(all));done('Đã lưu KPI tháng '+hMonthName(f.month))
 })
 const box=$('.drawer'),m=box.querySelector('[name=month]')
 const calc=()=>properties.forEach((_,i)=>{$('#hk'+i).textContent=cash(Math.round(hotelCap[i]*+hEnd(hkMonth).slice(8)*box.querySelector('[name=occ'+i+']').value/100*box.querySelector('[name=adr'+i+']').value))})
 m.onchange=()=>{if(m.value){hkMonth=m.value;hotelKpiForm()}};box.addEventListener('input',e=>{if(e.target!==m)calc()});calc()
}
function sheAction(act,a){
 switch(act){
 case 'importPlan':importPlan();break
 case 'printDoc':window.print();break
 case 'hotelCsv':csv('Hospitality_'+hs.start+'_'+hs.end,hotelCsvRows());break
 case 'hotelKpi':if(mgr){hkMonth=hs.start.slice(0,7);hotelKpiForm()}break
 case 'hotelAlert':hs={...hStart(),site:+a,time:'day',two:true,start:hDate(0),end:hDate(0),b0:hDate(-1),b1:hDate(-1)};go('hotels');break
 case 'hotelChart':{hChart=a;const y=$('.main')?.scrollTop;render();if(y!=null)$('.main').scrollTop=y;break}
 case 'hotelSite':hs.site=+a;render();break
 case 'htOpen':if(ht){hClose();break}{const m=d=>+d.slice(0,4)*12+ +d.slice(5,7)-1;ht={...hs,kept:hs.two,bs:hs.two?m(hs.b0):hs.s,be:hs.two?m(hs.b1):hs.e}}hPop().hidden=false;$('#htBtn').setAttribute('aria-expanded','true');hPanel();break
 case 'htKind':if(ht.time!==a)ht.kept=false;ht.time=a;hPanel();break
 case 'htMode':ht.two=a==='two';hPanel();break
 case 'htDays':[ht.start,ht.end]=hChips[+a].slice(1).map(hDate);hPanel();break
 case 'htCancel':hClose();break
 case 'htNow':hs={...hStart(),site:hs.site};ht=null;render();break
 case 'htReset':hs=hStart();ht=null;render();break
 case 'htApply':{hSync();if($('[data-go=htApply]').disabled)break;const {time,s,e,start,end,two,b0,b1}=ht;Object.assign(hs,{time,s,e,start,end,two,b0,b1});ht=null;render();break}
 default:return false
 }
 return true
}
document.addEventListener('change',e=>{if(e.target.id==='warnType'){warningFilter=e.target.value;render()}})
render()
