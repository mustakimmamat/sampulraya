// Data lalai (sama seperti Price List 2026). Laman web akan menimpa harga, postage,
// tetapan dan FAQ dengan data dari Google Sheet jika APPS_SCRIPT_URL diisi.

export const PACKAGES = [
  { id: 'A', name: 'Grid Raya', blurb: '1 muka diulang dalam grid', twoColor: true, variants: [
    { code: 'A', label: 'Grid Raya', design: 'grid', p15: 29, p40: 76, minFace: 1, maxFace: 1, names: 'none' } ] },
  { id: 'B', name: 'Cute Random', blurb: '1 muka, corak comel pilihan', twoColor: true, variants: [
    { code: 'B', label: 'Cute Random', design: 'cute', p15: 34, p40: 88, minFace: 1, maxFace: 1, names: 'none' } ] },
  { id: 'C', name: 'Doodle Raya', blurb: 'Maksimum 2 muka, doodle ketupat', twoColor: true, variants: [
    { code: 'C', label: 'Doodle Raya', design: 'doodle', p15: 27, p40: 70, minFace: 1, maxFace: 2, names: 'none' } ] },
  { id: 'D', name: 'Mix Face', blurb: 'Sehingga 10 muka dalam 1 design', twoColor: true, variants: [
    { code: 'D-GRID', label: 'Grid Raya', design: 'grid', p15: 37, p40: 96, minFace: 1, maxFace: 10, names: 'none' },
    { code: 'D-CUTE', label: 'Cute Random', design: 'cute', p15: 40, p40: 104, minFace: 1, maxFace: 10, names: 'none' } ] },
  { id: 'E', name: 'Crossword Names', blurb: 'Nama tersembunyi dalam huruf', twoColor: true, variants: [
    { code: 'E1', label: '1 nama sahaja', design: 'cross', p15: 27, p40: 70, minFace: 0, maxFace: 0, names: 'one' },
    { code: 'E2', label: '1 sampul 1 nama', design: 'cross', p15: 37, p40: 96, minFace: 0, maxFace: 0, names: 'per' } ] },
  { id: 'F', name: 'Special Edition', blurb: '1 muka 1 sampul (15 muka berbeza)', twoColor: false, variants: [
    { code: 'F-GRID', label: 'Grid Raya', design: 'grid', p15: 40, p40: null, minFace: 15, maxFace: 15, names: 'none', perSampul: true },
    { code: 'F-CUTE', label: 'Cute Random', design: 'cute', p15: 45, p40: null, minFace: 15, maxFace: 15, names: 'none', perSampul: true },
    { code: 'F-DOODLE', label: 'Doodle Raya', design: 'doodle', p15: 38, p40: null, minFace: 15, maxFace: 15, names: 'none', perSampul: true },
    { code: 'F-KUIH', label: 'Kuih Raya', design: 'kuih', p15: 42, p40: null, minFace: 15, maxFace: 15, names: 'per', perSampul: true } ] },
];

export const POSTAGE = { semenanjung: 7, sabahsarawak: 14 };

export const STATES = [
  ['Johor', 'semenanjung'], ['Kedah', 'semenanjung'], ['Kelantan', 'semenanjung'], ['Melaka', 'semenanjung'],
  ['Negeri Sembilan', 'semenanjung'], ['Pahang', 'semenanjung'], ['Perak', 'semenanjung'], ['Perlis', 'semenanjung'],
  ['Pulau Pinang', 'semenanjung'], ['Selangor', 'semenanjung'], ['Terengganu', 'semenanjung'],
  ['W.P. Kuala Lumpur', 'semenanjung'], ['W.P. Putrajaya', 'semenanjung'],
  ['Sabah', 'sabahsarawak'], ['Sarawak', 'sabahsarawak'], ['W.P. Labuan', 'sabahsarawak'],
];

// Warna & corak (nombor ikut katalog "List Design Sampul Raya 2026")
export const PALETTES = {
  grid: [
    ['Merah bata', '#a8473a'], ['Hijau', '#587a55'], ['Kuning', '#f2d24f'], ['Biru', '#77afc4'],
    ['Ungu', '#5b2a78'], ['Pink', '#f4b4b4'], ['Hitam', '#141414'], ['Coklat', '#8f7563'] ],
  doodle: [
    ['Kelabu', '#7d7d7d'], ['Merah bata', '#a8473a'], ['Hijau sage', '#5f7d5a'], ['Oren', '#d8692a'],
    ['Kuning', '#efcb4a'], ['Biru', '#6aa9c0'], ['Biru gelap', '#3f5574'], ['Ungu', '#5b2a78'],
    ['Hijau kelabu', '#6d8a72'], ['Pink', '#f2a7b0'], ['Hitam', '#151515'], ['Coklat', '#8a6f5c'] ],
  kuih: [
    ['Krim', '#d9b9a3'], ['Pink', '#f29cbc'], ['Biru', '#56a7c4'], ['Hijau', '#3f7a45'], ['Biru muda', '#a7d3ea'],
    ['Hitam', '#151515'], ['Kelabu', '#c9c9c9'], ['Ungu', '#9b7bc4'], ['Merah', '#c23b2b'], ['Kuning', '#f5d84a'] ],
  cross: [
    ['Biru', '#0a7fc2'], ['Oren', '#f3b14f'], ['Hijau muda', '#a7d77e'], ['Peach', '#f2b9a6'],
    ['Hijau', '#6b9a12'], ['Pink', '#f4a6c0'], ['Ungu', '#c4a2d8'] ],
};

