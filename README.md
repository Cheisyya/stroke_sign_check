# Stroke Sign Check

Website yang memandu keluarga mengenali tanda stroke, menemukan IGD terdekat, dan belajar mencegah stroke.
Dibuat untuk **IT Competition 2026** cabang Web Development, subtema **Perkembangan Teknologi Kesehatan**.

**Demo:** <https://stroke-sign-check.vercel.app>

> Stroke Sign Check adalah alat edukasi dan pemandu, **bukan alat diagnosis**.

## Tampilan

![Beranda Stroke Sign Check](docs/preview/beranda.webp)

| Cek senyum lewat kamera | Hasil pemeriksaan |
| --- | --- |
| ![Titik wajah dan gerak bibir terbaca saat pasien tersenyum](docs/preview/cek.webp) | ![Hasil berisi tanda bahaya, nomor 119, dan catatan untuk petugas IGD](docs/preview/hasil.webp) |
| **Cari IGD terdekat** | **Edukasi dan pencegahan** |
| ![Lima IGD terdekat dalam daftar dan peta](docs/preview/faskes.webp) | ![Materi tanda stroke SeGeRa Ke RS](docs/preview/edukasi.webp) |
| **Tanya Stroke** | **Portal Data Klinis** |
| ![Jawaban chatbot beserta tautan sumbernya](docs/preview/tanya.webp) | ![Perbandingan batas lama dan usulan di portal](docs/preview/portal.webp) |

Di HP:

<p>
  <img src="docs/preview/hp-beranda.webp" alt="Beranda di HP" width="32%">
  <img src="docs/preview/hp-cek.webp" alt="Langkah pertama cek gejala di HP" width="32%">
  <img src="docs/preview/hp-hasil.webp" alt="Hasil pemeriksaan di HP" width="32%">
</p>

Hasil pemeriksaan dan data portal di gambar adalah contoh, bukan data pasien.

## Fitur

Halaman utama (`/`) memuat Faskes, Edukasi, dan Tanya Stroke dalam satu halaman. Pemeriksaan gejala dan
portal petugas punya halaman sendiri. Alamat lama `/faskes`, `/edukasi`, dan `/tanya` diarahkan ke bagiannya.

| Fitur | Halaman | Cara kerja |
| --- | --- | --- |
| Cek Gejala Stroke | `/cek`, `/hasil` | MediaPipe (wajah dan pose), Web Audio API, dan aturan tetap. Semua dihitung di browser |
| Faskes Terdekat | `/#faskes` | Geolocation API atau nama kota yang diketik, rumus haversine, peta Leaflet + OpenStreetMap |
| Edukasi dan Pencegahan | `/#edukasi` | Materi tetap: SeGeRa Ke RS, mitos dan fakta, faktor risiko, CERDIK |
| Tanya Stroke | `/#tanya` | Mode teks (Route Handler + Gemini + RAG) dan mode suara (Gemini Live API dengan token sementara), memakai saringan dan materi yang sama |
| Portal Data Klinis | `/masuk`, `/portal` | Wajib login. Selama belum keluar, petugas selalu diarahkan kembali ke portal. Empat bagian: Ringkasan, Tambah data, Data, dan Riwayat. Video diolah di browser, batas dihitung otomatis dan perlu persetujuan RSPON |

## Teknologi

- Next.js 16 (App Router) dan TypeScript
- Tailwind CSS 4 dengan token warna di `src/app/globals.css` dan komponen dasar di `src/components/ui`
- Motion dan animasi CSS, mengikuti pengaturan *reduced motion* perangkat
- `@mediapipe/tasks-vision` (Face Landmarker dan Pose Landmarker Lite)
- Leaflet dan react-leaflet
- `@google/genai` untuk Gemini (opsional)
- Supabase Auth + PostgreSQL dengan Row Level Security (opsional, untuk produksi)
- Zod untuk validasi input server

## Menjalankan secara lokal

Prasyarat: Node.js 20.9 atau lebih baru.

```bash
git clone https://github.com/cheisyyavw/stroke_sign_check.git
cd stroke_sign_check
npm install
cp .env.example .env.local   # lalu isi nilainya
npm run dev
```

