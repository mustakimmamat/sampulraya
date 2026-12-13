// Chatbot: guna Claude melalui Apps Script; jika tiada backend, jawab dari FAQ terbina.
import { call, DEMO } from './api.js';

const $ = (s) => document.querySelector(s);
const rm = (n) => 'RM' + n;
const CHIPS = ['Senarai harga pakej', 'Berapa lama siap?', 'Format gambar', 'Postage ke Sabah', 'Boleh 2 warna?', 'Semak status pesanan'];

let history = [];
let ctx;

function add(role, text) {
  const d = document.createElement('div');
  d.className = 'msg ' + (role === 'user' ? 'me' : 'bot');
  d.textContent = text;
  $('#chatLog').append(d);
  $('#chatLog').scrollTop = 1e9;
  return d;
}

function priceText() {
  return ctx.CFG.packages.map((p) => `Pakej ${p.id} (${p.name}): ` + p.variants.map((v) => `${p.variants.length > 1 ? v.label + ' ' : ''}15pcs ${rm(v.p15)}${v.p40 ? ', 40pcs ' + rm(v.p40) : ''}`).join(' | ')).join('\n');
}

function offline(q) {
  const t = q.toLowerCase();
  const s = ctx.CFG.settings, post = ctx.CFG.postage;
  const faq = (k) => ctx.CFG.faq.find(([qq]) => qq.toLowerCase().includes(k))?.[1];
  if (/harga|pakej|price|berapa ringgit|rm\b|mahal|murah/.test(t)) return 'Senarai harga (tidak termasuk postage):\n' + priceText();
  if (/post|pos|sabah|sarawak|hantar ke|shipping|penghantaran/.test(t)) return `Postage: Semenanjung ${rm(post.semenanjung)}, Sabah & Sarawak ${rm(post.sabahsarawak)}.`;
  if (/lama|siap|bila|tempoh|minggu|hari/.test(t)) return faq('lama') || `Siap dalam ${s.tempoh_siap}.`;
  if (/gambar|foto|photo|muka|pic/.test(t)) return faq('gambar');
  if (/warna|corak|colou?r/.test(t)) return faq('warna');
  if (/min|minimum|berapa pcs|kuantiti/.test(t)) return faq('minimum');
  if (/status|pesanan|order|jejak|track/.test(t)) return 'Anda boleh semak status di halaman "Jejak pesanan" menggunakan ID pesanan dan no. telefon.';
  if (/bayar|bank|akaun|duitnow|payment/.test(t)) return s.bank_akaun ? `Bayaran ke ${s.bank_nama} ${s.bank_akaun} (${s.bank_pemilik}). Upload resit semasa checkout atau di Jejak pesanan.` : 'Butiran bayaran dipaparkan semasa checkout. Resit boleh dimuat naik di laman ini.';
  if (/cara|macam mana|how/.test(t)) return faq('cara');
  return 'Maaf, saya belum pasti jawapannya.' + (s.whatsapp ? ` Sila hubungi kami di WhatsApp ${s.whatsapp}.` : ' Cuba tanya tentang harga, postage, tempoh siap atau format gambar.');
}

async function send(text) {
  text = text.trim(); if (!text) return;
  add('user', text);
  history.push({ role: 'user', content: text });
  const typing = add('bot', 'Sedang menaip…'); typing.classList.add('typing');
  let reply = null;
  if (!DEMO && ctx.CFG.ai.chat) {
    try {
      const r = await call('chat', { messages: history.slice(-12), cart: ctx.cartSummary() });
      reply = r?.reply || null;
    } catch (e) { console.warn('chat:', e.message); }
  }
  if (!reply) reply = offline(text);
  typing.remove();
  add('bot', reply);
  history.push({ role: 'assistant', content: reply });
}

export function initChat(c) {
  ctx = c;
  $('#chatChips').innerHTML = '';
  for (const q of CHIPS) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = q;
    b.addEventListener('click', () => send(q));
    $('#chatChips').append(b);
  }
  $('#chatBtn').addEventListener('click', () => {
    $('#chat').hidden = false; $('#chatBtn').hidden = true;
    if (!$('#chatLog').children.length) add('bot', 'Salam! Saya pembantu Sampul Raya. Tanya apa sahaja tentang pakej, harga, gambar atau pesanan anda.');
    $('#chatIn').focus();
  });
  $('#chatClose').addEventListener('click', () => { $('#chat').hidden = true; $('#chatBtn').hidden = false; });
  $('#chatForm').addEventListener('submit', (e) => { e.preventDefault(); const v = $('#chatIn').value; $('#chatIn').value = ''; send(v); });
}
