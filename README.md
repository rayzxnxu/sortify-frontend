# ♻️ Sortify Frontend

> **Antarmuka Web React + Vite untuk proyek kuliah Sortify — Edukasi Pilah Sampah**

[![React](https://img.shields.io/badge/React-19.3-61DAFB?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite)](https://vite.dev/)
[![Ethers.js](https://img.shields.io/badge/Ethers.js-6.17-3C3C3D)](https://docs.ethers.org/)
[![Network](https://img.shields.io/badge/Network-Ethereum%20Sepolia-8A2BE2)](https://sepolia.etherscan.io/)

---

## 📖 Deskripsi Proyek

**Sortify** adalah aplikasi web edukatif berbasis blockchain yang membantu masyarakat belajar memilah sampah dengan benar. Frontend ini berfungsi sebagai jembatan antara dua sistem utama:

| Lapisan                | Teknologi                                   | Peran                                        |
| ---------------------- | ------------------------------------------- | -------------------------------------------- |
| **Antarmuka Pengguna** | React 19 + Vite                             | SPA yang dijalankan di browser               |
| **Backend AI**         | FastAPI (`sortify-ai`)                      | Klasifikasi gambar sampah via model CNN/SVM  |
| **Blockchain**         | Smart Contract ERC-1155 di Ethereum Sepolia | Minting & kepemilikan kartu edukasi on-chain |

### Alur Kerja Tingkat Tinggi

```
Pengguna unggah foto sampah
        │
        ▼
[ React Frontend ]
        │── POST /klasifikasi?model=cnn ──▶ [ FastAPI sortify-ai ]
        │                                        │
        │◀── { kategori, confidence, penjelasan }┘
        │
        │ (Kurator koreksi kategori & masukkan alamat penerima)
        │
        │── mintCard(to, cardId, amount) ──▶ [ Smart Contract ERC-1155 ]
        │                                     Sepolia: 0xb380...674B
        │◀── CardMinted event + Tx Hash ──────┘
        │
        └── Update Galeri & Riwayat Transaksi
```

Hanya akun yang telah didaftarkan sebagai **Kurator** di dalam smart contract (`isCurator[address] = true`) yang dapat memanggil fungsi `mintCard`. Pengguna biasa dapat melihat galeri kartu dan riwayat minting secara publik tanpa perlu wallet terhubung.

---

## ✅ Fitur Utama

### 1. Koneksi Wallet & Deteksi Jaringan

- Tombol **Connect Wallet** memanggil MetaMask melalui `ethers.BrowserProvider`.
- Otomatis mendeteksi apakah pengguna berada di jaringan **Ethereum Sepolia** (Chain ID `11155111`).
- Jika jaringan salah, tombol **Pindah ke Sepolia** muncul dan memanggil `wallet_switchEthereumChain` (menambahkan otomatis via `wallet_addEthereumChain` jika belum ada).
- Badge header menampilkan status akun: **Kurator Aktif • Sepolia** atau **Pengguna Biasa • Sepolia**.
- Mendengarkan event `accountsChanged` dan `chainChanged` dari MetaMask secara reaktif.

### 2. Unggah & Drag-and-Drop Foto Sampah

- Area **dropzone** mendukung klik (dialog file) maupun seret-dan-lepas (`drag & drop`) file gambar.
- Pratinjau gambar langsung ditampilkan setelah file dipilih.
- Format yang didukung: JPG, PNG (semua tipe `image/*`).

### 3. Pilihan Model Klasifikasi AI (CNN / SVM)

- Dropdown memilih model yang dikirim ke backend: `cnn` atau `svm`.
- Hasil klasifikasi mencakup: **kategori** (Organik / Anorganik / Kertas), **tingkat keyakinan** (confidence %), dan **penjelasan edukatif**.
- Jika confidence rendah, tampil peringatan `perlu_dicek` agar kurator lebih teliti.

### 4. Koreksi Kategori Final oleh Kurator

- Setelah hasil AI muncul, kurator dapat **mengubah kategori** melalui dropdown jika AI meleset.
- Kurator juga dapat menentukan **alamat wallet penerima** kartu (default: wallet kurator sendiri).
- Tombol **Setujui & Cetak Kartu** hanya aktif jika: wallet terhubung + jaringan Sepolia + akun terdaftar sebagai kurator di kontrak.

### 5. Minting Kartu ERC-1155 On-Chain

- Memanggil fungsi `mintCard(to, cardId, amount)` pada smart contract `SortifyCards`.
- Setelah konfirmasi blockchain, menampilkan: ID kartu, gas terpakai, dan tautan **Lihat Transaksi di Sepolia Etherscan**.
- Galeri dan riwayat transaksi diperbarui otomatis setelah minting sukses.

### 6. Galeri Kartu ERC-1155

- Menampilkan 3 kartu edukasi (ID #1 Organik, #2 Anorganik, #3 Kertas) dalam grid responsif.
- Data setiap kartu diambil langsung dari kontrak: `maxQuota`, `currentSupply`, `balanceOf`, dan `uri`.
- Gambar & metadata (nama, deskripsi, atribut) diambil dari **IPFS** via gateway Pinata (`ipfsToHttp`).
- Komponen `CardItem` menampilkan: badge ERC-1155, gambar IPFS, nama, deskripsi, jumlah dimiliki, dan sisa kuota.

### 7. Riwayat Transaksi Minting

- Mengambil event `CardMinted` dari smart contract menggunakan `contract.queryFilter` dengan fallback rentang blok (10.000 → 5.000 → 1.000 blok terakhir) untuk kompatibilitas RPC publik.
- Tabel menampilkan: **Tx Hash** (dengan tautan Sepolia Etherscan), **Kartu**, **Jumlah**, **Penerima**, **Nomor Blok**, dan **Status**.

---

## 🛠️ Tech Stack

| Kategori         | Paket                   | Versi    |
| ---------------- | ----------------------- | -------- |
| **UI Framework** | `react`                 | ^19.3.1  |
| **UI DOM**       | `react-dom`             | ^19.3.1  |
| **Build Tool**   | `vite`                  | ^8.3.6   |
| **React Plugin** | `@vitejs/plugin-react`  | ^6.1.2   |
| **Ethereum SDK** | `ethers`                | ^6.17.0  |
| **Linting**      | `eslint` + plugins      | ^10.14.0 |
| **Bahasa**       | JavaScript (ES Modules) | —        |

---

## 📁 Struktur Folder

```
sortify-frontend/
├── public/
│   ├── favicon.svg            # Ikon tab browser
│   └── icons.svg              # Sprite ikon SVG
│
├── src/
│   ├── assets/
│   │   └── hero.png           # Gambar aset statis
│   │
│   ├── components/
│   │   ├── CardGallery.jsx    # Grid pembungkus kartu ERC-1155
│   │   ├── CardItem.jsx       # Satu kartu: gambar IPFS, metadata, kuota
│   │   ├── TxHistory.jsx      # Tabel riwayat event CardMinted
│   │   └── UploadKlasifikasi.jsx  # Dropzone + klasifikasi AI + mint
│   │
│   ├── contracts/
│   │   └── SortifyCards-frontend.json  # ABI + alamat kontrak Sepolia
│   │
│   ├── hooks/
│   │   └── useWallet.js       # Custom hook: koneksi MetaMask & jaringan
│   │
│   ├── mocks/
│   │   ├── cards.js           # Data dummy kartu (pengembangan)
│   │   └── transactions.js    # Data dummy transaksi (pengembangan)
│   │
│   ├── services/
│   │   ├── api.js             # Fungsi fetch ke backend FastAPI
│   │   └── web3.js            # Fungsi Ethers.js: kontrak, IPFS, minting
│   │
│   ├── App.css                # File bawaan Vite (tidak digunakan aktif)
│   ├── App.jsx                # Root komponen: orkestrasi seluruh state
│   ├── index.css              # Stylesheet utama tema & layout aplikasi
│   └── main.jsx               # Entry point React DOM
│
├── .gitignore
├── eslint.config.js
├── index.html                 # Template HTML Vite
├── package.json
├── README.md
└── vite.config.js
```

---

## ⚙️ Prasyarat

Pastikan semua prasyarat berikut telah terpenuhi sebelum menjalankan proyek:

1. **Node.js** versi 18 atau lebih baru  
   Unduh dari [nodejs.org](https://nodejs.org/)

2. **Ekstensi MetaMask** terpasang di browser  
   Unduh dari [metamask.io](https://metamask.io/) dan tambahkan jaringan **Ethereum Sepolia Testnet**:
   - Chain ID: `11155111`
   - RPC URL: `https://ethereum-sepolia-rpc.publicnode.com`
   - Explorer: `https://sepolia.etherscan.io`

3. **Backend `sortify-ai` aktif** di `localhost:8000`  
   Pastikan server FastAPI klasifikasi sampah sudah berjalan:

   ```bash
   uvicorn api.main:app --reload
   ```

4. **Sepolia ETH** di wallet kurator (untuk membayar gas fee)  
   Dapatkan testnet ETH gratis di [sepoliafaucet.com](https://sepoliafaucet.com/)

5. **Akun terdaftar sebagai Kurator** di smart contract  
   Hanya pemilik kontrak (`owner`) yang dapat memanggil `setCurator(address, true)`.

---

## 🚀 Konfigurasi & Cara Menjalankan

### 1. Klona & Instalasi Dependensi

```bash
git clone https://github.com/rayzxnxu/sortify-frontend.git
cd sortify-frontend
npm install
```

### 2. Konfigurasi ABI & Alamat Kontrak

Pastikan file [`src/contracts/SortifyCards-frontend.json`](src/contracts/SortifyCards-frontend.json) berisi ABI dan alamat kontrak yang benar:

```json
{
  "address": "0xb3805146AA3d936934De0ebDEeb471668837674B",
  "abi": [ ... ]
}
```

> [!NOTE]
> File ini di-_import_ langsung oleh `src/services/web3.js`. Jika kontrak di-_redeploy_, perbarui field `address` di sini.

### 3. Konfigurasi URL API Backend (Opsional)

Secara default, frontend mengarah ke `http://127.0.0.1:8000`. Jika backend berjalan di alamat lain, buat file `.env` di root proyek:

```env
VITE_API_URL=http://127.0.0.1:8000
```

> [!IMPORTANT]
> Variabel env Vite **harus** diawali dengan `VITE_` agar dapat diakses di kode browser.

### 4. Jalankan Mode Pengembangan

```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:5173` (atau port lain yang tersedia). Vite mendukung **Hot Module Replacement (HMR)** — perubahan kode langsung terlihat di browser tanpa reload.

### 5. Build untuk Produksi

```bash
npm run build
```

Hasil build akan berada di folder `dist/`. Gunakan perintah berikut untuk pratinjau hasil build:

```bash
npm run preview
```

---

## 🗺️ Alur Penggunaan Aplikasi

```
1. Buka aplikasi di browser
         │
         ▼
2. Klik [Connect Wallet] → Setujui permintaan MetaMask
         │
         ├─ Jaringan bukan Sepolia? → Klik [Pindah ke Sepolia]
         │
         ▼
3. Pilih file gambar sampah (klik atau drag-and-drop ke dropzone)
         │
         ▼
4. Pilih model AI: CNN atau SVM dari dropdown
         │
         ▼
5. Klik [Klasifikasikan] → Tunggu hasil dari backend AI
         │
         ▼
6. Lihat rekomendasi AI: kategori, keyakinan %, dan penjelasan edukatif
         │
         ├─ Kategori salah? → Ubah via dropdown "Kategori Final"
         ├─ Penerima berbeda? → Isi kolom "Alamat Wallet Penerima"
         │
         ▼
7. Klik [Setujui & Cetak Kartu #X]
   (hanya aktif jika wallet kurator aktif di Sepolia)
         │
         ▼
8. MetaMask muncul → Konfirmasi transaksi → Bayar gas fee Sepolia ETH
         │
         ▼
9. Transaksi dikonfirmasi blockchain → Muncul notifikasi sukses + tautan Etherscan
         │
         ▼
10. Galeri Kartu ERC-1155 & Riwayat Transaksi diperbarui otomatis
```

> [!TIP]
> Kartu yang sudah dicetak dapat dilihat di galeri. Kolom **Dimiliki** pada kartu akan bertambah sesuai jumlah yang dicetak ke alamat wallet yang terhubung.

---

## 🖼️ Screenshot Antarmuka

### Halaman Awal — Belum Connect Wallet
*Halaman utama Sortify yang menampilkan status kontrak Sepolia, tombol Connect Wallet, dan area unggah foto sampah untuk klasifikasi AI.*

![Halaman awal sebelum connect wallet](screenshots/01_halaman_awal.png)

### Hasil Klasifikasi AI & Form Minting
*Tampilan rekomendasi kategori AI beserta skor keyakinan, penjelasan edukatif, dan panel tinjauan kurator sebelum mencetak kartu ERC-1155.*

![Hasil klasifikasi sampah dan form cetak kartu](screenshots/02_hasil_klasifikasi.png)

### Galeri Kartu ERC-1155
*Koleksi tiga kartu edukasi sampah (#1 Organik, #2 Anorganik, #3 Kertas) yang memuat aset IPFS beserta informasi kuota.*

![Galeri tiga kartu edukasi ERC-1155](screenshots/03_galeri_kartu.png)

### Riwayat Transaksi Minting (Sepolia)
*Daftar log transaksi pencetakan kartu yang telah terkonfirmasi di jaringan Ethereum Sepolia Testnet.*

![Tabel riwayat transaksi minting dengan tautan Etherscan](screenshots/04_riwayat_transaksi.png)

---

## 🔗 Smart Contract

| Atribut           | Nilai                                                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Nama Kontrak**  | `SortifyCards`                                                                                                                  |
| **Standar Token** | ERC-1155 (Multi-Token)                                                                                                          |
| **Jaringan**      | Ethereum Sepolia Testnet                                                                                                        |
| **Alamat**        | [`0xb3805146AA3d936934De0ebDEeb471668837674B`](https://sepolia.etherscan.io/address/0xb3805146AA3d936934De0ebDEeb471668837674B) |
| **Explorer**      | [Lihat di Sepolia Etherscan](https://sepolia.etherscan.io/address/0xb3805146AA3d936934De0ebDEeb471668837674B)                   |

### Fungsi Kontrak yang Digunakan Frontend

| Fungsi                         | Tipe         | Keterangan                                  |
| ------------------------------ | ------------ | ------------------------------------------- |
| `isCurator(address)`           | `view`       | Cek apakah alamat terdaftar sebagai kurator |
| `mintCard(to, cardId, amount)` | `nonpayable` | Cetak kartu (hanya kurator)                 |
| `balanceOf(account, id)`       | `view`       | Cek jumlah kartu yang dimiliki              |
| `uri(cardId)`                  | `view`       | Ambil URI metadata IPFS kartu               |
| `maxQuota(cardId)`             | `view`       | Kuota maksimum cetak per kartu              |
| `currentSupply(cardId)`        | `view`       | Jumlah kartu yang sudah dicetak             |

### Pemetaan Kartu

| ID Token | Kategori      | Deskripsi Singkat                                       |
| -------- | ------------- | ------------------------------------------------------- |
| `#1`     | **Organik**   | Sampah dari bahan hayati, dapat terurai biologis        |
| `#2`     | **Anorganik** | Sampah nonhayati seperti plastik dan logam              |
| `#3`     | **Kertas**    | Objek berbahan kertas/karton yang dipisahkan tersendiri |

---

## 👥 Tim Pengembang Sortify

| Nama | Peran | Tanggung Jawab |
| --- | --- | --- |
| **Dinda Triamita**<br>(246651028) | Lead AI Engineer, Backend API & Integrasi Frontend Web3 | Kurasi dataset Kaggle (8 sub-kelas menjadi 3 kelas target, 6.571 citra), split bebas kebocoran data (70/15/15 baseline & 80/10/10 produksi), pelatihan & evaluasi MobileNetV2, CNN Kustom, dan SVM, REST API FastAPI (validasi 5 MB, koreksi EXIF, ambang 0.6, grounded prompting Gemini LLM + fallback), antarmuka dasar Frontend Web3 (`sortify-frontend`), serta koordinasi owner/multi-kurator dan saldo gas SepoliaETH |
| **Dika Saputri**<br>(246651013) | Smart Contract ERC-1155, Blockchain Testing & IPFS Engineer | Implementasi `SortifyCards.sol` (ERC-1155 & Ownable), kontrol akses multi-kurator, kuota write-once 100 token/kartu, pola keamanan CEI pada `mintCard`, automated testing & code coverage Hardhat (12 skenario, 95,65%), pinning aset & metadata JSON ke Pinata IPFS, deployment & inisialisasi Sepolia, serta ekspor ABI ke frontend |
| **Dela Saputri**<br>(246651016) | UI/UX Flow Designer, Kurasi Materi & Dokumentasi Laporan | Perancangan diagram arsitektur sistem dan User Flow, kurasi materi edukasi sampah (`api/katalog.json`) serta aset visual 3 kartu edukasi, penyusunan & penyelarasan Proposal dan Laporan Akhir Proyek Terpadu, slide presentasi, dan perapian arsip pengumpulan proyek |
| **Sri Wahyuni**<br>(246651011) | Quality Assurance, Kurator Testnet, Usability Testing & Video Demo | Instalasi mandiri & pengujian fungsional end-to-end lokal (`localhost:5173`), peran akun kurator kedua on-chain di Sepolia, pengujian 6 skenario alur terpadu, koordinasi usability testing (3 responden), serta perekaman video demonstrasi dan pengumpulan bukti transaksi Sepolia |

> **Catatan:** Pembagian peran di atas mencerminkan penyesuaian internal tim selama tahap pengembangan dan integrasi sistem agar selaras dengan Log Kontribusi Kerja Individu.

---

## 📄 Lisensi

Hak Cipta © 2026 Tim Sortify (Kelompok 6 — D4 Teknik Informatika Multimedia, Politeknik Negeri Samarinda).  
Repositori ini disusun untuk keperluan proyek akhir dan audit penilaian akademik. Penggunaan, distribusi, atau publikasi terbuka memerlukan persetujuan seluruh anggota tim.

---

<p align="center">Tim Sortify (Kelompok 6) — Edukasi Pilah Sampah Berbasis AI & Blockchain</p>
