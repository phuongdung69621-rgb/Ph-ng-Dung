'use strict'
// Không gian làm việc của Sale SHE: Đối tác (BP), Hợp đồng, Lịch & Công việc, KPI & Budget.
const wsv={hideEmpty:true,bpTab:'all',bpOwner:'',ctTab:'all',ctQ:'',ctOwner:'',ctSide:'notes',scope:'m',edit:false,kq:'',kst:''}
const ddiff=(a,b=DAY)=>Math.round((Date.parse(a.slice(0,10))-Date.parse(b.slice(0,10)))/864e5)
const addDay=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10)
const wd=d=>['CN','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'][new Date(d+'T00:00:00Z').getUTCDay()]
const dash=v=>v?esc(v):'<span class="ws-none">Chưa có</span>'
const seg=(items,val,act)=>`<div class="ws-seg" role="group">${items.map(([k,t,n])=>`<button type="button" class="${k===val?'on':''}" aria-pressed="${k===val}" data-go="${act}:${k}">${t}${n==null?'':` <i>${n}</i>`}</button>`).join('')}</div>`
const opt0=(t,items)=>[['',t],...items]
const staff=original.USERS.map(u=>u.ten)
const pick=(name,label,val='',items=[],req=false,wide=false)=>field(label,name,val,items.includes(val)||!val||items.some(x=>Array.isArray(x)&&String(x[0])===String(val))?items:[val,...items],req,wide)

