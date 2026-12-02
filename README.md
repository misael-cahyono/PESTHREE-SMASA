# 🥐 PESTHREE-SMASA | Digital Class Bakehouse

Selamat datang di repositori resmi **PESTHREE-SMASA**!  
Website berbasis *Progressive Web App* (PWA) yang dirancang khusus sebagai ruang kumpul digital, papan pengumuman tugas, obrolan *real-time*, serta etalase momen kenangan kelas **PESTHREE**.

---

## ✨ Fitur Utama
* **📢 Pengumuman Hangat:** Papan informasi jadwal pelajaran, piket, dan pengumuman penting kelas.
* **☕ Meja Obrolan & 🧁 Resep PR:** Ruang diskusi *real-time* ala Discord untuk mengobrol santai maupun tanya-jawab tugas sekolah.
* **📸 Etalase Momen:** Galeri foto kegiatan dan kenangan kelas bergaya Polaroid yang dikelola secara otomatis menggunakan skrip Python.
* **🎵 PESTHREE Baking Vibes:** Akses cepat langsung menuju *playlist* Spotify resmi kelas.
* **📲 Aplikasi HP (PWA) & Notifikasi:** Dapat di-*install* langsung ke layar utama (*Home Screen*) HP Android maupun iOS lengkap dengan notifikasi aktivitas kelas.

---

## 🛠️ Teknologi yang Digunakan
* **Frontend:** HTML5, CSS3 (*Responsive Cozy Bakery Theme*), Vanilla JavaScript (ES6+)
* **Realtime Database & Notifikasi:** Firebase Realtime Database & Web Notification API
* **Otomatisasi Galeri Lokal:** Python 3 (`tools/auto_gallery.py`)
* **Hosting:** GitHub Pages

---

## 📂 Struktur Proyek
```text
pesthree-smasa/
├── index.html          # Kerangka utama aplikasi
├── style.css           # Desain tema bakery & tata letak responsif
├── app.js              # Logika chat real-time, navigasi, & notifikasi
├── manifest.json       # Konfigurasi identitas aplikasi HP (PWA)
├── service-worker.js   # Mesin pendukung instalasi PWA
├── README.md           # Dokumentasi proyek
├── assets/             # Ikon aplikasi, suara notifikasi, & foto momen kelas
└── tools/              # Skrip Python pembantu untuk pembaruan galeri otomatis
```

---

## 🚀 Cara Meng-install ke HP
1. Buka tautan website **PESTHREE-SMASA** melalui browser (Google Chrome di Android atau Safari di iOS).
2. Tekan tombol **"📲 Install Aplikasi Kelas"** di menu sebelah kiri (atau pilih *"Add to Home Screen"* di pengaturan browser).
3. Tekan ikon lonceng **🔔** di pojok kanan atas aplikasi untuk mengaktifkan notifikasi pesan dan pengumuman tugas.

---

*Dibuat dengan semangat belajar dan kebersamaan oleh siswa kelas 10 untuk **PESTHREE-SMASA**.* 🥐☕
