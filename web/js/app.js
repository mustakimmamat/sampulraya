import { PACKAGES, POSTAGE, STATES, STATUS, SETTINGS, FAQ, swatches } from './data.js';
import { drawSampul, toLogical } from './render.js';
import { checkFile, checkImage, loadImage, printBase64, thumbBase64 } from './photo.js';
import { call, DEMO } from './api.js';
import { initChat } from './chat.js';

const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rm = (n) => 'RM' + (Number(n) || 0).toFixed(Number(n) % 1 ? 2 : 0);
const uid = () => Math.random().toString(36).slice(2, 10);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* abaikan */ } },
};

// ---------------- keadaan ----------------
export const CFG = { packages: PACKAGES, postage: { ...POSTAGE }, settings: { ...SETTINGS }, faq: FAQ, ai: { chat: false, photo: false } };
const S = {
  pk: 'A', vi: 0, qty: 15, color: 0, two: false, color2: 1, n1: 8,
  photos: [], sel: 0, idx: 0, editing: null, seed: 7,
  cart: [],
};
let pickedReceipt = null;

const pkg = () => CFG.packages.find((p) => p.id === S.pk) || CFG.packages[0];
const variant = () => pkg().variants[S.vi] || pkg().variants[0];
const priceOf = (v, q) => (q === 40 ? v.p40 : v.p15);
const goodPhotos = () => S.photos.filter((p) => p.level !== 'error');
const namesList = () => $('#names').value.split('\n').map((s) => s.trim()).filter(Boolean);

// ---------------- konfigurasi dari Sheet ----------------
async function loadConfig() {
  try {
    const c = await call('getConfig');
    if (!c) return;
    if (c.prices) {
      for (const p of CFG.packages) {
        p.variants = p.variants.filter((v) => {
          const row = c.prices[v.code];
          if (!row) return true;
          if (row.p15 != null) v.p15 = row.p15;
          v.p40 = row.p40 ?? v.p40;
          return row.aktif !== false;
        });
      }
      CFG.packages = CFG.packages.filter((p) => p.variants.length);
    }
    if (c.postage) Object.assign(CFG.postage, c.postage);
    if (c.settings) Object.assign(CFG.settings, c.settings);
    if (c.faq?.length) CFG.faq = c.faq;
    if (c.ai) CFG.ai = c.ai;
  } catch (e) { console.warn('Config:', e.message); }
}

function ordersOpen() {
  const s = CFG.settings;
  if (String(s.tempahan_dibuka).toUpperCase() === 'TIDAK') return false;
  if (s.tarikh_tutup) { const d = new Date(s.tarikh_tutup + 'T23:59:59'); if (!isNaN(d) && d < new Date()) return false; }
  return true;
}