Buka http://localhost:3000. Kamera, mikrofon, dan lokasi hanya bisa dipakai di `localhost` atau HTTPS.

### Environment variable

| Nama | Wajib | Keterangan |
| --- | --- | --- |
| `GEMINI_API_KEY` | Tidak | Tanpa kunci ini, Tanya Stroke memakai pencarian kata dan menampilkan materi paling cocok tanpa AI |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Tidak | Bila diisi, portal memakai Supabase. Bila kosong, portal memakai berkas `.data/portal.json` (khusus pengembangan) |
| `PORTAL_EMAIL`, `PORTAL_PASSWORD` | Mode lokal | Akun portal untuk mode lokal |
| `PORTAL_SESSION_SECRET` | Mode lokal | Minimal 32 karakter acak untuk menandatangani sesi |
| `PORTAL_TOTP_SECRET` | Mode lokal | Secret verifikasi dua langkah, dibuat dengan `npm run portal:totp` |
| `PORTAL_DEMO` | Tidak | Isi `true` untuk peragaan: kode verifikasi tampil di layar dan portal memakai data lokal, bukan Supabase. Di server yang tidak bisa menulis berkas (misalnya Vercel), data demo disimpan di memori dan bisa hilang kapan saja. Jangan dipakai untuk data asli |
| `PORTAL_APPROVAL_CODE` | Ya | Kode verifikasi ulang saat menyetujui batas baru |

Semua kunci hanya dibaca di server dan tidak pernah dikirim ke browser. Mode suara memakai token
sementara dari `/api/token` yang hanya berlaku untuk satu sesi.

### Menyiapkan Supabase (opsional)

1. Buat proyek Supabase, lalu jalankan `supabase/schema.sql` di SQL Editor.
2. Matikan pendaftaran umum di Authentication > Providers, lalu buat satu akun RSPON di Authentication > Users.
3. Aktifkan MFA TOTP di Authentication > Multi-Factor. Saat login pertama, portal menampilkan kode QR untuk
   didaftarkan di aplikasi authenticator.
