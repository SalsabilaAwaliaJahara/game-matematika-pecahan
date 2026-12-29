# 🎮 Petualangan Pecahan — Game Matematika Interaktif

Game petualangan matematika berbasis web untuk belajar **pecahan** secara seru, visual, dan penuh tantangan! Bisa langsung dijalankan di browser maupun di-host gratis dengan **GitHub Pages** (tanpa perlu build/npm).

## ✨ Fitur Utama

- **Pilih Karakter Cewek / Cowo & Warna Kostum:** Avatar SVG ekspresif dengan 5 pilihan warna kostum dan profil multi-pemain (cocok untuk kakak-adik atau teman sekelas bermain di satu perangkat).
- **5 Pulau Petualangan + 2 Mode Bonus:**
  1. **Pulau 1 — Konsep Dasar Pecahan:** Warnai langsung potongan pizza/cokelat secara interaktif, tebak gambar pecahan, dan soal cerita.
  2. **Pulau 2 — Pecahan Senilai:** Lengkapi angka yang hilang, permainan mencocokkan pasangan pecahan senilai (*matching pairs*), dan menyederhanakan pecahan.
  3. **Pulau 3 — Membandingkan & Mengurutkan:** Timbangan pecahan interaktif (`<`, `=`, `>`) yang miring sesuai berat pecahan serta batu lompat untuk mengurutkan dari terkecil ke terbesar (atau sebaliknya).
  4. **Pulau 4 — Penjumlahan & Pengurangan:** Visualisasi botol ramuan pecahan, penyebut sama maupun berbeda (dengan petunjuk KPK), dan input pembilang/penyebut.
  5. **Pulau 5 — Kastil Bos Pecahan:** Pertarungan bos melawan **Naga Pecahan** yang menggabungkan seluruh materi!
  6. **⚡ Tantangan Kilat 60 Detik:** Mode kejar skor cepat dengan bonus waktu saat kombo 3× beruntun.
  7. **🎯 Mode Latihan Bebas:** Belajar santai tanpa batas nyawa sesuai topik pilihan.
- **Tantangan & Gamifikasi Lengkap:**
  - Sistem nyawa (❤️), timer tantangan, kombo streak & pengali skor (`×1.5`, `×2`).
  - **Power-up** menggunakan koin: **Petunjuk (💡)**, **50:50 (✂️)**, dan **+1 Nyawa (❤️)**.
  - **8 Lencana Prestasi**, **Buku Ajaib Pecahan** (ringkasan materi visual), efek suara sintetis **Web Audio API**, dan selebrasi konfeti.
- **🏆 Urutan Peringkat (Leaderboard):**
  - Podium juara 1–3 dan tabel peringkat lengkap tersimpan otomatis di `localStorage`.
  - Filter berdasarkan **Semua / Cewek / Cowo** serta mode **Skor Total / Kilat 60d**.
  - Dilengkapi rival petualang bawaan sebagai target tantangan dan tombol reset skor lokal.

## 📁 Struktur Berkas

```text
game-matematika-pecahan/
├── index.html        # Tata letak halaman & layar game
├── css/style.css     # Tema visual petualangan tropis & responsif
├── js/sound.js       # Efek suara Web Audio API & konfeti
├── js/avatars.js     # Generator avatar SVG (cewek, cowo, & bos)
├── js/visuals.js     # Komponen SVG (pizza, cokelat, timbangan, ramuan)
├── js/questions.js   # Bank soal prosedural 4 topik + Bos + Kilat
├── js/storage.js     # Profil pemain, lencana & papan peringkat lokal
├── js/app.js         # Mesin utama & kontrol interaksi game
└── README.md
```

## 🚀 Cara Menjalankan

1. **Lokal:** Buka berkas `index.html` langsung di browser (Chrome, Edge, Firefox, atau Safari).
2. **Online (GitHub Pages):** Buka **Settings → Pages** pada repository ini, pilih **Branch `main`** dan folder **`/ (root)`**, lalu klik **Save**.

Selamat berpetualang dan jadilah juara **#1** di **Petualangan Pecahan**!
