# Instruksi Submission — Proyek Akhir: Root Fact App
**Belajar Penerapan AI di Aplikasi Web — Dicoding Indonesia**

> Jalur pengerjaan: **React** (Model-View-Presenter / arsitektur lanjutan) — wajib untuk bisa mengejar kriteria Advanced (Bintang 5).

---

## 1. Pengantar

Root Fact App adalah aplikasi asisten berbasis web yang menambah interaktivitas pengalaman pengguna melalui kemampuan mengenali jenis sayuran dan menyajikan informasi unik secara otomatis. Aplikasi menggabungkan dua fungsi utama:

1. **Si Mata (Computer Vision)** — menggunakan kamera untuk mengenali berbagai jenis sayuran (TensorFlow.js).
2. **Si Otak (Generative AI)** — setelah sayuran dikenali, menceritakan *fun fact* unik tentangnya (Transformers.js).

Dengan menyelesaikan submission ini, kamu akan mampu:
- Mengintegrasikan model dengan **TensorFlow.js** untuk mengenali objek yang sudah dilatih.
- Mengintegrasikan model *open source* dengan **Transformers.js** untuk menambahkan kemampuan Generative AI.
- Menggabungkan Computer Vision dan Generative AI untuk menambah nilai pada aplikasi.

**Model yang digunakan:** pre-trained model khusus sayuran (dilatih dengan metode yang sama seperti materi modul). Label sayuran yang dikenali tertera di berkas `metadata.json`.

**Fokus pengerjaan (boleh dikembangkan sesuai gaya sendiri, TODO list hanya panduan):**
- **Mengintegrasikan Model**: melengkapi logika penglihatan (TensorFlow.js) agar aplikasi bisa mengenali sayuran langsung dari kamera.
- **Membangun Jembatan Logika**: menghubungkan hasil deteksi sayuran ke model bahasa (Transformers.js) untuk membuat *fun fact*.
- **Menjamin Ketangguhan**: memastikan aplikasi tetap bisa menampilkan info meski perangkat offline (Offline-First) lewat instalasi PWA.

**Catatan penting:** Model dilatih dengan data sederhana, jadi hasil deteksi mungkin tidak selalu tepat. Uji aplikasi di tempat **terang** dengan latar belakang **bebas dari objek lain** agar deteksi lebih stabil. Fokus penilaian ada pada alur kode, bukan akurasi deteksi.

---

## 2. Starter Project

Tersedia 2 jalur pengerjaan:
- **Jalur Standar (Basic)** — JavaScript murni (Vanilla JS). Nilai maksimal: **Bintang 4**.
- **Jalur Arsitektur (MVP atau React)** ✅ *dipilih* — pola arsitektur Model-View-Presenter (MVP) atau React. **Wajib** untuk kriteria Advanced dan nilai maksimal **Bintang 5**.

Unduh starter project sesuai jalur:
- Basic: `starter-project-basic.zip`
- MVP: `starter-project-mvp.zip`
- **React: `starter-project-react.zip`** ← untuk kamu

### Cara Menjalankan (React)
1. Ekstrak berkas ZIP ke folder proyek.
2. Buka proyek di editor (VS Code, dll).
3. Install dependencies:
   ```
   npm install
   ```
4. Jalankan development server:
   ```
   npm run dev
   ```
5. Buka browser di `http://localhost:<port>` (port bisa berbeda tergantung konfigurasi).

Starter project sudah menyediakan potongan kode pembantu — pelajari dulu sebelum mulai mengerjakan.

---

## 3. Kriteria Penilaian

Setiap kriteria bernilai **0–4 poin**. Untuk lulus, **setiap kriteria minimal 2 poin** — submission ditolak jika masih ada kriteria bernilai 0.

### Kriteria 1: Mengembangkan Fitur Deteksi Sayuran (Computer Vision)
Memastikan aplikasi berhasil melihat & memprediksi sayuran menggunakan TensorFlow.js.

| Level | Syarat |
|---|---|
| **Rejected (0)** | Gagal meminta/mengakses izin kamera (MediaStream API) • Model TensorFlow.js gagal dimuat (error di console) • Label prediksi tidak muncul sama sekali di UI |
| **Basic (2)** | Fitur *streaming* kamera aktif & model TensorFlow.js berhasil dimuat • Label nama sayuran otomatis muncul saat objek dideteksi |
| **Skilled (3)** | Memenuhi Basic • Fitur **FPS Limit** yang dapat dikonfigurasi via UI atau kode • Indikator *loading*/status ("Menunggu Model…") disertai persentase saat inisialisasi awal |
| **Advanced (4)** | Memenuhi Skilled • **Backend Adaptif**: kode mengecek `navigator.gpu` untuk pakai WebGPU dengan *fallback* otomatis ke WebGL • **Manajemen Memori**: disiplin memakai `tf.tidy()` atau `.dispose()` di setiap siklus prediksi • Menggunakan arsitektur MVP atau library **React** |

### Kriteria 2: Mengintegrasikan Generative AI untuk Konten Fun Fact
Memastikan aplikasi memproses label prediksi menjadi teks kreatif via Transformers.js.

| Level | Syarat |
|---|---|
| **Rejected (0)** | Konten Fun Fact statis (teks sama untuk semua sayuran) • Tidak menggunakan pustaka Generative AI lokal (Transformers.js) • Teks hasil generasi tidak muncul di UI setelah objek terdeteksi |
| **Basic (2)** | Berhasil mengirimkan label deteksi ke dalam *prompt* AI secara dinamis • Berhasil menampilkan teks Fun Fact unik yang relevan dengan sayuran yang dideteksi |
| **Skilled (3)** | Memenuhi Basic • Fitur **Salin ke Papan Klip** (Copy to Clipboard) untuk teks hasil AI • Mengatur parameter `temperature`, `max_new_tokens`, `top_p`, dan `do_sample` untuk menjaga performa |
| **Advanced (4)** | Memenuhi Skilled • **Fitur Persona Dinamis**: pilihan gaya bahasa (mis. "Lucu" atau "Sejarah") via elemen dropdown/radio yang otomatis mengubah gaya penulisan AI • **Backend Adaptif**: mengecek `navigator.gpu` untuk WebGPU dengan fallback otomatis ke WebGL |

