// Pelukis pratonton sampul (kanvas). Saiz logik 300 x 600 (nisbah sampul 1:2).
import { PALETTES, PATTERNS } from './data.js';

export const W = 300, H = 600;
const SCRIPT = '"Pacifico", cursive';
const HAND = '"Gochi Hand", cursive';
const BUBBLE = '"Chewy", "Fredoka", sans-serif';

function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function hexLum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
const onColor = (hex) => (hexLum(hex) > 0.6 ? '#2b2420' : '#ffffff');

// ---------- muka (sticker bulat) ----------
function placeholderFace(c, cx, cy, r) {
  c.fillStyle = '#f3d2b5'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  c.fillStyle = '#4a3428'; c.beginPath(); c.arc(cx, cy - r * 0.35, r * 0.82, Math.PI * 1.05, Math.PI * 1.95); c.fill();
  c.fillStyle = '#3a2a22';
  c.beginPath(); c.arc(cx - r * 0.33, cy + r * 0.05, r * 0.1, 0, 7); c.arc(cx + r * 0.33, cy + r * 0.05, r * 0.1, 0, 7); c.fill();
  c.strokeStyle = '#c4574a'; c.lineWidth = Math.max(1.5, r * 0.08); c.lineCap = 'round';
  c.beginPath(); c.arc(cx, cy + r * 0.25, r * 0.3, 0.2, Math.PI - 0.2); c.stroke();
  c.fillStyle = 'rgba(240,140,140,.45)';
  c.beginPath(); c.arc(cx - r * 0.55, cy + r * 0.3, r * 0.14, 0, 7); c.arc(cx + r * 0.55, cy + r * 0.3, r * 0.14, 0, 7); c.fill();
}

export function drawFace(c, f, cx, cy, r) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = r * 0.18; c.shadowOffsetY = r * 0.05;
  c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, r + Math.max(2.5, r * 0.09), 0, 7); c.fill();
  c.restore();
  c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip();
  if (f && f.img) {
    const s = Math.max((2 * r) / f.img.width, (2 * r) / f.img.height) * (f.z || 1);
    const dw = f.img.width * s, dh = f.img.height * s;
    c.drawImage(f.img, cx - dw / 2 + (f.x || 0) * r, cy - dh / 2 + (f.y || 0) * r, dw, dh);
  } else placeholderFace(c, cx, cy, r);
  c.restore();
}

