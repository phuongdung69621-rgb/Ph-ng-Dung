'use strict'
/* =====================================================================
   SEC demo – bổ sung tháng 12/2026
   Task 1: Lịch thanh toán dự kiến + các lần thanh toán (Sale nhập tay)
   Task 6: Push, email (mô phỏng) và thông báo cho việc cần phê duyệt
   Task 7: Ẩn nhóm Báo cáo kinh doanh (bật lại bằng REPORTS_ON = true)
   File này nạp trước app.js; các hàm chỉ được gọi sau khi app.js đã nạp.
   ===================================================================== */
const REPORTS_ON = false
const REPORT_KEYS = ['reports', 'targets', 'hotels']
const ESCALATE_DEFAULT = 'Lãnh đạo Ban Kinh doanh'

/* ---------------- dữ liệu chung ---------------- */
function secPrepare() {
  let changed = false
  db.inbox ||= []
  if (!db.ncfg) { db.ncfg = { remindH: 24, escalateH: 48, escalateTo: ESCALATE_DEFAULT, ev: {} }; changed = true }
  for (const k of Object.keys(EVENTS)) if (!db.ncfg.ev[k]) { db.ncfg.ev[k] = { push: true, email: true }; changed = true }
  // thông báo kiểu cũ (chuỗi) → hộp thư mới, coi như đã đọc
  if (db.notices?.length) {
    db.notices.forEach(t => db.inbox.push({ id: nid(), ev: 'E5', to: ME, at: stamp(), kind: 'update', title: 'Kết quả phối hợp', body: t, act: 'nav:requests', read: true, pushed: true }))
    db.notices = []; changed = true
  }
  db.requests.forEach(r => { if (!r.id) { r.id = nid(); changed = true } })
  for (const p of db.partners) {
    if (p.status === draft && !p.submittedAt) { p.submittedAt = stamp(); p.submittedBy ||= p.owner; changed = true }
    for (const c of p.contracts) { if (!c.plan) { c.plan = []; changed = true } }
  }
  // dữ liệu mẫu lịch thanh toán cho KKday (một lần)
  if (db.payV !== 1) {
    const c = db.partners[0]?.contracts[0]
    if (c && !c.plan.length) {
      c.plan = [
        { id: 'pl1', name: 'Đợt 1 · Đối soát tháng 10', due: '2026-11-25', amount: 185000000, note: 'Thanh toán theo biên bản đối soát' },
        { id: 'pl2', name: 'Đợt 2 · Đối soát tháng 11', due: '2026-12-20', amount: 250000000, note: 'Thanh toán theo biên bản đối soát' },
        { id: 'pl3', name: 'Đợt 3 · Đối soát tháng 12', due: '2027-01-20', amount: 240000000, note: 'Dự kiến' }
      ]
      c.payments.forEach(y => { if (y.ref === 'UNC-1026') y.plan = 'pl1'; if (y.ref === 'UNC-1126') y.plan = 'pl2' })
    }
    db.payV = 1; changed = true
  }
  if (typeof migratePipelineV2 === 'function' && migratePipelineV2()) changed = true
  if (typeof syncAllDeals === 'function' && syncAllDeals()) changed = true
  return changed
}
let nidSeq = 0
const nid = () => Date.now().toString(36) + (nidSeq++).toString(36)

/* =====================================================================
   TASK 7 – báo cáo
   ===================================================================== */
// Module Nhật ký tương tác đang ẩn, nhật ký xem trong chi tiết đối tác. Đổi thành true để hiện lại.
const LOGS_ON = false
/** Module Hệ thống (Danh mục dùng chung). Đặt true để hiện lại. */
const SYS_ON = false
const navOn = key => (REPORTS_ON || !REPORT_KEYS.includes(key)) && (LOGS_ON || key !== 'interactions') && (SYS_ON || key !== 'catalog')

/* =====================================================================
   TASK 1 – THANH TOÁN
   ===================================================================== */
const planPaid = (c, pl) => c.payments.filter(y => y.plan === pl.id).reduce((s, y) => s + Number(y.paid), 0)
const planState = (c, pl) => { const paid = planPaid(c, pl); return paid >= pl.amount ? ['Đã thanh toán', 'good'] : paid > 0 ? ['Thanh toán một phần', 'warn'] : ['Chưa thanh toán', ''] }
function remainAfter(c, y) { // số còn lại của đợt ngay sau lần thanh toán y
  const pl = c.plan.find(x => x.id === y.plan); if (!pl) return null
  const list = c.payments.filter(x => x.plan === pl.id).sort((a, b) => a.time.localeCompare(b.time) || 0)
  let sum = 0; for (const x of list) { sum += Number(x.paid); if (x === y) break }
  return pl.amount - sum
}
const proof = y => [y.ref ? esc(y.ref) : '', y.fileName ? `<span class="sec-file">${I('Paperclip', 14)}${esc(y.fileName)}</span>` : '', y.file ? safeUrl(y.file) : ''].filter(Boolean).join('<br>') || '—'
const moneyTile = (t, v, ic, sub = '') => `<div class="card sec-tile"><span class="row">${I(ic, 17)}${t}</span><b>${v}</b>${sub ? `<small>${sub}</small>` : ''}</div>`