// ---------------- laman utama ----------------
function fmtDate(d) { return d.toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' }); }

function renderHome() {
  const s = CFG.settings;
  const raya = new Date((s.tarikh_raya || '2027-03-10') + 'T00:00:00');
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.ceil((raya - today) / 864e5);
  const safe = new Date(raya); safe.setDate(safe.getDate() - 28);
  const close = s.tarikh_tutup ? new Date(s.tarikh_tutup + 'T00:00:00') : safe;
  const cd = $('#countdown');
  cd.innerHTML = days > 0
    ? `<div><b>${days} hari</b><span>lagi ke Hari Raya (anggaran ${esc(fmtDate(raya))})</span></div>
       <div><b>${esc(close.toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' }))}</b><span>${s.tarikh_tutup ? 'tarikh tutup tempahan' : 'tempah sebelum ini supaya sempat sampai'}</span></div>`
    : '';
  $('#postSem').textContent = rm(CFG.postage.semenanjung);
  $('#postSS').textContent = rm(CFG.postage.sabahsarawak);
  if (s.whatsapp) $('#footWa').textContent = 'WhatsApp: ' + s.whatsapp;

  $('#pkgCards').innerHTML = CFG.packages.map((p) => `
    <article class="pkg">
      <canvas class="sampul" data-pk="${esc(p.id)}"></canvas>
      <div>
        <span class="tag">Pakej ${esc(p.id)}</span>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.blurb)}</p>
        <table>${p.variants.map((v) => `
          ${p.variants.length > 1 ? `<tr><td colspan="2"><i>${esc(v.label)}</i></td></tr>` : ''}
          <tr><td>15 pcs</td><td>${rm(v.p15)}</td></tr>
          ${v.p40 ? `<tr><td>40 pcs</td><td>${rm(v.p40)}</td></tr>` : ''}`).join('')}</table>
        <a class="btn sm" href="#tempah" data-start="${esc(p.id)}">Pilih</a>
      </div>
    </article>`).join('');
  requestAnimationFrame(() => {
    document.querySelectorAll('#pkgCards canvas').forEach((cv, i) => {
      const p = CFG.packages.find((x) => x.id === cv.dataset.pk);
      drawSampul(cv, { design: p.variants[0].design, color: i, seed: i + 3, watermark: false, name: 'Aisyah' });
    });
    document.querySelectorAll('.fan canvas').forEach((cv, i) => drawSampul(cv, { design: cv.dataset.demo, color: [3, 1, 4][i], seed: i + 11, watermark: false, name: 'Ammar' }));
  });
}

// ---------------- editor / tempah ----------------
function colorCount() { return swatches(variant().design).length; }

function renderPicker() {
  $('#pkgPick').innerHTML = CFG.packages.map((p) => `<button type="button" class="opt ${p.id === S.pk ? 'on' : ''}" data-pk="${esc(p.id)}"><b>Pakej ${esc(p.id)} · ${esc(p.name)}</b><span>${esc(p.blurb)}</span></button>`).join('');
  const vs = pkg().variants;
  $('#varPick').innerHTML = vs.length > 1 ? vs.map((v, i) => `<button type="button" class="opt ${i === S.vi ? 'on' : ''}" data-vi="${i}"><b>${esc(v.label)}</b><span>dari ${rm(v.p15)}</span></button>`).join('') : '';
  const v = variant();
  const qs = v.p40 ? [15, 40] : [15];
  if (!qs.includes(S.qty)) S.qty = 15;
  $('#qtyPick').innerHTML = qs.map((q) => `<button type="button" class="opt ${q === S.qty ? 'on' : ''}" data-qty="${q}"><b>${q} pcs</b><span>${rm(priceOf(v, q))}</span></button>`).join('');

  const sw = swatches(v.design);
  if (S.color >= sw.length) S.color = 0;
  if (S.color2 >= sw.length || S.color2 === S.color) S.color2 = (S.color + 1) % sw.length;
  const sws = (sel, key) => sw.map(([n, bg, ink], i) => `<button type="button" class="sw ${i === sel ? 'on' : ''}" data-${key}="${i}" title="${esc(n)}"><i style="background:${ink ? `radial-gradient(circle at 30% 35%, ${ink} 0 18%, transparent 19%), radial-gradient(circle at 72% 70%, ${ink} 0 14%, transparent 15%), ${bg}` : bg}"></i>${i + 1}. ${esc(n)}</button>`).join('');
  $('#colorLegend').textContent = v.design === 'cute' ? 'Corak' : 'Warna sampul';
  $('#colorPick').innerHTML = sws(S.color, 'c');
  $('#colorPick2').innerHTML = sws(S.color2, 'c2');
  const allowTwo = pkg().twoColor;
  $('#twoBox').hidden = !allowTwo;
  if (!allowTwo) S.two = false;
  $('#twoColor').checked = S.two;
  $('#twoOpts').hidden = !S.two;
  $('#n1').max = S.qty - 1;
  if (S.n1 >= S.qty) S.n1 = Math.ceil(S.qty / 2);
  $('#n1').value = S.n1;
  $('#n2').textContent = S.qty - S.n1;

  // gambar & nama
  const needFace = v.maxFace > 0;
  $('#photoSet').hidden = !needFace;
  $('#faceRule').textContent = !needFace ? '' : v.minFace === v.maxFace ? `(${v.maxFace} muka${v.perSampul ? ', 1 muka untuk setiap sampul' : ''})` : `(${v.minFace}–${v.maxFace} muka)`;
  $('#nameSet').hidden = v.names === 'none';
  $('#nameNum').textContent = needFace ? '5' : '4';
  if (v.names === 'one') { $('#nameLegend').textContent = 'Nama (1 nama untuk semua sampul)'; $('#nameHint').textContent = 'Maksimum 10 huruf disyorkan. Bilangan huruf ikut kesesuaian ruang & keseimbangan design.'; }
  if (v.names === 'per') { $('#nameLegend').textContent = `Nama (${S.qty} nama, 1 setiap sampul)`; $('#nameHint').textContent = v.perSampul ? `Susunan nama ikut susunan gambar (nama ke-1 untuk gambar ke-1).` : `Tulis ${S.qty} nama, satu setiap baris.`; }
  renderPhotos();
  update();
}

function renderPhotos() {
  const v = variant();
  $('#photoList').innerHTML = S.photos.map((p, i) => `
    <li class="ph">
      <img src="${p.url}" alt="Gambar ${i + 1}">
      <div class="st">
        <b>${v.perSampul ? 'Sampul ' + (i + 1) + ' · ' : ''}${esc(p.file.name.slice(0, 40))}</b>
        ${p.items.length ? p.items.map((m) => `<p class="lv-${m.level}">${m.level === 'error' ? 'Ditolak: ' : 'Amaran: '}${esc(m.msg)}</p>`).join('') : '<p class="lv-ok">Lulus semakan asas</p>'}
        ${p.ai === 'pending' ? '<p>Menyemak dengan AI…</p>' : ''}
      </div>
      <button type="button" class="x" data-rm="${i}" aria-label="Buang gambar">×</button>
    </li>`).join('');
  const fs = goodPhotos();
  $('#adjust').hidden = !fs.length || variant().design === 'cross';
  if (S.sel >= S.photos.length) S.sel = 0;
  $('#adjustFaces').innerHTML = S.photos.map((p, i) => p.level === 'error' ? '' : `<button type="button" class="chip ${i === S.sel ? 'on' : ''}" data-sel="${i}" aria-label="Pilih gambar ${i + 1}"><img src="${p.url}" alt=""></button>`).join('');
  if (S.photos[S.sel]) $('#zoom').value = S.photos[S.sel].z;
}

function previewSpec(item = null) {
  const st = item || S;
  const v = item ? item.v : variant();
  const photos = (item ? item.photos : S.photos).filter((p) => p.level !== 'error');
  const names = item ? item.names : namesList();
  const i = Math.min(st.idx ?? 0, st.qty - 1);
  const color = st.two && i >= st.n1 ? st.color2 : st.color;
  const faces = v.perSampul ? (photos[i] ? [photos[i]] : []) : photos;
  const name = v.names === 'one' ? names[0] : v.names === 'per' ? names[i] : '';
  return { design: v.design, color, faces, name: name || '', seed: (st.seed || 7) + (v.perSampul || v.names === 'per' ? i : 0) };
}

function validate() {
  const v = variant(), errs = [];
  const n = goodPhotos().length;
  if (S.photos.some((p) => p.level === 'error')) errs.push('Buang gambar yang ditolak dahulu.');
  if (v.maxFace > 0) {
    if (v.minFace === v.maxFace && n !== v.maxFace) errs.push(`Perlu ${v.maxFace} gambar (sekarang ${n}).`);
    else if (n < v.minFace) errs.push(`Perlu sekurang-kurangnya ${v.minFace} gambar.`);
    else if (n > v.maxFace) errs.push(`Maksimum ${v.maxFace} gambar untuk pakej ini.`);
  }
  if (S.photos.some((p) => p.ai === 'pending')) errs.push('Tunggu semakan AI selesai.');
  const names = namesList();
  if (v.names === 'one' && names.length !== 1) errs.push('Isi 1 nama.');
  if (v.names === 'per' && names.length !== S.qty) errs.push(`Perlu ${S.qty} nama (sekarang ${names.length}).`);
  if (v.names !== 'none' && names.some((x) => x.length > 12)) errs.push('Setiap nama maksimum 12 huruf.');
  if (S.two && (S.n1 < 1 || S.n1 >= S.qty)) errs.push('Bahagian warna tidak sah.');
  if (!ordersOpen()) errs.push('Tempahan telah ditutup.');
  return errs;
}

function update() {
  const v = variant();
  S.idx = Math.min(S.idx, S.qty - 1);
  $('#pvLabel').textContent = `Sampul ${S.idx + 1} / ${S.qty}`;
  drawSampul($('#pv'), previewSpec());
  $('#sumLabel').textContent = `Pakej ${pkg().id} · ${v.label} · ${S.qty} pcs`;
  $('#sumPrice').textContent = rm(priceOf(v, S.qty));
  const errs = validate();
  $('#errs').innerHTML = errs.map((e) => `<li>${esc(e)}</li>`).join('');
  $('#addCart').disabled = errs.length > 0;
  $('#addCart').textContent = S.editing ? 'Simpan perubahan' : 'Tambah ke troli';
  $('#editTitle').textContent = S.editing ? 'Ubah item troli' : 'Reka sampul anda';
}

async function addFiles(files) {
  const v = variant();
  const rej = [];
  for (const file of files) {
    if (goodPhotos().length >= v.maxFace) { rej.push(`${file.name}: had ${v.maxFace} gambar untuk pakej ini telah dicapai.`); continue; }
    const bad = checkFile(file);
    if (bad.length) { rej.push(`${file.name}: ${bad.map((b) => b.msg).join(' ')}`); continue; }
    let li;
    try { li = await loadImage(file); } catch { rej.push(`${file.name}: gambar rosak atau tidak dapat dibuka.`); continue; }
    const { items } = checkImage(li.img);
    if (items.some((m) => m.level === 'error')) { URL.revokeObjectURL(li.url); rej.push(`${file.name}: ${items.filter((m) => m.level === 'error').map((m) => m.msg).join(' ')}`); continue; }
    const p = { id: uid(), file, img: li.img, url: li.url, z: 1, x: 0, y: -0.05, items, level: items.length ? 'warn' : 'ok', ai: CFG.ai.photo ? 'pending' : 'off' };
    S.photos.push(p);
    if (CFG.ai.photo) aiCheck(p);
  }
  $('#rejects').innerHTML = rej.map((r) => `<li>${esc(r)}</li>`).join('');
  renderPhotos(); update();
}

async function aiCheck(p) {
  try {
    const r = await call('checkPhoto', { image: thumbBase64(p.img) });
    if (r) {
      for (const m of r.reasons || []) p.items.push({ level: r.verdict === 'ditolak' ? 'error' : 'warn', msg: m });
      if (r.verdict === 'ditolak') p.level = 'error';
      else if (r.verdict === 'amaran') p.level = 'warn';
    }
    p.ai = 'done';
  } catch (e) { p.ai = 'done'; p.items.push({ level: 'warn', msg: 'Semakan AI tidak dapat dibuat: ' + e.message }); }
  renderPhotos(); update();
}

function resetEditor() {
  S.photos = []; S.sel = 0; S.idx = 0; S.editing = null; S.two = false;
  $('#names').value = ''; $('#rejects').innerHTML = '';
  renderPicker();
}

function addToCart() {
  if (validate().length) return;
  const v = variant();
  const item = {
    id: S.editing || uid(), pk: S.pk, vi: S.vi, v, pkgName: pkg().name, qty: S.qty,
    color: S.color, two: S.two, color2: S.color2, n1: S.n1, seed: S.seed, idx: 0,
    photos: S.photos.slice(), names: namesList(), price: priceOf(v, S.qty),
  };
  const at = S.cart.findIndex((c) => c.id === item.id);
  if (at >= 0) S.cart[at] = item; else S.cart.push(item);
  resetEditor(); renderCart();
  location.hash = 'troli';
}

function editItem(id) {
  const it = S.cart.find((c) => c.id === id); if (!it) return;
  Object.assign(S, { pk: it.pk, vi: it.vi, qty: it.qty, color: it.color, two: it.two, color2: it.color2, n1: it.n1, seed: it.seed, photos: it.photos.slice(), editing: it.id, idx: 0, sel: 0 });
  $('#names').value = it.names.join('\n');
  renderPicker();
  location.hash = 'tempah';
}

// ---------------- troli & checkout ----------------
function colorName(design, i) { return swatches(design)[i]?.[0] || ''; }
function itemColors(it) {
  const d = it.v.design;
  return it.two ? [{ name: `${it.color + 1}. ${colorName(d, it.color)}`, count: it.n1 }, { name: `${it.color2 + 1}. ${colorName(d, it.color2)}`, count: it.qty - it.n1 }]
    : [{ name: `${it.color + 1}. ${colorName(d, it.color)}`, count: it.qty }];
}

function region() {
  const st = $('#state').value;
  return STATES.find(([n]) => n === st)?.[1] || '';
}
function totals() {
  const sub = S.cart.reduce((s, c) => s + c.price, 0);
  const reg = region();
  const post = S.cart.length && reg ? CFG.postage[reg] : 0;
  return { sub, post, all: sub + post, reg };
}

function renderCart() {
  $('#cartCount').textContent = S.cart.length;
  $('#cartEmpty').hidden = S.cart.length > 0;
  $('#checkout').hidden = S.cart.length === 0;
  $('#cartList').innerHTML = S.cart.map((it) => `
    <li class="ci">
      <canvas class="sampul" data-ci="${it.id}"></canvas>
      <div>
        <h3>Pakej ${esc(it.pk)} · ${esc(it.v.label)}</h3>
        <p>${it.qty} pcs · ${itemColors(it).map((c) => esc(c.name) + (it.two ? ' (' + c.count + ')' : '')).join(' + ')}</p>
        <p>${it.v.maxFace ? it.photos.length + ' gambar' : ''}${it.names.length ? (it.v.maxFace ? ' · ' : '') + it.names.length + ' nama' : ''}</p>
        <div class="acts"><button type="button" class="btn sm ghost" data-edit="${it.id}">Ubah</button><button type="button" class="btn sm ghost" data-del="${it.id}">Buang</button></div>
      </div>
      <div class="price">${rm(it.price)}</div>
    </li>`).join('');
  requestAnimationFrame(() => document.querySelectorAll('#cartList canvas').forEach((cv) => {
    const it = S.cart.find((c) => c.id === cv.dataset.ci); if (it) drawSampul(cv, previewSpec(it));
  }));
  renderTotals();
}

function payInfoHtml() {
  const s = CFG.settings;
  return s.bank_akaun
    ? `<p><b>${esc(s.bank_nama)}</b> · ${esc(s.bank_akaun)}</p><p>Nama: ${esc(s.bank_pemilik)}</p><p class="hint">Gunakan ID pesanan sebagai rujukan bayaran.</p>`
    : `<p>Butiran akaun bank akan dipaparkan selepas tempahan dihantar${s.whatsapp ? ' atau hubungi WhatsApp ' + esc(s.whatsapp) : ''}.</p>`;
}

function renderTotals() {
  const t = totals();
  $('#tSub').textContent = rm(t.sub);
  $('#tPost').textContent = t.reg ? rm(t.post) : 'pilih negeri';
  $('#tRegion').textContent = t.reg === 'sabahsarawak' ? '(Sabah & Sarawak)' : t.reg ? '(Semenanjung)' : '';
  $('#tAll').textContent = rm(t.all);
  $('#payInfo').innerHTML = payInfoHtml();
}

function busy(msg, pct) {
  $('#busy').hidden = msg == null;
  if (msg != null) { $('#busyMsg').textContent = msg; $('#busyBar').style.width = (pct || 0) + '%'; }
}

const readB64 = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(file); });