// ---------- motif kecil untuk corak ----------
const M = {
  dot(c, s) { c.beginPath(); c.arc(0, 0, s * 0.3, 0, 7); c.fill(); },
  heart(c, s) { c.beginPath(); c.moveTo(0, s * 0.35); c.bezierCurveTo(-s * 0.6, -s * 0.05, -s * 0.3, -s * 0.55, 0, -s * 0.2); c.bezierCurveTo(s * 0.3, -s * 0.55, s * 0.6, -s * 0.05, 0, s * 0.35); c.fill(); },
  star(c, s) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? s * 0.18 : s * 0.42; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); },
  flower(c, s) { for (let i = 0; i < 5; i++) { const a = (i * 2 * Math.PI) / 5; c.beginPath(); c.arc(Math.cos(a) * s * 0.22, Math.sin(a) * s * 0.22, s * 0.17, 0, 7); c.fill(); } c.save(); c.fillStyle = '#f7d77a'; c.beginPath(); c.arc(0, 0, s * 0.12, 0, 7); c.fill(); c.restore(); },
  cloud(c, s) { c.beginPath(); c.arc(-s * 0.2, s * 0.05, s * 0.2, 0, 7); c.arc(s * 0.05, -s * 0.08, s * 0.26, 0, 7); c.arc(s * 0.28, s * 0.07, s * 0.18, 0, 7); c.fill(); },
  bear(c, s) { c.beginPath(); c.arc(-s * 0.28, -s * 0.28, s * 0.15, 0, 7); c.arc(s * 0.28, -s * 0.28, s * 0.15, 0, 7); c.arc(0, 0, s * 0.38, 0, 7); c.fill(); c.save(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(0, s * 0.12, s * 0.15, s * 0.11, 0, 0, 7); c.fill(); c.fillStyle = '#3a2a22'; c.beginPath(); c.arc(-s * 0.13, -s * 0.05, s * 0.04, 0, 7); c.arc(s * 0.13, -s * 0.05, s * 0.04, 0, 7); c.arc(0, s * 0.08, s * 0.04, 0, 7); c.fill(); c.restore(); },
  bunny(c, s) { c.beginPath(); c.ellipse(-s * 0.13, -s * 0.38, s * 0.08, s * 0.24, -0.15, 0, 7); c.ellipse(s * 0.13, -s * 0.38, s * 0.08, s * 0.24, 0.15, 0, 7); c.fill(); c.beginPath(); c.arc(0, s * 0.05, s * 0.3, 0, 7); c.fill(); c.save(); c.fillStyle = '#3a2a22'; c.beginPath(); c.arc(-s * 0.1, 0, s * 0.035, 0, 7); c.arc(s * 0.1, 0, s * 0.035, 0, 7); c.fill(); c.restore(); },
  bow(c, s) { c.beginPath(); c.moveTo(0, 0); c.lineTo(-s * 0.42, -s * 0.22); c.lineTo(-s * 0.42, s * 0.22); c.closePath(); c.moveTo(0, 0); c.lineTo(s * 0.42, -s * 0.22); c.lineTo(s * 0.42, s * 0.22); c.closePath(); c.fill(); c.beginPath(); c.arc(0, 0, s * 0.09, 0, 7); c.fill(); },
  berry(c, s) { c.beginPath(); c.moveTo(-s * 0.3, -s * 0.12); c.quadraticCurveTo(0, -s * 0.3, s * 0.3, -s * 0.12); c.quadraticCurveTo(s * 0.25, s * 0.3, 0, s * 0.4); c.quadraticCurveTo(-s * 0.25, s * 0.3, -s * 0.3, -s * 0.12); c.fill(); c.save(); c.fillStyle = '#5b9a4a'; c.beginPath(); c.ellipse(0, -s * 0.2, s * 0.22, s * 0.07, 0, 0, 7); c.fill(); c.fillStyle = '#ffe7a0'; for (const [x, y] of [[-0.1, 0], [0.1, 0.05], [0, 0.18]]) { c.beginPath(); c.arc(x * s, y * s, s * 0.025, 0, 7); c.fill(); } c.restore(); },
  sun(c, s) { c.beginPath(); c.arc(0, 0, s * 0.2, 0, 7); c.fill(); c.lineWidth = s * 0.06; c.strokeStyle = c.fillStyle; c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; c.beginPath(); c.moveTo(Math.cos(a) * s * 0.3, Math.sin(a) * s * 0.3); c.lineTo(Math.cos(a) * s * 0.42, Math.sin(a) * s * 0.42); c.stroke(); } },
  whale(c, s) { c.beginPath(); c.ellipse(0, 0, s * 0.38, s * 0.22, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(s * 0.32, 0); c.lineTo(s * 0.55, -s * 0.2); c.lineTo(s * 0.52, s * 0.12); c.closePath(); c.fill(); c.save(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-s * 0.2, -s * 0.04, s * 0.04, 0, 7); c.fill(); c.restore(); },
  cat(c, s) { c.beginPath(); c.moveTo(-s * 0.32, -s * 0.05); c.lineTo(-s * 0.26, -s * 0.42); c.lineTo(-s * 0.05, -s * 0.25); c.lineTo(s * 0.05, -s * 0.25); c.lineTo(s * 0.26, -s * 0.42); c.lineTo(s * 0.32, -s * 0.05); c.arc(0, 0, s * 0.32, 0, Math.PI); c.closePath(); c.fill(); c.save(); c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.arc(-s * 0.12, 0, s * 0.035, 0, 7); c.arc(s * 0.12, 0, s * 0.035, 0, 7); c.fill(); c.restore(); },
  leaf(c, s) { c.beginPath(); c.ellipse(0, 0, s * 0.14, s * 0.38, 0.6, 0, 7); c.fill(); },
  moon(c, s) { c.beginPath(); c.arc(0, 0, s * 0.3, 0.6, Math.PI * 2 - 0.6, false); c.arc(s * 0.14, 0, s * 0.24, Math.PI * 2 - 0.9, 0.9, true); c.closePath(); c.fill(); },
};