const plans = p => p.contracts.forEach(c => { c.plan ||= []; c.payments ||= [] })
function payTab(p) {
  plans(p)
  const can = canWork(p)
  const cs = p.contracts.map((c, ci) => ({ c, ci })).filter(({ c }) => c.plan.length || c.payments.length)
  const plan = p.contracts.reduce((s, c) => s + c.plan.reduce((a, x) => a + Number(x.amount), 0), 0)
  const paid = p.contracts.reduce((s, c) => s + c.payments.reduce((a, y) => a + Number(y.paid), 0), 0)
  const paidPlan = p.contracts.reduce((s, c) => s + c.plan.reduce((a, x) => a + Math.min(planPaid(c, x), x.amount), 0), 0)
  const times = p.contracts.reduce((s, c) => s + c.payments.length, 0)
  const actions = can && p.contracts.length ? btn('Thêm lịch dự kiến', 'plan:' + p.id, 'CalendarPlus', 'btn') + btn('Ghi nhận thanh toán', 'payment:' + p.id, 'Plus', 'btn primary') : !p.contracts.length && can ? link('Thêm hợp đồng', 'contract:' + p.id) : ''
  const planCards = cs.map(({ c, ci }) => {
    const rows = c.plan.map((pl, k) => { const d = planPaid(c, pl), [st, cls] = planState(c, pl); return `<tr><td><b>${esc(pl.name)}</b>${pl.note ? `<div class="tiny">${esc(pl.note)}</div>` : ''}</td><td>${date(pl.due)}</td><td class="num">${num(pl.amount)}</td><td class="num">${num(d)}</td><td class="num"><b>${num(Math.max(0, pl.amount - d))}</b></td><td>${tag(st, cls)}</td><td class="nowrap">${can ? ib('Pencil', `plan:${p.id}:${ci}:${k}`, 'Sửa đợt', 16) + ib('Trash2', `planDel:${p.id}:${ci}:${k}`, 'Xóa đợt', 16) : ''}</td></tr>` }).join('')
    const loose = c.payments.filter(y => !c.plan.some(x => x.id === y.plan))
    return `<section class="card"><div class="pad between wrap"><div><h3 class="sec-h3">${esc(c.no)}</h3><div class="tiny">${esc(c.title)}</div></div>${can ? link('Thêm đợt', 'plan:' + p.id + ':' + ci, 'Plus') : ''}</div>
     ${c.plan.length ? table(['Đợt thanh toán', 'Hạn dự kiến', 'Dự kiến (đ)', 'Đã thanh toán (đ)', 'Còn lại (đ)', 'Trạng thái', ''], rows) : `<div class="pad">${empty('Chưa có lịch thanh toán dự kiến cho văn kiện này.')}</div>`}
     ${loose.length ? `<p class="tiny pad">Có ${loose.length} lần thanh toán chưa gán đợt · ${num(loose.reduce((s, y) => s + Number(y.paid), 0))} đ</p>` : ''}</section>`
  }).join('')
  const items = p.contracts.flatMap(c => c.payments.map(y => ({ y, c }))).sort((a, b) => b.y.time.localeCompare(a.y.time))
  const payRows = items.map(({ y, c }) => { const pl = c.plan.find(x => x.id === y.plan), r = remainAfter(c, y); return `<tr><td>${date(y.time)}</td><td>${esc(c.no)}</td><td>${pl ? esc(pl.name) : '<span class="dim">Chưa gán đợt</span>'}</td><td class="num"><b>${num(y.paid)}</b></td><td class="num">${r === null ? '—' : num(Math.max(0, r))}</td><td>${esc(y.note)}</td><td>${proof(y)}</td></tr>` }).join('')
  return `<section class="card"><div class="pad between wrap"><h2>Thanh toán</h2><div class="row wrap">${actions}</div></div>
   <div class="pad" style="padding-top:0">${help('Phase này Sale nhập tay lịch thanh toán dự kiến và từng lần thanh toán, kèm chứng từ. Phase sau dữ liệu đồng bộ từ hệ thống thanh toán.')}</div>
   <div class="sec-tiles pad" style="padding-top:0">${moneyTile('Dự kiến theo lịch', num(plan) + ' đ', 'CalendarClock')}${moneyTile('Đã thanh toán', num(paid) + ' đ', 'Wallet', times + ' lần thanh toán')}${moneyTile('Còn lại theo lịch', num(Math.max(0, plan - paidPlan)) + ' đ', 'Banknote')}</div></section>
   ${planCards}
   <section class="card"><div class="pad"><h2>Các lần thanh toán ${cnt(items.length)}</h2></div>${table(['Ngày thanh toán', 'Văn kiện', 'Đợt', 'Số tiền (đ)', 'Còn lại của đợt (đ)', 'Nội dung', 'Chứng từ'], payRows)}</section>`
}
function contractPayBlock(p, i) {
  plans(p)
  const c = p.contracts[i]
  const plan = c.plan.length ? table(['Đợt', 'Hạn dự kiến', 'Dự kiến (đ)', 'Đã trả (đ)', 'Còn lại (đ)'], c.plan.map(pl => { const d = planPaid(c, pl); return `<tr><td>${esc(pl.name)}</td><td>${date(pl.due)}</td><td>${num(pl.amount)}</td><td>${num(d)}</td><td><b>${num(Math.max(0, pl.amount - d))}</b></td></tr>` }).join('')) : help('Chưa có lịch thanh toán dự kiến.')
  const pays = c.payments.length ? table(['Ngày trả', 'Đợt', 'Số tiền (đ)', 'Còn lại của đợt (đ)', 'Chứng từ'], c.payments.slice().sort((a, b) => b.time.localeCompare(a.time)).map(y => { const pl = c.plan.find(x => x.id === y.plan), r = remainAfter(c, y); return `<tr><td>${date(y.time)}</td><td>${pl ? esc(pl.name) : '—'}</td><td>${num(y.paid)}</td><td>${r === null ? '—' : num(Math.max(0, r))}</td><td>${proof(y)}</td></tr>` }).join('')) : ''
  return `<h3 class="subheading">Lịch thanh toán dự kiến</h3>${plan}${pays ? '<h3 class="subheading">Các lần thanh toán</h3>' + pays : ''}<div class="row wrap">${canWork(p) ? link('Thêm lịch dự kiến', 'plan:' + p.id + ':' + i, 'CalendarPlus') + link('Ghi nhận thanh toán', 'payment:' + p.id + ':' + i, 'CreditCard') : ''}</div>`
}
function planForm(p, ci, k) {
  if (!p || !canWork(p) || !p.contracts.length) return
  plans(p)
  const c0 = p.contracts[ci ?? 0], old = k != null ? c0.plan[k] : null
  drawer(old ? 'Sửa đợt thanh toán dự kiến' : 'Thêm lịch thanh toán dự kiến', selectedPartner(p) +
    field('Văn kiện', 'contract', ci ?? 0, p.contracts.map((x, j) => [j, x.no + ' · ' + x.title]), true, true, old ? 'disabled' : '') +
    field('Tên đợt', 'name', old?.name || 'Đợt ' + (c0.plan.length + 1), 'text', true, true, 'placeholder="Ví dụ, Đợt 1 · Đối soát tháng 1"') +
    field('Hạn thanh toán dự kiến', 'due', old?.due || DAY, 'date', true) + field('Số tiền dự kiến (VND)', 'amount', old?.amount ?? '', 'number', true, false, 'min="1" step="1"') +
    field('Điều kiện / ghi chú', 'note', old?.note || '', 'text', false, true) +
    help('Lịch dự kiến do Sale nhập theo điều khoản hợp đồng. Dùng để tính số còn lại của từng đợt.'), old ? 'Lưu đợt' : 'Thêm đợt', f => {
      const c = old ? c0 : p.contracts[+f.contract]
      if (!(+f.amount > 0)) return msg('Số tiền dự kiến phải lớn hơn 0.')
      if (old && +f.amount < planPaid(c, old)) return msg('Số tiền dự kiến không được nhỏ hơn số đã thanh toán của đợt (' + num(planPaid(c, old)) + ' đ).')
      const rec = { name: f.name, due: f.due, amount: +f.amount, note: f.note }
      if (old) Object.assign(old, rec); else c.plan.push({ id: nid(), ...rec })
      c.plan.sort((a, b) => a.due.localeCompare(b.due))
      newLog(p, (old ? 'Cập nhật lịch thanh toán · ' : 'Thêm lịch thanh toán · ') + c.no, f.name + ' · ' + num(f.amount) + ' đ · hạn ' + date(f.due), 5)
      done(old ? 'Đã cập nhật đợt thanh toán' : 'Đã thêm lịch thanh toán dự kiến', 'partner/' + p.id + '/payments')
    })
}
function planDelete(p, ci, k) {
  const c = p.contracts[ci], pl = c?.plan[k]; if (!pl || !canWork(p)) return
  const used = c.payments.filter(y => y.plan === pl.id).length
  drawer('Xóa đợt thanh toán', selectedPartner(p) + help(`Xóa <b>${esc(pl.name)}</b> (${num(pl.amount)} đ) khỏi lịch dự kiến của ${esc(c.no)}.` + (used ? ` ${used} lần thanh toán đã gán đợt này sẽ chuyển sang "Chưa gán đợt".` : '')), 'Xóa đợt', () => {
    c.payments.forEach(y => { if (y.plan === pl.id) y.plan = '' }); c.plan.splice(k, 1)
    newLog(p, 'Xóa đợt thanh toán · ' + c.no, pl.name, 5); done('Đã xóa đợt thanh toán', 'partner/' + p.id + '/payments')
  })
}
function payForm(p, i) {
  if (!p || !canWork(p)) return
  plans(p)
  const planOpts = ci => [['', 'Chưa gán đợt'], ...p.contracts[ci].plan.map(x => { const left = x.amount - planPaid(p.contracts[ci], x); return [x.id, x.name + ' · còn ' + num(Math.max(0, left)) + ' đ'] })]
  const firstOpen = ci => p.contracts[ci].plan.find(x => planPaid(p.contracts[ci], x) < x.amount)?.id || ''
  const ci0 = i ?? 0
  drawer('Ghi nhận thanh toán', selectedPartner(p) + field('Văn kiện', 'contract', ci0, p.contracts.map((x, j) => [j, x.no]), true, true) +
    `<div class="wide" id="planBox">${field('Đợt thanh toán', 'plan', firstOpen(ci0), planOpts(ci0), false, true)}</div>` +
    field('Ngày thanh toán', 'time', DAY, 'date', true, false, 'max="' + DAY + '"') + field('Số tiền (VND)', 'paid', '', 'number', true, false, 'min="1" step="1"') +
    field('Nội dung thanh toán', 'note', '', 'text', true, true) + field('Mã chứng từ', 'ref', '', 'text', false, false, 'placeholder="UNC, số hóa đơn…"') +
    `<label class="field"><span>Tải chứng từ</span><input id="payFile" type="file" accept=".pdf,.png,.jpg,.jpeg,.xlsx,.docx"></label>` +
    help('Phase này Sale tải chứng từ và nhập tay. Bản demo chỉ lưu tên file trên trình duyệt.'), 'Lưu thanh toán', f => {
      const c = p.contracts[+f.contract]
      if (f.ref && c.payments.some(y => y.ref === f.ref)) return msg('Mã chứng từ đã được ghi nhận.')
      const pl = c.plan.find(x => x.id === f.plan)
      if (pl && +f.paid > pl.amount - planPaid(c, pl)) return msg('Số tiền vượt số còn lại của đợt (' + num(Math.max(0, pl.amount - planPaid(c, pl))) + ' đ). Kiểm tra lại hoặc chọn đợt khác.')
      const file = $('#payFile')?.files?.[0]
      const rec = { time: f.time, paid: f.paid, note: f.note, ref: f.ref, plan: f.plan || '', by: actor(), at: stamp() }
      if (file) { rec.fileName = file.name; rec.fileSize = file.size }
      c.payments.unshift(rec)
      newLog(p, 'Thanh toán · ' + c.no, num(f.paid) + ' đ · ' + (pl ? pl.name + ' · ' : '') + f.note, 5)
      done('Đã lưu thanh toán', 'partner/' + p.id + '/payments')
    })
  $('[name=contract]').onchange = e => { const ci = +e.target.value; $('#planBox').innerHTML = field('Đợt thanh toán', 'plan', firstOpen(ci), planOpts(ci), false, true) }
}