/* ---------- 1. ĐỐI TÁC ---------- */
const bpNeed=p=>[['bpId','Business Partner ID'],['tax','Mã số thuế'],['fGpkd','File GPKD'],['mailSign','Email ký hợp đồng'],['phone1','Số điện thoại'],['rep','Đại diện pháp luật'],['address','Địa chỉ']].filter(([k])=>!p[k]).map(x=>x[1]).concat(p.main?.length?[]:['Tài khoản quản lý'],p.bank?.length?[]:['Tài khoản ngân hàng'])
const bpFull=p=>Math.round(100*(1-bpNeed(p).length/9))
const sapNeed=p=>sapFields.filter(f=>f[3]&&!p[f[0]]).map(f=>f[1]).concat(p.tax?[]:['Mã số thuế'])
const fileCell=(v,act)=>v?`<span class="ws-file" title="${esc(v)}">${I('FileText',15)}<span class="cut">${esc(v)}</span></span>`:act?link('Bổ sung',act,'Paperclip'):'<span class="ws-none">Chưa có</span>'
const bpTabs=()=>{
 const own=db.partners.filter(owned)
 return [['all','Tất cả',db.partners.length],['mine','Tôi phụ trách',db.partners.filter(p=>[p.owner,p.support].includes(actor())).length],['nobp','Chưa có BP ID',own.filter(p=>!p.bpId).length],['nofile','Thiếu GPKD',own.filter(p=>!p.fGpkd).length],['warn','Hợp đồng cần xử lý',own.filter(p=>p.contracts.some(c=>ctWarn(p,c).some(w=>w.lv!=='info'))).length]]
}
function wsList(){
 return `<div class="phead"><div class="pico">${I('UsersRound',25)}</div><div><h1>Đối tác</h1><div class="sub">${db.partners.filter(owned).length} hồ sơ bạn được xem đầy đủ trong tổng số ${db.partners.length} đối tác</div></div><div class="acts">${btn('Xuất CSV','bpCsv','Download','bo')+btn('Thêm đối tác','new','Plus','bp')}</div></div>
 <div class="ltab">${bpTabs().map(([k,t,n])=>btn(t+' '+cnt(n),'bpTab:'+k,'','lt '+(wsv.bpTab===k?'on':''))).join('')}</div>
 <div class="fbar">${findInput('wsBpQ','Tên pháp lý, mã số thuế, BP ID, người liên hệ…',q)+select('wsBpOwner',opt0('Tất cả nhân viên',staff),wsv.bpOwner,'Nhân viên')+select('wsBpStatus',opt0('Tất cả trạng thái',partnerStates.slice(1)),statusFilter,'Trạng thái')+ib('RotateCcw','bpClear','Đặt lại bộ lọc',17,'fbtn')}</div><div id="listTable">${wsListTable()}</div>`
}
const bpRows=()=>db.partners.filter(p=>{
 const own=owned(p),t=wsv.bpTab
 if(t==='mine'&&![p.owner,p.support].includes(actor())||t==='nobp'&&(!own||p.bpId)||t==='nofile'&&(!own||p.fGpkd)||t==='warn'&&(!own||!p.contracts.some(c=>ctWarn(p,c).some(w=>w.lv!=='info'))))return false
 if(statusFilter&&p.status!==statusFilter||wsv.bpOwner&&p.owner!==wsv.bpOwner)return false
 return !q||[p.name,p.legal,p.code,...(own?[p.tax,p.bpId,...p.main.flatMap(a=>[a.name,a.phone,a.email]),...p.bank.map(b=>b.no)]:[])].some(x=>bare(x).includes(bare(q)))
}).sort((a,b)=>owned(b)-owned(a)||a.id-b.id)
function wsListTable(){
 const all=bpRows(),total=Math.max(1,Math.ceil(all.length/pageSize));pageNo=Math.max(1,Math.min(pageNo,total))
 const rows=all.slice((pageNo-1)*pageSize,pageNo*pageSize).map(p=>{
  const name=`<div class="row"><span class="brandChip ${colorTags[p.id%5]}">${initials(p)}</span><div class="grow">${link(esc(p.legal||p.name),'nav:partner/'+p.id)}<small>${esc(p.name)} · ${p.code}</small></div></div>`
  if(!owned(p))return `<tr><td class="ws-name">${name}</td><td colspan="8" class="scopeNote">${I('LockKeyhole',14)} Do ${esc(p.owner)} phụ trách</td></tr>`
  const a=p.main[0],b=p.bank[0],w=p.contracts.flatMap(c=>ctWarn(p,c)).filter(x=>x.lv!=='info'),full=bpFull(p),need=bpNeed(p)
  return `<tr data-go="nav:partner/${p.id}"><td class="ws-name">${name}</td><td class="nums">${dash(p.tax)}</td><td>${p.bpId?`<b class="nums">${esc(p.bpId)}</b>`:tag('Chưa tạo','warn')}</td><td title="${esc(p.support?'Hỗ trợ: '+p.support:'')}">${esc(p.owner)}</td><td>${fileCell(p.fGpkd,'bpEdit:'+p.id+':1')}</td>
  <td>${a?esc(a.name)+`<small>${esc(a.phone)}</small>`:dash('')}</td><td>${b?`<span class="nums">${esc(b.no)}</span><small>${esc(b.bank)}</small>`:dash('')}</td>
  <td>${w.length?`<button class="pill ${w.some(x=>x.lv==='bad')?'bad':'warn'}" data-go="nav:partner/${p.id}/contracts">${w.length} cảnh báo</button>`:'<span class="ws-none">Không có</span>'}</td><td title="${esc(need.length?'Còn thiếu: '+need.join(', '):'Đã đủ thông tin')}"><div class="ws-meter"><i style="width:${full}%"></i></div><small>${need.length?'Thiếu '+need.length+' mục':'Đủ thông tin'}</small></td></tr>`
 }).join('')
 return `<div class="twrap"><table class="registry ws-reg"><thead><tr>${['Tên pháp lý đầy đủ (Tiếng Việt)','Mã số thuế','BP ID','Nhân viên','File GPKD','Tài khoản quản lý','Tài khoản ngân hàng','Hợp đồng','Hồ sơ'].map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${rows||'<tr><td colspan="9">'+empty('Không có đối tác nào khớp bộ lọc.',link('Đặt lại bộ lọc','bpClear'))+'</td></tr>'}</tbody></table></div>
 <div class="pag">${Array.from({length:total},(_,i)=>btn(i+1,'page:'+(i+1),'','pg '+(i+1===pageNo?'on':''))).join('')}<span class="tiny right">${all.length} đối tác</span></div>`
}
const showVal=(p,[k,l,t])=>{
 const v=p[k]
 if(t==='file')return v?fileCell(v):'—'
 if(!v)return '—'
 if(t==='date')return date(v)
 if(t==='email')return `<a href="mailto:${esc(v)}">${esc(v)}</a>`
 if(t==='tel')return `<a href="tel:${esc(v)}">${esc(v)}</a>`
 return esc(v)
}
const fieldRows=(p,fs)=>fs.filter(f=>!wsv.hideEmpty||p[f[0]]||f[3]||f[0]==='bpId'||f[0]==='fGpkd').map(f=>`<div class="frow ${p[f[0]]?'':'miss'}"><b>${f[1]}${f[3]?' <i class="red">*</i>':''}</b><span>${showVal(p,f)}</span></div>`).join('')
const card=(t,body,act='',sub='')=>`<section class="dcard"><header><div><h4>${t}</h4>${sub?`<small>${sub}</small>`:''}</div><div class="tools">${act}</div></header><div class="cbody">${body}</div></section>`
function accTable(p,k,edit=true){
 const [title,cols]=accTables[k]
 return `${p[k].length?`<div class="tablewrap"><table class="ws-acc"><thead><tr>${cols.map(c=>`<th>${c[1]}</th>`).join('')}${edit?'<th></th>':''}</tr></thead><tbody>${p[k].map((r,i)=>`<tr>${cols.map(c=>`<td>${dash(r[c[0]])}</td>`).join('')}${edit?`<td class="one">${ib('Pencil',`acc:${p.id}:${k}.${i}`,'Sửa',15)+ib('Copy',`accCopy:${p.id}:${k}.${i}`,'Nhân bản',15)+ib('Trash2',`accDel:${p.id}:${k}.${i}`,'Xóa',15)}</td>`:''}</tr>`).join('')}</tbody></table></div>`:`<p class="ws-none">Chưa có ${title.toLowerCase()}.</p>`}${edit?`<div style="margin-top:10px">${btn('Thêm mới',`acc:${p.id}:${k}.-1`,'Plus','btn compact')}</div>`:''}`
}
function wsPartner(){
 const p=part
 if(!owned(p))return `<div class="dw-head"><div class="dw-title"><h1>${esc(p.name)}</h1></div>${ib('X','nav:list','Đóng hồ sơ',21)}</div><div class="dw-body"><div class="card pad">${empty('Đối tác do '+p.owner+' phụ trách. Bạn chưa có quyền xem chi tiết.')}</div></div>`
 const can=canWork(p),need=bpNeed(p),items=wsItems().filter(x=>x.p===p&&!x.done),logs=p.logs.filter(engagementOnly).length
 const tabs=[['overview','Tổng quan'],['accounts','Tài khoản',p.main.length+p.sub.length+p.bank.length],['contracts','Hợp đồng',p.contracts.length],['work','Lịch & Công việc',items.length],['logs','Nhật ký tương tác',logs],['contacts','Đầu mối liên hệ',p.contacts.length],['payments','Thanh toán'],['performance','Hiệu quả KD']]
 if(!tabs.some(t=>t[0]===tab))tab='overview'
 const warns=p.contracts.flatMap((c,i)=>ctWarn(p,c,i).map(w=>({...w,c}))).filter(w=>w.lv!=='info'&&!w.act.startsWith('sapCreate')).sort((a,b)=>'bwi'.indexOf(a.lv[0])-'bwi'.indexOf(b.lv[0]))
 const left=card('Đồng bộ từ B2B Portal',bpGroups.map(([t,fs],gi)=>{const r=fieldRows(p,fs);return `<div class="ws-group"><div class="between"><h5>${t}</h5>${can?ib('Pencil','bpEdit:'+p.id+':'+gi,'Sửa '+t,14):''}</div>${r||'<p class="ws-none">Chưa có thông tin.</p>'}</div>`}).join(''),btn(wsv.hideEmpty?'Hiện trường trống':'Ẩn trường trống','bpEmpty','Eye','link'),p.syncB2B?'Cập nhật '+date(p.syncB2B)+' '+clock(p.syncB2B):'Nhập trên CRM')
 +card('Thông tin để tạo BP trên SAP',sapFields.map(f=>`<div class="frow ${p[f[0]]?'':'miss'}"><b>${f[1]}${f[3]?' <i class="red">*</i>':''}</b><span>${p[f[0]]?esc(p[f[0]]):'—'}</span></div>`).join('')+(p.bpId?`<div class="ws-ok">${I('CircleCheck',16)} Đã có Business Partner ID ${esc(p.bpId)}</div>`:`<div style="margin-top:12px">${btn('Tạo BP trên SAP','sapCreate:'+p.id,'Send','btn primary')}${sapNeed(p).length?`<p class="tiny" style="margin-top:8px">Cần bổ sung: ${esc(sapNeed(p).join(', '))}</p>`:''}</div>`),ib('Pencil','sapEdit:'+p.id,'Sửa thông tin SAP',16))
 +card('Đồng bộ SAP 669',accTable(p,'sap669'))
 let body=''
 if(tab==='overview'){
  const perf=reportPartner(p)&&p.id<13&&p.id!==11?dp.query({a:[p.id]}).tot.v:null
  body=(need.length?`<section class="ws-callout"><div class="grow"><b>Hồ sơ còn thiếu ${need.length} mục</b><p>${esc(need.join(', '))}</p></div>${need.length===1&&!p.bpId?btn('Tạo BP trên SAP','sapCreate:'+p.id,'Send','btn'):btn('Bổ sung','bpFill:'+p.id,'Pencil','btn')}</section>`:'')
  +(warns.length?`<section class="card pad">${head('Cảnh báo hợp đồng '+cnt(warns.length),link('Xem hợp đồng','nav:partner/'+p.id+'/contracts'))}${warnList(warns.slice(0,3),true)}${warns.length>3?`<div style="margin-top:12px">${link('Xem thêm '+(warns.length-3)+' cảnh báo','nav:partner/'+p.id+'/contracts')}</div>`:''}</section>`:'')
  +(perf?`<section class="card pad">${head('Kết quả năm 2026',link('Xem chi tiết','nav:partner/'+p.id+'/performance'))}<div class="ws-two">${kbar('Doanh thu',perf.rev,perf.krev,cash)+kbar('Lượt khách',perf.guests,perf.kguests,num)}</div></section>`:'')
  +`<section class="card pad">${head('Sắp tới '+cnt(items.length),btn('Lịch hẹn','wsNew:appt:'+p.id,'CalendarPlus','btn compact')+btn('Công việc','wsNew:job:'+p.id,'Plus','btn compact'))}${items.slice(0,5).map(x=>wsRow(x,true)).join('')||empty('Chưa có lịch hẹn hoặc công việc.')}</section>`+timeline(p)
 }
 else if(tab==='accounts')body=['main','sub','bank'].map(k=>`<section class="card pad">${head(accTables[k][0]+' '+cnt(p[k].length))}${accTable(p,k)}</section>`).join('')
 else if(tab==='contracts')body=`<section class="card"><div class="pad between wrap"><h2>Hợp đồng và phụ lục</h2>${btn('Ghi nhận hợp đồng','contract:'+p.id,'Plus','btn primary')}</div>${ctTable(contractRows(p),true)}</section>`
 else if(tab==='work'){const all=wsItems().filter(x=>x.p===p);body=`<section class="card pad">${head('Lịch hẹn và công việc',btn('Lịch hẹn','wsNew:appt:'+p.id,'CalendarPlus','btn compact')+btn('Công việc','wsNew:job:'+p.id,'Plus','btn compact'))}${all.map(x=>wsRow(x,true)).join('')||empty('Chưa có lịch hẹn hoặc công việc.')}</section>`}
 else if(tab==='logs')body=timeline(p,true)
 else if(tab==='contacts')body=contacts(p,true)
 else if(tab==='payments')body=payments(p)
 else body=performance(p)+monthly(p)+bookingTable(p)
 return `<div class="dw-head"><div class="dw-title"><span class="brandChip">${initials(p)}</span><div><div class="row tight wrap"><h1>${esc(p.name)}</h1>${pStatus(p)}</div><small>${p.code} · BP ID ${esc(p.bpId||'chưa tạo')} · ${esc(p.owner)}</small></div></div><div class="actions">${can?btn('Ghi nhận tương tác','log:0','MessageSquareText','bo-b')+btn('Thêm lịch hẹn','wsNew:appt:'+p.id,'CalendarPlus','bp'):''}${ib('X','nav:list','Đóng hồ sơ',21)}</div></div>
 <div class="dw-body"><div class="dw-cols ws-cols"><div class="dleft">${left}</div><div class="dright"><div class="dtabs">${tabs.map(([k,t,n])=>btn(t+(n!=null?' '+cnt(n):''),'nav:partner/'+p.id+'/'+k,'','dtab '+(tab===k?'on':''))).join('')}</div><div class="dpane">${body}</div></div></div></div>`
}
// Biểu mẫu: tệp chỉ lưu tên trong demo.
const wsField=(p,[k,l,t='text',req])=>{
 if(t==='ro')return `<div class="field"><span>${l}</span><div class="ws-ro">${esc(p[k]||'SAP cấp sau khi tạo BP')}</div></div>`
 if(t==='user')return pick(k,l,p[k]||ME,mgr?staff:[p[k]||ME],true)
 if(t==='file')return `<div class="field"><span>${l}</span><label class="ws-drop">${I('Paperclip',16)}<span class="cut">${esc(p[k]||'Chọn tệp')}</span><input type="file" data-file="${k}"></label><input type="hidden" name="${k}" value="${esc(p[k]||'')}"></div>`
 return Array.isArray(t)?pick(k,l,p[k]||'',t.map(x=>x===''?['','Chưa chọn']:x),req):field(l,k,p[k]||'',t,req)
}
const wsHist=(p,t,b)=>{newLog(p,t,b);directoryUpdated(p)}
function bpEdit(p,groups,title){
 drawer(title,groups.map(g=>`<h3 class="subheading">${g[0]}</h3>`+g[1].map(f=>wsField(p,f)).join('')).join(''),'Lưu thông tin',f=>{
  if(f.tax&&db.partners.some(x=>x!==p&&bare(x.tax)===bare(f.tax)))return msg('Mã số thuế đã có ở hồ sơ khác.')
  if(f.bpFrom&&f.bpTo&&f.bpTo<f.bpFrom)return msg('Hợp đồng đến ngày phải sau từ ngày.')
  Object.assign(p,f);wsHist(p,'Cập nhật hồ sơ',title);done('Đã lưu thông tin')
 })
}
function sapCreate(p){
 const need=sapNeed(p)
 if(need.length){toast('Bổ sung trước khi tạo BP: '+need.join(', '));return bpEdit(p,[['Thông tin để tạo BP trên SAP',sapFields]],'Thông tin tạo BP trên SAP')}
 drawer('Tạo BP trên SAP',selectedPartner(p)+'<div class="wide">'+info([['Tên pháp lý',p.legal],['Mã số thuế',p.tax],...sapFields.map(f=>[f[1],p[f[0]]])])+'</div>'+help('Bản demo mô phỏng phản hồi của SAP và cấp một mã giả.'),'Tạo BP',()=>{
  p.bpId='10'+(21000+p.id*37);if(!p.sap669.length)p.sap669.push({retail:'Không',chan:p.distChannel||'B2B',group:'Lữ hành',foc:'Lữ hành/Khách sạn'})
  wsHist(p,'Tạo BP trên SAP','Business Partner ID '+p.bpId);done('Đã tạo Business Partner ID '+p.bpId)
 })
}
function accForm(p,ref){
 const [k,i]=ref.split('.'),old=p[k][+i],[t,cols]=accTables[k]
 drawer((old?'Sửa ':'Thêm ')+t.toLowerCase(),selectedPartner(p)+cols.map(c=>wsField(old||{},c)).join(''),'Lưu',f=>{if(old)Object.assign(old,f);else p[k].push(f);wsHist(p,t,Object.values(f)[0]);done('Đã lưu '+t.toLowerCase())})
}
function wsPartnerForm(){
 const rows={main:1,sub:0,bank:0},vals={}
 const block=k=>`<div class="wide ws-rows" data-k="${k}">${head(accTables[k][0],btn('Thêm dòng','','Plus','btn compact ws-addrow'))}${Array.from({length:rows[k]},(_,i)=>`<div class="ws-rowedit">${accTables[k][1].map(c=>field(c[1],k+'.'+i+'.'+c[0],vals[k+'.'+i+'.'+c[0]]||'',c[2]||'text')).join('')}</div>`).join('')||'<p class="ws-none">Chưa thêm dòng nào.</p>'}</div>`
 const top=[['legal','Tên pháp lý đầy đủ của công ty bằng Tiếng Việt','text',1],['tax','Mã số thuế','text',1],['bpId','Business Partner ID','ro'],['owner','Nhân viên','user'],['fGpkd','File GPKD','file']]
 drawer('Thêm đối tác','<h3 class="subheading">Thông tin BP</h3>'+top.map(f=>wsField({},f)).join('')+'<div class="wide" id="wsDup"></div>'+['main','sub','bank'].map(block).join('')+'<details class="wide ws-more"><summary>Thông tin bổ sung từ B2B Portal</summary><div class="form">'+bpGroups.flatMap(g=>g[1]).filter(f=>!top.some(t=>t[0]===f[0])&&f[2]!=='file').map(f=>wsField({},[f[0],f[1],f[2]])).join('')+'</div></details>','Tạo đối tác',f=>{
  if(db.partners.some(x=>x.tax&&bare(x.tax)===bare(f.tax)))return msg('Mã số thuế đã có hồ sơ. Hãy mở hồ sơ hiện có.')
  const p={id:db.partners.length,code:'PTN-'+String(db.partners.length+1).padStart(4,'0'),contacts:[],logs:[],tasks:[],contracts:[],appts:[],sap669:[],status:active,ws:1,created:stamp(),unit:'Ban Kinh doanh SHE'}
  for(const k of ['main','sub','bank'])p[k]=Array.from({length:rows[k]},(_,i)=>Object.fromEntries(accTables[k][1].map(c=>[c[0],f[k+'.'+i+'.'+c[0]]||'']))).filter(r=>Object.values(r).some(Boolean))
  for(const k in f)if(!/\.\d+\./.test(k))p[k]=f[k]
  p.name=p.shortName||p.legal.replace(/^công ty\s+(tnhh|cp|cổ phần)?\s*(mtv|một thành viên)?\s*/i,'').slice(0,40);p.bank.forEach(b=>b.holder||=p.legal)
  db.partners.push(p);newLog(p,'Tạo hồ sơ đối tác','Tạo trên CRM.');done('Đã thêm '+p.name,'partner/'+p.id)
 })
 const d=$('.drawer');d.classList.add('ws-wide')
 d.addEventListener('click',e=>{const b=e.target.closest('.ws-addrow');if(!b)return;e.stopPropagation();e.preventDefault();const box=b.closest('.ws-rows'),k=box.dataset.k;for(const [n,v] of new FormData(d))vals[n]=v;rows[k]++;box.outerHTML=block(k)})
 $('.drawer [name=legal]').oninput=$('.drawer [name=tax]').oninput=()=>{const m=duplicate({legal:$('.drawer [name=legal]').value,tax:$('.drawer [name=tax]').value,country:'Việt Nam'}).slice(0,3);$('#wsDup').innerHTML=m.length?help('<b>Có thể đã có hồ sơ:</b> '+m.map(x=>esc(x.p.name)+' ('+x.m.map(y=>y[0]).join(', ')+')').join('; ')):''}
}

