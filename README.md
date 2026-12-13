# Sampul Raya Custom: platform tempahan

Laman web untuk menjual sampul raya custom (Miracle_aart):

- **Google Sheet** sebagai pangkalan data
- **Google Drive** menyimpan gambar pelanggan
- **Gemini** (atau Claude) sebagai chatbot
- **clasp** untuk menghantar kod ke Google dari komputer anda

---

## Kandungan
1. [Ciri-ciri](#ciri-ciri)
2. [Panduan pemasangan langkah demi langkah](#panduan-pemasangan-langkah-demi-langkah)
3. [Kemas kini kod selepas ini](#kemas-kini-kod-selepas-ini)
4. [Urusan harian pemilik kedai](#urusan-harian-pemilik-kedai)
5. [Masalah lazim](#masalah-lazim)
6. [Struktur projek & keselamatan](#struktur-projek)

---

## Ciri-ciri

| Ciri | Keterangan |
|---|---|
| Sistem tempahan | Pilih pakej A–F, kuantiti 15/40, warna atau corak (boleh 2 warna untuk A–E), masukkan ke troli, kemudian checkout. Postage dikira ikut negeri. |
| Upload gambar yang dibenarkan sahaja | **Ditolak terus:** format selain JPG/PNG/WEBP (termasuk HEIC), saiz lebih 10MB, atau resolusi di bawah 600px. **Amaran:** gambar kabur, gelap atau terlalu oren/kuning. **Semakan AI (pilihan):** muka penuh, kandungan sesuai. Bilangan gambar dihadkan ikut pakej. |
| Editor sampul | Pratonton langsung untuk Grid Raya, Cute Random (24 corak), Doodle Raya, Kuih Raya dan Crossword Names. Muka boleh diseret dan di-zoom, dan setiap sampul boleh dilihat satu per satu. Pratonton ada watermark. |
| Chatbot AI | Menjawab soalan harga, pakej, postage, tempoh siap dan format gambar, serta menyemak status pesanan. Tanpa kunci AI, chatbot menjawab dari FAQ. |
| Jejak pesanan | Garis masa status, upload resit, lulus atau minta ubah draf, no. tracking. |
| Notifikasi e-mel | Kepada pemilik apabila ada pesanan, resit atau maklum balas draf. Kepada pelanggan setiap kali status bertukar. |
| Urus dari Sheet | Harga, postage, tarikh tutup, akaun bank dan FAQ boleh diubah tanpa menyentuh kod. |

---

## Panduan pemasangan langkah demi langkah

Anggaran masa: 30–45 minit, sekali sahaja.

### Langkah 0: Sediakan keperluan

| Perlu | Cara dapatkan |
|---|---|
| Akaun Google | Akaun Gmail yang akan menyimpan Sheet & gambar pesanan. Guna akaun kedai, bukan akaun sekolah/kerja kerana akaun organisasi mungkin menyekat Apps Script. |
| Node.js versi 20 atau lebih baharu | Muat turun **LTS** dari https://nodejs.org dan pasang (Next → Next → Finish). |
| Git | https://git-scm.com/downloads (Windows: pasang dengan tetapan lalai). |
| Akaun GitHub | Sudah ada, iaitu repo ini. |

Semak pemasangan. Buka **Terminal** (Mac) atau **Command Prompt / PowerShell** (Windows) dan taip:

```bash
node -v
```

Sepatutnya keluar `v20.x` atau lebih tinggi.

### Langkah 1: Muat turun projek & pasang clasp

```bash
git clone https://github.com/mustakimmamat/sampulraya.git
```

```bash
cd sampulraya
```

```bash
npm install
```

`npm install` memasang `clasp` (alat rasmi Google untuk Apps Script) ke dalam folder projek.

### Langkah 2: Hidupkan Apps Script API (sekali sahaja)

1. Buka https://script.google.com/home/usersettings (log masuk dengan akaun Google kedai).
2. Tukar **Google Apps Script API** kepada **On**.

Tanpa langkah ini, clasp akan gagal dengan mesej *"User has not enabled the Apps Script API"*.

### Langkah 3: Log masuk clasp

```bash
npm run login
```

- Browser akan terbuka. Pilih akaun Google kedai dan tekan **Allow / Benarkan**.
- Selepas berjaya, terminal memaparkan *"You are logged in as …"*.

### Langkah 4: Cipta Google Sheet & muat naik kod backend

```bash
npm run setup
```

Skrip ini secara automatik:
1. Mencipta Google Sheet baharu bernama **"Sampul Raya - Pesanan"** dalam Drive anda.
2. Mencipta projek Apps Script yang terikat pada Sheet itu.
3. Menghantar (push) kod dari folder `apps-script/`.

Pautan Sheet dipaparkan di terminal. Fail `.clasp.json` juga dicipta. Ia menyimpan ID projek anda dan tidak dihantar ke GitHub.

> Mahu nama lain? `npm run setup -- "Sampul Raya 2027"`

### Langkah 5: Sediakan tab-tab dalam Sheet

1. Buka pautan Sheet tadi (atau `npm run open`). Tunggu 5–10 saat sehingga menu **Sampul Raya** muncul di bar menu. Jika tiada, muat semula halaman.
2. Pilih **Sampul Raya → 1. Sediakan Sheet (sekali sahaja)**.
3. Google akan meminta kebenaran:
   - Tekan **Continue / Teruskan** dan pilih akaun anda.
   - Jika keluar *"Google hasn't verified this app"*, tekan **Advanced → Go to … (unsafe)**. Ini normal kerana skrip ini milik anda sendiri.
   - Tekan **Allow**.
4. Pilih menu yang sama sekali lagi (kali pertama hanya untuk kebenaran). Tab **Pesanan, Item, Harga, Tetapan, FAQ** akan dicipta, berserta folder Drive **"Sampul Raya - Gambar Pesanan"**.

### Langkah 6: Isi tetapan kedai

Dalam tab **Tetapan**, isi kolum **Nilai**:

| Kunci | Contoh |
|---|---|
| `bank_nama` | Maybank |
| `bank_akaun` | 1234 5678 9012 |
| `bank_pemilik` | Nama pemilik akaun |
| `whatsapp` | 011-2345 6789 |
| `tarikh_raya` | 2027-03-10 (tukar bila tarikh rasmi diumumkan) |
| `tarikh_tutup` | Kosongkan, atau contoh `2027-02-14` |
| `emel_pemilik` | Terisi automatik. E-mel untuk notifikasi pesanan. |
| `url_laman` | Isi selepas Langkah 10 |

Harga boleh diubah dalam tab **Harga**, dan soalan lazim chatbot dalam tab **FAQ**.

### Langkah 7: Sambungkan chatbot Gemini

1. Buka https://aistudio.google.com/apikey dan log masuk.
2. Tekan **Create API key**, kemudian salin kunci (bermula dengan `AIza…`).
3. Dalam Sheet: **Sampul Raya → Tetapkan kunci Gemini (lalai)**. Tampal kunci dan tekan OK.
4. **Sampul Raya → Uji sambungan AI**. Sepatutnya keluar jawapan tentang harga Pakej A.
   - Jika keluar ralat *model not found*: pilih **Senarai model Gemini**, salin satu nama (contoh `gemini-…-flash`), kemudian **Tukar model AI** dan tampal nama itu.

**Semakan gambar dengan AI dimatikan secara lalai.** Pada tier percuma Gemini, Google boleh menggunakan data yang dihantar untuk menambah baik produk mereka, dan gambar pelanggan kebanyakannya gambar kanak-kanak. Jika mahu menghidupkannya, aktifkan billing di AI Studio dahulu, kemudian pilih **Sampul Raya → Hidup/matikan semakan gambar AI**. Semakan asas di browser (format, saiz, resolusi, kabur, gelap, warna) sentiasa berjalan.

> Mahu guna Claude? Pilih **Tetapkan kunci Claude** dan tampal kunci dari https://console.anthropic.com. Penyedia AI akan bertukar kepada Claude.

### Langkah 8: Terbitkan backend sebagai Web App

```bash
npm run deploy
```

Skrip ini:
1. Push kod terkini.
2. Mencipta deployment **Web App**. Pada kali seterusnya, deployment yang sama dikemas kini supaya URL kekal.
3. Menulis URL itu ke `web/js/config.js` secara automatik.

Uji dengan membuka URL yang dipaparkan (`https://script.google.com/macros/s/…/exec`) di browser. Sepatutnya keluar:

```
{"ok":true,"data":"Sampul Raya API aktif"}
```

### Langkah 9: Uji laman di komputer anda

```bash
npm run dev
```

Buka http://localhost:8000. Semak perkara berikut:
- [ ] Jalur kuning **"Mod demo"** tidak lagi kelihatan.
- [ ] Buat satu tempahan ujian dengan gambar anda sendiri.
- [ ] Baris baharu muncul dalam tab **Pesanan**, dan gambar ada dalam folder Drive.
- [ ] E-mel "Pesanan baharu" diterima.
- [ ] Di **Jejak pesanan**, masukkan ID + no. telefon dan status muncul.
- [ ] Tanya chatbot *"berapa harga pakej D?"*.

Tekan `Ctrl + C` di terminal untuk berhenti. Padam baris ujian dalam Sheet selepas selesai.

### Langkah 10: Terbitkan laman di GitHub Pages (percuma)

1. Hantar `config.js` yang sudah mengandungi URL backend:

   ```bash
   git add web/js/config.js
   ```

   ```bash
   git commit -m "Sambung backend Google Sheet"
   ```

   ```bash
   git push
   ```

2. Kod perlu berada di branch **`main`**. Jika anda bekerja di branch lain, buat Pull Request di GitHub dan Merge ke `main`.
3. Di GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Tunggu 1–2 minit (tab **Actions** menunjukkan tanda hijau). Laman anda kini di:
   `https://mustakimmamat.github.io/sampulraya/`
5. Salin pautan itu ke `url_laman` dalam tab **Tetapan**. Pautan ini digunakan dalam e-mel kepada pelanggan.

🎉 Siap. Kongsikan pautan laman di Instagram, WhatsApp dan media sosial lain.

---

## Kemas kini kod selepas ini

| Ubah apa | Arahan |
|---|---|
| Kod backend (`apps-script/Code.js`) | `npm run deploy`. URL kekal sama, tiada perubahan pada laman. |
| Laman web (`web/…`) | `git add -A`, `git commit -m "…"`, `git push` ke `main`. GitHub Pages dikemas kini sendiri. |
| Harga, postage, FAQ, tarikh tutup | Ubah terus dalam Sheet. Tiada kod perlu diubah. |
| Kunci AI / model | Menu **Sampul Raya** dalam Sheet. |

> Jika anda menambah kebenaran (scope) baharu dalam `appsscript.json`, buka Sheet dan jalankan semula menu **Sediakan Sheet** untuk memberi kebenaran, kemudian `npm run deploy`.

---

## Halaman admin

Urus pesanan dari telefon atau komputer tanpa membuka Sheet: **https://mustakimmamat.github.io/sampulraya/admin.html**

Persediaan (sekali sahaja):
1. Jalankan `npm run deploy` supaya backend mendapat fungsi admin.
2. Buka Google Sheet dan muat semula (refresh) halaman.
3. Pilih menu **Sampul Raya → Tetapkan kata laluan admin**. Gunakan sekurang-kurangnya 8 aksara. Kata laluan disimpan sebagai hash, bukan teks biasa.

Di halaman admin anda boleh:
- Lihat senarai **Perlu dibuat** (semak bayaran, belum bayar, pelanggan minta ubah, draf diluluskan, perlu dipos), tab mengikut status, dan carian.
- Klik pesanan untuk melihat butiran, item, resit dan folder gambar.
- Tukar status dengan satu klik. Pelanggan menerima e-mel secara automatik.
- Isi **No. tracking** dan catatan dalaman.
- **Upload draf design** terus dari halaman. Status bertukar kepada *Draf untuk semakan*, dan pelanggan boleh lulus atau minta ubah di laman Jejak.
- Butang **WhatsApp** (mesej siap ditulis mengikut status) dan **Salin alamat pos**.

Sesi log masuk tamat selepas 6 jam. Jika anda menukar kata laluan, semua sesi lain dilog keluar.

## Urusan harian pemilik kedai

Semua langkah di bawah juga boleh dibuat di **halaman admin**. Cara melalui Sheet:

1. **Pesanan baharu**: anda menerima e-mel. Gambar disusun dalam folder Drive (pautan dalam kolum *Folder gambar*) mengikut `Item 1 - A/01.jpg`. Untuk Kuih Raya dan Crossword, nama ada dalam nama fail dan tab **Item**.
2. **Sahkan bayaran**: buka pautan dalam kolum *Resit*, kemudian tukar **Status** kepada **Bayaran disahkan**. Pelanggan menerima e-mel secara automatik.
3. **Hantar draf**: upload gambar draf ke Drive, tampal pautannya dalam kolum *Proof*, kemudian tukar Status kepada **Draf untuk semakan**. Pelanggan menekan *Lulus* atau *Minta ubah* di laman, dan jawapan mereka muncul dalam kolum *Kelulusan pelanggan*.
4. **Cetak**: tukar Status kepada **Dicetak**.
5. **Pos**: isi *No. tracking* dahulu, kemudian tukar Status kepada **Dihantar**.
6. **Tutup tempahan**: dalam tab Tetapan, set `tempahan_dibuka` = `TIDAK` atau isi `tarikh_tutup`.

---

## Masalah lazim

| Masalah | Penyelesaian |
|---|---|
| `User has not enabled the Apps Script API` | Rujuk Langkah 2, kemudian tunggu 1–2 minit dan cuba semula. |
| `No credentials found` | `npm run login` |
| `Project file already exists` semasa setup | Projek sudah dicipta. Guna `npm run deploy` sahaja. |
| Menu **Sampul Raya** tidak muncul | Muat semula Sheet dan tunggu 10 saat. Pastikan `npm run setup` berjaya. |
| Laman masih "Mod demo" | `web/js/config.js` belum ada URL. Jalankan `npm run deploy`, kemudian commit & push. |
| Laman keluar "Pelayan tidak dapat dihubungi" | Buka URL `/exec` di browser. Jika minta log masuk, deployment bukan "Anyone": jalankan semula `npm run deploy`. |
| `Tab "Pesanan" tiada` | Jalankan menu **Sediakan Sheet**. |
| Chatbot jawab dari FAQ sahaja | Kunci AI belum ditetapkan, atau gunakan **Uji sambungan AI** untuk melihat ralat. |
| Gemini `429` / quota | Had tier percuma dicapai. Tunggu, atau aktifkan billing di AI Studio. |
| Akaun sekolah/kerja menolak kebenaran | Guna akaun Gmail peribadi atau akaun kedai. |

---

## Struktur projek

```
apps-script/        Backend (dihantar ke Google oleh clasp)
  Code.js           API, Sheet, Drive, e-mel, AI (Gemini/Claude)
  appsscript.json   Manifest: zon masa, kebenaran, tetapan Web App
web/                Laman web statik (tiada build)
  js/config.js      URL backend (diisi oleh npm run deploy)
  js/data.js        Harga & design lalai (Price List 2026)
  js/render.js      Pelukis pratonton sampul
  js/photo.js       Semakan gambar di browser
  js/app.js         Tempahan, troli, checkout, jejak
  js/chat.js        Chatbot
  admin.html        Halaman admin (js/admin.js, css/admin.css)
scripts/            setup / deploy / dev (pembantu clasp)
.github/workflows/  Terbit laman ke GitHub Pages
```

### Keselamatan & had
- Harga sentiasa dikira semula di pelayan berdasarkan tab Harga. Harga dari browser tidak dipercayai.
- Upload gambar memerlukan kunci rahsia yang hanya diberi kepada browser yang mencipta pesanan.
- Jejak pesanan memerlukan ID pesanan dan no. telefon yang sepadan.
- Kunci AI disimpan dalam Script Properties, bukan dalam kod atau GitHub.
- Input pelanggan dilindungi daripada formula injection dalam Sheet.
- Chatbot, semakan gambar dan jejak pesanan dihadkan bilangan permintaan seminit.
- Jangan kongsi Google Sheet secara awam kerana ia mengandungi alamat dan telefon pelanggan.
- Had Apps Script: kira-kira 30 permintaan serentak. Gambar dikecilkan ke maksimum 2500px sebelum diupload (masih sesuai untuk cetakan sampul ~17cm).
