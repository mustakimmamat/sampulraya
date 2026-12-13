# Sampul Raya Custom: platform tempahan

Laman web untuk menjual sampul raya custom (Miracle_aart). Google Sheet digunakan sebagai pangkalan data, Google Drive menyimpan gambar, dan Claude menjadi chatbot serta penyemak gambar.

## Ciri-ciri

| Ciri | Keterangan |
|---|---|
| Sistem tempahan | Pilih pakej A–F, kuantiti 15/40, warna atau corak (boleh 2 warna untuk A–E), masukkan ke troli, kemudian checkout. Postage dikira ikut negeri. |
| Upload gambar yang dibenarkan sahaja | **Ditolak terus:** format selain JPG/PNG/WEBP (termasuk HEIC), saiz lebih 10MB, atau resolusi di bawah 600px. **Amaran:** gambar kabur, gelap atau terlalu oren/kuning. **Semakan AI:** muka penuh, kandungan sesuai. Bilangan gambar dihadkan ikut pakej. |
| Editor sampul | Pratonton langsung untuk Grid Raya, Cute Random (24 corak), Doodle Raya, Kuih Raya dan Crossword Names. Muka boleh diseret dan di-zoom, dan setiap sampul boleh dilihat satu per satu (1/15…). Pratonton ada watermark. |
| Chatbot AI | Menjawab soalan harga, pakej, postage, tempoh siap dan format gambar, serta menyemak status pesanan (perlu ID + no. telefon). Pengetahuannya diambil dari tab Harga, Tetapan dan FAQ. |
| Jejak pesanan | Garis masa status, upload resit kemudian, lulus atau minta ubah draf design, no. tracking. |
| Kiraan detik Raya | Hari lagi ke Raya dan tarikh tempahan disyorkan (atau tarikh tutup dari Sheet). |
| Notifikasi e-mel | Kepada pemilik apabila ada pesanan, resit atau maklum balas draf. Kepada pelanggan setiap kali status bertukar. |
| Urus dari Sheet | Harga, postage, tarikh tutup, akaun bank dan FAQ boleh diubah tanpa menyentuh kod. |

## Struktur

```
web/            Laman web statik (HTML + JS, tiada build)
  js/config.js  ← tampal URL Apps Script di sini
  js/data.js    Harga & design lalai (salinan Price List 2026)
  js/render.js  Pelukis pratonton sampul
  js/photo.js   Semakan gambar di browser
  js/app.js     Tempahan, troli, checkout, jejak
  js/chat.js    Chatbot
apps-script/    Backend Google Apps Script (Code.gs + appsscript.json)
```

## Cara pasang

### 1. Sediakan Google Sheet & Apps Script
1. Cipta Google Sheet baharu, contohnya "Sampul Raya 2027".
2. Buka **Extensions → Apps Script**. Padam kod asal dan tampal isi `apps-script/Code.gs`.
3. Di **Project Settings**, tanda *Show "appsscript.json"*, kemudian tampal isi `apps-script/appsscript.json`.
4. Simpan, muat semula Sheet, kemudian pilih menu **Sampul Raya → 1. Sediakan Sheet**. Benarkan akses yang diminta. Tab Pesanan, Item, Harga, Tetapan dan FAQ akan dicipta, berserta folder Drive untuk gambar.
5. Isi tab **Tetapan**: `bank_nama`, `bank_akaun`, `bank_pemilik`, `whatsapp`, `url_laman`, dan `tarikh_tutup` jika perlu.

### 2. Kunci Claude API (untuk chatbot & semakan gambar)
1. Dapatkan kunci API di https://console.anthropic.com (Settings → API Keys).
2. Dalam Apps Script: **Project Settings → Script Properties → Add**, dengan nama `CLAUDE_API_KEY` dan nilai kunci tersebut.
3. Model lalai ialah `claude-opus-5-5`. Untuk menjimatkan kos, tambah property `CLAUDE_MODEL` = `claude-haiku-5-5`.
4. Uji melalui menu **Sampul Raya → Uji sambungan Claude API**.

Tanpa kunci ini, laman masih berfungsi: chatbot menjawab dari FAQ dan semakan AI dilangkau.

### 3. Deploy backend
**Deploy → New deployment → Web app**, dengan *Execute as: Me* dan *Who has access: Anyone*. Salin URL yang berakhir dengan `/exec`.

> Setiap kali `Code.gs` diubah, buat **Deploy → Manage deployments → Edit → New version**. URL tidak berubah.

### 4. Sambungkan laman web
1. Tampal URL tadi ke `web/js/config.js` dalam `APPS_SCRIPT_URL`.
2. Di GitHub: **Settings → Pages → Source: GitHub Actions**.
3. Push ke branch `main`. Laman akan terbit di `https://<username>.github.io/sampulraya/`.
4. Masukkan URL laman tersebut ke `url_laman` dalam tab Tetapan.

### Uji di komputer sendiri
```bash
cd web && python3 -m http.server 8000
```
Buka http://localhost:8000. Jika `APPS_SCRIPT_URL` kosong, laman berjalan dalam **mod demo**: pesanan disimpan dalam browser sahaja.

## Urusan harian (pemilik kedai)

1. **Pesanan baharu**: anda menerima e-mel. Gambar ada dalam folder Drive (pautan dalam kolum *Folder gambar*), disusun ikut `Item 1 - A/01.jpg`. Untuk Kuih Raya dan Crossword, nama ada dalam nama fail dan tab Item.
2. **Sahkan bayaran**: semak pautan dalam kolum *Resit*, kemudian tukar Status kepada **Bayaran disahkan**. Pelanggan akan menerima e-mel secara automatik.
3. **Hantar draf**: upload gambar draf ke Drive, tampal pautannya dalam kolum *Proof*, kemudian tukar Status kepada **Draf untuk semakan**. Pelanggan melihat draf di halaman Jejak dan menekan Lulus atau Minta ubah. Jawapan mereka muncul dalam kolum *Kelulusan pelanggan*.
4. **Hantar**: isi *No. tracking*, kemudian tukar Status kepada **Dihantar**.
5. **Tutup tempahan**: dalam tab Tetapan, set `tempahan_dibuka` = `TIDAK` atau isi `tarikh_tutup`.

## Keselamatan & had

- Harga sentiasa dikira semula di pelayan berdasarkan tab Harga.
- Upload gambar memerlukan kunci rahsia yang hanya diberi kepada browser yang mencipta pesanan.
- Jejak pesanan memerlukan ID pesanan dan no. telefon yang sepadan.
- Input pelanggan dilindungi daripada formula injection dalam Sheet.
- Chatbot dan semakan gambar dihadkan bilangan permintaan seminit.
- Jangan kongsi Google Sheet secara awam kerana ia mengandungi alamat dan telefon pelanggan.
- Had Apps Script: kira-kira 30 permintaan serentak. Gambar dikecilkan ke maksimum 2500px sebelum diupload (masih sesuai untuk cetakan sampul ~17cm).