/* =====================================================================
   TASK 6 – THÔNG BÁO, PUSH, EMAIL
   ===================================================================== */
const EVENTS = {
  E1: 'Hồ sơ đối tác mới chờ duyệt',
  E2: 'Hồ sơ đối tác được duyệt',
  E3: 'Hồ sơ đối tác bị trả lại',
  E4: 'Có đề nghị phối hợp mới',
  E5: 'Kết quả đề nghị phối hợp',
  E6: 'Nhắc việc chờ duyệt quá hạn / leo thang'
}
const userPkd = name => original.USERS.find(u => u.ten === name)?.pkd
const isLead = name => Object.values(original.TP).includes(name)
/** quản lý trực tiếp của nhân viên gửi hồ sơ (Trưởng phòng trong cài đặt phòng ban) */
const managerOf = name => original.TP[userPkd(name)] || LEAD
const approverOf = p => p.approverName || managerOf(p.submittedBy || p.owner)

function notify(ev, to, o) {
  const cfg = db.ncfg.ev[ev] || { push: true, email: true }
  if (!cfg.push && !cfg.email) return
  const item = { id: nid(), ev, to, at: stamp(), kind: o.kind || 'update', title: o.title, body: o.body, act: o.act, ref: o.ref || null, read: false, pushed: !cfg.push, push: cfg.push }
  if (cfg.email && o.mail) item.mail = { subject: '[Sun CRM] ' + o.mail.subject, lines: o.mail.lines, cta: o.mail.cta || 'Mở trên Sun CRM' }
  db.inbox.unshift(item)
  if (cfg.push && to === actor()) { item.pushed = true; queuePush(item) }
}
/* ---- sự kiện ---- */
function evPartnerSubmitted(p, again = false) {
  const by = p.submittedBy || actor(), to = approverOf(p)
  notify('E1', to, {
    kind: 'action', ref: { t: 'p', id: p.id }, act: 'review:' + p.id,
    title: again ? 'Hồ sơ đã bổ sung, chờ duyệt lại' : 'Hồ sơ đối tác chờ duyệt',
    body: p.name + ' · MST ' + (p.tax || '—') + ' · gửi bởi ' + by,
    mail: {
      subject: (again ? 'Hồ sơ bổ sung chờ duyệt lại: ' : 'Hồ sơ đối tác chờ duyệt: ') + p.legal + ' – gửi bởi ' + by,
      lines: ['Kính gửi ' + to + ',', by + (again ? ' đã bổ sung hồ sơ đối tác theo yêu cầu và gửi duyệt lại.' : ' đã tạo hồ sơ đối tác mới và gửi anh/chị duyệt.'),
        ['Tên pháp lý', p.legal], ['Mã số thuế', p.tax || '—'], ['Quốc gia', p.country || '—'], ['Đơn vị chủ trì', p.unit || '—'], ['Sale phụ trách', p.owner || '—'], ['Thời gian gửi', date(p.submittedAt) + ' ' + clock(p.submittedAt)]],
      cta: 'Xem xét hồ sơ'
    }
  })
}
function evPartnerResolved(p, pass, reason) {
  const to = p.submittedBy || p.owner
  notify(pass ? 'E2' : 'E3', to, {
    kind: 'update', ref: { t: 'p', id: p.id }, act: 'nav:partner/' + p.id + '/info',
    title: pass ? 'Hồ sơ đối tác đã được duyệt' : 'Hồ sơ đối tác bị trả lại',
    body: p.name + (pass ? ' · ' + p.code + ' · duyệt bởi ' + actor() : ' · Lý do: ' + reason),
    mail: {
      subject: (pass ? 'Hồ sơ đã được duyệt: ' : 'Hồ sơ bị trả lại, cần bổ sung: ') + p.legal,
      lines: ['Kính gửi ' + to + ',', pass ? 'Hồ sơ đối tác đã được duyệt và chuyển sang trạng thái Đang hoạt động.' : 'Hồ sơ đối tác được trả lại để bổ sung trước khi duyệt.',
        ['Đối tác', p.legal], ['Mã đối tác', p.code], ['Người duyệt', actor()], ['Thời gian', date(stamp()) + ' ' + clock(stamp())], ...(pass ? [] : [['Lý do trả lại', reason]])],
      cta: pass ? 'Mở hồ sơ đối tác' : 'Bổ sung hồ sơ'
    }
  })
}
function evRequestCreated(r) {
  const p = get(r.pid), to0 = reqApprover(r)
  const mail = to => ({ subject: 'Đề nghị phối hợp: ' + p.name + ' – từ ' + r.by, lines: ['Kính gửi ' + to + ',', r.by + ' đề nghị phối hợp trên hồ sơ đối tác ' + p.name + '.', ['Mục đích', r.purpose], ['Sale chủ quản hồ sơ', p.owner], ['Thời gian gửi', date(r.at) + ' ' + clock(r.at)]], cta: to === to0 ? 'Xem xét đề nghị' : 'Mở hồ sơ đối tác' })
  notify('E4', to0, { kind: 'action', ref: { t: 'r', id: r.id }, act: 'permitId:' + r.id, title: 'Đề nghị phối hợp chờ cấp quyền', body: p.name + ' · ' + r.by + ' · ' + r.purpose, mail: mail(to0) })
  if (p.owner && p.owner !== r.by && p.owner !== to0) notify('E4', p.owner, { kind: 'update', ref: { t: 'r', id: r.id }, act: 'nav:partner/' + p.id, title: 'Có đề nghị phối hợp trên hồ sơ của bạn', body: p.name + ' · ' + r.by + ' · ' + r.purpose, mail: mail(p.owner) })
}
function evRequestResolved(r) {
  const p = get(r.pid), ok = r.status === 'Đã duyệt'
  notify('E5', r.by, {
    kind: 'update', ref: { t: 'r', id: r.id }, act: 'nav:requests',
    title: ok ? 'Đề nghị phối hợp được cấp quyền' : 'Đề nghị phối hợp bị từ chối',
    body: p.name + ' · ' + (ok ? r.scope.map(k => scopeMap[k]).join(', ') : 'Lý do: ' + r.reason),
    mail: { subject: (ok ? 'Đã cấp quyền phối hợp: ' : 'Từ chối đề nghị phối hợp: ') + p.name, lines: ['Kính gửi ' + r.by + ',', ok ? 'Đề nghị phối hợp của anh/chị đã được cấp quyền.' : 'Đề nghị phối hợp của anh/chị không được chấp thuận.', ['Đối tác', p.name], ok ? ['Phạm vi được cấp', r.scope.map(k => scopeMap[k]).join(', ')] : ['Lý do', r.reason], ['Người xử lý', actor()]], cta: 'Xem đề nghị phối hợp' }
  })
}
/* ---- E6: nhắc và leo thang ---- */
function scanApprovals() {
  if (!db.ncfg) return false
  const { remindH, escalateH, escalateTo } = db.ncfg, now = flowNow(); let changed = false
  const hours = at => (Date.parse(now) - Date.parse(at)) / 3600000
  const items = [
    ...db.partners.filter(p => p.status === draft && !p.reason && p.submittedAt).map(p => ({ o: p, at: p.submittedAt, to: approverOf(p), what: 'Hồ sơ đối tác ' + p.name, act: 'review:' + p.id, ref: { t: 'p', id: p.id } })),
    ...db.requests.filter(r => r.status === pending).map(r => ({ o: r, at: r.at, to: reqApprover(r), what: 'Đề nghị phối hợp ' + (get(r.pid)?.name || ''), act: 'permitId:' + r.id, ref: { t: 'r', id: r.id } }))
  ]
  for (const x of items) {
    const h = hours(x.at)
    const mk = (to, lvl) => notify('E6', to, {
      kind: 'action', ref: x.ref, act: x.act, title: lvl ? 'Leo thang: việc chờ duyệt quá ' + escalateH + ' giờ' : 'Nhắc: việc chờ duyệt quá ' + remindH + ' giờ',
      body: x.what + ' · người duyệt ' + x.to + ' · chờ ' + waitingTime(x.at),
      mail: { subject: (lvl ? 'Leo thang – ' : 'Nhắc duyệt – ') + x.what, lines: ['Kính gửi ' + to + ',', lvl ? 'Việc sau đã chờ duyệt quá ' + escalateH + ' giờ, đề nghị anh/chị đôn đốc xử lý.' : 'Việc sau đang chờ anh/chị duyệt quá ' + remindH + ' giờ.', ['Nội dung', x.what], ['Người duyệt', x.to], ['Gửi lúc', date(x.at) + ' ' + clock(x.at)], ['Thời gian chờ', waitingTime(x.at)]], cta: 'Mở việc cần duyệt' }
    })
    if (h >= remindH && !x.o.rem1) { x.o.rem1 = now; mk(x.to, 0); changed = true }
    if (h >= escalateH && !x.o.rem2) { x.o.rem2 = now; mk(escalateTo || ESCALATE_DEFAULT, 1); changed = true }
  }
  if (changed) save()
  return changed
}
/* ---- trạng thái mục cần xử lý ---- */
function stillPending(n) {
  if (!n.ref) return false
  if (n.ref.t === 'p') { const p = get(n.ref.id); return !!p && p.status === draft && !p.reason }
  if (n.ref.t === 'r') { const r = db.requests.find(x => x.id === n.ref.id); return !!r && r.status === pending }
  return false
}
const myInbox = () => db.inbox.filter(n => n.to === actor())
const unreadCount = () => myInbox().filter(n => !n.read).length

