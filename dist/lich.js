'use strict'
// Lịch & Công việc của SEC: cùng giao diện và cách dùng với module của SHE (she/ws.js).
// Bổ sung so với SHE: gắn công việc với cơ hội.
const wsv={back:'',ctTab:'all',ctQ:'',ctOwner:'',ctSide:'work',keys:false,cardAll:false}
const ddiff=(a,b=DAY)=>Math.round((Date.parse(a.slice(0,10))-Date.parse(b.slice(0,10)))/864e5)
const addDay=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10)
const wd=d=>['CN','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'][new Date(d+'T00:00:00Z').getUTCDay()]
const dash=v=>v?esc(v):'<span class="ws-none">Chưa có</span>'
const seg=(items,val,act)=>`<div class="ws-seg" role="group">${items.map(([k,t,n])=>`<button type="button" class="${k===val?'on':''}" aria-pressed="${k===val}" data-go="${act}:${k}">${t}${n==null?'':` <i>${n}</i>`}</button>`).join('')}</div>`
const opt0=(t,items)=>[['',t],...items]
const staff=original.USERS.map(u=>u.ten),deptStaff=()=>staff.filter(n=>managerOf(n)===LEAD)
const pick=(name,label,val='',items=[],req=false,wide=false)=>field(label,name,val,items.includes(val)||!val||items.some(x=>Array.isArray(x)&&String(x[0])===String(val))?items:[val,...items],req,wide)
const lvIcon={bad:'CircleAlert',warn:'AlertTriangle',info:'Info'}
const warnList=(ws,no=false)=>`<div class="ws-warns">${ws.map(w=>`<div class="ws-warn ${w.lv}">${I(lvIcon[w.lv],18)}<div class="grow"><b>${esc(w.t)}</b><p>${no?esc(w.c.no)+' · ':''}${esc(w.d)}</p></div>${w.act?btn(w.label,w.act,'','btn compact'):''}</div>`).join('')}</div>`
const apptTypes=['Gặp trực tiếp','Họp trực tuyến','Gọi điện','Khảo sát / Chuyến thăm','Đón đoàn','Ký kết','Sự kiện / Hội chợ'],apptIcons=['UsersRound','Video','Phone','MapPin','Plane','FileSignature','Megaphone']
const jobPriority=['Cao','Trung bình','Thấp']