4. Isi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` di `.env.local`.

### Script data

```bash
npm run data:faskes       # menyaring GeoJSON HOT menjadi public/data/faskes.json
npm run data:embeddings   # membuat embedding materi chatbot (butuh GEMINI_API_KEY)
npm run data:voice        # membuat rekaman kalimat tetap mode suara (butuh GEMINI_API_KEY)
npm run portal:totp       # membuat secret verifikasi dua langkah mode lokal
```

Bila rekaman kalimat tetap belum dibuat, mode suara hanya menampilkan teksnya.

Untuk `data:faskes`, unduh berkas *points* dan *polygons* GeoJSON dari
[Health Facilities of Indonesia (HOT)](https://data.humdata.org/dataset/hotosm_idn_health_facilities),
ekstrak ke `data/raw/`, lalu jalankan script. Hasilnya sudah tersedia di repositori.

### Perintah lain

```bash
npm test            # uji kecil rumus, aturan hasil, saringan darurat, kalibrasi, dan faskes
npm run test:chat   # 30 pertanyaan uji chatbot, butuh server yang sedang berjalan
npm run lint        # ESLint
npm run typecheck   # tipe rute Next.js + TypeScript
npm run build       # build produksi
```

## Struktur proyek

```
src/
├── assets/photos/        Foto yang dipakai di halaman
├── app/                  Halaman dan Route Handler (App Router)
│   ├── api/tanya/        Chatbot mode teks: saringan + RAG + Gemini
│   ├── api/materi/       Saringan + RAG untuk fungsi cari_materi_stroke di mode suara
│   ├── api/token/        Token sementara Gemini Live API
│   ├── api/batas/        Batas rumus yang sudah disetujui (dibaca web umum)
│   └── portal/actions.ts Server Action portal
├── components/
│   ├── home/             Bagian halaman utama dan peragaan cek senyum
│   ├── check/            Wizard cek gejala dan tiap langkahnya
│   ├── result/           Halaman hasil pemeriksaan
│   ├── facilities/       Pencarian faskes dan peta
│   ├── education/        Topik tanda, mitos, risiko, dan pencegahan
│   ├── chat/             Antarmuka Tanya Stroke
│   ├── portal/           Antarmuka Portal Data Klinis
│   ├── layout/           Header, navigasi bawah HP, footer, info 119, dan disclaimer
│   ├── motion/           Pengaturan animasi bersama
│   └── ui/               Komponen dasar (Button, Badge, Notice, Input, dll.)
├── content/              Materi edukasi, potongan materi RAG, dan daftar foto beserta teks alternatifnya
├── hooks/                Hook kamera, mikrofon, perekaman, dan bagian yang sedang dibaca
├── lib/
│   ├── stroke/           Rumus SMM, DMS, rasio, lengan, pa-ta-ka, dan aturan hasil
│   ├── vision/           MediaPipe di Web Worker dan pengolahan video portal
│   ├── audio/            Mikrofon, pemutar suara Live API, bunyi penanda
│   ├── geo/              Haversine, data faskes, dan pilihan jenis faskes
│   ├── chat/             Saringan darurat, pencarian materi, Gemini
│   ├── portal/           Autentikasi, kalibrasi batas, penyimpanan
│   └── media-access.ts   Izin kamera dan mikrofon beserta pesan gagalnya
└── proxy.ts              Portal wajib login; petugas yang belum keluar selalu kembali ke portal
```

Di luar `src/`: `public/` berisi data faskes dan model, `docs/preview/` berisi gambar README, `scripts/` berisi script data, dan
`supabase/schema.sql` berisi skema database.

## Gaya tampilan

Semua warna didefinisikan sekali di `src/app/globals.css` dan dipakai lewat nama token.
Seluruh halaman memakai font Poppins. Ukuran judul (`text-display`, `text-title`, `text-subtitle`,
`text-lead`) menyusut mengikuti lebar layar. Gradasi dan animasi gulir tersedia sebagai utilitas
(`soft-gradient`, `deep-gradient`, `reveal`), dan animasi berhenti bila perangkat memakai *reduced motion*.

| Token | Warna | Pemakaian |
| --- | --- | --- |
| `brand` | `#0E9F8D` | Ikon, garis, dan gradasi |
| `brand-strong` | `#127B81` | Tombol, tautan, footer, dan bidang berwarna |
| `brand-soft` | `#E8F5F4` | Latar bagian dan pilihan aktif |
| `lime` | `#D2DC02` | Aksen kecil dan gradasi |
| `danger` | `#DC2626` | Hanya untuk 119 dan tanda bahaya, selalu dengan ikon dan teks |

## Rumus dan aturan

| Ukuran | Rumus | Batas awal | Sumber |
| --- | --- | --- | --- |
| SMM | Σ dR·dL / √(Σ dR² · Σ dL²), perpindahan sudut bibir tiap 0,5 detik | < 0,88 | Ikezawa dkk., 2024 |
| DMS | Rata-rata \|R ⊕ L\| / (\|R\| + \|L\|) setelah bibir dilipat di garis tengah | > 0,16 | Ikezawa dkk., 2024 |
| Rasio gerak | min(r kiri, r kanan) / max(r kiri, r kanan) | < 0,60 | Adaptasi Kim dkk., 2015 |
| Lengan | \|Turun kiri − Turun kanan\|, Turun = Δy pergelangan / panjang lengan | > 0,10 (sementara) | Adaptasi CPSS, Shin dkk., 2012 |
| Pa-ta-ka | Puncak suku kata dengan penurunan ≥ 2 dB, dibagi 3 | < 6 per 5 detik | de Jong & Wempe, 2007; Ghoreyshi dkk., 2021 |
| Ketidakteraturan | SD(P) / rata-rata P × 100% | > 40% (sementara) | Wang dkk., 2008 |

Semua batas adalah titik awal untuk diuji, bukan standar medis. Aturan hasil ada di
`src/lib/stroke/result-rules.ts`: tanda dari keluarga tidak pernah dibatalkan oleh kamera, dan hitungan
suara tidak menentukan hasil sendirian.