/* ---- push (thông báo bật lên) ---- */
function queuePush(n) {
  const box = $('#push'); if (!box) return
  const el = document.createElement('div'); el.className = 'pushc'; el.dataset.id = n.id
  el.innerHTML = `<span class="pushi">${I(n.kind === 'action' ? 'BellRing' : 'Bell', 18)}</span><div class="grow"><b>${esc(n.title)}</b><p>${esc(n.body)}</p><div class="row">${btn('Xem', 'ntf:open:' + n.id, '', 'link')}${n.mail ? '<span class="tiny">· Đã gửi email</span>' : ''}</div></div>${ib('X', 'ntf:x:' + n.id, 'Đóng', 16)}`
  box.prepend(el); while (box.children.length > 3) box.lastChild.remove()
  setTimeout(() => el.remove(), 9000)
}
function flushPushes() {
  myInbox().filter(n => n.push && !n.pushed && !n.read).slice(0, 3).reverse().forEach(n => { n.pushed = true; queuePush(n) })
  save()
}

/* ---- chuông thông báo ---- */
function secNotifications() {
  const legacy = [...expires().map(({ p, c, i }) => ['Hợp đồng còn ' + delta(c.end) + ' ngày', p.name + ' · ' + c.no + ' · ' + date(c.end) + ' · Nhắc trước 60 ngày', 'contractView:' + p.id + ':' + i]),
  ...taskRows().filter(({ t }) => !t.done && (taskState(t) === 'Quá hạn' || t.due.slice(0, 10) === flowNow().slice(0, 10))).map(({ p, t, i }) => [taskState(t) === 'Quá hạn' ? 'Công việc quá hạn · leo thang' : 'Đến hạn hôm nay', p.name + ' · ' + t.title + (t.escalated ? ' · ' + t.owner + ' / ' + t.alertManager : ''), 'task:' + p.id + ':' + i])]
  const mine = myInbox(), act = mine.filter(n => n.kind === 'action' && stillPending(n)), upd = mine.filter(n => !(n.kind === 'action' && stillPending(n)))
  const row = n => `<button type="button" class="choice wide ntf ${n.read ? '' : 'unread'}" data-go="ntf:open:${n.id}">${I(n.kind === 'action' ? 'BellRing' : 'Bell')}<div class="grow"><b>${esc(n.title)}</b><p class="dim">${esc(n.body)}</p><small class="dim">${date(n.at)} ${clock(n.at)} · ${n.ev}${n.mail ? ' · Push + Email' : ' · Push'}</small></div>${n.read ? '' : '<i class="udot" aria-label="Chưa đọc"></i>'}</button>`
  const legacyRow = ([t, s, a]) => `<button type="button" class="choice wide" data-go="${a}">${I('Clock3')}<div class="grow"><b>${esc(t)}</b><p class="dim">${esc(s)}</p></div></button>`
  const mails = db.inbox.filter(n => n.mail).length
  drawer('Thông báo', `<div class="wide between wrap">${btn('Hộp thư email (mô phỏng) · ' + mails, 'ntf:mail', 'Mail', 'btn compact')}${unreadCount() ? btn('Đánh dấu đã đọc', 'ntf:readall', 'CheckCheck', 'link') : ''}</div>
   <h3 class="subheading wide">Cần tôi xử lý ${cnt(act.length + legacy.length)}</h3>${act.map(row).join('') + legacy.map(legacyRow).join('') || '<div class="wide">' + empty('Không có việc cần xử lý.') + '</div>'}
   <h3 class="subheading wide">Cập nhật ${cnt(upd.length)}</h3>${upd.map(row).join('') || '<div class="wide">' + empty('Chưa có cập nhật.') + '</div>'}`)
}
/* ---- hộp thư email mô phỏng ---- */
let mailScope = 'mine'
function mailbox() {
  const list = db.inbox.filter(n => n.mail && (mailScope === 'all' || n.to === actor()))
  drawer('Hộp thư email (mô phỏng)', help('Demo không gửi email thật. Mỗi sự kiện bật kênh Email tạo một thư ở đây, với người nhận và nội dung như email thật.') +
    `<div class="wide row wrap">${btn('Thư của ' + esc(actor()), 'ntf:scope:mine', '', 'btn compact ' + (mailScope === 'mine' ? 'primary' : ''))}${btn('Tất cả thư đã gửi', 'ntf:scope:all', '', 'btn compact ' + (mailScope === 'all' ? 'primary' : ''))}</div>` +
    (list.map(n => `<button type="button" class="choice wide" data-go="ntf:mailview:${n.id}">${I('Mail')}<div class="grow"><b>${esc(n.mail.subject)}</b><p class="dim">Đến: ${esc(n.to)} · ${date(n.at)} ${clock(n.at)}</p></div></button>`).join('') || '<div class="wide">' + empty('Chưa có email.') + '</div>'), '', null, btn('Quay lại thông báo', 'notifications'))
}
function mailView(n) {
  const body = n.mail.lines.map(l => Array.isArray(l) ? `<tr><td>${esc(l[0])}</td><td><b>${esc(l[1])}</b></td></tr>` : '').join('')
  const text = n.mail.lines.filter(l => !Array.isArray(l)).map(l => `<p>${esc(l)}</p>`).join('')
  drawer('Xem email', `<div class="wide mailbox"><div class="mailhead"><div><span>Từ</span>Sun CRM &lt;no-reply@suncrm.vn&gt;</div><div><span>Đến</span>${esc(n.to)}</div><div><span>Thời gian</span>${date(n.at)} ${clock(n.at)}</div><div><span>Tiêu đề</span><b>${esc(n.mail.subject)}</b></div></div>
   <div class="mailbody">${text}<table class="mailtable">${body}</table><p>${btn(n.mail.cta, 'ntf:open:' + n.id, '', 'btn primary')}</p><p class="tiny dim">Email tự động từ Sun CRM. Vui lòng không trả lời email này.</p></div></div>`, '', null, btn('Quay lại hộp thư', 'ntf:mail'))
}
/* ---- cấu hình ---- */
function notifySettings() {
  const c = db.ncfg
  drawer('Cấu hình thông báo & email', help('Bật hoặc tắt kênh cho từng sự kiện. Thời gian chờ tính theo đồng hồ mô phỏng (Cấu hình → Ngưỡng im lặng & đồng hồ mô phỏng).') +
    `<div class="wide tablewrap"><table><thead><tr><th>Mã</th><th>Sự kiện</th><th>Push</th><th>Email</th></tr></thead><tbody>${Object.entries(EVENTS).map(([k, t]) => `<tr><td>${k}</td><td>${t}</td><td><input type="checkbox" name="p_${k}" ${c.ev[k].push ? 'checked' : ''} aria-label="Push ${k}"></td><td><input type="checkbox" name="m_${k}" ${c.ev[k].email ? 'checked' : ''} aria-label="Email ${k}"></td></tr>`).join('')}</tbody></table></div>` +
    field('Nhắc người duyệt sau (giờ)', 'remindH', c.remindH, 'number', true, false, 'min="1" step="1"') + field('Leo thang sau (giờ)', 'escalateH', c.escalateH, 'number', true, false, 'min="1" step="1"') +
    field('Người nhận leo thang', 'escalateTo', c.escalateTo, 'text', true, true) +
    help('Người duyệt hồ sơ đối tác mới là quản lý trực tiếp (Trưởng phòng) của nhân viên gửi. Hồ sơ do cấp quản lý tạo được tự động duyệt. Đề nghị phối hợp do Quản lý cấp quyền. Không CC.'), 'Lưu cấu hình', f => {
      if (!(+f.remindH >= 1) || !(+f.escalateH > +f.remindH)) return msg('Giờ leo thang phải lớn hơn giờ nhắc.')
      Object.keys(EVENTS).forEach(k => { c.ev[k] = { push: !!f['p_' + k], email: !!f['m_' + k] } })
      c.remindH = +f.remindH; c.escalateH = +f.escalateH; c.escalateTo = f.escalateTo
      scanApprovals(); done('Đã lưu cấu hình thông báo')
    })
}