/** Không truyền đối tác: mục của đối tác mình phụ trách, cùng mục giao cho mình ở đối tác được cấp quyền sửa. */
function wsItems(one=null){
 const out=[]
 for(const p of one?[one]:db.partners){
  if(p.status===draft||!(one?allowed(p):mayEdit(p)))continue
  const on=o=>one||owned(p)||o.owner===actor()
  p.appts.forEach((o,i)=>on(o)&&out.push({key:'appt.'+p.id+'.'+i,kind:'appt',p,o,i,at:o.start,title:o.title,cat:o.type,done:!!(o.done||o.cancelled||o.noshow),st:LH[apptSt(o)][0],src:'Lịch hẹn'}))
  p.tasks.forEach((o,i)=>on(o)&&out.push({key:'job.'+p.id+'.'+i,kind:'job',p,o,i,at:o.due,title:o.title,cat:workType(o),done:!!o.done,st:taskState(o),src:o.origin||'Thủ công'}))
 }
 return out.sort((a,b)=>a.done-b.done||a.at.localeCompare(b.at))
}
const wsLate=x=>!x.done&&(x.st==='Quá hạn'||x.st==='Quá hạn cập nhật')
const wsGet=k=>{const p=k?get(k.split('.')[1]):null;return p?wsItems(p).find(x=>x.key===k):undefined}
const stCls=x=>x.done?(x.st==='Đã hủy'?'':'good'):wsLate(x)?'bad':['Mới','Chờ xác nhận'].includes(x.st)?'warn':'wait'
const wsIcon=x=>x.kind==='appt'?apptIcons[apptTypes.indexOf(x.cat)]||'CalendarDays':'CheckSquare'
const wsTime=x=>x.kind==='appt'?clock(x.o.start)+'–'+clock(x.o.end):'Hạn '+clock(x.at)
function wsRow(x,flat=false){
 const nx=x.done||!mayEdit(x.p)?'':x.kind==='appt'?btn('Ghi kết quả','apptDone:'+x.key,'','btn compact'):btn(x.o.accepted?'Hoàn thành':'Tiếp nhận','taskState:'+x.p.id+':'+x.i,'','btn compact')
 return `<div class="ws-item ${x.kind} ${x.done?'done':''} " data-go="wsEdit:${x.key}"><span class="ws-ico" title="${x.kind==='appt'?'Lịch hẹn':'Công việc'}">${I(wsIcon(x),17)}</span><div class="ws-when"><b>${flat?date(x.at).slice(0,5):clock(x.at)}</b><small>${flat?clock(x.at):x.kind==='appt'?'đến '+clock(x.o.end):'hạn chót'}</small></div><div class="grow"><button type="button" class="ws-t" data-go="wsEdit:${x.key}">${esc(x.title)}</button><div class="ws-m"><span>${x.kind==='appt'?'Lịch hẹn':'Công việc'} · ${esc(x.cat)}</span>${flat?'':`<span>${esc(x.p.name)}</span>`}${mgr?`<span>${esc(x.o.owner)}</span>`:''}${x.o.priority==='Cao'&&!x.done?'<span class="red">Ưu tiên cao</span>':''}</div></div>${tag(x.st,stCls(x))}${nx}</div>`
}
// Giữ bố cục, màu và nhãn của màn Lịch hẹn gốc (planning/calendar.html); công việc được thêm vào cùng lịch.
const LH={
 overdue:['Quá hạn cập nhật','#FDECEC','#9F1239','#D93025','#F5C2C7'],pending:['Chờ xác nhận','#FFF4E0','#7A4A00','#E08A00','#F5D9A8'],
 confirmed:['Đã xác nhận','#E8F1FF','#0B4A9E','#1A73E8','#BFD6FA'],done:['Đã gặp','#E9F6EE','#1E6B38','#2E9E57','#BFE3CB'],
 noshow:['Khách không đến','#F3EEFF','#5B21B6','#7C3AED','#DCCFFB'],cancel:['Đã hủy','#F1F3F5','#4B5563','#9CA3AF','#D9DDE2'],
 jlate:['Quá hạn','#FDECEC','#9F1239','#D93025','#F5C2C7'],jnew:['Mới','#FFFFFF','#374151','#6B7280','#CBD2DB'],jdoing:['Đang thực hiện','#FFFFFF','#0B4A9E','#1A73E8','#BFD6FA'],jdone:['Hoàn thành','#FFFFFF','#1E6B38','#2E9E57','#BFE3CB']
}
const lhA=['overdue','pending','confirmed','done','noshow','cancel'],lhJ=['jlate','jnew','jdoing','jdone']
const lhOpts=[['done','Đã gặp','Ghi kết quả buổi gặp và bước tiếp theo','#2E9E57'],['reschedule','Dời lịch','Chọn ngày giờ mới','#6366F1'],['noshow','Khách không đến','Ghi lý do, tạo việc gọi lại','#7C3AED'],['cancel','Đã hủy','Ghi lý do hủy lịch','#9CA3AF'],['confirmed','Đã xác nhận','Khách đã xác nhận sẽ đến','#1A73E8'],['pending','Chờ xác nhận','Chưa liên hệ được khách','#E08A00']]
const lh={sel:DAY,cur:DAY,view:'month',q:'',own:'',kind:'',cat:'',hide:{},open:'',draft:'done',list:false,kq:'pass',toast:''}
const apptSt=o=>o.cancelled?'cancel':o.noshow?'noshow':o.done?'done':o.end<flowNow()?'overdue':o.st||'confirmed'
const lhSt=x=>x.kind==='appt'?apptSt(x.o):x.done?'jdone':x.st==='Quá hạn'?'jlate':x.o.accepted?'jdoing':'jnew'
const sunday=d=>addDay(d,-new Date(d+'T00:00:00Z').getUTCDay())
const lhBase=()=>wsItems().filter(x=>(!lh.kind||x.kind===lh.kind)&&(!lh.cat||x.kind==='job'||x.cat===lh.cat)&&(lh.own!=='me'||x.o.owner===actor())&&(!lh.own||['me','team'].includes(lh.own)||x.o.owner===lh.own)&&(!lh.q||[x.title,x.p.name,x.p.code,x.p.phone1,x.o.contact].some(v=>norm(v).includes(norm(lh.q))||bare(lh.q)&&bare(v).includes(bare(lh.q)))))
const lhShown=x=>!lh.hide[lhSt(x)]&&!(x.kind==='job'&&lh.hide.job)
const lhDay=(rows,d)=>rows.filter(x=>x.at.slice(0,10)===d).sort((a,b)=>a.at.localeCompare(b.at))
const box=s=>`<svg class="lh-box" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/>${s==='jdone'?'<path d="m8 12 3 3 5-6"/>':''}</svg>`
const lhMark=(x,s)=>x.kind==='job'?box(s):`<i style="background:${LH[s][3]}"></i>`
const lhEv=x=>{const s=lhSt(x),c=LH[s];return `<button type="button" class="lh-ev ${x.kind}" ${x.done?'':`draggable="true" data-drag="${x.key}"`} data-go="lhPick:${x.at.slice(0,10)}:${x.key}" title="${esc(clock(x.at)+' · '+(x.kind==='job'?'Công việc: '+x.title+' · ':x.title+' · ')+x.p.name+' · '+c[0])}" style="background:${c[1]};color:${c[2]};border-color:${x.kind==='job'?c[4]:'transparent'}">${lhMark(x,s)}<b>${clock(x.at)}</b><span ${s==='cancel'||s==='jdone'?'class="strike"':''}>${esc(x.kind==='job'?x.title:x.p.name)}</span></button>`}
const lhCount=r=>{const a=r.filter(x=>x.kind==='appt').length,j=r.length-a;return [a?a+' hẹn':'',j?j+' việc':''].filter(Boolean).join(' · ')}
function wsCalendar(){
 const base=lhBase(),ap=base.filter(x=>x.kind==='appt'),jb=base.filter(x=>x.kind==='job'),n=(r,s)=>r.filter(x=>lhSt(x)===s).length
 const s=sunday(DAY),e=addDay(s,6),inWeek=x=>x.at.slice(0,10)>=s&&x.at.slice(0,10)<=e,only=k=>!lh.hide[k]&&lh.hide.job&&lhA.every(y=>y===k||lh.hide[y])
 const kpi=[['today','Hôm nay',lhDay(base,DAY).length,wd(DAY)+', '+date(DAY).slice(0,5)+(lhCount(lhDay(base,DAY))?' · '+lhCount(lhDay(base,DAY)):''),'#1A73E8'],['week','Tuần này',base.filter(inWeek).length,date(s).slice(0,5)+' – '+date(e).slice(0,5)+(lhCount(base.filter(inWeek))?' · '+lhCount(base.filter(inWeek)):''),'#6366F1'],['overdue','Quá hạn cập nhật kết quả',n(ap,'overdue'),'Đã qua giờ hẹn, chưa ghi kết quả','#D93025'],['pending','Chờ khách xác nhận',n(ap,'pending'),'Cần gọi / nhắn xác nhận','#E08A00']]
 const cats=wsItems().filter(x=>x.kind==='appt'),month=lh.cur.slice(0,7),pill=(k,l,c,m)=>{const off=lh.hide[k];return `<button type="button" aria-pressed="${!off}" data-go="lhHide:${k}" class="lh-pill ${off?'off':''}" style="${off?'':`background:${c[1]};color:${c[2]};border-color:${c[4]}`}">${k==='job'||k[0]==='j'?box(k):`<i style="background:${c[3]}"></i>`}${l} · ${m}</button>`}
 const title=lh.view==='month'?'Tháng '+(+month.slice(5))+', '+month.slice(0,4):lh.view==='week'?date(sunday(lh.cur)).slice(0,5)+' – '+date(addDay(sunday(lh.cur),6)):lh.view==='day'?wd(lh.cur)+', '+date(lh.cur):'Danh sách tháng '+(+month.slice(5))+', '+month.slice(0,4)
 return `<div class="lh"><header class="lh-head"><div class="row"><div class="lh-logo">${I('Calendar',20)}</div><div><h1>Lịch hẹn &amp; Công việc</h1><p>${cats.length} lịch hẹn · ${wsItems().length-cats.length} công việc · Đang xem: ${esc(lh.cat||'Tất cả tiến trình')}</p></div></div><div class="row wrap lh-acts">${btn('Xuất CSV','lhCsv','','lh-b')+btn('Hành động hàng loạt','lhBulk','','lh-b')+btn('Thêm công việc','wsNew:job','Plus','lh-b lh-job')+btn('Thêm lịch hẹn','wsNew:appt','Plus','lh-b lh-pri')}</div></header>
 <section class="lh-kpi" aria-label="Tổng quan">${kpi.map(([k,l,v,h,c])=>`<button type="button" data-go="lhKpi:${k}" ${only(k)?`style="box-shadow:0 0 0 2px ${c}"`:''}><span><i style="background:${c}"></i>${l}</span><b>${v}</b><small>${h}</small></button>`).join('')}</section>
 <nav class="lh-tabs" aria-label="Tiến trình">${[['','Tất cả'],...apptTypes.map(t=>[t,t])].map(([k,t])=>`<button type="button" class="${lh.cat===k?'on':''}" data-go="lhCat:${k}">${t}<span>${k?cats.filter(x=>x.cat===k).length:cats.length}</span></button>`).join('')}</nav>
 <div class="lh-cols"><section class="lh-main"><div class="lh-bar"><div class="row lh-nav">${ib('ChevronLeft','lhStep:-1','Trước',16)+ib('ChevronRight','lhStep:1','Sau',16)+btn('Hôm nay','lhStep:0','','lh-b sm')}<h2>${title}</h2></div><div class="row wrap lh-tools"><div class="find">${I('Search',16)}<input id="lhQ" value="${esc(lh.q)}" placeholder="Tên, SĐT, mã KH…" aria-label="Tìm lịch hẹn hoặc công việc" autocomplete="off"></div><label>Hiển thị ${select('lhKind',[['','Tất cả'],['appt','Lịch hẹn'],['job','Công việc']],lh.kind,'Hiển thị')}</label><label>Phụ trách ${select('lhOwn',[['','Tất cả'],['me','Của tôi'],...(mgr?deptStaff():[['team','Nhóm của tôi']])],lh.own,'Phụ trách')}</label><div class="lh-seg" role="group" aria-label="Chế độ xem">${[['month','Tháng'],['week','Tuần'],['day','Ngày'],['list','Danh sách']].map(([k,t])=>`<button type="button" aria-pressed="${lh.view===k}" class="${lh.view===k?'on':''}" data-go="lhView:${k}">${t}</button>`).join('')}</div></div></div>
 <div class="lh-status" role="group" aria-label="Lọc theo trạng thái"><b>Trạng thái</b>${lh.kind==='job'?lhJ.map(k=>pill(k,LH[k][0],LH[k],n(jb,k))).join(''):lhA.map(k=>pill(k,LH[k][0],LH[k],n(ap,k))).join('')+(lh.kind?'':pill('job','Công việc',['','#FFFFFF','#374151','','#CBD2DB'],jb.length))}</div>
 <div id="lhGrid">${lhGrid()}</div></section><aside class="lh-side" id="lhSide" aria-label="Lịch hẹn và công việc trong ngày">${lhSide()}</aside></div></div>`
}
function lhGrid(){
 const rows=lhBase().filter(lhShown),m=lh.cur.slice(0,7)
 if(lh.view==='day'||lh.view==='list'){
  const r=lh.view==='day'?lhDay(rows,lh.cur):rows.filter(x=>x.at.slice(0,7)===m).sort((a,b)=>a.at.localeCompare(b.at))
  return r.map((x,i)=>{const s=lhSt(x),c=LH[s],d=x.at.slice(0,10);return (lh.view==='list'&&(!i||r[i-1].at.slice(0,10)!==d)?`<div class="lh-lday">${wd(d)}, ${date(d)}</div>`:'')+`<button type="button" class="lh-line" data-go="lhPick:${d}:${x.key}"><b>${clock(x.at)}</b><span class="lh-mk" style="color:${c[3]}">${lhMark(x,s)}</span><span class="grow"><strong>${esc(x.title)}</strong><small>${x.kind==='job'?'Công việc':'Lịch hẹn'} · ${esc(x.p.name)} · ${esc(x.o.owner)}</small></span><em style="background:${c[1]};color:${c[2]};border-color:${c[4]}">${c[0]}</em></button>`}).join('')||'<div class="lh-empty">Không có lịch hẹn hoặc công việc phù hợp.</div>'
 }
 const wk=lh.view==='week',s=wk?sunday(lh.cur):sunday(m+'-01'),last=new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).toISOString().slice(0,10),n=wk?7:Math.ceil((ddiff(last,s)+1)/7)*7
 return `<div class="ws-scroll"><div class="lh-grid ${wk?'wk':''}">${['CN','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'].map(x=>`<div class="lh-dow">${x}</div>`).join('')}${Array.from({length:n},(_,i)=>{const d=addDay(s,i),r=lhDay(rows,d),max=wk?99:3,day=+d.slice(8);return `<div class="lh-day ${d.slice(0,7)!==m&&!wk?'out':''} ${d===lh.sel?'sel':''}" data-day="${d}"><div class="between"><button type="button" class="lh-num ${d===DAY?'today':''}" data-go="lhPick:${d}" aria-label="Xem ngày ${date(d)}">${day===1?day+'/'+ +d.slice(5,7):day}</button>${r.length>3?`<small>${r.length} ${r.every(x=>x.kind==='appt')?'hẹn':r.every(x=>x.kind==='job')?'việc':'mục'}</small>`:''}</div>${r.slice(0,max).map(lhEv).join('')}${r.length>max?`<button type="button" class="lh-more" data-go="lhPick:${d}">+${r.length-max} mục khác</button>`:''}</div>`}).join('')}</div></div>`
}
function lhSide(){
 const r=lhDay(lhBase().filter(lhShown),lh.sel),n=ddiff(lh.sel)
 return `<div class="lh-shead"><p>${n===0?'Hôm nay':n===1?'Ngày mai':n===-1?'Hôm qua':n>0?'Sắp tới':'Đã qua'}</p><h2>${wd(lh.sel)}, ${date(lh.sel)}</h2><span>${lhCount(r).replace(' hẹn',' lịch hẹn').replace(' việc',' công việc')||'Chưa có gì trong ngày'}</span>${lh.toast?`<div class="lh-toast" role="status">${I('Check',16)}<span class="grow">Đã cập nhật: ${esc(lh.toast)}</span>${ib('X','lhToast','Đóng thông báo',14)}</div>`:''}<div class="row lh-add">${btn('Lịch hẹn','lhAdd:appt','Plus','lh-s')+btn('Công việc','lhAdd:job','Plus','lh-s')}</div></div>
 ${r.length?'<ol>'+r.map(lhItem).join('')+'</ol>':'<div class="lh-empty">Không có lịch hẹn hoặc công việc trong ngày này.</div>'}`
}
function lhItem(x){
 const s=lhSt(x),c=LH[s],o=x.o,a=x.kind==='appt',ct=x.p.contacts.find(y=>y.name===o.contact)||x.p.contacts.find(y=>y.primary),ph=ct?.phone
 const cta=a?(s==='pending'?['Xác nhận lịch','lhConfirm:'+x.key]:['confirmed','overdue'].includes(s)?['Đánh dấu đã gặp','lhOpen:'+x.key+':done']:null):x.done?null:o.accepted?['Hoàn thành','taskState:'+x.p.id+':'+x.i]:['Tiếp nhận','taskState:'+x.p.id+':'+x.i]
 return `<li id="lh-${x.key.replace(/\./g,'-')}"><div class="lh-time">${clock(x.at)}${a?'':'<small>Hạn</small>'}</div><div class="grow"><div class="between"><strong>${a?'':`<span class="lh-tagjob">${box(s)}Công việc</span>`}${a?esc(x.p.name):`<button type="button" class="lh-t" data-go="wsEdit:${x.key}">${esc(x.title)}</button>`}</strong><button type="button" class="lh-st" ${a?`data-go="lhOpen:${x.key}:done" title="Bấm để đổi trạng thái"`:`data-go="${x.done?'wsEdit:'+x.key:'taskState:'+x.p.id+':'+x.i}" title="Cập nhật trạng thái"`} style="background:${c[1]};color:${c[2]};border-color:${c[4]}">${c[0]}${I('ChevronDown',12)}</button></div>${a?`<p><button type="button" class="lh-t" data-go="wsEdit:${x.key}">${esc(x.title)}</button></p>`:''}<div class="lh-meta">${a?(ph?`<span>${esc(ph)}</span>`:''):`<span>${link(esc(x.p.name),'nav:partner/'+x.p.id)}</span>`}<span>${esc(x.cat)}</span><span>Phụ trách: ${esc(o.owner)}</span>${a&&o.place?`<span>${esc(o.place)}</span>`:''}${o.opp?dealChip(x.p,o.opp):''}${!a&&o.priority==='Cao'&&!x.done?'<span class="red">Ưu tiên cao</span>':''}</div>${o.result?`<div class="lh-res">${esc(o.result)}</div>`:''}
 <div class="row wrap tight">${a&&ph?`<a class="lh-s" href="tel:${esc(ph)}">${I('Phone',13)}Gọi</a>`:''}${cta?btn(cta[0],cta[1],'','lh-s pri'):''}${cta?'':btn('Xem chi tiết','wsEdit:'+x.key,'','lh-s soft')}</div>${lh.open===x.key?lhPanel(x):''}</div></li>`
}
function lhPanel(x){
 const d=lh.draft,o=lhOpts.find(y=>y[0]===d),sel=(id,l,items)=>`<label>${l}<select id="${id}">${options(items,'')}</select></label>`,inp=(id,l,t,v)=>`<label>${l}<input id="${id}" type="${t}" value="${v}"></label>`,chk=(id,l)=>`<label class="ck"><input type="checkbox" id="${id}" checked>${l}</label>`
 return `<div class="lh-panel" role="dialog" aria-label="Cập nhật trạng thái lịch hẹn"><header><b>Cập nhật trạng thái</b>${ib('X','lhClose','Đóng',16)}</header><div class="lh-pbody"><div><span class="lb">Trạng thái mới</span><button type="button" class="lh-cur" data-go="lhList" aria-expanded="${lh.list}"><i style="background:${o[3]}"></i><span class="grow">${o[1]}</span>${I('ChevronDown',16)}</button>${lh.list?`<div class="lh-opts" role="listbox">${lhOpts.map(y=>`<button type="button" role="option" aria-selected="${y[0]===d}" class="${y[0]===d?'on':''}" data-go="lhDraft:${y[0]}"><i style="background:${y[3]}"></i><span><b>${y[1]}</b><small>${y[2]}</small></span></button>`).join('')}</div>`:''}</div>
 ${d==='done'?`<div><span class="lb">Kết quả buổi gặp</span><div class="two"><label class="kq p"><input type="radio" name="kq" value="pass" ${lh.kq==='pass'?'checked':''}><span><b>Pass</b>Còn tiềm năng</span></label><label class="kq f"><input type="radio" name="kq" value="fail" ${lh.kq==='fail'?'checked':''}><span><b>Failed</b>Không còn tiềm năng</span></label></div></div>`+(lh.kq==='pass'?`<div class="two">${sel('lhNext','Bước tiếp theo',['Gửi báo giá','Hẹn gặp lần 2','Đã ký hợp đồng','Chăm sóc thêm'])+inp('lhDue','Hạn thực hiện','date',addDay(DAY,3))}</div>${chk('lhJob','Tạo công việc nhắc bước tiếp theo cho người phụ trách')}`:sel('lhWhy','Lý do không còn tiềm năng',['Giá chưa phù hợp','Đã chọn đối thủ','Chưa có nhu cầu','Không đủ ngân sách','Khác'])):''}
 ${d==='reschedule'?`<div class="two">${inp('lhNewD','Ngày mới','date',addDay(DAY,2))+inp('lhNewT','Giờ mới','time','10:00')}</div>${sel('lhWhy','Lý do dời lịch',['Khách bận đột xuất','Nhân viên bận','Thời tiết / di chuyển','Khác'])}`:''}
 ${d==='noshow'?sel('lhWhy','Lý do khách không đến',['Không liên lạc được','Khách quên lịch','Khách đổi ý','Khác'])+chk('lhJob','Tạo việc gọi lại vào ngày mai'):''}${d==='cancel'?sel('lhWhy','Lý do hủy',['Khách hủy','Trùng lịch','Sai thông tin','Khác']):''}
 ${d==='done'?inp('lhLink','Link cuộc họp / biên bản (không bắt buộc)','url',''):''}<label>Ghi chú<textarea id="lhNote" rows="3" placeholder="Nội dung trao đổi, nhu cầu của khách…"></textarea></label></div><footer>${btn('Hủy','lhClose','','lh-b sm')+btn('Lưu lại','lhSave','','lh-b sm lh-pri')}</footer></div>`
}
function lhSave(){
 const x=wsGet(lh.open);if(!x)return
 const {p,o}=x,d=lh.draft,v=id=>$('#'+id)?.value||'',note=v('lhNote').trim(),job=(title,due,type)=>p.tasks.push({title,due,owner:o.owner,workType:type,origin:'Lịch hẹn',priority:'Trung bình',contract:o.contract||'',created:flowNow(),done:false,note:'Từ lịch hẹn: '+o.title})
 let t=p.name+' → '+lhOpts.find(y=>y[0]===d)[1]
 if(d==='reschedule'&&(!v('lhNewD')||!v('lhNewT')))return toast('Chọn ngày và giờ mới.')
 if(d==='done'&&lh.kq==='pass'&&$('#lhJob').checked&&!v('lhDue'))return toast('Chọn hạn thực hiện cho công việc.')
 if(d==='done'&&v('lhLink')&&!isLink(v('lhLink')))return toast(linkError)
 o.done=o.cancelled=o.noshow=false
 if(d==='done'){
  o.done=true;o.result=[lh.kq==='pass'?'Pass, còn tiềm năng':'Failed: '+v('lhWhy'),note].filter(Boolean).join('. ')
  const k=[2,2,1,3,3,2,2][apptTypes.indexOf(o.type)]??2;p.logs.unshift({at:o.start,title:o.title,body:o.result,file:v('lhLink'),by:o.owner,kind:k,contact:o.contact||'',location:k===3?o.place:'',code:getCode('LOG',relatedLogs()),engagementType:typeForKind(k)});p.lastExchange=[p.lastExchange,o.start].filter(Boolean).sort().at(-1)
  if(lh.kq==='pass'&&$('#lhJob').checked){job(v('lhNext')+' · '+p.name,v('lhDue')+'T17:00',v('lhNext')==='Gửi báo giá'?workTypes[1]:workTypes[2]);t+=', đã tạo công việc'}
 }else if(d==='reschedule'){const len=Date.parse(o.end+'Z')-Date.parse(o.start+'Z');o.start=v('lhNewD')+'T'+v('lhNewT');o.end=new Date(Date.parse(o.start+'Z')+len).toISOString().slice(0,16);o.st='pending';o.result='';o.note=[o.note,'Dời lịch: '+v('lhWhy'),note].filter(Boolean).join('. ');lh.sel=lh.cur=o.start.slice(0,10);t='Đã dời lịch '+p.name+' sang '+date(o.start)}
 else if(d==='noshow'||d==='cancel'){o[d==='noshow'?'noshow':'cancelled']=true;o.result=[v('lhWhy'),note].filter(Boolean).join('. ');if(d==='noshow'&&$('#lhJob').checked){job('Gọi lại '+p.name,addDay(DAY,1)+'T10:00',workTypes[0]);t+=', đã tạo việc gọi lại'}}
 else{o.st=d;o.result='';if(note)o.note=note}
 lh.open='';lh.toast=t;save();render()
}
function lhBulk(){
 const r=lhDay(lhBase().filter(lhShown),lh.sel).filter(x=>!x.done)
 if(!r.length)return toast('Ngày '+date(lh.sel)+' không có mục nào đang mở.')
 drawer('Hành động hàng loạt',help('Các mục đang mở trong ngày '+date(lh.sel)+'. Chọn mục cần dời sang ngày khác.')+'<div class="wide">'+r.map(x=>`<div class="simpleline">${checkField(clock(x.at)+' · '+(x.kind==='job'?'Công việc: ':'Lịch hẹn: ')+esc(x.title)+' · '+esc(x.p.name),'b_'+x.key,true)}</div>`).join('')+'</div>'+field('Dời sang ngày','day',addDay(lh.sel,1),'date',true),'Dời các mục đã chọn',f=>{
  const k=r.filter(x=>f['b_'+x.key]);if(!k.length)return msg('Chọn ít nhất một mục.')
  k.forEach(x=>wsShift(x,f.day));lh.sel=lh.cur=f.day;done('Đã dời '+k.length+' mục sang '+date(f.day))
 })
}
const lhDraw=()=>{const y=$('#main').scrollTop;render();$('#main').scrollTop=y}
function lhAction(act,a,b){
 switch(act){
 case 'lhKpi':lh.open='';if(a==='today'||a==='week'){lh.hide={};lh.sel=lh.cur=DAY;if(a==='week')lh.view='week'}else{const on=!lh.hide[a]&&lh.hide.job&&lhA.every(y=>y===a||lh.hide[y]);lh.kind='';lh.hide=on?{}:Object.fromEntries([...lhA.filter(y=>y!==a),'job'].map(y=>[y,1]))}break
 case 'lhHide':lh.hide[a]?delete lh.hide[a]:lh.hide[a]=1;break
 case 'lhCat':lh.cat=a||'';break
 case 'lhView':lh.view=a;lh.cur=lh.sel;break
 case 'lhStep':if(a==='0')lh.sel=lh.cur=DAY;else if(lh.view==='day'||lh.view==='week')lh.sel=lh.cur=addDay(lh.cur,(lh.view==='day'?1:7)*a);else{const d=new Date(lh.cur.slice(0,7)+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+ +a);lh.cur=d.toISOString().slice(0,10)}break
 case 'lhPick':lh.sel=a;lh.toast='';if(b&&b!==lh.open)lh.open='';lhDraw();if(b){const el=$('#lh-'+b.replace(/\./g,'-'));el?.classList.add('hit');if(innerWidth<1180)el?.scrollIntoView({block:'center'})}else if(innerWidth<1180)$('#lhSide').scrollIntoView();return true
 case 'lhOpen':lh.open=lh.open===a?'':a;lh.draft=b||'done';lh.list=false;lh.kq='pass';lh.toast='';break
 case 'lhClose':lh.open='';break
 case 'lhList':lh.list=!lh.list;break
 case 'lhDraft':lh.draft=a;lh.list=false;break
 case 'lhToast':lh.toast='';break
 case 'lhSave':lhSave();return true
 case 'lhConfirm':{const x=wsGet(a);x.o.st='confirmed';lh.toast=x.p.name+' → Đã xác nhận';save();break}
 case 'lhAdd':wsForm(a,{day:lh.sel});return true
 case 'lhBulk':lhBulk();return true
 case 'lhCsv':csv('SEC_Lich_va_Cong_viec',[['Loại','Thời gian','Nội dung','Đối tác','Tiến trình / Loại việc','Phụ trách','Trạng thái'],...lhBase().filter(lhShown).map(x=>[x.kind==='job'?'Công việc':'Lịch hẹn',x.at.replace('T',' '),x.title,x.p.name,x.cat,x.o.owner,LH[lhSt(x)][0]])]);return true
 default:return false
 }
 lhDraw();return true
}
function wsForm(kind,o={}){
 const {p:p0,i,day=DAY,ci,opp=''}=o,old=i==null?null:(kind==='appt'?p0.appts:p0.tasks)[i],v=old||{contract:ci!=null&&ci>=0?p0.contracts[ci].no:'',title:o.title||'',note:o.note||'',opp}
 const body=k=>field(k==='appt'?'Tiêu đề lịch hẹn':'Tên công việc','title',v.title,'text',true,true)+(k==='appt'
  ?pick('type','Loại lịch hẹn',v.type||apptTypes[0],apptTypes,true)+field('Địa điểm hoặc link họp','place',v.place)+field('Bắt đầu','start',v.start||day+'T14:00','datetime-local',true)+field('Kết thúc','end',v.end||day+'T15:00','datetime-local',true)+pick('remind','Nhắc trước',v.remind||'30',[['0','Không nhắc'],['15','15 phút'],['30','30 phút'],['60','1 giờ'],['1440','1 ngày']])+field('Người tham dự','guests',v.guests)
  :pick('workType','Loại công việc',old?workType(old):o.workType||workTypes[2],workTypes,true)+field('Hạn hoàn thành','due',v.due||day+'T17:00','datetime-local',true)+pick('priority','Ưu tiên',v.priority||'Trung bình',jobPriority)+pick('origin','Nguồn',v.origin||o.origin||'Thủ công',['Thủ công','Lịch hẹn','Trao đổi','Hợp đồng','Cảnh báo','Chỉ đạo giao ban']))+pick('owner','Người phụ trách',v.owner||(mgr?p0?.owner||deptStaff()[0]:ME),mgr?[...new Set([...deptStaff(),...(v.owner?[v.owner]:[])])]:[...new Set([ME,v.owner||ME])],true)+'<div id="wsRel" class="wsrel"></div>'+field('Ghi chú','note',v.note,'textarea',false,true)
 const locked=!!old&&!canWork(p0)
 const draw=(k,swap=false)=>{
  const nested=dealBack
  drawer(locked?(k==='appt'?'Chi tiết lịch hẹn':'Chi tiết công việc'):old?(k==='appt'?'Sửa lịch hẹn':'Sửa công việc'):'Thêm '+(k==='appt'?'lịch hẹn':'công việc'),(old?'':`<div class="wide ws-seg" id="wsSwap"><button type="button" data-k="appt" class="${k==='appt'?'on':''}">${I('CalendarDays',16)} Lịch hẹn</button><button type="button" data-k="job" class="${k==='job'?'on':''}">${I('CheckSquare',16)} Công việc</button></div>`)+pickPartner(p0)+body(k),locked?'':'Lưu',f=>{
   const p=p0||(f.pid!==''?get(f.pid):null);if(!canWork(p))return msg('Chọn đối tác bạn phụ trách hoặc được cấp quyền sửa.')
   if(k==='appt'&&f.end<=f.start)return msg('Giờ kết thúc phải sau giờ bắt đầu.')
   delete f.pid;const arr=k==='appt'?p.appts:p.tasks
   if(old)Object.assign(old,f);else arr.push(k==='appt'?{...f,st:'pending'}:{...f,created:flowNow(),done:false})
   lh.sel=lh.cur=(f.start||f.due).slice(0,10);lh.toast='';done('Đã lưu '+(k==='appt'?'lịch hẹn':'công việc'))
  })
  if(swap)dealBack=nested
  const rel=()=>{const s=$('.drawer [name=pid]')?.value,p=p0||(s?get(s):null);$('#wsRel').innerHTML=(k==='appt'?pick('contact','Đầu mối đối tác',v.contact||'',opt0('Chưa chọn',(p?.contacts||[]).map(c=>c.name))):'')+(p?oppSelect(p,v.opp||''):'')+pick('contract','Hợp đồng liên quan',v.contract||'',opt0('Không gắn',(p?.contracts||[]).map(c=>c.no)))}
  rel();const s=$('.drawer [name=pid]');if(s)s.onchange=rel
  if(locked)document.querySelectorAll('.drawer .form :is(input,select,textarea)').forEach(e=>e.disabled=true)
  $('#wsSwap')?.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b&&b.dataset.k!==k){v.title=$('.drawer [name=title]').value;v.note=$('.drawer [name=note]').value;draw(b.dataset.k,true)}})
 }
 draw(kind)
}
function apptDone(x){
 const {p,o}=x
 drawer('Ghi kết quả lịch hẹn',selectedPartner(p)+help(esc(o.title)+' · '+date(o.start)+' '+clock(o.start))+field('Kết quả','result','','textarea',true,true)+field(logLinkLabel,'file','','url',false,true,'placeholder="https://..."')+`<div class="wide">${checkField('Ghi vào nhật ký tương tác của đối tác','log',true)}</div><h3 class="subheading">Việc tiếp theo (không bắt buộc)</h3>`+field('Tên công việc','next')+field('Hạn hoàn thành','due',addDay(DAY,1)+'T17:00','datetime-local'),'Lưu kết quả',f=>{
  if(f.file&&!isLink(f.file))return msg(linkError)
  if(f.file&&!f.log)return msg('Link được lưu trong nhật ký tương tác. Hãy giữ dấu chọn ghi vào nhật ký.')
  o.done=true;o.result=f.result
  if(f.log){const k=[2,2,1,3,3,2,2][apptTypes.indexOf(o.type)]??2;p.logs.unshift({at:o.start,title:o.title,body:f.result,file:f.file,by:o.owner,kind:k,contact:o.contact||'',location:k===3?o.place:'',code:getCode('LOG',relatedLogs()),engagementType:typeForKind(k)});p.lastExchange=[p.lastExchange,o.start].filter(Boolean).sort().at(-1)}
  if(f.next)p.tasks.push({title:f.next,due:f.due,owner:o.owner,workType:workTypes[2],origin:'Lịch hẹn',priority:'Trung bình',contract:o.contract||'',created:flowNow(),done:false,note:'Từ lịch hẹn: '+o.title})
  done('Đã lưu kết quả'+(f.next?' và tạo công việc tiếp theo':''))
 })
}
function wsShift({kind,o},day){if(kind==='appt'){const n=ddiff(day,o.start);o.end=addDay(o.end.slice(0,10),n)+o.end.slice(10);o.start=day+o.start.slice(10)}else o.due=day+o.due.slice(10)}
function wsMove(k,day){const x=wsGet(k);if(!x||x.done)return;wsShift(x,day);lh.sel=day;save();lhDraw();toast('Đã chuyển sang '+date(day))}

