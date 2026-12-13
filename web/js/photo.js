// Semakan gambar di browser + penyediaan untuk upload.
// Ditolak terus: format salah, fail terlalu besar, resolusi terlalu kecil.
// Amaran: kabur, gelap, warna terlalu oren/kuning (ikut syarat "Format Gambar").

export const RULES = {
  types: ['image/jpeg', 'image/png', 'image/webp'],
  maxBytes: 10 * 1024 * 1024,
  minSide: 600,
  uploadMaxSide: 2500,
};

export function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url, w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Gambar tidak dapat dibuka.')); };
    img.src = url;
  });
}

function sample(img, size) {
  const s = Math.min(1, size / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * s)), h = Math.max(1, Math.round(img.naturalHeight * s));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0, w, h);
  return { data: c.getImageData(0, 0, w, h).data, w, h };
}

/** Semakan pantas di browser. Pulangkan { ok, items:[{level,msg}] } */
export function checkFile(file) {
  const items = [];
  const name = (file.name || '').toLowerCase();
  if (!RULES.types.includes(file.type) || /\.(heic|heif)$/.test(name)) {
    items.push({ level: 'error', msg: 'Format tidak diterima. Guna JPG, PNG atau WEBP (gambar HEIC iPhone: tukar ke JPG atau screenshot dahulu).' });
  }
  if (file.size > RULES.maxBytes) items.push({ level: 'error', msg: 'Saiz fail melebihi 10MB.' });
  return items;
}

export function checkImage(img) {
  const items = [];
  const w = img.naturalWidth, h = img.naturalHeight;
  if (Math.min(w, h) < RULES.minSide) items.push({ level: 'error', msg: `Resolusi terlalu kecil (${w}×${h}). Minimum ${RULES.minSide}px supaya cetakan tidak pecah.` });

  const { data, w: sw, h: sh } = sample(img, 256);
  let r = 0, g = 0, b = 0, n = sw * sh;
  const grey = new Float32Array(n);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    r += data[i]; g += data[i + 1]; b += data[i + 2];
    grey[p] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }
  r /= n; g /= n; b /= n;
  const bright = 0.299 * r + 0.587 * g + 0.114 * b;
  // Ketajaman: varians Laplacian
  let sum = 0, sum2 = 0, cnt = 0;
  for (let y = 1; y < sh - 1; y++) for (let x = 1; x < sw - 1; x++) {
    const p = y * sw + x;
    const L = grey[p - 1] + grey[p + 1] + grey[p - sw] + grey[p + sw] - 4 * grey[p];
    sum += L; sum2 += L * L; cnt++;
  }
  const sharp = cnt ? sum2 / cnt - (sum / cnt) ** 2 : 0;

  if (bright < 55) items.push({ level: 'warn', msg: 'Gambar agak gelap. Ambil di tempat terang supaya muka jelas.' });
  if (sharp < 45) items.push({ level: 'warn', msg: 'Gambar mungkin kabur. Pilih gambar yang lebih tajam & diambil dekat.' });
  if (r - b > 45 && g - b > 22) items.push({ level: 'warn', msg: 'Warna gambar kelihatan oren/kekuningan. Gunakan gambar warna neutral (tanpa filter).' });
  return { items, stats: { bright: Math.round(bright), sharp: Math.round(sharp) } };
}

function toBase64(img, maxSide, quality) {
  const s = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const cv = document.createElement('canvas');
  cv.width = Math.round(img.naturalWidth * s); cv.height = Math.round(img.naturalHeight * s);
  const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
  c.drawImage(img, 0, 0, cv.width, cv.height);
  return cv.toDataURL('image/jpeg', quality).split(',')[1];
}

/** Gambar untuk dicetak (maks 2500px, JPEG berkualiti tinggi). */
export const printBase64 = (img) => toBase64(img, RULES.uploadMaxSide, 0.92);
/** Gambar kecil untuk semakan AI. */
export const thumbBase64 = (img) => toBase64(img, 640, 0.8);
