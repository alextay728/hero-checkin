// 签到系统：贴到「小学方块岛出勤」表格的 扩展程序 → Apps Script，再部署成网页应用。
// 小学版和中学版共用这一份。装好后，表格上方会多一个「签到系统」菜单。
const SS = SpreadsheetApp.getActive();
const TZ = 'Asia/Kuala_Lumpur';
const SITE = 'https://alextay728.github.io/hero-checkin/';
const ROOM_SECONDS = 21600; // 二维码最多有效 6 小时

/* ---------- 菜单：给老师的网址 ---------- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('签到系统').addItem('打开老师的网址', 'teacherLinks').addToUi();
}
function teacherLinks() {
  const ui = SpreadsheetApp.getUi(), props = PropertiesService.getScriptProperties();
  let url = props.getProperty('URL');
  if (!url) {
    const a = ui.prompt('贴上部署后得到的网址（以 /exec 结尾）', ui.ButtonSet.OK_CANCEL);
    if (a.getSelectedButton() !== ui.Button.OK) return;
    url = a.getResponseText().trim();
    if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(url)) { ui.alert('网址不对，应该以 /exec 结尾。请再试一次。'); return; }
    props.setProperty('URL', url);
  }
  const h = '#api=' + encodeURIComponent(url + '?key=' + key());
  ui.showModalDialog(HtmlService.createHtmlOutput(
    '<div style="font:16px sans-serif;line-height:2"><p>在老师的电脑上点开一次，以后那台电脑就会记得。这两个网址只给老师，不要发给学生。</p>' +
    '<a target="_blank" href="' + SITE + 'zhongxue/' + h + '">打开中学签到</a><br>' +
    '<a target="_blank" href="' + SITE + 'xiaoxue.html' + h + '">打开小学签到</a></div>').setWidth(420).setHeight(230), '老师的网址');
}
// 老师的钥匙：没有它，读不到整份名单，也改不到出勤
function key() {
  const p = PropertiesService.getScriptProperties();
  let k = p.getProperty('KEY');
  if (!k) { k = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 32); p.setProperty('KEY', k); }
  return k;
}

/* ---------- 读 ---------- */
function doGet(e) {
  const p = e.parameter;
  if (p.room && !p.key) return out(forStudent(p.room));
  if (p.key !== key()) return out({ ok: false, err: 'key' });
  if (p.room) { const r = load(p.room); return out(r ? { ok: true, room: forTeacher(r) } : { ok: false, err: 'gone' }); }
  const zx = p.app === 'zx';
  return out({ ok: true, roster: roster().filter(r => !!level(r[1]) === zx) });
}
function roster() {
  return SS.getSheetByName('名单').getDataRange().getDisplayValues()
    .slice(1).map(r => r.slice(0, 4).map(x => x.trim())).filter(r => r[0] && r[3]);
}
function level(g) {
  const m = String(g).trim().match(/^(?:中学?|form|f|tingkatan|t)\s*([一二三四五1-5])/i);
  return m ? ('一二三四五'.indexOf(m[1]) + 1 || +m[1]) : 0;
}

/* ---------- 写 ---------- */
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const teacher = e.parameter.key === key();
  if (!teacher && d.a !== 'in' && d.a !== 're') return out({ ok: false, err: 'key' });
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return out({ ok: false, err: 'busy' });
  try {
    const f = { open: open, tap: tap, undo: undo, set: setRoom, 'in': checkIn, re: react }[d.a];
    return out(f ? f(d) : primary(d));
  } finally {
    lock.releaseLock();
  }
}
// 小学版：add 新增记录，del 按记录编号删除
function primary(d) {
  (d.add || []).forEach(r => addRow(r.sheet === '课堂表现' ? '课堂表现' : '出勤', r));
  (d.del || []).forEach(id => delRow(id.indexOf('|pt|') >= 0 ? '课堂表现' : '出勤', id));
  return { ok: true };
}
const idCache = {};
function ids(name) {
  if (!idCache[name]) {
    const sh = SS.getSheetByName(name), n = sh.getLastRow() - 1;
    idCache[name] = n > 0 ? sh.getRange(2, 9, n, 1).getDisplayValues().map(r => r[0]) : [];
  }
  return idCache[name];
}
function addRow(name, r) {
  const t = ids(name);
  if (t.indexOf(r.id) >= 0) return;
  SS.getSheetByName(name).appendRow([r.date, r.subject, r.grade, r.label, r.name, r.time, r.status, r.pts, r.id, new Date()]);
  t.push(r.id);
}
function delRow(name, id) {
  const t = ids(name), i = t.lastIndexOf(id);
  if (i >= 0) { SS.getSheetByName(name).deleteRow(i + 2); t.splice(i, 1); }
}

/* ---------- 中学：一堂课 = 一个房间 ---------- */
const now = f => Utilities.formatDate(new Date(), TZ, f);
const load = code => { const s = /^[A-Z0-9]{6}$/.test(code) && CacheService.getScriptCache().get('room' + code); return s ? JSON.parse(s) : null; };
const store = r => CacheService.getScriptCache().put('room' + r.code, JSON.stringify(r), ROOM_SECONDS);
const classId = (r, date) => [date || r.date, r.subject, r.grade, r.label].join('|');
const clamp = (n, max) => Math.max(0, Math.min(max, Math.floor(+n) || 0));