/* ---- hành động mở rộng (gọi từ action() trong app.js) ---- */
function extAction(s) {
  const [act, a, b, c] = s.split(':'), p = a !== '' && a != null ? get(a) : null
  switch (act) {
    case 'plan': return planForm(p, b == null ? undefined : +b, c == null ? undefined : +c)
    case 'planDel': return planDelete(p, +b, +c)
    case 'notifySettings': return notifySettings()
    case 'apvTab': apvTab = a; return render()
    case 'handover': return handoverForm(p, +b)
    case 'permitId': { const r = db.requests.find(x => x.id === a); if (!r) return; if (!mgr) return toast('Đổi sang vai Quản lý để xử lý đề nghị này'); if (r.status !== pending) { go('requests'); return toast('Đề nghị đã được xử lý') } return permit(r) }
    case 'ntf': {
      if (a === 'readall') { myInbox().forEach(n => n.read = true); save(); render(); return secNotifications() }
      if (a === 'mail') return mailbox()
      if (a === 'scope') { mailScope = b; return mailbox() }
      const n = db.inbox.find(x => x.id === b); if (!n) return
      if (a === 'x') { $(`.pushc[data-id="${b}"]`)?.remove(); return }
      if (a === 'mailview') return mailView(n)
      if (a === 'open') {
        $(`.pushc[data-id="${b}"]`)?.remove()
        if (n.to === actor()) n.read = true
        save(); close()
        const [k, id] = n.act.split(':')
        if (k === 'review') { const t = get(id); if (!mgr) return toast('Đổi sang vai Quản lý để duyệt hồ sơ'); if (!t || t.status !== draft || t.reason) { go('partner/' + id + '/info'); return toast('Hồ sơ đã được xử lý') } return review(t) }
        return action(n.act)
      }
    }
  }
}

