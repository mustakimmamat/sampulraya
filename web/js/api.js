// Sambungan ke Google Apps Script. Tanpa URL, berjalan dalam mod demo (localStorage).
import { APPS_SCRIPT_URL } from './config.js';

export const DEMO = !APPS_SCRIPT_URL;

export async function call(action, payload = {}) {
  if (DEMO) return demo(action, payload);
  // text/plain mengelakkan CORS preflight yang tidak disokong Apps Script
  const res = await fetch(APPS_SCRIPT_URL, { method: 'POST', body: JSON.stringify({ action, ...payload }) });
  if (!res.ok) throw new Error('Pelayan tidak dapat dihubungi (' + res.status + ').');
  const out = await res.json();
  if (!out.ok) throw new Error(out.error || 'Ralat tidak diketahui.');
  return out.data;
}

// ---------------- mod demo ----------------
const KEY = 'sr_demo_orders';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const save = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* storan penuh */ } };
const normPhone = (p) => String(p || '').replace(/\D/g, '').replace(/^6?0/, '0');

function newId() {
  const d = new Date();
  const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  return 'SR-' + ymd + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
}

function adm(p) { if (p.token !== 'demo') throw new Error('SESI_TAMAT'); }
function row(o) {
  const c = o.customer || {}, t = o.totals || {};
  return { id: o.id, created: o.created, status: o.status, name: c.name, phone: c.phone, email: c.email, address: c.address,
    postcode: c.postcode, state: c.state, summary: '', sub: t.sub, post: t.post, total: t.all, receipt: o.receipt ? 'https://drive.google.com/demo-resit' : '',
    folder: 'https://drive.google.com/demo-folder', proof: o.proof || '', approval: o.approval || '', tracking: o.tracking || '',
    custNote: c.note || '', note: o.note || '', complete: true, items: o.items || [], history: o.history || [] };
}

async function demo(action, p) {
  await new Promise((r) => setTimeout(r, 250));
  const db = load();
  switch (action) {
    case 'getConfig': return null; // guna data lalai
    case 'createOrder': {
      const id = newId();
      db[id] = { id, created: new Date().toISOString(), status: 'Baru', history: [{ s: 'Baru', t: new Date().toISOString() }],
        customer: p.customer, items: p.items, totals: p.totals, receipt: false, proof: '', approval: '', tracking: '' };
      save(db);
      return { orderId: id, uploadKey: 'demo' };
    }
    case 'uploadPhoto': case 'finalizeOrder': return { ok: true };
    case 'uploadReceipt': {
      const o = db[p.orderId]; if (!o) throw new Error('Pesanan tidak dijumpai.');
      o.receipt = true; save(db); return { ok: true };
    }
    case 'trackOrder': {
      const o = db[String(p.orderId || '').trim().toUpperCase()];
      if (!o || normPhone(o.customer.phone) !== normPhone(p.phone)) throw new Error('Pesanan tidak dijumpai. Semak ID pesanan & no. telefon.');
      return { ...o, receipt: !!o.receipt, proofImage: o.proofData || null, proofMime: o.proofMime || null };
    }
    case 'approveProof': {
      const o = db[p.orderId]; if (!o) throw new Error('Pesanan tidak dijumpai.');
      o.approval = p.decision + (p.note ? ': ' + p.note : ''); save(db); return { ok: true };
    }
    case 'chat': case 'checkPhoto': return null;
    case 'adminLogin':
      if (p.password !== 'demo1234') throw new Error('Kata laluan salah. (Demo: demo1234)');
      return { token: 'demo' };
    case 'adminList': adm(p); return { orders: Object.values(db).map(row) };
    case 'adminUpdate': {
      adm(p); const o = db[p.id]; if (!o) throw new Error('Pesanan tidak dijumpai.');
      if (p.tracking != null) o.tracking = p.tracking;
      if (p.note != null) o.note = p.note;
      if (p.clearApproval) o.approval = '';
      if (p.status && p.status !== o.status) { o.status = p.status; o.history.push({ s: p.status, t: new Date().toISOString() }); }
      save(db); return { order: row(o) };
    }
    case 'adminUploadProof': {
      adm(p); const o = db[p.id]; if (!o) throw new Error('Pesanan tidak dijumpai.');
      o.proofData = p.data; o.proofMime = p.mime; o.proof = 'https://drive.google.com/demo'; o.approval = '';
      if (o.status !== 'Draf untuk semakan') { o.status = 'Draf untuk semakan'; o.history.push({ s: o.status, t: new Date().toISOString() }); }
      save(db); return { order: row(o) };
    }
    case 'adminProofImage': { adm(p); const o = db[p.id]; return o?.proofData ? { mime: o.proofMime, data: o.proofData } : null; }
    default: throw new Error('Tindakan tidak dikenali.');
  }
}