/* ---------- 2. HỢP ĐỒNG ---------- */
const ctState=c=>c.closed?'Đã chấm dứt':c.sign!=='Đã ký'?c.sign||'Chưa ký':contractStatus(c)
function ctWarn(p,c,i=p.contracts.indexOf(c)){
 const out=[],at=p.id+':'+i,add=(lv,t,d,act,label)=>out.push({lv,t,d,act,label})
 if(c.closed||c.renewed)return out
 const signed=c.sign==='Đã ký',left=ddiff(c.end),begin=ddiff(c.start)
 if(!signed&&begin<=0)add('bad','Đã đến ngày hiệu lực nhưng chưa ký','Hiệu lực từ '+date(c.start)+', trạng thái hiện là '+(c.sign||'Chưa ký').toLowerCase()+'.','ctEdit:'+at+':sign','Cập nhật ký')
 else if(!signed&&begin<=30)add('warn','Còn '+begin+' ngày đến ngày hiệu lực, hợp đồng chưa ký','Hiệu lực từ '+date(c.start)+'.','ctRemind:'+at,'Tạo việc nhắc ký')
 if(signed&&c.kind!=='Phụ lục'){
  const next=p.contracts.find(x=>x!==c&&!x.closed&&x.kind==='Hợp đồng'&&x.start>c.end)
  if(left<0)add('bad','Hợp đồng đã hết hạn','Hết hạn từ '+date(c.end)+'.','contract:'+at,'Tái ký')
  else if(left<=60)add(left<=15&&!next?'bad':'warn','Còn '+left+' ngày hết hạn',next?'Hợp đồng kế tiếp '+next.no+' đang ở trạng thái '+(next.sign||'').toLowerCase()+'.':'Hết hạn '+date(c.end)+', chưa có hợp đồng kế tiếp.',next?'contractView:'+p.id+':'+p.contracts.indexOf(next):'contract:'+at,next?'Mở hợp đồng mới':'Tái ký')
 }
 const wait=c.sent&&c.sign==='Đang ký'?-ddiff(c.sent):0
 if(wait>=7)add('warn','SigningHub chờ ký đã '+wait+' ngày',(c.hub||'Chờ ký')+', gửi từ '+date(c.sent)+'.','ctRemind:'+at,'Tạo việc nhắc ký')
 if(c.startEn&&c.startEn!==c.start)add('bad','Ngày hiệu lực hai ngôn ngữ không khớp','Bản tiếng Việt '+date(c.start)+', bản tiếng Anh '+date(c.startEn)+'.','ctEdit:'+at+':info','Sửa ngày')
 const miss=[['cls','Phân loại hợp đồng'],['ptype','Loại đối tác'],['ticket','Hình thức giao dịch vé']].filter(x=>!c[x[0]]).map(x=>x[1])
 if(miss.length)add('warn','Thiếu thông tin bắt buộc',miss.join(', ')+'.','ctEdit:'+at+':info','Bổ sung')
 if(!c.files?.length)add('warn','Chưa có file hợp đồng',signed?'Hợp đồng đã ký nhưng chưa lưu bản ký.':'Cần file trước khi gửi ký.','ctEdit:'+at+':sign','Thêm file')
 if(!p.bpId)add('warn','Đối tác chưa có Business Partner ID','Chưa thể đồng bộ hợp đồng sang SAP.','sapCreate:'+p.id,'Tạo BP')
 if(!p.fGpkd)add('info','Đối tác thiếu file GPKD','Cần cho hồ sơ ký.','bpEdit:'+p.id+':1','Bổ sung')
 if(!p.bank.length)add('info','Đối tác thiếu tài khoản ngân hàng','Cần cho điều khoản thanh toán.','acc:'+p.id+':bank.-1','Bổ sung')
 return out.sort((a,b)=>'bwi'.indexOf(a.lv[0])-'bwi'.indexOf(b.lv[0]))
}
const lvIcon={bad:'CircleAlert',warn:'AlertTriangle',info:'Info'}
const warnList=(ws,no=false)=>`<div class="ws-warns">${ws.map(w=>`<div class="ws-warn ${w.lv}">${I(lvIcon[w.lv],18)}<div class="grow"><b>${esc(w.t)}</b><p>${no?esc(w.c.no)+' · ':''}${esc(w.d)}</p></div>${btn(w.label,w.act,'','btn compact')}</div>`).join('')}</div>`
const ctAll=()=>contractRows().map(r=>({...r,w:ctWarn(r.p,r.c,r.i)}))
const ctTests={all:()=>true,bad:r=>r.w.some(w=>w.lv==='bad'),warn:r=>r.w.some(w=>w.lv!=='info'),exp:r=>r.c.sign==='Đã ký'&&contractStatus(r.c)==='Sắp hết hạn'&&r.c.kind!=='Phụ lục',sign:r=>!r.c.closed&&r.c.sign!=='Đã ký'}
const ctFilter=()=>ctAll().filter(r=>ctTests[wsv.ctTab](r)&&(!wsv.ctOwner||r.p.owner===wsv.ctOwner)&&(!wsv.ctQ||[r.c.no,r.c.title,r.p.name,r.p.legal,r.p.tax].some(x=>bare(x).includes(bare(wsv.ctQ))))).sort((a,b)=>score(b)-score(a)||a.c.end.localeCompare(b.c.end))
const score=r=>r.w.reduce((s,w)=>s+({bad:100,warn:10,info:1})[w.lv],0)
function wsContracts(){
 const all=ctAll(),n=k=>all.filter(ctTests[k]).length
 return pageHead('Hợp đồng','Hợp đồng có cảnh báo được xếp lên đầu.',btn('Ghi nhận hợp đồng','contract:','Plus','btn primary'))+
 `<div class="ws-tiles">${[['bad','Cần xử lý ngay','CircleAlert'],['warn','Có cảnh báo','AlertTriangle'],['exp','Hết hạn trong 60 ngày','FileClock'],['sign','Chưa ký xong','FileSignature'],['all','Tất cả hợp đồng','ScrollText']].map(([k,t,ic])=>`<button class="ws-tile ${k} ${wsv.ctTab===k?'on':''}" aria-pressed="${wsv.ctTab===k}" data-go="ctTab:${k}">${I(ic,18)}<b>${n(k)}</b><span>${t}</span></button>`).join('')}</div>
 <section class="card"><div class="pad filters">${findInput('wsCtQ','Số hợp đồng, đối tác, mã số thuế…',wsv.ctQ)+(mgr?select('wsCtOwner',opt0('Tất cả nhân viên',staff),wsv.ctOwner,'Nhân viên'):'')}</div><div id="ctTable">${ctTable(ctFilter())}</div></section>`
}
function ctTable(rows,inside=false){
 return table(['Hợp đồng',...(inside?[]:['Đối tác']),'Thời hạn','Trạng thái ký','Cảnh báo',''],rows.map(({c,p,i})=>{
  const w=ctWarn(p,c,i),m=w[0],s=ctState(c),left=ddiff(c.end)
  return `<tr data-go="contractView:${p.id}:${i}"><td>${link(esc(c.no),'contractView:'+p.id+':'+i)}<div class="tiny">${esc(c.cls||c.title)}</div></td>${inside?'':`<td>${partnerLink(p)}<div class="tiny">${esc(p.owner)}</div></td>`}<td class="one">${date(c.start)} – ${date(c.end)}<div class="tiny">${c.closed?'Đã chấm dứt':left<0?'Quá hạn '+-left+' ngày':'Còn '+left+' ngày'}</div></td><td>${tag(s,c.closed||s==='Hết hạn'?'bad':s==='Chưa ký'||s==='Sắp hết hạn'?'warn':s==='Đang ký'?'wait':'good')}<div class="tiny">${esc(c.hub?'SigningHub: '+c.hub:'')}</div></td>
  <td class="ws-wcell">${m?`<div class="ws-inline ${m.lv}">${I(lvIcon[m.lv],16)}<span>${esc(m.t)}</span></div>${w.length>1?`<div class="tiny">và ${w.length-1} cảnh báo khác</div>`:''}`:'<span class="ws-none">Không có</span>'}</td><td>${m?btn(m.label,m.act,'','btn compact'):ib('ChevronRight','contractView:'+p.id+':'+i,'Chi tiết')}</td></tr>`
 }).join(''))
}
const ctForms={
 sign:['Trạng thái ký',[['sign','Trạng thái Ký',signStates,1],['files','Files hợp đồng','cfile'],['hubId','SigningHub Contract ID'],['hub','Signing Hub Trạng thái ký',hubStates],['initial','Trạng thái Ký Nháy',['','Chưa ký nháy','Đã ký nháy']],['initialAt','Ngày Ký Nháy trên Signing Hubs','date'],['condition','Tình trạng hợp đồng',['','Đang soạn','Đang rà soát pháp chế','Bản gốc đã lưu']]]],
 info:['Thông tin hợp đồng',[['cls','Phân loại hợp đồng',ctClasses,1],['no','Số hợp đồng/Phụ lục','text',1],['info','Thông tin bổ sung'],['signed','Ngày ký','date'],['start','Ngày bắt đầu hiệu lực','date',1],['startEn','Ngày bắt đầu hiệu lực (tiếng anh)','date',1],['end','Ngày kết thúc hiệu lực','date',1],['ptype','Loại đối tác',ctPartner,1],['ticket','Hình thức giao dịch vé',ctTicket,1],['annex','Số phụ lục HĐ']]]
}
const ctRows=(p,i,k)=>ctForms[k][1].map(([f,l,t,req])=>{const v=p.contracts[i][f];return `<div class="frow ${v?.length?'':'miss'}"><b>${l}${req?' <i class="red">*</i>':''}</b><span>${f==='files'?v.map(x=>fileCell(x)).join('')||'—':t==='date'?date(v):esc(v||'—')}</span></div>`}).join('')
function wsContract(p,i){
 const c=p.contracts[i],w=ctWarn(p,c,i),rel=wsItems().filter(x=>x.p===p&&(x.o.contract===c.no||x.o.expiryKey===c.no)),n=wsv.ctSide
 const pcard=(rows)=>`<div class="ws-pcard">${rows.map(([a,b])=>`<div><b>${a}:</b> ${esc(b||'—')}</div>`).join('')}${link('Xem thêm','nav:partner/'+p.id)}</div>`
 const tabs=[['notes','Ghi chú',c.notes.length],['hist','Thay đổi gần đây',c.hist.length],['work','Lịch hẹn & Công việc',rel.length],['main','Tài khoản quản lý',p.main.length],['sub','Tài khoản phụ',p.sub.length],['bank','Tài khoản ngân hàng',p.bank.length]]
 const side=n==='notes'?`<form class="ws-note"><textarea id="wsNote" placeholder="Nhập ghi chú cho hợp đồng này" aria-label="Ghi chú"></textarea><input id="wsTags" placeholder="Tags, cách nhau bằng dấu phẩy" aria-label="Tags"><div class="between"><label class="row small"><input type="checkbox" id="wsStar">Đánh dấu nổi bật</label>${btn('Lưu ghi chú','ctNote:'+p.id+':'+i,'','btn primary')}</div></form>${c.notes.map(x=>`<article class="ws-noteitem ${x.star?'star':''}"><p>${esc(x.text)}</p><small>${esc(x.by)} · ${date(x.at)} ${clock(x.at)}${x.tags?' · '+esc(x.tags):''}</small></article>`).join('')||empty('Chưa có ghi chú.')}`
 :n==='hist'?c.hist.map(x=>`<div class="simpleline"><b class="small">${esc(x.text)}</b><div class="tiny">${esc(x.by)} · ${date(x.at)} ${clock(x.at)}</div></div>`).join('')
 :n==='work'?`<div class="row wrap" style="margin-bottom:12px">${btn('Lịch hẹn',`wsNew:appt:${p.id}:${i}`,'CalendarPlus','btn compact')+btn('Công việc',`wsNew:job:${p.id}:${i}`,'Plus','btn compact')}</div>${rel.map(x=>wsRow(x,true)).join('')||empty('Chưa có lịch hẹn hoặc công việc gắn với hợp đồng này.')}`:accTable(p,n)
 return `<div class="dw-head"><div class="dw-title"><div><div class="row tight wrap"><h1>${esc(c.no)}</h1>${tag(ctState(c),c.sign==='Đã ký'?'good':'warn')}</div><small>${esc(c.title)} · ${esc(p.name)}</small></div></div><div class="actions">${btn('Xem trước & bản in','ctPaper:'+p.id+':'+i,'Eye','bo')+(c.sign==='Đã ký'?btn('Tái ký','contract:'+p.id+':'+i,'FilePlus2','bp'):btn('Hồ sơ ký','ctEdit:'+p.id+':'+i+':sign','PenLine','bp'))}${ib('X','ctBack','Đóng hợp đồng',21)}</div></div>
 <div class="dw-body">${w.length?`<section class="card pad ws-topwarn">${head('Cảnh báo '+cnt(w.length),'<span class="tiny">Tự ẩn khi đã xử lý xong nguyên nhân</span>')}${warnList(w)}</section>`:`<div class="ws-ok">${I('CircleCheck',17)} Hợp đồng không có cảnh báo.</div>`}
 <div class="ws-ct"><div>${card('Trạng thái ký',ctRows(p,i,'sign'),ib('Pencil','ctEdit:'+p.id+':'+i+':sign','Sửa trạng thái ký',16))+card('Thông tin hợp đồng',ctRows(p,i,'info'),ib('Pencil','ctEdit:'+p.id+':'+i+':info','Sửa thông tin hợp đồng',16))}
 ${card('Thông tin đối tác',pcard([['Mã số thuế',p.tax],['Business Partner ID',p.bpId],['Tên pháp lý đầy đủ của công ty bằng Tiếng Việt',p.legal]]))+card('Thông tin đối tác mẫu cam kết',pcard([['Mã số thuế',p.tax],['Tên pháp lý đầy đủ của công ty bằng Tiếng Việt',p.legal],['Đại diện pháp luật',p.rep],['Chức danh',p.repJob],['Địa chỉ',p.address]]))}</div>
 <section class="card ws-side"><nav>${tabs.map(([k,t,m])=>btn(t+(m?' '+cnt(m):''),'ctSide:'+k,'',n===k?'on':'')).join('')}</nav><div class="pad">${side}</div></section></div></div>`
}
function ctEdit(p,i,k){
 const c=p.contracts[i],[title,fs]=ctForms[k],lab=Object.fromEntries(fs.map(f=>[f[0],f[1]]))
 drawer(title,selectedPartner(p)+fs.map(([f,l,t,r])=>t==='cfile'?wsField({files:c.files[0]||''},[f,l,'file']):wsField(c,[f,l,t,r])).join('')+(k==='sign'?field('Ngày ký','signed',c.signed||'','date'):''),'Lưu',f=>{
  if(k==='sign'&&f.sign==='Đã ký'&&!f.signed)return msg('Nhập ngày ký khi chuyển sang Đã ký.')
  if(k==='info'&&f.end<f.start)return msg('Ngày kết thúc phải sau ngày bắt đầu.')
  if(k==='info'&&p.contracts.some(x=>x!==c&&bare(x.no)===bare(f.no)))return msg('Số hợp đồng đã tồn tại.')
  if('files' in f)f.files=f.files?[f.files,...c.files.slice(1).filter(x=>x!==f.files)]:[]
  if(f.sign==='Đang ký'&&c.sign!=='Đang ký'){c.sent=DAY;f.hub||='Chờ đối tác ký'}
  if(f.sign==='Đã ký'&&c.sign!=='Đã ký')f.hub='Hoàn tất'
  const diff=Object.keys(f).filter(x=>String(f[x])!==String(c[x]??''));if(!diff.length){close();return}
  Object.assign(c,f);c.hist.unshift({at:stamp(),by:actor(),text:'Cập nhật '+diff.map(x=>lab[x]||'Ngày ký').join(', ')});done('Đã cập nhật hợp đồng')
 })
}