async function placeOrder(ev) {
  ev.preventDefault();
  const f = ev.target, fd = Object.fromEntries(new FormData(f));
  const errs = [];
  if (!fd.name?.trim()) errs.push('Isi nama.');
  const phone = (fd.phone || '').replace(/\D/g, '');
  if (phone.length < 9 || phone.length > 12) errs.push('No. telefon tidak sah.');
  if (fd.email && !/^\S+@\S+\.\S+$/.test(fd.email)) errs.push('E-mel tidak sah.');
  if (!fd.address?.trim()) errs.push('Isi alamat.');
  if (!/^\d{5}$/.test(fd.postcode || '')) errs.push('Poskod mestilah 5 digit.');
  if (!region()) errs.push('Pilih negeri.');
  if (!fd.consent) errs.push('Sila tanda pengesahan gambar.');
  if (pickedReceipt && pickedReceipt.size > 5 * 1024 * 1024) errs.push('Resit maksimum 5MB.');
  if (!ordersOpen()) errs.push('Tempahan telah ditutup.');
  $('#coErrs').innerHTML = errs.map((e) => `<li>${esc(e)}</li>`).join('');
  if (errs.length) return;

  const customer = { name: fd.name.trim(), phone, email: (fd.email || '').trim(), address: fd.address.trim(), postcode: fd.postcode, state: $('#state').value, note: (fd.note || '').trim() };
  store.set('sr_customer', { ...customer, note: '' });
  const items = S.cart.map((it) => ({
    code: it.v.code, pakej: `Pakej ${it.pk} · ${it.pkgName}`, variant: it.v.label, design: it.v.design, qty: it.qty,
    colors: itemColors(it), names: it.names, faces: it.photos.length,
    crops: it.photos.map((p) => ({ z: +p.z.toFixed(2), x: +p.x.toFixed(2), y: +p.y.toFixed(2) })),
  }));
  const t = totals();
  const totalPhotos = S.cart.reduce((s, c) => s + c.photos.length, 0);
  const steps = totalPhotos + 2 + (pickedReceipt ? 1 : 0);
  let done = 0;
  const tick = (m) => busy(m, (++done / steps) * 100);
  try {
    busy('Mencipta pesanan…', 2);
    const { orderId, uploadKey } = await call('createOrder', { customer, items, totals: { sub: t.sub, post: t.post, all: t.all, region: t.reg } });
    tick('Pesanan dicipta');
    for (let i = 0; i < S.cart.length; i++) {
      const it = S.cart[i];
      for (let j = 0; j < it.photos.length; j++) {
        busy(`Memuat naik gambar ${done} / ${totalPhotos}…`, (done / steps) * 100);
        let ok = false, lastErr;
        for (let attempt = 0; attempt < 2 && !ok; attempt++) {
          try { await call('uploadPhoto', { orderId, uploadKey, item: i, n: j, name: it.names[j] || '', data: printBase64(it.photos[j].img) }); ok = true; } catch (e) { lastErr = e; }
        }
        if (!ok) throw new Error(`Gagal memuat naik gambar (${lastErr?.message}). Pesanan ${orderId} telah dicipta; sila hubungi kami.`);
        tick();
      }
    }
    if (pickedReceipt) {
      busy('Memuat naik resit…', (done / steps) * 100);
      await call('uploadReceipt', { orderId, phone, mime: pickedReceipt.type, data: await readB64(pickedReceipt) });
      tick();
    }
    await call('finalizeOrder', { orderId, uploadKey });
    busy(null);
    store.set('sr_last', { orderId, phone });
    S.cart.forEach((c) => c.photos.forEach((p) => URL.revokeObjectURL(p.url)));
    S.cart = []; pickedReceipt = null; f.reset(); fillCustomer(); renderCart();
    $('#doneId').textContent = orderId;
    $('#donePay').innerHTML = `<div class="pay"><h3>Jumlah: ${rm(t.all)}</h3>${payInfoHtml()}</div>`;
    location.hash = 'siap';
  } catch (e) {
    busy(null);
    $('#coErrs').innerHTML = `<li>${esc(e.message)}</li>`;
  }
}