function drawPattern(c, idx, seed) {
  const [, bg, motifs, inks] = PATTERNS[idx] || PATTERNS[0];
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  const r = rng(seed * 7 + idx);
  let k = 0;
  for (let y = 18; y < H + 20; y += 46) {
    for (let x = ((y / 46) % 2 ? 30 : 8); x < W + 20; x += 50) {
      c.save();
      c.translate(x + (r() - 0.5) * 10, y + (r() - 0.5) * 10);
      c.rotate((r() - 0.5) * 0.8);
      c.fillStyle = inks[k % inks.length];
      M[motifs[k % motifs.length]](c, 26 + r() * 8);
      c.restore(); k++;
    }
  }
}

function centreLabel(c, cy, ink) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,.18)'; c.shadowBlur = 8;
  c.fillStyle = '#fffaf2';
  c.beginPath(); c.roundRect(52, cy - 50, 196, 100, 22); c.fill();
  c.restore();
  c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `30px ${SCRIPT}`; c.fillText('Selamat', W / 2, cy - 20);
  c.font = `26px ${SCRIPT}`; c.fillText('Hari Raya', W / 2, cy + 20);
}

function faceAt(faces, i) { return faces.length ? faces[i % faces.length] : null; }

// ---------- design ----------
function grid(c, o) {
  const col = PALETTES.grid[o.color]?.[1] || PALETTES.grid[0][1];
  c.fillStyle = col; c.fillRect(0, 0, W, H);
  const r = 30; let i = 0;
  for (let row = 0, y = 40; y < H; row++, y += 68) {
    for (let x = row % 2 ? 72 : 37; x < W + 10; x += 70) {
      if (y > H / 2 - 95 && y < H / 2 + 95 && x > 30 && x < 270) continue;
      drawFace(c, faceAt(o.faces, i++), x, y, r);
    }
  }
  centreLabel(c, H / 2, col);
}

function cute(c, o) {
  drawPattern(c, o.color, o.seed);
  const r = rng(o.seed);
  const spots = [];
  const n = Math.max(8, Math.min(14, o.faces.length * 2 || 9));
  let tries = 0;
  while (spots.length < n && tries++ < 600) {
    const rad = 26 + r() * 16, x = rad + 6 + r() * (W - 2 * rad - 12), y = rad + 6 + r() * (H - 2 * rad - 12);
    if (y > H / 2 - 70 - rad && y < H / 2 + 70 + rad && x > 40 - rad && x < 260 + rad) continue;
    if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < s.rad + rad + 8)) continue;
    spots.push({ x, y, rad });
  }
  spots.forEach((s, i) => drawFace(c, faceAt(o.faces, i), s.x, s.y, s.rad));
  centreLabel(c, H / 2, '#3f6b3a');
}

function ketupat(c, x, y, s) {
  c.save(); c.translate(x, y); c.rotate(Math.PI / 4);
  c.fillStyle = '#5c9a3c'; c.fillRect(-s / 2, -s / 2, s, s);
  c.strokeStyle = '#2f5e22'; c.lineWidth = 3;
  for (let k = -s / 2 + s / 4; k < s / 2; k += s / 4) {
    c.beginPath(); c.moveTo(k, -s / 2); c.lineTo(k, s / 2); c.stroke();
    c.beginPath(); c.moveTo(-s / 2, k); c.lineTo(s / 2, k); c.stroke();
  }
  c.fillStyle = '#a9d36f';
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if ((a + b) % 2 === 0) c.fillRect(-s / 2 + a * s / 4 + 2, -s / 2 + b * s / 4 + 2, s / 4 - 4, s / 4 - 4);
  c.restore();
  c.strokeStyle = '#2f5e22'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - s * 0.72); c.quadraticCurveTo(x + 14, y - s * 0.95, x + 6, y - s * 1.1); c.stroke();
}