function open(d) {
  const names = roster().filter(r => r[0] === d.subject && r[1] === d.grade && r[2] === d.label).map(r => r[3]).filter((n, i, a) => a.indexOf(n) === i);
  if (!names.length || !level(d.grade)) return { ok: false, err: 'class' };
  let r = d.room && load(d.room);
  if (!r) {
    const date = now('yyyy-MM-dd'), tail = '|' + [d.subject, d.grade, d.label].join('|') + '|', before = {}, today = [];
    ids('出勤').forEach(id => {
      if (id.slice(10, 10 + tail.length) !== tail || id.slice(-3) !== '|in') return;
      const n = id.slice(10 + tail.length, -3);
      if (id.slice(0, 10) === date) today.push(n); else before[n] = (before[n] || 0) + 1;
    });
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = /^[A-Z0-9]{6}$/.test(d.room || '') ? d.room : '';
    while (code.length < 6) code += abc[Math.floor(Math.random() * abc.length)];
    r = { code: code, date: date, subject: d.subject, grade: d.grade, label: d.label, names: names.map(n => [n, before[n] || 0]),
      log: today.filter(n => names.indexOf(n) >= 0).map(n => ({ n: n, h: names.indexOf(n) % 6, l: 0, g: -1 })), mood: [0, 0, 0], re: { ok: [], re: [], up: [] }, topics: [], closed: false };
  }
  if (Array.isArray(d.topics)) r.topics = d.topics.slice(0, 6).map(t => String(t).slice(0, 14));
  store(r);
  return { ok: true, room: forTeacher(r) };
}
function setRoom(d) {
  const r = load(d.room);
  if (!r) return { ok: false, err: 'gone' };
  if (Array.isArray(d.topics) && !r.log.some(x => x.g >= 0)) r.topics = d.topics.slice(0, 6).map(t => String(t).slice(0, 14));
  if ('closed' in d) r.closed = !!d.closed;
  if (d.wipe) r.re = { ok: [], re: [], up: [] };
  store(r);
  return { ok: true, room: forTeacher(r) };
}
function record(r, name) {
  addRow('出勤', { date: r.date, subject: r.subject, grade: r.grade, label: r.label, name: name, time: now('HH:mm'), status: '出席', pts: 0, id: classId(r) + '|' + name + '|in' });
}
// 老师代点、撤销：就算房间过期了，也照样写进表格
function tap(d) {
  const c = roster().some(r => r[0] === d.subject && r[1] === d.grade && r[2] === d.label && r[3] === d.name);
  if (!c || !/^\d{4}-\d\d-\d\d$/.test(d.date)) return { ok: false, err: 'class' };
  record(d, d.name);
  const r = load(d.room);
  if (r && !r.log.some(x => x.n === d.name)) { r.log.push({ n: d.name, h: clamp(d.h, 5), l: clamp(d.l, 2), g: -1 }); store(r); }
  return { ok: true };
}
function undo(d) {
  delRow('出勤', classId(d) + '|' + d.name + '|in');
  const r = load(d.room);
  if (r) {
    r.log = r.log.filter(x => { if (x.n === d.name && x.m != null) r.mood[x.m]--; return x.n !== d.name; });
    ['ok', 're', 'up'].forEach(k => { r.re[k] = r.re[k].filter(n => n !== d.name); });
    store(r);
  }
  return { ok: true };
}

/* ---------- 学生手机 ---------- */
function forStudent(code) {
  const r = load(code);
  if (!r) return { ok: false, err: 'gone' };
  return { ok: true, subject: r.subject, grade: r.grade, label: r.label, topics: r.topics, closed: r.closed, names: r.names.map(n => n[0]), done: r.log.map(x => x.n) };
}
function checkIn(d) {
  const r = load(d.room);
  if (!r) return { ok: false, err: 'gone' };
  const who = r.names.filter(n => n[0] === d.name)[0], dev = String(d.dev || '').slice(0, 40);
  if (!who || !dev) return { ok: false, err: 'name' };
  const mine = r.log.filter(x => x.d === dev)[0], had = r.log.filter(x => x.n === d.name)[0];
  if (mine && mine.n !== d.name) return { ok: false, err: 'device', name: mine.n };
  if (had) return had.d === dev ? { ok: true, visits: who[1] + 1 } : { ok: false, err: 'taken' };
  if (r.closed) return { ok: false, err: 'closed' };
  record(r, d.name);
  const x = { n: d.name, h: clamp(d.h, 5), l: clamp(d.l, 2), g: d.g == null ? -1 : clamp(d.g, 5), d: dev };
  if (d.m != null) { x.m = clamp(d.m, 2); r.mood[x.m]++; }
  r.log.push(x);
  store(r);
  return { ok: true, visits: who[1] + 1 };
}
function react(d) {
  const r = load(d.room);
  if (!r) return { ok: false, err: 'gone' };
  const me = r.log.filter(x => x.d && x.d === d.dev)[0], L = r.re[d.k];
  if (!me || !L) return { ok: false, err: 'name' };
  r.re[d.k] = L.filter(n => n !== me.n).concat(d.on ? [me.n] : []);
  store(r);
  return { ok: true };
}
// 大屏看得到的：状态和“再讲一次”只给人数，不给名字
function forTeacher(r) {
  return { code: r.code, date: r.date, subject: r.subject, grade: r.grade, label: r.label, names: r.names, topics: r.topics, closed: r.closed, mood: r.mood,
    log: r.log.map(x => ({ n: x.n, h: x.h, l: x.l, g: x.g })), re: { ok: r.re.ok.length, re: r.re.re.length, up: r.re.up } };
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