/* =====================================================================
   PHÊ DUYỆT – 2 tab: Việc cần xử lý / Lịch sử quyết định
   (không còn yêu cầu duyệt từ cơ hội)
   ===================================================================== */
let apvTab = 'todo'
function decisionRows() {
  const rows = []
  for (const p of db.partners) for (const l of p.logs) {
    if (l.title === 'Phê duyệt hồ sơ' || l.title === 'Trả lại bổ sung') rows.push({ at: l.at, type: 'Hồ sơ đối tác', p, by: l.by, from: p.submittedBy || p.owner, ok: l.title === 'Phê duyệt hồ sơ', result: l.title === 'Phê duyệt hồ sơ' ? 'Đã duyệt' : 'Trả lại bổ sung', note: l.title === 'Trả lại bổ sung' ? l.body : '' })
    if (l.title === 'Tạo hồ sơ đối tác' && String(l.body).startsWith('Người tạo là cấp quản lý')) rows.push({ at: l.at, type: 'Hồ sơ đối tác', p, by: 'Hệ thống', from: l.by, ok: true, result: 'Tự động duyệt', note: 'Người tạo là cấp quản lý' })
  }
  for (const r of db.requests) if (r.status !== pending) rows.push({ at: r.reviewed || r.at, type: 'Phối hợp', p: get(r.pid), by: r.reviewer || '—', from: r.by, ok: r.status === 'Đã duyệt', result: r.status, note: r.status === 'Đã duyệt' ? 'Cấp: ' + r.scope.map(k => scopeMap[k]).join(', ') : r.reason, wait: r.reviewed ? waitingTime(r.at, r.reviewed) : '' })
  return rows.filter(x => x.p).sort((a, b) => String(b.at).localeCompare(String(a.at)))
}
function secApprovals() {
  const ps = db.partners.filter(p => p.status === draft && !p.reason && approverOf(p) === actor()), rq = db.requests.filter(r => r.status === pending && r.by !== actor()), hist = decisionRows()
  const tabs = `<div class="ltab sec-ltab">${[['todo', 'Việc cần xử lý', ps.length + rq.length], ['history', 'Lịch sử quyết định', hist.length]].map(([k, t, n]) => `<button type="button" class="lt ${apvTab === k ? 'on' : ''}" data-go="apvTab:${k}">${t} ${cnt(n)}</button>`).join('')}</div>`
  const todo = `<div class="col"><section class="card"><div class="pad">${head('Duyệt hồ sơ đối tác mới ' + cnt(ps.length))}</div>${table(['Đối tác', 'Mã số thuế', 'Người gửi', 'Gửi lúc', 'Thời gian chờ', ''], ps.map(p => `<tr><td>${partnerLink(p)}<div class="tiny">${p.code}</div></td><td>${esc(p.tax || '—')}</td><td>${esc(p.submittedBy || p.owner)}</td><td>${p.submittedAt ? date(p.submittedAt) + ' ' + clock(p.submittedAt) : '—'}</td><td>${waitingTime(p.submittedAt)}</td><td>${btn('Xem xét', 'review:' + p.id, 'ClipboardCheck', 'btn compact primary')}</td></tr>`).join('') || `<tr><td colspan="6">${empty('Không còn hồ sơ chờ anh/chị duyệt.')}</td></tr>`)}</section>
   <section class="card"><div class="pad">${head('Yêu cầu phối hợp ' + cnt(rq.length))}</div>${table(['Đối tác', 'Người đề nghị', 'Mục đích', 'Phạm vi xin cấp', 'Gửi lúc', 'Thời gian chờ', ''], rq.map(r => `<tr><td>${partnerLink(get(r.pid))}</td><td>${esc(r.by)}</td><td>${esc(r.purpose)}</td><td>${r.scope.map(k => scopeMap[k]).join(', ') || 'Quản lý chọn khi duyệt'}</td><td>${date(r.at)} ${clock(r.at)}</td><td>${waitingTime(r.at)}</td><td>${btn('Xem xét', 'permitId:' + r.id, 'ClipboardCheck', 'btn compact primary')}</td></tr>`).join('') || `<tr><td colspan="7">${empty('Không còn đề nghị chờ cấp quyền.')}</td></tr>`)}</section></div>`
  const history = `<section class="card">${table(['Thời gian quyết định', 'Loại', 'Đối tượng', 'Người gửi', 'Kết quả', 'Người quyết định', 'Ghi chú / lý do', 'Thời gian chờ'], hist.map(x => `<tr><td>${date(x.at)} ${x.at ? clock(x.at) : ''}</td><td>${x.type}</td><td>${partnerLink(x.p)}</td><td>${esc(x.from)}</td><td>${tag(x.result, x.ok ? 'good' : x.result === 'Từ chối' ? 'bad' : 'warn')}</td><td>${esc(x.by)}</td><td>${esc(x.note || '—')}</td><td>${x.wait || '—'}</td></tr>`).join(''))}</section>`
  return pageHead('Phê duyệt', 'Hồ sơ đối tác mới do quản lý trực tiếp của người gửi duyệt. Đề nghị phối hợp do Quản lý cấp quyền.') + tabs + (apvTab === 'history' ? history : todo)
}