function fillCustomer() {
  const c = store.get('sr_customer', null); if (!c) return;
  const f = $('#checkout');
  for (const k of ['name', 'phone', 'email', 'address', 'postcode']) if (c[k]) f.elements[k].value = c[k];
  if (c.state) $('#state').value = c.state;
}

// ---------------- jejak ----------------
async function track(orderId, phone) {
  $('#trackErr').hidden = true; $('#trackOut').innerHTML = '<p>Menyemak…</p>';
  try {
    const o = await call('trackOrder', { orderId: orderId.trim().toUpperCase(), phone });
    store.set('sr_last', { orderId: o.id, phone });
    renderOrder(o, phone);
  } catch (e) {
    $('#trackOut').innerHTML = ''; $('#trackErr').textContent = e.message; $('#trackErr').hidden = false;
  }
}

function renderOrder(o, phone) {
  const cancelled = o.status === 'Dibatalkan';
  const cur = STATUS.indexOf(o.status);
  const when = (s) => { const h = (o.history || []).filter((x) => x.s === s).pop(); return h ? new Date(h.t).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' }) : ''; };
  const t = o.totals || {};
  const proofBlock = o.status === 'Draf untuk semakan' || o.proofImage ? `
    <div class="proof">
      <h3>Draf design untuk semakan</h3>
      ${o.proofImage ? `<img src="data:${esc(o.proofMime || 'image/jpeg')};base64,${o.proofImage}" alt="Draf design sampul">` : '<p class="hint">Draf akan dipaparkan di sini.</p>'}
      ${o.approval ? `<p><b>Maklum balas anda:</b> ${esc(o.approval)}</p>` : `
      <form id="approveForm" class="split">
        <label style="flex:1">Catatan (jika mahu ubah) <input name="note" maxlength="300"></label>
        <button class="btn" name="d" value="Lulus">Lulus draf</button>
        <button class="btn ghost" name="d" value="Minta ubah">Minta ubah</button>
      </form>`}
    </div>` : '';
  $('#trackOut').innerHTML = `
    <article class="order">
      <h2>${esc(o.id)}</h2>
      ${cancelled ? '<p class="err-msg">Pesanan ini telah dibatalkan.</p>' : `<ol class="timeline">${STATUS.map((s, i) => `<li class="${i < cur ? 'done' : i === cur ? 'now' : ''}">${esc(s)}<small>${esc(when(s))}</small></li>`).join('')}</ol>`}
      ${o.tracking ? `<p><b>No. tracking:</b> ${esc(o.tracking)}</p>` : ''}
      ${proofBlock}
      <dl class="kv">
        <dt>Nama</dt><dd>${esc(o.customer?.name)}</dd>
        <dt>Item</dt><dd>${(o.items || []).map((i) => `${esc(i.pakej)} (${esc(i.variant)}) × ${esc(i.qty)} pcs`).join('<br>')}</dd>
        <dt>Jumlah</dt><dd>${rm(t.all)}</dd>
        <dt>Resit</dt><dd>${o.receipt ? 'Diterima' : 'Belum dimuat naik'}</dd>
      </dl>
      ${!o.receipt && !cancelled ? `<div class="pay"><h3>Muat naik resit bayaran</h3>${payInfoHtml()}<input type="file" id="lateReceipt" accept="image/jpeg,image/png,application/pdf"><button class="btn sm" id="sendReceipt" type="button">Hantar resit</button></div>` : ''}
    </article>`;
  const af = $('#approveForm');
  if (af) af.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const decision = ev.submitter?.value || 'Lulus';
    const note = af.elements.note.value.trim();
    if (decision === 'Minta ubah' && !note) { af.elements.note.focus(); af.elements.note.placeholder = 'Nyatakan perubahan yang diminta'; return; }
    busy('Menghantar…', 50);
    try { await call('approveProof', { orderId: o.id, phone, decision, note }); busy(null); track(o.id, phone); } catch (e) { busy(null); alertBox(e.message); }
  });
  const sr = $('#sendReceipt');
  if (sr) sr.addEventListener('click', async () => {
    const file = $('#lateReceipt').files[0];
    if (!file) return alertBox('Pilih fail resit dahulu.');
    if (file.size > 5 * 1024 * 1024) return alertBox('Resit maksimum 5MB.');
    busy('Memuat naik resit…', 50);
    try { await call('uploadReceipt', { orderId: o.id, phone, mime: file.type, data: await readB64(file) }); busy(null); track(o.id, phone); } catch (e) { busy(null); alertBox(e.message); }
  });
}
function alertBox(msg) { $('#trackErr').textContent = msg; $('#trackErr').hidden = false; }