/* ---------- 3. LỊCH & CÔNG VIỆC ---------- */
// Lịch hẹn (bảng CRM_task) và công việc (bảng data_job) hiển thị chung một danh sách.
function wsItems(){
 const out=[]
 for(const p of db.partners){
  if(!owned(p)||p.status===draft)continue
  p.appts.forEach((o,i)=>out.push({key:'appt.'+p.id+'.'+i,kind:'appt',p,o,i,at:o.start,title:o.title,cat:o.type,done:!!(o.done||o.cancelled||o.noshow),st:LH[apptSt(o)][0],src:'Lịch hẹn'}))
  p.tasks.forEach((o,i)=>out.push({key:'job.'+p.id+'.'+i,kind:'job',p,o,i,at:o.due,title:o.title,cat:workType(o),done:!!o.done,st:taskState(o),src:o.origin||'Thủ công'}))
 }
 return out.sort((a,b)=>a.done-b.done||a.at.localeCompare(b.at))
}
const wsLate=x=>!x.done&&(x.st==='Quá hạn'||x.st==='Quá hạn cập nhật')
const wsGet=k=>wsItems().find(x=>x.key===k)
const stCls=x=>x.done?(x.st==='Đã hủy'?'':'good'):wsLate(x)?'bad':['Mới','Chờ xác nhận'].includes(x.st)?'warn':'wait'
const wsIcon=x=>x.kind==='appt'?apptIcons[apptTypes.indexOf(x.cat)]||'CalendarDays':'CheckSquare'
const wsTime=x=>x.kind==='appt'?clock(x.o.start)+'–'+clock(x.o.end):'Hạn '+clock(x.at)
function wsRow(x,flat=false){
 const nx=x.done?'':x.kind==='appt'?btn('Ghi kết quả','apptDone:'+x.key,'','btn compact'):btn(x.o.accepted?'Hoàn thành':'Tiếp nhận','taskState:'+x.p.id+':'+x.i,'','btn compact')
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
 <div class="lh-cols"><section class="lh-main"><div class="lh-bar"><div class="row lh-nav">${ib('ChevronLeft','lhStep:-1','Trước',16)+ib('ChevronRight','lhStep:1','Sau',16)+btn('Hôm nay','lhStep:0','','lh-b sm')}<h2>${title}</h2></div><div class="row wrap lh-tools"><div class="find">${I('Search',16)}<input id="lhQ" value="${esc(lh.q)}" placeholder="Tên, SĐT, mã KH…" aria-label="Tìm lịch hẹn hoặc công việc" autocomplete="off"></div><label>Hiển thị ${select('lhKind',[['','Tất cả'],['appt','Lịch hẹn'],['job','Công việc']],lh.kind,'Hiển thị')}</label><label>Phụ trách ${select('lhOwn',[['','Tất cả'],['me','Của tôi'],...(mgr?staff:[['team','Nhóm của tôi']])],lh.own,'Phụ trách')}</label><div class="lh-seg" role="group" aria-label="Chế độ xem">${[['month','Tháng'],['week','Tuần'],['day','Ngày'],['list','Danh sách']].map(([k,t])=>`<button type="button" aria-pressed="${lh.view===k}" class="${lh.view===k?'on':''}" data-go="lhView:${k}">${t}</button>`).join('')}</div></div></div>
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
 const s=lhSt(x),c=LH[s],o=x.o,a=x.kind==='appt',ct=x.p.contacts.find(y=>y.name===o.contact)||x.p.main[0],ph=ct?.phone||x.p.phone1
 const cta=a?(s==='pending'?['Xác nhận lịch','lhConfirm:'+x.key]:['confirmed','overdue'].includes(s)?['Đánh dấu đã gặp','lhOpen:'+x.key+':done']:null):x.done?null:o.accepted?['Hoàn thành','taskState:'+x.p.id+':'+x.i]:['Tiếp nhận','taskState:'+x.p.id+':'+x.i]
 return `<li id="lh-${x.key.replace(/\./g,'-')}"><div class="lh-time">${clock(x.at)}${a?'':'<small>Hạn</small>'}</div><div class="grow"><div class="between"><strong>${a?'':`<span class="lh-tagjob">${box(s)}Công việc</span>`}${a?esc(x.p.name):`<button type="button" class="lh-t" data-go="wsEdit:${x.key}">${esc(x.title)}</button>`}</strong><button type="button" class="lh-st" ${a?`data-go="lhOpen:${x.key}:done" title="Bấm để đổi trạng thái"`:`data-go="${x.done?'wsEdit:'+x.key:'taskState:'+x.p.id+':'+x.i}" title="Cập nhật trạng thái"`} style="background:${c[1]};color:${c[2]};border-color:${c[4]}">${c[0]}${I('ChevronDown',12)}</button></div>${a?`<p><button type="button" class="lh-t" data-go="wsEdit:${x.key}">${esc(x.title)}</button></p>`:''}<div class="lh-meta">${a?(ph?`<span>${esc(ph)}</span>`:''):`<span>${link(esc(x.p.name),'nav:partner/'+x.p.id)}</span>`}<span>${esc(x.cat)}</span><span>Phụ trách: ${esc(o.owner)}</span>${a&&o.place?`<span>${esc(o.place)}</span>`:''}${!a&&o.priority==='Cao'&&!x.done?'<span class="red">Ưu tiên cao</span>':''}</div>${o.result?`<div class="lh-res">${esc(o.result)}</div>`:''}
 <div class="row wrap tight">${a&&ph?`<a class="lh-s" href="tel:${esc(ph)}">${I('Phone',13)}Gọi</a>`:''}${cta?btn(cta[0],cta[1],'','lh-s pri'):''}${cta?'':btn('Xem chi tiết','wsEdit:'+x.key,'','lh-s soft')}</div>${lh.open===x.key?lhPanel(x):''}</div></li>`
}
function lhPanel(x){
 const d=lh.draft,o=lhOpts.find(y=>y[0]===d),sel=(id,l,items)=>`<label>${l}<select id="${id}">${options(items,'')}</select></label>`,inp=(id,l,t,v)=>`<label>${l}<input id="${id}" type="${t}" value="${v}"></label>`,chk=(id,l)=>`<label class="ck"><input type="checkbox" id="${id}" checked>${l}</label>`
 return `<div class="lh-panel" role="dialog" aria-label="Cập nhật trạng thái lịch hẹn"><header><b>Cập nhật trạng thái</b>${ib('X','lhClose','Đóng',16)}</header><div class="lh-pbody"><div><span class="lb">Trạng thái mới</span><button type="button" class="lh-cur" data-go="lhList" aria-expanded="${lh.list}"><i style="background:${o[3]}"></i><span class="grow">${o[1]}</span>${I('ChevronDown',16)}</button>${lh.list?`<div class="lh-opts" role="listbox">${lhOpts.map(y=>`<button type="button" role="option" aria-selected="${y[0]===d}" class="${y[0]===d?'on':''}" data-go="lhDraft:${y[0]}"><i style="background:${y[3]}"></i><span><b>${y[1]}</b><small>${y[2]}</small></span></button>`).join('')}</div>`:''}</div>
 ${d==='done'?`<div><span class="lb">Kết quả buổi gặp</span><div class="two"><label class="kq p"><input type="radio" name="kq" value="pass" ${lh.kq==='pass'?'checked':''}><span><b>Pass</b>Còn tiềm năng</span></label><label class="kq f"><input type="radio" name="kq" value="fail" ${lh.kq==='fail'?'checked':''}><span><b>Failed</b>Không còn tiềm năng</span></label></div></div>`+(lh.kq==='pass'?`<div class="two">${sel('lhNext','Bước tiếp theo',['Gửi báo giá','Hẹn gặp lần 2','Đã ký hợp đồng','Chăm sóc thêm'])+inp('lhDue','Hạn thực hiện','date',addDay(DAY,3))}</div>${chk('lhJob','Tạo công việc nhắc bước tiếp theo cho người phụ trách')}`:sel('lhWhy','Lý do không còn tiềm năng',['Giá chưa phù hợp','Đã chọn đối thủ','Chưa có nhu cầu','Không đủ ngân sách','Khác'])):''}
 ${d==='reschedule'?`<div class="two">${inp('lhNewD','Ngày mới','date',addDay(DAY,2))+inp('lhNewT','Giờ mới','time','10:00')}</div>${sel('lhWhy','Lý do dời lịch',['Khách bận đột xuất','Nhân viên bận','Thời tiết / di chuyển','Khác'])}`:''}
 ${d==='noshow'?sel('lhWhy','Lý do khách không đến',['Không liên lạc được','Khách quên lịch','Khách đổi ý','Khác'])+chk('lhJob','Tạo việc gọi lại vào ngày mai'):''}${d==='cancel'?sel('lhWhy','Lý do hủy',['Khách hủy','Trùng lịch','Sai thông tin','Khác']):''}
 <label>Ghi chú<textarea id="lhNote" rows="3" placeholder="Nội dung trao đổi, nhu cầu của khách…"></textarea></label></div><footer>${btn('Hủy','lhClose','','lh-b sm')+btn('Lưu lại','lhSave','','lh-b sm lh-pri')}</footer></div>`
}
function lhSave(){
 const x=wsGet(lh.open);if(!x)return
 const {p,o}=x,d=lh.draft,v=id=>$('#'+id)?.value||'',note=v('lhNote').trim(),job=(title,due,type)=>p.tasks.push({title,due,owner:o.owner,workType:type,origin:'Lịch hẹn',priority:'Trung bình',contract:o.contract||'',created:flowNow(),done:false,note:'Từ lịch hẹn: '+o.title})
 let t=p.name+' → '+lhOpts.find(y=>y[0]===d)[1]
 if(d==='reschedule'&&(!v('lhNewD')||!v('lhNewT')))return toast('Chọn ngày và giờ mới.')
 if(d==='done'&&lh.kq==='pass'&&$('#lhJob').checked&&!v('lhDue'))return toast('Chọn hạn thực hiện cho công việc.')
 o.done=o.cancelled=o.noshow=false
 if(d==='done'){
  o.done=true;o.result=[lh.kq==='pass'?'Pass, còn tiềm năng':'Failed: '+v('lhWhy'),note].filter(Boolean).join('. ')
  const k=[2,2,1,3,3,2,2][apptTypes.indexOf(o.type)]??2;p.logs.unshift({at:o.start,title:o.title,body:o.result,by:o.owner,kind:k,contact:o.contact||'',location:k===3?o.place:'',code:getCode('LOG',relatedLogs()),engagementType:typeForKind(k)});p.lastExchange=[p.lastExchange,o.start].filter(Boolean).sort().at(-1)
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
 case 'lhCsv':csv('SHE_Lich_va_Cong_viec',[['Loại','Thời gian','Nội dung','Đối tác','Tiến trình / Loại việc','Phụ trách','Trạng thái'],...lhBase().filter(lhShown).map(x=>[x.kind==='job'?'Công việc':'Lịch hẹn',x.at.replace('T',' '),x.title,x.p.name,x.cat,x.o.owner,LH[lhSt(x)][0]])]);return true
 default:return false
 }
 lhDraw();return true
}
function wsForm(kind,o={}){
 const {p:p0,i,day=DAY,ci}=o,old=i==null?null:(kind==='appt'?p0.appts:p0.tasks)[i],v=old||{contract:ci!=null&&ci>=0?p0.contracts[ci].no:'',title:o.title||'',note:o.note||''}
 const body=k=>field(k==='appt'?'Tiêu đề lịch hẹn':'Tên công việc','title',v.title,'text',true,true)+(k==='appt'
  ?pick('type','Loại lịch hẹn',v.type||apptTypes[0],apptTypes,true)+field('Địa điểm hoặc link họp','place',v.place)+field('Bắt đầu','start',v.start||day+'T14:00','datetime-local',true)+field('Kết thúc','end',v.end||day+'T15:00','datetime-local',true)+pick('remind','Nhắc trước',v.remind||'30',[['0','Không nhắc'],['15','15 phút'],['30','30 phút'],['60','1 giờ'],['1440','1 ngày']])+field('Người tham dự','guests',v.guests)
  :pick('workType','Loại công việc',old?workType(old):o.workType||workTypes[2],workTypes,true)+field('Hạn hoàn thành','due',v.due||day+'T17:00','datetime-local',true)+pick('priority','Ưu tiên',v.priority||'Trung bình',jobPriority)+pick('origin','Nguồn',v.origin||o.origin||'Thủ công',['Thủ công','Lịch hẹn','Trao đổi','Hợp đồng','Cảnh báo','Chỉ đạo giao ban']))+pick('owner','Người phụ trách',v.owner||(mgr?p0?.owner||staff[0]:ME),mgr?staff:[...new Set([ME,v.owner||ME])],true)+'<div id="wsRel" class="wsrel"></div>'+field('Ghi chú','note',v.note,'textarea',false,true)
 const draw=k=>{
  drawer(old?(k==='appt'?'Sửa lịch hẹn':'Sửa công việc'):'Thêm '+(k==='appt'?'lịch hẹn':'công việc'),(old?'':`<div class="wide ws-seg" id="wsSwap"><button type="button" data-k="appt" class="${k==='appt'?'on':''}">${I('CalendarDays',16)} Lịch hẹn</button><button type="button" data-k="job" class="${k==='job'?'on':''}">${I('CheckSquare',16)} Công việc</button></div>`)+pickPartner(p0)+body(k),'Lưu',f=>{
   const p=p0||(f.pid!==''?get(f.pid):null);if(!canWork(p))return msg('Chọn đối tác bạn đang phụ trách.')
   if(k==='appt'&&f.end<=f.start)return msg('Giờ kết thúc phải sau giờ bắt đầu.')
   delete f.pid;const arr=k==='appt'?p.appts:p.tasks
   if(old)Object.assign(old,f);else arr.push(k==='appt'?{...f,st:'pending'}:{...f,created:flowNow(),done:false})
   lh.sel=lh.cur=(f.start||f.due).slice(0,10);lh.toast='';done('Đã lưu '+(k==='appt'?'lịch hẹn':'công việc'))
  })
  const rel=()=>{const s=$('.drawer [name=pid]')?.value,p=p0||(s?get(s):null);$('#wsRel').innerHTML=(k==='appt'?pick('contact','Đầu mối đối tác',v.contact||'',opt0('Chưa chọn',(p?.contacts||[]).map(c=>c.name))):'')+pick('contract','Hợp đồng liên quan',v.contract||'',opt0('Không gắn',(p?.contracts||[]).map(c=>c.no)))}
  rel();const s=$('.drawer [name=pid]');if(s)s.onchange=rel
  $('#wsSwap')?.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b&&b.dataset.k!==k){v.title=$('.drawer [name=title]').value;v.note=$('.drawer [name=note]').value;draw(b.dataset.k)}})
 }
 draw(kind)
}
function apptDone(x){
 const {p,o}=x
 drawer('Ghi kết quả lịch hẹn',selectedPartner(p)+help(esc(o.title)+' · '+date(o.start)+' '+clock(o.start))+field('Kết quả','result','','textarea',true,true)+`<div class="wide">${checkField('Ghi vào nhật ký tương tác của đối tác','log',true)}</div><h3 class="subheading">Việc tiếp theo (không bắt buộc)</h3>`+field('Tên công việc','next')+field('Hạn hoàn thành','due',addDay(DAY,1)+'T17:00','datetime-local'),'Lưu kết quả',f=>{
  o.done=true;o.result=f.result
  if(f.log){const k=[2,2,1,3,3,2,2][apptTypes.indexOf(o.type)]??2;p.logs.unshift({at:o.start,title:o.title,body:f.result,by:o.owner,kind:k,contact:o.contact||'',location:k===3?o.place:'',code:getCode('LOG',relatedLogs()),engagementType:typeForKind(k)});p.lastExchange=[p.lastExchange,o.start].filter(Boolean).sort().at(-1)}
  if(f.next)p.tasks.push({title:f.next,due:f.due,owner:o.owner,workType:workTypes[2],origin:'Lịch hẹn',priority:'Trung bình',contract:o.contract||'',created:flowNow(),done:false,note:'Từ lịch hẹn: '+o.title})
  done('Đã lưu kết quả'+(f.next?' và tạo công việc tiếp theo':''))
 })
}
function wsShift({kind,o},day){if(kind==='appt'){const n=ddiff(day,o.start);o.end=addDay(o.end.slice(0,10),n)+o.end.slice(10);o.start=day+o.start.slice(10)}else o.due=day+o.due.slice(10)}
function wsMove(k,day){const x=wsGet(k);if(!x||x.done)return;wsShift(x,day);lh.sel=day;save();lhDraw();toast('Đã chuyển sang '+date(day))}