function sparkle(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.fillStyle = col; c.beginPath();
  c.moveTo(0, -s); c.quadraticCurveTo(0, 0, s, 0); c.quadraticCurveTo(0, 0, 0, s); c.quadraticCurveTo(0, 0, -s, 0); c.quadraticCurveTo(0, 0, 0, -s); c.fill(); c.restore();
}

function daisy(c, x, y, ink) {
  c.save(); c.strokeStyle = ink; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x, y + 70); c.quadraticCurveTo(x - 6, y + 30, x, y + 8); c.stroke();
  for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5; c.beginPath(); c.ellipse(x + Math.cos(a) * 11, y + Math.sin(a) * 11, 8, 3.5, a, 0, 7); c.stroke(); }
  c.fillStyle = '#f2c84b'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.restore();
}

function doodle(c, o) {
  const col = PALETTES.doodle[o.color]?.[1] || PALETTES.doodle[0][1];
  const ink = onColor(col);
  c.fillStyle = col; c.fillRect(0, 0, W, H);
  c.fillStyle = ink; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.font = `52px ${HAND}`; c.fillText('Selamat', 22, 92);
  c.font = `58px ${HAND}`; c.fillText('Hari', 34, 150);
  c.font = `62px ${HAND}`; c.fillText('Raya', 26, 212);
  ketupat(c, 228, 300, 74);
  const r = rng(o.seed);
  for (let i = 0; i < 10; i++) sparkle(c, 20 + r() * 260, 30 + r() * 330, 4 + r() * 6, ink);
  daisy(c, 40, 400, ink);
  const fs = o.faces.slice(0, 2);
  if (fs.length <= 1) drawFace(c, fs[0], 168, 480, 92);
  else { drawFace(c, fs[0], 105, 490, 70); drawFace(c, fs[1], 215, 470, 70); }
}

function bubbleWord(c, word, x, y, size, cols, rot) {
  c.save(); c.font = `${size}px ${BUBBLE}`; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  let cx = x;
  [...word].forEach((ch, i) => {
    c.save(); c.translate(cx, y); c.rotate((rot?.[i] ?? 0));
    c.lineWidth = size * 0.16; c.strokeStyle = '#fff'; c.strokeText(ch, 0, 0);
    c.fillStyle = cols[i % cols.length]; c.fillText(ch, 0, 0);
    c.restore();
    cx += c.measureText(ch).width * 0.95;
  });
  c.restore();
}

function kuih(c, o) {
  const col = PALETTES.kuih[o.color]?.[1] || PALETTES.kuih[0][1];
  c.fillStyle = col; c.fillRect(0, 0, W, H);
  c.strokeStyle = hexLum(col) > 0.4 ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.18)'; c.lineWidth = 1;
  for (let x = 0; x < W; x += 20) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 0; y < H; y += 20) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  const cols = ['#f0a35e', '#e86a8f', '#68b8e6', '#8cc56b', '#f4d03f', '#b48be0'];
  const r = rng(o.seed); const rot = () => Array.from({ length: 6 }, () => (r() - 0.5) * 0.3);
  bubbleWord(c, 'YEAY', 30, 92, 72, cols, rot());
  bubbleWord(c, 'DUIT', 50, 166, 72, cols.slice(2).concat(cols), rot());
  bubbleWord(c, 'RAYA', 30, 240, 72, cols.slice(4).concat(cols), rot());
  sparkle(c, 250, 70, 12, '#fff'); sparkle(c, 262, 200, 8, '#fff');
  drawFace(c, o.faces[0], W / 2, 380, 100);
  const name = (o.name || 'NAMA').toUpperCase().slice(0, 10);
  const size = name.length > 7 ? 40 : 50;
  c.save(); c.font = `${size}px ${BUBBLE}`;
  const w = [...name].reduce((s, ch) => s + c.measureText(ch).width * 0.95, 0);
  c.restore();
  bubbleWord(c, name, (W - w) / 2, 548, size, cols, rot());
}