// ---------------- navigasi ----------------
const VIEWS = ['utama', 'tempah', 'troli', 'jejak', 'siap'];
function route() {
  let h = location.hash.slice(1) || 'utama';
  if (h === 'pakej') { h = 'utama'; }
  if (!VIEWS.includes(h)) h = 'utama';
  VIEWS.forEach((v) => { $('#v-' + v).hidden = v !== h; });
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === h));
  if (h === 'tempah') requestAnimationFrame(update);
  if (h === 'troli') renderCart();
  if (h === 'jejak') {
    const last = store.get('sr_last', null);
    const tf = $('#trackForm');
    if (last && !tf.elements.orderId.value) { tf.elements.orderId.value = last.orderId; tf.elements.phone.value = last.phone; }
  }
  if (location.hash === '#pakej') $('#pakej').scrollIntoView(); else window.scrollTo(0, 0);
}

// ---------------- events ----------------
function bind() {
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-pk],[data-vi],[data-qty],[data-c],[data-c2],[data-rm],[data-sel],[data-edit],[data-del],[data-start]');
    if (!t) return;
    const d = t.dataset;
    if (d.start) { resetEditor(); S.pk = d.start; S.vi = 0; renderPicker(); return; }
    if (t.closest('#pkgPick') && d.pk) { if (S.pk !== d.pk) { S.pk = d.pk; S.vi = 0; S.idx = 0; } renderPicker(); }
    else if (d.vi) { S.vi = +d.vi; renderPicker(); }
    else if (d.qty) { S.qty = +d.qty; renderPicker(); }
    else if (d.c) { S.color = +d.c; renderPicker(); }
    else if (d.c2) { S.color2 = +d.c2; renderPicker(); }
    else if (d.rm) { const [p] = S.photos.splice(+d.rm, 1); if (p) URL.revokeObjectURL(p.url); renderPhotos(); update(); }
    else if (d.sel) { S.sel = +d.sel; renderPhotos(); }
    else if (d.edit) editItem(d.edit);
    else if (d.del) { S.cart = S.cart.filter((c) => c.id !== d.del); renderCart(); }
  });
  $('#twoColor').addEventListener('change', (e) => { S.two = e.target.checked; renderPicker(); });
  $('#n1').addEventListener('input', (e) => { S.n1 = Math.max(1, Math.min(S.qty - 1, parseInt(e.target.value, 10) || 1)); $('#n2').textContent = S.qty - S.n1; update(); });
  $('#names').addEventListener('input', update);
  $('#file').addEventListener('change', (e) => { addFiles([...e.target.files]); e.target.value = ''; });
  const drop = $('#drop');
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); addFiles([...e.dataTransfer.files]); });
  $('#zoom').addEventListener('input', (e) => { const p = S.photos[S.sel]; if (p) { p.z = +e.target.value; update(); } });
  $('#pvPrev').addEventListener('click', () => { S.idx = (S.idx - 1 + S.qty) % S.qty; update(); });
  $('#pvNext').addEventListener('click', () => { S.idx = (S.idx + 1) % S.qty; update(); });
  // seret untuk alih muka
  const pv = $('#pv'); let drag = null;
  pv.addEventListener('pointerdown', (e) => {
    const v = variant();
    const sel = v.perSampul ? goodPhotos()[S.idx] : S.photos[S.sel];
    if (!sel) return;
    drag = { p: sel, start: toLogical(pv, e), x: sel.x, y: sel.y }; pv.setPointerCapture(e.pointerId);
  });
  pv.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const pt = toLogical(pv, e), k = variant().design === 'grid' || variant().design === 'cute' ? 30 : 90;
    drag.p.x = Math.max(-1.5, Math.min(1.5, drag.x + (pt.x - drag.start.x) / k));
    drag.p.y = Math.max(-1.5, Math.min(1.5, drag.y + (pt.y - drag.start.y) / k));
    drawSampul(pv, previewSpec());
  });
  pv.addEventListener('pointerup', () => { drag = null; });
  pv.addEventListener('pointercancel', () => { drag = null; });

  $('#addCart').addEventListener('click', addToCart);
  $('#state').innerHTML = '<option value="">Pilih negeri</option>' + STATES.map(([n]) => `<option>${esc(n)}</option>`).join('');
  $('#state').addEventListener('change', renderTotals);
  $('#receipt').addEventListener('change', (e) => { pickedReceipt = e.target.files[0] || null; });
  $('#checkout').addEventListener('submit', placeOrder);
  $('#copyId').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#doneId').textContent); $('#copyId').textContent = 'Disalin'; } catch { /* tiada akses */ } });
  $('#trackForm').addEventListener('submit', (e) => { e.preventDefault(); const f = e.target.elements; track(f.orderId.value, f.phone.value); });
  window.addEventListener('hashchange', route);
  window.addEventListener('beforeunload', (e) => { if (S.cart.length || S.photos.length) { e.preventDefault(); e.returnValue = ''; } });
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { renderHome(); update(); renderCart(); }, 200); });
}

// ---------------- mula ----------------
async function start() {
  $('#demoBar').hidden = !DEMO;
  bind();
  fillCustomer();
  renderHome(); renderPicker(); renderCart(); route();
  await loadConfig();
  if (!ordersOpen()) { $('#closedBar').hidden = false; $('#closedBar').textContent = 'Tempahan untuk musim ini telah ditutup. Terima kasih!'; }
  renderHome(); renderPicker(); renderCart();
  initChat({ CFG, cartSummary: () => S.cart.map((c) => `Pakej ${c.pk} ${c.v.label} ${c.qty}pcs ${rm(c.price)}`).join('; ') });
  // lukis semula selepas fon dimuat
  document.fonts?.ready.then(() => { renderHome(); update(); renderCart(); });
}
start();