/* ---------- 4. KPI & BUDGET ---------- */
const REF=dp.refDay||14,factCache=new Map()
const kRange=()=>wsv.scope==='m'?[gridMonth,gridMonth]:wsv.scope==='q'?[gridMonth-gridMonth%3,gridMonth]:[gridMonth-gridMonth%12,gridMonth]
function kMonth(m){
 const raw=localStorage.getItem(KPI)||'[]',key=[m,gridLevel,unitFilter,channelFilter,mgr,raw].join('|')
 if(factCache.has(key))return factCache.get(key)
 if(factCache.size>200)factCache.clear()
 const unit=gridLevel==='unit',recs=JSON.parse(raw),role=mgr?0:2,park=unit?-1:unitFilter,c=unit?channelFilter:-1
 const out=dp.query({view:gridLevel,s:m,e:m,p:unitFilter>=0?[unitFilter]:[],c:channelFilter>=0?[channelFilter]:[]}).group[unit?'p':'a'].map(x=>{
  const r=recs.find(o=>o.m===m&&o.role===role&&o.level===gridLevel&&o.id===x.id&&o.park===park&&o.c===c)
  return {id:x.id,name:unit?dp.parks[x.id]:dp.agents[x.id],rev:x.v.rev,guests:x.v.guests,krev:x.v.krev,kguests:x.v.kguests,prev:x.prev.rev,budget:r?.budget??Math.round(x.v.krev*.94/1e6)*1e6,rec:r}
 })
 factCache.set(key,out);return out
}
const kKeys=['rev','guests','krev','kguests','budget','prev']
function kRows(){
 const [s,e]=kRange(),by=new Map()
 for(let m=s;m<=e;m++)for(const x of kMonth(m)){const o=by.get(x.id)||{id:x.id,name:x.name,rec:x.rec,...Object.fromEntries(kKeys.map(k=>[k,0]))};kKeys.forEach(k=>o[k]+=x[k]);by.set(x.id,o)}
 return [...by.values()]
}
const kSum=rows=>Object.fromEntries(kKeys.map(k=>[k,rows.reduce((t,x)=>t+x[k],0)]))
const mdays=m=>new Date(Date.UTC(Math.floor(m/12),m%12+1,0)).getUTCDate()
const kPace=()=>{const [s,e]=kRange();let a=0,b=0;for(let m=s;m<=e;m++){b+=mdays(m);a+=m===dp.end?REF:mdays(m)}return a/b}
const kState=x=>{if(!x.krev)return ['Chưa có KPI',''];const r=x.rev/x.krev,p=kPace();if(p===1)return r>=1?['Đạt KPI','good']:['Chưa đạt','bad'];return r>=1?['Đã đạt KPI','good']:r>=p?['Đúng tiến độ','good']:r>=p*.85?['Chậm nhẹ','warn']:['Chậm tiến độ','bad']}
const kbar=(t,v,k,f,pace=0)=>`<div class="ws-kbar"><div class="between"><span>${t}</span><b>${rate(v,k)}</b></div><div class="ws-prog"><i style="width:${k?Math.min(100,v/k*100):0}%"></i>${pace&&pace<1?`<em style="left:${pace*100}%" title="Mức cần đạt theo số ngày đã qua: ${num(pace*100)}%"></em>`:''}</div><small>${f(v)} / ${k?f(k):'chưa giao'}</small></div>`
function wsTargets(){
 const unit=gridLevel==='unit',role=dp.roles[mgr?0:2],rows=kRows(),t=kSum(rows),pace=kPace(),[s,e]=kRange(),live=pace<1,left=mdays(dp.end)-REF
 const chans=[...new Set(role.a.map(i=>dp.byAgent[i]))].filter(c=>unit||c!==5),states=rows.map(kState),n=c=>states.filter(x=>x[1]===c).length
 const shown=rows.filter(x=>(!wsv.kq||norm(x.name).includes(norm(wsv.kq)))&&(!wsv.kst||kState(x)[1]===(wsv.kst==='none'?'':wsv.kst))).sort((a,b)=>(a.krev?a.rev/a.krev:9)-(b.krev?b.rev/b.krev:9))
 const canEdit=mgr&&wsv.scope==='m'
 const tile=(name,v,k,f,kn,extra)=>`<div class="card pad ws-score"><span>${name}</span><div><b>${f(v)}</b><strong>${rate(v,k)}</strong></div>${`<div class="ws-prog"><i style="width:${k?Math.min(100,v/k*100):0}%"></i>${live?`<em style="left:${pace*100}%"></em>`:''}</div>`}<small>${kn} ${k?f(k):'chưa giao'}</small><p>${extra}</p></div>`
 const gap=(v,k,f,w='')=>!k?'':v>=k?'Đã vượt '+f(v-k)+'.':live?'Còn thiếu '+f(k-v)+', cần khoảng '+f(Math.ceil((k-v)/left))+w+' mỗi ngày.':'Thiếu '+f(k-v)+'.'
 const ms=Array.from({length:12},(_,i)=>dp.end-dp.end%12+i-(gridMonth<dp.end-11?12:0)),ch=ms.map(m=>({m,...kSum(kMonth(m))})),mx=Math.max(1,...ch.flatMap(x=>[x.rev,x.krev,x.budget]))
 return pageHead('KPI & Budget',(live?'Số thực hiện đến '+REF+'/12/2026. ':'')+'KPI là chỉ tiêu giao, Budget là doanh thu theo kế hoạch ngân sách.',mgr?(wsv.edit&&canEdit?btn('Hủy','kEdit','','btn')+btn('Lưu chỉ tiêu','kSave','Save','btn primary'):btn('Nhập từ CSV','importPlan','','btn')+btn('Xuất CSV','kCsv','Download','btn')+btn('Giao chỉ tiêu','kEdit','Pencil','btn primary')):btn('Xuất CSV','kCsv','Download','btn'))+
 `<section class="card ws-kbarwrap">${seg([['partner','Theo đối tác'],['unit','Theo đơn vị']],gridLevel,'kLevel')}${seg([['m','Tháng'],['q','Lũy kế quý'],['y','Lũy kế năm']],wsv.scope,'kScope')}${select('gridMonth',Array.from({length:24},(_,j)=>[dp.end-j,'Tháng '+dp.ym(dp.end-j)]),gridMonth,'Tháng')+(!unit?select('unitFilter',[[-1,'Tất cả đơn vị'],...role.p.map(i=>[i,dp.parks[i]])],unitFilter,'Đơn vị'):'')+select('channelFilter',[[-1,'Tất cả kênh bán'],...chans.map(i=>[i,dp.channels[i]])],channelFilter,'Kênh bán')}${!mgr?`<span class="tiny right">${I('LockKeyhole',13)} Sale chỉ xem. Quản lý giao chỉ tiêu.</span>`:''}</section>
 <div class="ws-scores">${tile('Doanh thu so với KPI',t.rev,t.krev,cash,'KPI',gap(t.rev,t.krev,cash))+tile('Doanh thu so với Budget',t.rev,t.budget,cash,'Budget',gap(t.rev,t.budget,cash))+tile('Lượt khách so với KPI',t.guests,t.kguests,x=>num(x),'KPI',gap(t.guests,t.kguests,x=>num(x),' lượt'))}
 <div class="card pad ws-score"><span>${unit?'Đơn vị':'Đối tác'} theo tiến độ</span><div class="ws-states">${[['good',live?'Đúng tiến độ':'Đạt'],['warn','Chậm nhẹ'],['bad',live?'Chậm tiến độ':'Chưa đạt'],['none','Chưa có KPI']].filter(([k])=>live||k!=='warn').map(([k,l])=>`<button class="${wsv.kst===k?'on':''}" aria-pressed="${wsv.kst===k}" data-go="kState:${k}"><i class="${k}"></i>${l}<b>${n(k==='none'?'':k)}</b></button>`).join('')}</div></div></div>
 <section class="card pad">${head('Doanh thu theo tháng, năm '+Math.floor(ms[0]/12),'<span class="ws-legend"><i class="a"></i>Thực hiện <i class="k"></i>KPI <i class="b"></i>Budget</span>')}<div class="ws-chart">${ch.map(x=>`<button class="${x.m===gridMonth?'on':''}" data-go="kGo:${x.m}" data-tip="${dp.ym(x.m)}: thực hiện ${cash(x.rev)}, KPI ${cash(x.krev)}, Budget ${cash(x.budget)}" aria-label="Tháng ${dp.ym(x.m)}, đạt ${rate(x.rev,x.krev)}"><div><i class="a" style="height:${x.rev/mx*100}%"></i>${x.krev?`<i class="k" style="bottom:${x.krev/mx*100}%"></i><i class="b" style="bottom:${x.budget/mx*100}%"></i>`:''}</div><span>T${x.m%12+1}</span><small>${x.krev?num(x.rev/x.krev*100)+'%':'—'}</small></button>`).join('')}</div></section>
 <section class="card"><div class="pad between wrap"><h2>${unit?'Đơn vị':'Đối tác'} · ${s===e?'Tháng '+dp.ym(e):dp.ym(s)+' – '+dp.ym(e)}</h2><div class="filters">${wsv.edit&&canEdit?btn('Chép tháng trước','kCopy:0','Copy','btn compact')+btn('Tháng trước +10%','kCopy:10','TrendingUp','btn compact'):''}${findInput('wsKq','Tìm '+(unit?'đơn vị':'đối tác'),wsv.kq)}</div></div><div id="kTable">${kTable(shown,canEdit)}</div></section>
 <p class="tiny" style="margin-top:14px">Số liệu minh họa.${live?' Vạch đứng trên thanh tiến độ là mức cần đạt theo số ngày đã qua ('+num(pace*100)+'%).':''} Budget chưa nhập được tạm tính bằng 94% KPI.</p>`
}
function kTable(rows,canEdit){
 const unit=gridLevel==='unit',ed=wsv.edit&&canEdit,inp=(x,k,l)=>`<input type="number" min="0" step="1" class="ws-num" data-k="${k}" data-id="${x.id}" data-old="${x[k]}" value="${x[k]}" aria-label="${l} ${esc(x.name)}">`
 return table(ed?[unit?'Đơn vị':'Đối tác','KPI doanh thu (đ)','Budget doanh thu (đ)','KPI lượt khách','Thực hiện']:[unit?'Đơn vị':'Đối tác','Doanh thu / KPI','Doanh thu / Budget','Lượt khách / KPI','So cùng kỳ','Tiến độ',''],rows.map(x=>{
  const [st,c]=kState(x),p=!unit&&x.id<14?get(x.id):null,yo=x.prev?x.rev/x.prev-1:null
  const nm=`<b>${p&&owned(p)?partnerLink(p):esc(x.name)}</b>${x.rec?`<div class="tiny">Giao bởi ${esc(x.rec.by)}</div>`:''}`
  if(ed)return `<tr><td>${nm}</td><td>${inp(x,'krev','KPI doanh thu')}</td><td>${inp(x,'budget','Budget')}</td><td>${inp(x,'kguests','KPI lượt khách')}</td><td class="one">${cash(x.rev)}<div class="tiny">${num(x.guests)} lượt</div></td></tr>`
  const b=(v,k,f)=>`<div class="ws-kcell"><div class="between"><b>${f(v)}</b><span>${rate(v,k)}</span></div><div class="ws-prog ${c}"><i style="width:${k?Math.min(100,v/k*100):0}%"></i>${kPace()<1?`<em style="left:${kPace()*100}%"></em>`:''}</div><small>${k?f(k):'Chưa giao'}</small></div>`
  return `<tr><td>${nm}</td><td>${b(x.rev,x.krev,cash)}</td><td>${b(x.rev,x.budget,cash)}</td><td>${b(x.guests,x.kguests,v=>num(v))}</td><td class="one ${yo<0?'red':'green'}">${yo==null?'—':(yo>0?'+':'')+num(yo*100,1)+'%'}</td><td>${tag(st,c)}</td><td class="one">${p&&canWork(p)&&['bad','warn'].includes(c)?btn('Tạo việc','kTask:'+x.id,'Plus','btn compact'):''}${ib('ChartColumn','nav:reports/'+gridLevel+'/'+x.id,'Mở báo cáo')}</td></tr>`
 }).join(''))
}
function kSave(){
 const ins=$$('.ws-num'),by={};let bad=false
 for(const i of ins){if(i.value===''||!Number.isSafeInteger(+i.value)||+i.value<0){i.focus();bad=true;break}if(i.value!==i.dataset.old)(by[i.dataset.id]??={})[i.dataset.k]=+i.value}
 if(bad)return toast('Chỉ nhập số nguyên từ 0 trở lên.')
 const ids=Object.keys(by);if(!ids.length){wsv.edit=false;return render()}
 let rows=targetRows()
 // Ghi cho cả hai vai trò để Sale thấy đúng chỉ tiêu Quản lý vừa giao.
 for(const id of ids)for(const role of [0,2]){const key={...keyFor(+id),role},old=rows.find(o=>Object.entries(key).every(([k,v])=>o[k]===v));rows=[...rows.filter(o=>o!==old),{...old,...key,...by[id],by:actor(),at:stamp()}]}
 localStorage.setItem(KPI,JSON.stringify(rows));wsv.edit=false;render();toast('Đã lưu chỉ tiêu cho '+ids.length+(gridLevel==='unit'?' đơn vị':' đối tác'))
}