### Kriteria 3: Menerapkan Offline Capability dan Deployment
Memastikan aplikasi dapat diakses via URL publik dan berjalan secara luring (*offline*).

| Level | Syarat |
|---|---|
| **Rejected (0)** | Tidak dapat diakses via URL *production* (Netlify) • Web App Manifest tidak valid/tidak terdeteksi browser (ikon & nama tidak muncul di DevTools Manifest) • Aplikasi *blank*/error 404 saat koneksi internet dimatikan (sebelum data masuk cache) • Tidak melampirkan URL deployment di **STUDENT.txt** |
| **Basic (2)** | Berhasil di-*deploy* ke Netlify • Berhasil mengonfigurasi Web App Manifest & Service Worker menggunakan **Workbox** • Menerapkan *Precaching* pada aset inti (HTML, CSS, JS) agar tetap terbuka tanpa internet • Melampirkan URL deployment di **STUDENT.txt** |
| **Skilled (3)** | Memenuhi Basic • **Implementasi Linter**: menyertakan konfigurasi linter (mis. ESLint) untuk konsistensi gaya kode • **Aplikasi Dapat Diinstal**: Service Worker terdaftar & dikenali browser sebagai aplikasi yang bisa diinstal (tombol "Install" di address bar / "Add to Home Screen") |
| **Advanced (4)** | Memenuhi Skilled • **Offline AI Model**: berhasil melakukan *Precaching* pada berkas model AI (`.json` & `.bin`) di `sw.js` sehingga deteksi tetap berfungsi meski mode pesawat/tanpa internet |

---

## 4. Tips & Trik

### Kriteria 1 — Computer Vision
- Gunakan library TensorFlow.js versi sama seperti latihan. Jika perlu versi spesifik:
  `https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js`
- Jika menerapkan Backend Adaptif, akan muncul error berikut bila belum menyertakan `tfjs-backend-webgpu`:
  `Gagal membuat model. Error: Backend name 'webgpu' not found in registry`

### Kriteria 2 — Generative AI
- Karena keterbatasan konteks bahasa, gunakan prompt berbahasa **Inggris**.
- Set `max_new_tokens` maksimal **150 token** agar tetap responsif & tidak *freeze*.
- Untuk tugas sederhana, gunakan konfigurasi `{ dtype: "q4" }` agar Transformers.js tidak mengunduh versi full model.
- Gunakan `await navigator.clipboard.writeText(<generated-text>)` untuk fitur copy to clipboard.

### Kriteria 3 — Offline & Deployment
- Pastikan berkas *service worker* aktif via DevTools → Application → Service Workers (status: "activated and is running").
- Sebelum submit, pastikan berkas cache dapat ditemukan di **Cache Storage** (DevTools → Application → Cache Storage).

---

## 5. Resource — Contoh Referensi Aplikasi
- **Advanced:** [Root Facts Apps - Advanced](https://root-facts-advance.netlify.app/)

---

## 6. Ketentuan Penilaian

**Formula nilai akhir** (berlaku jika setiap kriteria bernilai ≥2 poin atau tidak ada kriteria yang ditolak):

```
Nilai Akhir = Total Points / Jumlah Kriteria
```

| Nilai Akhir | Nilai Dicoding | Nilai Huruf | Level of Mastery | Makna Nilai | Keterangan |
|---|---|---|---|---|---|
| < 1 | Rejected | E | – | Tidak Lulus | Sudah mencoba, tapi belum memenuhi kompetensi minimal |
| 1 – <2 | Bintang 2 | D | Below Basic | Kurang | Memenuhi semua kompetensi minimal, tapi masih ada area yang bisa ditingkatkan |
| 2 – <3 | Bintang 3 | C | Basic | Cukup | Memenuhi semua kompetensi minimal dari learning objective |
| 3 – <4 | Bintang 4 | B | Skilled | Mahir | Memenuhi semua kompetensi dengan baik / mahir |
| 4 | Bintang 5 | A | Advanced | Tingkat Lanjut | Memenuhi semua kompetensi dengan sangat baik / tingkat lanjut |

---

## 7. Checklist Review Mandiri (sebelum submit)

Pastikan semua tercentang sebelum submit:

- [ ] Mengembangkan Fitur Deteksi Sayuran (Computer Vision)
- [ ] Mengintegrasikan Generative AI untuk Konten Fun Fact
- [ ] Menerapkan Offline Capability dan Deployment

---

## Ringkasan Target Kamu (Jalur React)

Karena kamu memakai **React**, kamu sudah otomatis memenuhi syarat arsitektur untuk kriteria Advanced di Kriteria 1. Fokus tambahan yang perlu dikejar untuk Bintang 5 penuh:

- [ ] Backend Adaptif (WebGPU + fallback WebGL) — Kriteria 1 & 2
- [ ] `tf.tidy()` / `.dispose()` di setiap siklus prediksi — Kriteria 1
- [ ] Fitur Persona Dinamis (gaya bahasa) — Kriteria 2
- [ ] Offline AI Model — precaching `.json` & `.bin` model di `sw.js` — Kriteria 3
- [ ] ESLint config + aplikasi bisa diinstal (PWA) — Kriteria 3
- [ ] Jangan lupa: URL deployment Netlify di **STUDENT.txt**