function cross(c, o) {
  const col = PALETTES.cross[o.color]?.[1] || PALETTES.cross[0][1];
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H);
  c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, 70); c.quadraticCurveTo(W / 2, 110, 0, 70); c.closePath(); c.fill();
  c.fillStyle = onColor(col); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `20px ${SCRIPT}`; c.fillText('Hari Raya', W / 2, 42);
  const name = (o.name || 'NAMA').toLowerCase().replace(/[^a-z]/g, '').slice(0, 9) || 'nama';
  const r = rng(o.seed + name.length * 13);
  const cols = 7, rows = 12, cell = 40, x0 = (W - cols * cell) / 2 + cell / 2, y0 = 130;
  const nameRow = 5 + Math.floor(r() * 2), start = Math.floor(r() * Math.max(1, cols - Math.min(name.length, cols) + 1));
  const alpha = 'abcdefghijklmnopqrstuvwxyz';
  const tints = [col, '#ffffff'];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const inName = y === nameRow && x >= start && x - start < Math.min(name.length, cols);
    const ch = inName ? name[x - start] : alpha[Math.floor(r() * 26)];
    const px = x0 + x * cell, py = y0 + y * cell;
    c.fillStyle = inName ? col : (r() > 0.6 ? tints[0] + '55' : '#f4f1ee');
    c.beginPath(); c.arc(px, py, cell * 0.44, 0, 7); c.fill();
    if (inName) { c.lineWidth = 2.5; c.strokeStyle = '#2b2420'; c.stroke(); }
    c.fillStyle = inName ? onColor(col) : '#5b524c';
    c.font = `${inName ? 26 : 22}px ${BUBBLE}`; c.fillText(ch, px, py + 1);
  }
  if (name.length > cols) { c.fillStyle = '#2b2420'; c.font = `14px "Nunito", sans-serif`; c.fillText('Nama panjang: susunan akan dilaraskan', W / 2, H - 14); }
}

const DESIGNS = { grid, cute, doodle, kuih, cross };

/**
 * Lukis satu sampul. o = { design, color, faces:[{img,z,x,y}], name, seed, watermark }
 */
export function drawSampul(canvas, o) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cw = canvas.clientWidth || W;
  const scale = (cw / W) * dpr;
  const bw = Math.round(W * scale), bh = Math.round(H * scale);
  if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
  const c = canvas.getContext('2d');
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.clearRect(0, 0, W, H);
  c.save(); c.beginPath(); c.roundRect(0, 0, W, H, 10); c.clip();
  (DESIGNS[o.design] || grid)(c, { faces: [], seed: 1, color: 0, ...o });
  if (o.watermark !== false) {
    c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 5);
    c.fillStyle = 'rgba(255,255,255,.28)'; c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 1;
    c.font = `600 26px "Fredoka", sans-serif`; c.textAlign = 'center';
    for (let k = -3; k <= 3; k++) { c.fillText('PRATONTON', 0, k * 110); c.strokeText('PRATONTON', 0, k * 110); }
    c.restore();
  }
  c.restore();
}

/** Tukar titik pada kanvas (px skrin) kepada unit logik. */
export function toLogical(canvas, ev) {
  const b = canvas.getBoundingClientRect();
  return { x: ((ev.clientX - b.left) / b.width) * W, y: ((ev.clientY - b.top) / b.height) * H };
}