/* =====================================================================
   BÀN GIAO trên hợp đồng → tự điền sang cơ hội (bước Vận hành và quản trị)
   ===================================================================== */
function contractHandoverBlock(p, i) {
  const c = p.contracts[i]; if (!c || c.kind !== 'Hợp đồng') return ''
  const h = c.handover, deal = c.opp && db.opps?.find(o => o.id === c.opp)
  const note = deal ? `<p class="tiny dim">Gắn cơ hội ${esc(deal.id)} · ${esc(dealStageLabel(deal))}. Biên bản bàn giao tự điền sang cơ hội ở bước Vận hành và quản trị.</p>` : ''
  return `<h3 class="subheading">Bàn giao cho đơn vị khai thác</h3>${h ? info([['Biên bản bàn giao', h.record], ['Ngày bàn giao', date(h.date)], ['Đơn vị tiếp nhận', h.unit], ['Người tiếp nhận chính', h.receiver], ['Liên hệ', h.contact], ['File', h.fileName]]) : help('Chưa ghi nhận bàn giao.')}${note}<div class="row wrap">${canWork(p) ? link(h ? 'Sửa thông tin bàn giao' : 'Ghi nhận bàn giao', 'handover:' + p.id + ':' + i, 'FileCheck2') : ''}</div>`
}
function handoverForm(p, i) {
  const c = p?.contracts[i]; if (!c || !canWork(p)) return
  const h = c.handover || {}
  drawer('Ghi nhận bàn giao', selectedPartner(p) + help('Văn kiện ' + esc(c.no) + (c.opp ? ' · gắn cơ hội ' + esc(c.opp) : '')) +
    field('Mã hoặc link biên bản bàn giao', 'record', h.record || '', 'text', true, true) + field('Ngày bàn giao', 'date', h.date || DAY, 'date', true) +
    field('Đơn vị tiếp nhận (khai thác)', 'unit', h.unit || '', 'text', true) + field('Người tiếp nhận chính', 'receiver', h.receiver || '', 'text', true) +
    field('Liên hệ người tiếp nhận', 'contact', h.contact || '', 'text', false, true, 'placeholder="Số điện thoại hoặc email"') +
    `<label class="field wide"><span>File biên bản đính kèm</span><input id="hoFile" type="file" accept=".pdf,.docx,.png,.jpg"></label>`, 'Lưu bàn giao', f => {
      const file = $('#hoFile')?.files?.[0]
      c.handover = { ...f, fileName: file?.name || h.fileName || '', by: actor(), at: stamp() }
      newLog(p, 'Bàn giao · ' + c.no, f.unit + ' · ' + f.receiver + ' · ' + f.record, 5)
      done('Đã ghi nhận bàn giao' + (c.opp ? ' · cập nhật sang cơ hội ' + c.opp : ''), 'partner/' + p.id + '/contracts')
    })
}
/* ẩn các trường của luồng báo giá đoàn khi tạo / sửa cơ hội hợp tác */
function dealFormTidy() {
  if (typeof SALE_FLOW_ON !== 'undefined' && SALE_FLOW_ON) return
  for (const n of ['channel', 'ci', 'co', 'phong', 'pax', 'mice', 'fnb', 'vuotkhung']) { const el = $('.drawer [name=' + n + ']'); if (el) el.closest('label').hidden = true }
}