Di portal, usulan batas dicari untuk keenam ukuran sekaligus karena pasien ditandai bila salah satu saja
melewati batas. Usulan yang lebih buruk pada data uji ditolak otomatis. Data contoh dihitung terpisah dan
tidak pernah mengubah batas di Cek Gejala, walaupun usulannya disetujui.

## Privasi

- Cek gejala, faskes, dan edukasi tidak memakai login dan tidak meminta nama atau NIK.
- Video, titik wajah, dan suara pemeriksaan hanya diproses di perangkat. Hasil disimpan di
  `sessionStorage` dan terhapus saat tab ditutup.
- Lokasi hanya dipakai di browser untuk menghitung jarak.
- Teks dan suara chatbot dikirim ke Gemini; bagian Tanya memberi tahu hal ini dan meminta konfirmasi usia 18+.
- Database portal hanya menyimpan angka hasil olahan, kelompok data, dan kode acak.
- Bila pasien menarik izin, petugas menghapus datanya lewat kode acak di portal, bagian Data.

## Batasan yang diketahui

- Hasil uji relawan hanya menunjukkan perhitungan bekerja, bukan akurasi pada pasien stroke.
- Batas lengan dan ketidakteraturan bicara masih sementara sampai uji kecil tim selesai.
- Materi chatbot belum ditinjau tenaga kesehatan (kolom `reviewer` di `src/content/knowledge/chunks.json`).
- Di mode suara, kalimat Gemini tidak bisa diperiksa server sebelum terdengar; karena itu transkrip dan
  sumber selalu ditampilkan.
- Data OSM dibuat sukarelawan, sehingga status IGD dan nomor telepon tidak tersedia. Daftar IGD disaring
  berdasarkan nama; tombol "Cari nomor" membuka Google Maps.

## Lisensi pihak ketiga

Data faskes © OpenStreetMap contributors, dirilis HOT di bawah
[ODbL](https://opendatacommons.org/licenses/odbl/1-0/).
Model MediaPipe dirilis Google di bawah Apache License 2.0.
Font Poppins memakai SIL Open Font License 1.1 dan ikon Lucide memakai lisensi ISC.

### Foto

Semua foto adalah ilustrasi; orang di dalamnya bukan pasien. Foto dipotong dan diperkecil dari aslinya.

Semua foto memakai [Lisensi Unsplash](https://unsplash.com/license).

| Berkas | Sumber di Unsplash |
| --- | --- |
| `wajah-diam.jpg`, `wajah-senyum.jpg` | [pWPFsDXgt04](https://unsplash.com/photos/pWPFsDXgt04), [n9gN8GFqLx0](https://unsplash.com/photos/n9gN8GFqLx0) oleh Vitaly Gariev |
| `senyum-lansia.jpg` | [I1Plc-FAAnQ](https://unsplash.com/photos/I1Plc-FAAnQ) |
| `angkat-lengan.jpg` | [0PAp9v-t7e4](https://unsplash.com/photos/0PAp9v-t7e4) oleh Jhan Castillón |
| `berbincang.jpg` | [dBvSYRqhoYA](https://unsplash.com/photos/dBvSYRqhoYA) |
| `genggam-tangan.jpg` | [EKHB_4kEYzw](https://unsplash.com/photos/EKHB_4kEYzw) |
| `keluarga.jpg` | [o7UdmqD_Sq0](https://unsplash.com/photos/o7UdmqD_Sq0) |
| `ibu-anak-hp.jpg` | [ZsmS_A24Jsk](https://unsplash.com/photos/ZsmS_A24Jsk) |
| `pindai-otak.jpg` | [BDKid0yJcAk](https://unsplash.com/photos/BDKid0yJcAk) |
| `cek-tensi.jpg` | [jKE8n32_EVs](https://unsplash.com/photos/jKE8n32_EVs) oleh Mufid Majnun |
| `konsultasi.jpg` | [20Y6Ib1KCXM](https://unsplash.com/photos/20Y6Ib1KCXM) oleh Mufid Majnun |
| `senam.jpg` | [YFzKE1P6l80](https://unsplash.com/photos/YFzKE1P6l80) |