/* ---------- ĐIỀU PHỐI ---------- */
function wsAction(act,a,b,el){
 const args=el?.dataset?.go?.split(':')||[],p=a&&/^\d+$/.test(a)?get(a):null,i=b==null||b===''?undefined:+b,x=/^(appt|job)\./.test(a||'')?wsGet(a):null
 if(act.startsWith('lh'))return lhAction(act,a,b)
 switch(act){
 case 'new':wsPartnerForm();break
 case 'edit':bpEdit(part,bpGroups,'Cập nhật hồ sơ đối tác');break
 case 'mine':case 'active':q='';wsv.bpOwner='';wsv.bpTab='mine';statusFilter=act==='active'?active:'';pageNo=1;go('list');break
 case 'overdue':Object.assign(lh,{q:'',own:'',kind:'job',cat:'',hide:{jnew:1,jdoing:1,jdone:1},view:'list',sel:DAY,cur:DAY,open:''});go('tasks');break
 case 'bpTab':wsv.bpTab=a;pageNo=1;render();break
 case 'bpClear':q=statusFilter=wsv.bpOwner='';wsv.bpTab='all';pageNo=1;render();break
 case 'bpEmpty':{const y=$('.dw-body').scrollTop;wsv.hideEmpty=!wsv.hideEmpty;render();$('.dw-body').scrollTop=y;break}
 case 'bpEdit':bpEdit(p,[bpGroups[i]],bpGroups[i][0]);break
 case 'bpFill':bpEdit(p,bpGroups,'Bổ sung hồ sơ đối tác');break
 case 'sapEdit':bpEdit(p,[['Thông tin để tạo BP trên SAP',sapFields]],'Thông tin tạo BP trên SAP');break
 case 'sapCreate':sapCreate(p);break
 case 'acc':accForm(p,b);break
 case 'accCopy':{const [k,n]=b.split('.');p[k].splice(+n+1,0,{...p[k][+n]});save();render();toast('Đã nhân bản dòng');break}
 case 'accDel':{const [k,n]=b.split('.');drawer('Xóa '+accTables[k][0].toLowerCase(),selectedPartner(p)+help('Xóa dòng <b>'+esc(Object.values(p[k][+n])[0])+'</b> khỏi hồ sơ?'),'Xóa',()=>{p[k].splice(+n,1);done('Đã xóa dòng')});break}
 case 'bpCsv':csv('SHE_Doi_tac',[['Mã đối tác','Tên pháp lý','Mã số thuế','Business Partner ID','Nhân viên','File GPKD','Tài khoản quản lý','SĐT quản lý','Số tài khoản','Ngân hàng'],...bpRows().filter(owned).map(p=>[p.code,p.legal,p.tax,p.bpId,p.owner,p.fGpkd,p.main[0]?.name,p.main[0]?.phone,p.bank[0]?.no,p.bank[0]?.bank])]);break
 case 'ctTab':wsv.ctTab=a;render();break
 case 'expiring':wsv.ctTab='exp';go('contracts');break
 case 'ctSide':{const y=$('.dw-body').scrollTop;wsv.ctSide=a;render();$('.dw-body').scrollTop=y;break}
 case 'contractView':if(!p?.contracts[i])return true;wsv.back=route==='partner'?location.hash.slice(1):route==='contracts'&&extra!==''?wsv.back||'contracts':route;wsv.ctSide='notes';go('contracts/'+p.id+'/'+i);break
 case 'ctBack':go(wsv.back||'contracts');break
 case 'ctPaper':sheContract(p,i);break
 case 'ctEdit':ctEdit(p,i,args[3]);break
 case 'ctRemind':wsForm('job',{p,ci:i,title:'Nhắc ký '+p.contracts[i].no,workType:'Gọi điện',origin:'Hợp đồng',day:addDay(DAY,1)});break
 case 'ctNote':{const t=$('#wsNote').value.trim();if(!t){toast('Nhập nội dung ghi chú.');break}p.contracts[i].notes.unshift({at:stamp(),by:actor(),text:t,tags:$('#wsTags').value.trim(),star:$('#wsStar').checked});save();render();toast('Đã lưu ghi chú');break}
 case 'task':p&&i!=null?wsForm('job',{p,i}):wsForm('job',{p});break
 case 'wsNew':{const q=args[2]?get(args[2]):null;wsForm(a,{p:q,ci:args[3]==null?undefined:+args[3]});break}
 case 'wsEdit':if(x)wsForm(x.kind,{p:x.p,i:x.i});break
 case 'apptDone':if(x)apptDone(x);break
 case 'apptCancel':drawer('Hủy lịch hẹn',help('Hủy <b>'+esc(x.title)+'</b>? Lịch hẹn vẫn được giữ trong mục đã xong hoặc đã hủy.')+field('Lý do','why','','text',true,true),'Hủy lịch hẹn',f=>{x.o.cancelled=true;x.o.result='Đã hủy: '+f.why;done('Đã hủy lịch hẹn')});break
 case 'kLevel':gridLevel=a;unitFilter=channelFilter=-1;wsv.kst='';render();break
 case 'kScope':wsv.scope=a;wsv.edit=false;render();break
 case 'kState':wsv.kst=wsv.kst===a?'':a;render();break
 case 'kGo':gridMonth=+a;render();break
 case 'kEdit':if(!mgr)break;wsv.edit=!wsv.edit;if(wsv.edit)wsv.scope='m',wsv.kst='';render();if(wsv.edit)$('.ws-num')?.scrollIntoView({block:'center'});break
 case 'kSave':kSave();break
 case 'kCopy':{const prev=kMonth(gridMonth-1);$$('.ws-num').forEach(n=>{const r=prev.find(z=>z.id===+n.dataset.id);if(r)n.value=Math.round(r[n.dataset.k]*(1+a/100))});toast('Đã điền số từ tháng trước. Bấm Lưu chỉ tiêu để áp dụng.');break}
 case 'kTask':{const r=kRows().find(z=>z.id===+a);wsForm('job',{p,title:'Thúc đẩy doanh thu tháng '+dp.ym(gridMonth)+' · '+p.name,origin:'Cảnh báo',note:'Mới đạt '+rate(r.rev,r.krev)+' KPI doanh thu.'});break}
 case 'kCsv':csv('SHE_KPI_Budget',[['Đối tượng','Doanh thu','KPI doanh thu','Budget','Lượt khách','KPI lượt khách'],...kRows().map(z=>[z.name,z.rev,z.krev,z.budget,z.guests,z.kguests])]);break
 case 'importPlan':if(!mgr){toast('Chỉ Quản lý được nhập KPI và Budget.');break}return false
 default:return false
 }
 return true
}
const wsLive={wsBpQ:v=>{q=v;pageNo=1;$('#listTable').innerHTML=wsListTable()},wsCtQ:v=>{wsv.ctQ=v;$('#ctTable').innerHTML=ctTable(ctFilter())},lhQ:v=>{lh.q=v;$('#lhGrid').innerHTML=lhGrid();$('#lhSide').innerHTML=lhSide()},wsKq:v=>{if(wsv.edit){$$('#kTable tbody tr').forEach(r=>r.hidden=!norm(r.cells[0].textContent).includes(norm(v)));return}wsv.kq=v;$('#kTable').innerHTML=kTable(kRows().filter(x=>norm(x.name).includes(norm(v))&&(!wsv.kst||kState(x)[1]===(wsv.kst==='none'?'':wsv.kst))),false)}}
document.addEventListener('input',e=>wsLive[e.target.id]?.(e.target.value))
document.addEventListener('change',e=>{
 const t=e.target,v=t.value
 if(t.dataset.file){const f=t.files[0];if(f){t.parentElement.querySelector('.cut').textContent=f.name;t.closest('.field').querySelector('[type=hidden]').value=f.name}return}
 if(t.id==='lhKind'){lh.kind=v;lh.hide={};return lhDraw()}
 if(t.id==='lhOwn'){lh.own=v;return lhDraw()}
 if(t.name==='kq'){lh.kq=v;return lhDraw()}
 if(t.id==='wsBpOwner'){wsv.bpOwner=v;pageNo=1;render()}
 if(t.id==='wsBpStatus'){statusFilter=v;pageNo=1;render()}
 if(t.id==='wsCtOwner'){wsv.ctOwner=v;render()}
})
let wsDrag=''
document.addEventListener('dragstart',e=>{const c=e.target.closest?.('[data-drag]');if(c){wsDrag=c.dataset.drag;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',wsDrag)}})
document.addEventListener('dragover',e=>{const d=e.target.closest?.('[data-day]');$$('.ws-over').forEach(x=>x!==d&&x.classList.remove('ws-over'));if(d&&wsDrag){e.preventDefault();d.classList.add('ws-over')}})
document.addEventListener('drop',e=>{const d=e.target.closest?.('[data-day]');if(d&&wsDrag){e.preventDefault();wsMove(wsDrag,d.dataset.day)}wsDrag=''})
document.addEventListener('dragend',()=>{wsDrag='';$$('.ws-over').forEach(x=>x.classList.remove('ws-over'))})