// 24 corak Cute Random (pratonton dilukis semula; hasil cetak ikut katalog sebenar)
export const PATTERNS = [
  ['Bulan & bintang', '#f5f3f0', ['moon', 'star'], ['#cfc6bd']],
  ['Awan kelabu', '#f3f3f3', ['cloud'], ['#a3a3a3']],
  ['Beruang krim', '#fbf3e4', ['bear'], ['#e3c398']],
  ['Mainan ceria', '#ffffff', ['star', 'heart', 'dot'], ['#f28b82', '#7cc6e8', '#f7cd5d']],
  ['Awan & bintang', '#fbf8f4', ['cloud', 'star'], ['#c7b8a6']],
  ['Paus biru', '#f3f8fb', ['whale'], ['#8db6cf']],
  ['Bunga merah jambu', '#ffffff', ['flower'], ['#f2a7b5']],
  ['Beruang coklat', '#fff7ee', ['bear'], ['#b98a5e']],
  ['Daun hijau', '#fdfbf1', ['leaf'], ['#a9d08e']],
  ['Titik kuning', '#fdf6dc', ['dot'], ['#f2c84b']],
  ['Bintang pastel', '#fbf4f2', ['star'], ['#e7b9b1']],
  ['Tropika', '#ffffff', ['leaf', 'whale'], ['#5f8f6a', '#e0a33c']],
  ['Arnab & lobak', '#d9a66b', ['bunny'], ['#ffffff']],
  ['Kucing biru', '#a9bde3', ['cat'], ['#eef3fb']],
  ['Reben merah', '#ffffff', ['bow'], ['#e58a9a']],
  ['Strawberi', '#fbf7f2', ['berry'], ['#d84b4b']],
  ['Matahari', '#fbf5ee', ['sun'], ['#d9a46a']],
  ['Arnab pastel', '#fffbe9', ['bunny'], ['#f3c9d2']],
  ['Beruang oren', '#fbf3ea', ['bear'], ['#d98f5a']],
  ['Laut ceria', '#ffffff', ['whale', 'dot', 'star'], ['#5aa9d6', '#f28b82', '#8fd18f']],
  ['Beruang bulat', '#ffffff', ['bear'], ['#f6c7c7', '#c8dcf2', '#f5e2a8']],
  ['Paus kelabu', '#f7f9fa', ['whale'], ['#6f8796']],
  ['Arnab halus', '#fdf8f6', ['bunny'], ['#eccbc2']],
  ['Kucing comel', '#ffffff', ['cat'], ['#6b6b6b']],
];

export function swatches(design) {
  if (design === 'cute') return PATTERNS.map(([n, bg, , ink]) => [n, bg, ink[0]]);
  return PALETTES[design];
}

export const STATUS = ['Baru', 'Bayaran disahkan', 'Sedang direka', 'Draf untuk semakan', 'Dicetak', 'Dihantar'];

export const SETTINGS = {
  tempoh_siap: '2–3 minggu',
  tarikh_raya: '2027-03-10',
  tarikh_tutup: '',
  bank_nama: '',
  bank_akaun: '',
  bank_pemilik: '',
  whatsapp: '',
  tempahan_dibuka: 'YA',
};

export const FAQ = [
  ['Berapa lama siap?', 'Proses siap mengambil masa 2–3 minggu selepas bayaran disahkan. Setiap progres akan dikemas kini di halaman Jejak Pesanan.'],
  ['Minimum order?', 'Minimum 15 pcs untuk semua pakej. Pilihan kuantiti ialah 15 pcs atau 40 pcs (Pakej F: 15 pcs sahaja).'],
  ['Boleh pilih 2 warna?', 'Boleh untuk Pakej A–E: maksimum 2 warna (atau 2 corak) dalam 1 order, contohnya 15 pcs = 8 biru + 7 pink. Pakej F hanya 1 design / warna.'],
  ['Postage berapa?', 'Semenanjung RM7, Sabah & Sarawak RM14. Harga pakej tidak termasuk postage.'],
  ['Gambar macam mana yang sesuai?', 'Gambar muka penuh (full face), diambil dekat & tidak pecah/kabur, dan warna neutral (tiada filter oren atau kuning). Format JPG/PNG.'],
  ['Cara order?', 'Pilih pakej → muat naik gambar → buat bayaran → progres 2–3 minggu → setiap progres akan dikemas kini.'],
];
