// Halaman admin: senarai pesanan, kemas kini status, draf, tracking.
import { call, DEMO } from './api.js';
import { STATUS } from './data.js';

const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rm = (n) => 'RM' + (Number(n) || 0);
const ALL = [...STATUS, 'Dibatalkan'];
const KEY = 'sr_admin_token';

let token = sessionStorage.getItem(KEY) || '';
let orders = [];
let filter = 'Semua';
let current = null;

const statusCls = (s) => { const i = STATUS.indexOf(s); return i >= 0 ? 's-' + i : 's-x'; };
const fmt = (iso, time) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('ms-MY', time ? { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short' }); };
const safeUrl = (u) => (/^https:\/\//.test(String(u || '')) ? String(u) : '');
const waNum = (p) => { const d = String(p || '').replace(/\D/g, ''); return d.startsWith('60') ? d : d.startsWith('0') ? '6' + d : '60' + d; };

function busy(msg) { $('#busy').hidden = !msg; if (msg) $('#busyMsg').textContent = msg; }

async function api(action, payload = {}) {
  try { return await call(action, { token, ...payload }); }
  catch (e) {
    if (/SESI_TAMAT/.test(e.message)) { logout(); throw new Error('Sesi tamat. Sila log masuk semula.'); }
    throw e;
  }
}

// ---------------- log masuk ----------------
function showLogin() { $('#login').hidden = false; $('#dash').hidden = true; $('#adminNav').hidden = true; }
function logout() { token = ''; sessionStorage.removeItem(KEY); if ($('#detail').open) $('#detail').close(); showLogin(); }

$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('#loginErr').hidden = true;
  busy('Log masuk…');
  try {
    const r = await call('adminLogin', { password: e.target.elements.pw.value });
    token = r.token; sessionStorage.setItem(KEY, token);
    e.target.reset();
    await load();
  } catch (err) { $('#loginErr').textContent = err.message; $('#loginErr').hidden = false; }
  busy(null);
});

// ---------------- senarai ----------------
async function load() {
  busy('Memuatkan pesanan…');
  try {
    const r = await api('adminList');
    orders = r.orders || [];
    $('#login').hidden = true; $('#dash').hidden = false; $('#adminNav').hidden = false;
    $('#updated').textContent = 'Dikemas kini ' + new Date().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' });
    render();
  } catch (e) { if (token) alertBar(e.message); }
  busy(null);
}

function alertBar(msg) { $('#updated').textContent = msg; }

const TODO = [
  ['Semak bayaran', 'Baru dengan resit', (o) => o.status === 'Baru' && o.receipt],
  ['Belum bayar', 'Baru tanpa resit', (o) => o.status === 'Baru' && !o.receipt],
  ['Pelanggan minta ubah', 'Draf perlu dibaiki', (o) => o.status === 'Draf untuk semakan' && /^Minta ubah/.test(o.approval)],
  ['Draf diluluskan', 'Sedia untuk cetak', (o) => o.status === 'Draf untuk semakan' && /^Lulus/.test(o.approval)],
  ['Perlu dipos', 'Status Dicetak', (o) => o.status === 'Dicetak'],
];

function matches(o) {
  const q = $('#q').value.trim().toLowerCase();
  if (q && ![o.id, o.name, o.phone, o.email].join(' ').toLowerCase().includes(q)) return false;
  if (filter === 'Semua') return true;
  const t = TODO.find(([n]) => n === filter);
  return t ? t[2](o) : o.status === filter;
}

function render() {
  $('#todo').innerHTML = TODO.map(([n, sub, fn]) => {
    const c = orders.filter(fn).length;
    return `<button type="button" class="${c ? '' : 'zero'}" data-f="${esc(n)}"><b>${c}</b>${esc(n)}<span> · ${esc(sub)}</span></button>`;
  }).join('');
  const tabs = ['Semua', ...ALL];
  $('#tabs').innerHTML = tabs.map((s) => {
    const c = s === 'Semua' ? orders.length : orders.filter((o) => o.status === s).length;
    return `<button type="button" role="tab" class="${s === filter ? 'on' : ''}" data-f="${esc(s)}">${esc(s)}<i>${c}</i></button>`;
  }).join('');
  const list = orders.filter(matches);
  $('#none').hidden = list.length > 0;
  $('#rows').innerHTML = list.map((o) => `
    <tr data-id="${esc(o.id)}">
      <td><b>${esc(o.id)}</b></td>
      <td>${esc(fmt(o.created))}</td>
      <td>${esc(o.name)}<small>${esc(o.phone)} · ${esc(o.state)}</small></td>
      <td>${o.items.map((i) => `${esc(i.pakej)} (${esc(i.variant)}) ×${esc(i.qty)}`).join('<br>')}</td>
      <td>${rm(o.total)}</td>
      <td>${o.receipt ? '<span class="flag ok">Ada</span>' : '<span class="flag no">Tiada</span>'}</td>
      <td>${o.approval ? `<span class="flag ${/^Lulus/.test(o.approval) ? 'ok' : 'warn'}">${esc(o.approval.split(':')[0].split(' (')[0])}</span>` : o.proof ? '<span class="flag no">Menunggu</span>' : ''}</td>
      <td><span class="badge ${statusCls(o.status)}">${esc(o.status)}</span>${o.complete ? '' : '<small class="flag warn">Upload tak lengkap</small>'}</td>
    </tr>`).join('');
}

document.addEventListener('click', (e) => {
  const f = e.target.closest('[data-f]');
  if (f) { filter = f.dataset.f; render(); return; }
  const tr = e.target.closest('tr[data-id]');
  if (tr) openDetail(tr.dataset.id);
});
$('#q').addEventListener('input', render);
$('#refresh').addEventListener('click', load);
$('#logout').addEventListener('click', logout);
document.addEventListener('visibilitychange', () => { if (!document.hidden && token && !$('#detail').open) load(); });

// ---------------- butiran ----------------
function nextStatus(s) { const i = STATUS.indexOf(s); return i >= 0 && i < STATUS.length - 1 ? STATUS[i + 1] : null; }

function waText(o) {
  const t = {
    'Baru': o.receipt ? `Salam ${o.name}, resit untuk pesanan ${o.id} telah diterima. Kami akan sahkan sebentar lagi.` : `Salam ${o.name}, terima kasih atas tempahan ${o.id} (${rm(o.total)}). Mohon buat bayaran dan upload resit di halaman Jejak pesanan.`,
    'Bayaran disahkan': `Salam ${o.name}, bayaran untuk ${o.id} telah disahkan. Kami akan mula reka sampul anda.`,
    'Sedang direka': `Salam ${o.name}, sampul untuk ${o.id} sedang direka.`,
    'Draf untuk semakan': `Salam ${o.name}, draf untuk ${o.id} sudah siap. Sila semak & luluskan di halaman Jejak pesanan.`,
    'Dicetak': `Salam ${o.name}, sampul ${o.id} sedang dicetak.`,
    'Dihantar': `Salam ${o.name}, sampul ${o.id} telah dipos.${o.tracking ? ' No. tracking: ' + o.tracking : ''}`,
  }[o.status] || `Salam ${o.name}, berkenaan pesanan ${o.id}:`;
  return 'https://wa.me/' + waNum(o.phone) + '?text=' + encodeURIComponent(t);
}

function fillDetail(o) {
  current = o;
  $('#dId').textContent = o.id;
  $('#dStatus').className = 'badge ' + statusCls(o.status); $('#dStatus').textContent = o.status;
  $('#dCust').innerHTML = `
    <dt>Nama</dt><dd>${esc(o.name)}</dd><dt>Telefon</dt><dd>${esc(o.phone)}</dd>
    ${o.email ? `<dt>E-mel</dt><dd>${esc(o.email)}</dd>` : ''}
    <dt>Alamat</dt><dd>${esc(o.address)}<br>${esc(o.postcode)} ${esc(o.state)}</dd>
    <dt>Jumlah</dt><dd>${rm(o.sub)} + postage ${rm(o.post)} = <b>${rm(o.total)}</b></dd>
    ${o.custNote ? `<dt>Catatan</dt><dd>${esc(o.custNote)}</dd>` : ''}`;
  $('#dWa').href = waText(o);
  $('#dItems').innerHTML = o.items.map((i, n) => `<li><b>${n + 1}. ${esc(i.pakej)} · ${esc(i.variant)} · ${esc(i.qty)} pcs</b>
    Warna: ${(i.colors || []).map((c) => `${esc(c.name)} × ${esc(c.count)}`).join(', ')}
    ${i.faces ? `<br>Gambar: ${esc(i.faces)}` : ''}${i.names?.length ? `<br>Nama: ${i.names.map(esc).join(', ')}` : ''}</li>`).join('');
  const folder = safeUrl(o.folder), receipt = safeUrl(o.receipt);
  $('#dFolder').hidden = !folder; $('#dFolder').href = folder || '#';
  $('#dReceipt').hidden = !receipt; $('#dReceipt').href = receipt || '#';
  $('#dIncomplete').hidden = o.complete;
  $('#dHist').innerHTML = (o.history || []).map((h) => `<li>${esc(h.s)} <small>${esc(fmt(h.t, true))}</small></li>`).join('');
  $('#dSel').innerHTML = ALL.map((s) => `<option ${s === o.status ? 'selected' : ''}>${esc(s)}</option>`).join('');
  $('#dTrack').value = o.tracking || '';
  $('#dNote').value = o.note || '';
  const nx = nextStatus(o.status);
  const quick = [];
  if (o.status === 'Baru') quick.push(['Sahkan bayaran', 'Bayaran disahkan']);
  else if (nx && nx !== 'Draf untuk semakan') quick.push([`Tukar ke "${nx}"`, nx]);
  if (o.status === 'Draf untuk semakan' && /^Minta ubah/.test(o.approval)) quick.push(['Kembali ke "Sedang direka"', 'Sedang direka']);
  $('#dNext').innerHTML = quick.map(([l, s]) => `<button type="button" class="btn sm" data-quick="${esc(s)}">${esc(l)}</button>`).join('');
  $('#dApproval').innerHTML = o.approval ? `<b>Maklum balas pelanggan:</b> ${esc(o.approval)}` : o.proof ? '<span class="hint">Menunggu kelulusan pelanggan.</span>' : '<span class="hint">Belum ada draf.</span>';
  $('#dMsg').hidden = true;
}

async function openDetail(id) {
  const o = orders.find((x) => x.id === id); if (!o) return;
  fillDetail(o);
  $('#dProof').innerHTML = '';
  if (!$('#detail').open) $('#detail').showModal();
  loadProof(o);
}

async function loadProof(o) {
  if (!o.proof) return;
  const link = safeUrl(o.proof);
  $('#dProof').innerHTML = '<p class="hint">Memuatkan draf…</p>';
  try {
    const r = await api('adminProofImage', { id: o.id });
    if (current?.id !== o.id) return;
    $('#dProof').innerHTML = r ? `<img alt="Draf design" src="data:${esc(r.mime)};base64,${r.data}">` : '';
  } catch { $('#dProof').innerHTML = ''; }
  if (link) $('#dProof').insertAdjacentHTML('beforeend', `<p><a href="${esc(link)}" target="_blank" rel="noopener">Buka draf di Drive</a></p>`);
}

function replaceOrder(o) {
  const i = orders.findIndex((x) => x.id === o.id);
  if (i >= 0) orders[i] = o; else orders.unshift(o);
  render(); fillDetail(o);
}

async function save(patch) {
  busy('Menyimpan…');
  try {
    const r = await api('adminUpdate', { id: current.id, ...patch });
    replaceOrder(r.order);
    $('#dMsg').textContent = 'Disimpan' + (patch.status && r.order.email ? '. E-mel dihantar kepada pelanggan.' : '.');
    $('#dMsg').hidden = false;
  } catch (e) { $('#dMsg').textContent = e.message; $('#dMsg').hidden = false; }
  busy(null);
}

$('#dSave').addEventListener('click', () => {
  const st = $('#dSel').value;
  if (st === 'Dihantar' && !$('#dTrack').value.trim() && !confirmInline('Tiada no. tracking. Tekan Simpan sekali lagi untuk teruskan.')) return;
  save({ status: st, tracking: $('#dTrack').value, note: $('#dNote').value });
});
let warned = false;
function confirmInline(msg) { if (warned) { warned = false; return true; } warned = true; $('#dMsg').textContent = msg; $('#dMsg').hidden = false; return false; }

$('#dNext').addEventListener('click', (e) => {
  const b = e.target.closest('[data-quick]'); if (!b) return;
  const s = b.dataset.quick;
  if (s === 'Dihantar' && !$('#dTrack').value.trim()) { $('#dTrack').focus(); $('#dMsg').textContent = 'Isi no. tracking dahulu.'; $('#dMsg').hidden = false; return; }
  save({ status: s, tracking: $('#dTrack').value, note: $('#dNote').value, clearApproval: s === 'Sedang direka' });
});

$('#dCopy').addEventListener('click', async () => {
  const o = current; if (!o) return;
  const text = `${o.name}\n${o.phone}\n${o.address}\n${o.postcode} ${o.state}`;
  try { await navigator.clipboard.writeText(text); $('#dCopy').textContent = 'Disalin'; setTimeout(() => { $('#dCopy').textContent = 'Salin alamat pos'; }, 1500); } catch { /* tiada akses */ }
});

const readB64 = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(file); });
$('#dProofFile').addEventListener('change', async (e) => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file || !current) return;
  if (!['image/jpeg', 'image/png'].includes(file.type)) { $('#dMsg').textContent = 'Draf mestilah JPG atau PNG.'; $('#dMsg').hidden = false; return; }
  if (file.size > 4 * 1024 * 1024) { $('#dMsg').textContent = 'Draf maksimum 4MB.'; $('#dMsg').hidden = false; return; }
  busy('Memuat naik draf…');
  try {
    const r = await api('adminUploadProof', { id: current.id, mime: file.type, data: await readB64(file) });
    replaceOrder(r.order);
    $('#dProof').innerHTML = `<img alt="Draf design" src="${URL.createObjectURL(file)}">`;
    $('#dMsg').textContent = 'Draf dihantar. Pelanggan boleh semak di Jejak pesanan.'; $('#dMsg').hidden = false;
  } catch (err) { $('#dMsg').textContent = err.message; $('#dMsg').hidden = false; }
  busy(null);
});

$('#dClose').addEventListener('click', () => $('#detail').close());
$('#detail').addEventListener('click', (e) => { if (e.target === $('#detail')) $('#detail').close(); });

// ---------------- mula ----------------
$('#demoBar').hidden = !DEMO;
if (token) load(); else showLogin();