let wsDrag=''
document.addEventListener('dragstart',e=>{const c=e.target.closest?.('[data-drag]');if(c){wsDrag=c.dataset.drag;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',wsDrag)}})
document.addEventListener('dragover',e=>{const d=e.target.closest?.('[data-day]');$$('.ws-over').forEach(x=>x!==d&&x.classList.remove('ws-over'));if(d&&wsDrag){e.preventDefault();d.classList.add('ws-over')}})
document.addEventListener('drop',e=>{const d=e.target.closest?.('[data-day]');if(d&&wsDrag){e.preventDefault();wsMove(wsDrag,d.dataset.day)}wsDrag=''})
document.addEventListener('dragend',()=>{wsDrag='';$$('.ws-over').forEach(x=>x.classList.remove('ws-over'))})

document.addEventListener('input',e=>{if(e.target.id==='lhQ'){lh.q=e.target.value;$('#lhGrid').innerHTML=lhGrid();$('#lhSide').innerHTML=lhSide()}})
document.addEventListener('change',e=>{
 const t=e.target
 if(t.id==='lhKind'){lh.kind=t.value;lh.hide={};lhDraw()}
 if(t.id==='lhOwn'){lh.own=t.value;lhDraw()}
 if(t.name==='kq'){lh.kq=t.value;lhDraw()}
})
