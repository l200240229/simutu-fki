# Sistem Monitoring & Evaluasi Penjaminan Mutu FKI UMS

Sistem aplikasi monitoring, evaluasi, dan audit mutu internal (AMI) terpadu untuk **Fakultas Komunikasi dan Informatika (FKI), Universitas Muhammadiyah Surakarta (UMS)**, dibangun sesuai dengan kebutuhan spesifikasi arahan pimpinan (Bu Maryam) dan diselaraskan dengan identitas visual resmi [fki.ums.ac.id](https://fki.ums.ac.id/).

---

## 🎨 Identitas Visual & Warna Khas UMS

Warna antarmuka frontend mengadopsi standar identitas visual UMS & situs resmi [fki.ums.ac.id](https://fki.ums.ac.id/):
- **Deep Navy Blue (UMS):** `#002b66` (Header, navbar utama, judul dokumen resmi)
- **Primary Blue (FKI UMS):** `#045cb4` / `#046bd2` (Tombol aksi, tab navigasi aktif, highlight metrik)
- **Accent Yellow/Gold (UMS):** `#f5890e` / `#f16c06` (Border aksen, badge perhatian, status penting)
- **Neutral Surface:** `#f8fafc` & `#ffffff` (Latar belakang bersih, kartu metrik)
- **Tipografi:** Inter & Poppins

---

## 🚀 Fitur Utama Sistem

1. **Manajemen Pengguna (Role Utama FKI & Prodi)**
   - Mendukung multi-role:
     - `admin`: Super Admin Sistem FKI
     - `fki_leader`: Dekanat / Gugus Jaminan Mutu (GJM) Fakultas (Dr. Maryam)
     - `prodi_leader`: Pimpinan Program Studi (Kaprodi Teknik Informatika & Kaprodi Ilmu Komunikasi)
     - `auditor`: Auditor Mutu Internal (AMI)
     - `dosen`: Dosen Pengampu Mata Kuliah
   - CRUD pengguna lengkap dengan NIP/NIDN, unit kerja, kontak, dan status akun.
   - Dilengkapi fitur **Role Switcher** di bagian header untuk kemudahan simulasi dan demonstrasi seluruh perspektif peran.

2. **Integrasi Data (Koneksi API dari Sistem Lain) & Sinkronisasi Dosen Asli**
   - **Tarik Otomatis 64 Dosen Asli FKI:** Terhubung langsung ke website resmi `https://fki.ums.ac.id/wp-json/wp/v2/pages/39` untuk menyinkronkan seluruh daftar dosen pengajar FKI UMS (Teknik Informatika & Ilmu Komunikasi) ke database sistem secara real-time.
   - **STAR UMS:** Sinkronisasi perkuliahan, kehadiran 16 sesi RPS, dan data nilai akhir mahasiswa.
   - **Portal EDOM UMS:** Mengambil data kuesioner evaluasi dosen oleh mahasiswa secara otomatis.
   - **Modul Import Excel / CSV STAR UMS & EDOM:** Memungkinkan unggah berkas spreadsheet rekap nilai/EDOM secara fleksibel tanpa harus bergantung pada pembukaan port server BTI kampus.
   - Dilengkapi tombol download template resmi Excel untuk kemudahan administrasi.

3. **Data Perkuliahan & Evaluasi Dosen (Menu Baru)**
   - Menampilkan 34 kelas perkuliahan aktif (Teknik Informatika & Ilmu Komunikasi).
   - Menghubungkan mata kuliah dengan dosen pengampu asli FKI, jumlah mahasiswa, keterlaksanaan 16 pertemuan RPS, skor EDOM (skala 4.0), dan rata-rata IP/kelulusan.
   - Menghitung agregat persentase mutu secara otomatis.

4. **Pengolahan Data Monev Mutu**
   - Rekapitulasi indikator mutu per kategori:
     - *Standar Pembelajaran*
     - *Kualifikasi Dosen & EDOM*
     - *Penelitian & Publikasi Kolaboratif*
     - *Sarana & Laboratorium Komputer*
     - *Kepuasan Layanan Mahasiswa*
   - Status evaluasi otomatis (*Melampaui*, *Memenuhi*, *Belum Memenuhi*).
   - Filter berdasarkan Program Studi (Teknik Informatika, Ilmu Komunikasi, Fakultas FKI).
   - Tombol cepat **"Buat RTL"** langsung dari baris indikator yang memerlukan tindakan peningkatan.

4. **Form Pengisian Evaluasi dan Rencana Tindak Lanjut (RTL)**
   - Formulir pengisian tindak lanjut temuan evaluasi:
     - Temuan Evaluasi & Akar Masalah (*Root Cause*)
     - Rencana Tindak Lanjut (*Action Plan*)
     - Penanggung Jawab (*PIC*)
     - Target Batas Waktu Penyelesaian
     - Realisasi / Catatan Perkembangan (*Progress Notes*)
   - **Modul Verifikasi & Feedback Dekanat/GJM:** Pimpinan Fakultas (Dr. Maryam / Dekan) dapat memberikan arahan resmi dan mengubah status menjadi *Terverifikasi*.

5. **Generate Laporan & Versi Laporan (Per Periode)**
   - Membuat versi laporan berkala per semester (*v1.0-Draft*, *v1.1-Revisi*, *v2.0-Final*).
   - Snapshot kalkulasi statistik ketercapaian mutu otomatis tersimpan dalam versi laporan.
   - **Preview Dokumen Resmi:** Dilengkapi Kop Surat resmi FKI UMS dan blok tanda tangan Dekan.
   - **Ekspor Dokumen:**
     - **Download PDF Resmi:** Format dokumen standar A4 lengkap dengan KOP, tabel evaluasi, tabel RTL, dan stempel digital pengesahan Dekan.
     - **Download Excel (.xlsx):** File spreadsheet multi-sheet (Indikator Mutu & Rencana Tindak Lanjut).

---

## 🛠️ Arsitektur Teknologi

- **Backend:** Laravel 9 (PHP 8.0+)
  - Arsitektur RESTful API
  - Database: SQLite (portabel & zero-configuration di `database/database.sqlite`, dapat dialihkan ke MySQL XAMPP jika diperlukan)
  - CORS Middleware terkonfigurasi untuk React
- **Frontend:** React 19 + Vite 8
  - Styling: Tailwind CSS v4 (dengan palet warna resmi FKI UMS)
  - Ikon: Lucide React
  - Export Dokumen: jsPDF, jsPDF-autotable, dan SheetJS (xlsx)
  - HTTP Client: Axios dengan integrasi proxy Vite

---

## 💻 Cara Menjalankan Aplikasi

### Opsi 1: Menjalankan Sekaligus (Windows Shortcut)
Cukup klik dua kali file `run-dev.bat` pada folder utama proyek.

### Opsi 2: Menjalankan Secara Manual

**1. Jalankan Backend (Laravel API):**
```bash
cd backend
php artisan serve --port=8000
```
Backend berjalan di: `http://127.0.0.1:8000`

**2. Jalankan Frontend (React + Vite):**
```bash
cd frontend
npm run dev
```
Buka browser di: `http://localhost:5173`

---

## 👤 Akun Demo & Simulasi Peran

Anda dapat langsung berganti akun melalui dropdown **Role Switcher** di sudut kanan atas antarmuka web, atau login dengan akun berikut (Password: `password`):

| Peran (Role) | Nama Pengguna | Email | Unit |
|---|---|---|---|
| Dekanat / GJM FKI | Dr. Maryam, S.Kom., M.Eng. | `maryam@ums.ac.id` | FKI |
| Kaprodi Informatika | Kaprodi Teknik Informatika | `kaprodi.ti@ums.ac.id` | Teknik Informatika |
| Kaprodi Ilmu Komunikasi | Kaprodi Ilmu Komunikasi | `kaprodi.ilkom@ums.ac.id` | Ilmu Komunikasi |
| Super Admin | Admin Sistem FKI | `admin@fki.ums.ac.id` | FKI |
| Auditor AMI | Auditor Mutu Internal (AMI) | `auditor.ami@ums.ac.id` | FKI |

---

## 📁 Struktur Direktori

```
Sistem FKI/
├── backend/                  # REST API Laravel 9
│   ├── app/
│   │   ├── Http/Controllers/Api/  # Auth, User, Evaluation, FollowUp, Report, Integration
│   │   └── Models/                # User, AcademicPeriod, EvaluationRecord, FollowUpAction, ReportVersion, ApiIntegration
│   ├── database/
│   │   ├── migrations/            # 5 Skema tabel MONEV FKI
│   │   └── seeders/               # Data awal FKI UMS
│   └── routes/api.php             # 39 Endpoint REST API
├── frontend/                 # Single Page Application React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/            # Header khas UMS, Navbar, NavigationTabs
│   │   ├── context/               # AuthContext & Role Switcher
│   │   ├── pages/                 # Dashboard, UserManagement, ApiIntegration, EvaluationData, FollowUpAction, ReportVersions
│   │   ├── services/              # Axios API Client
│   │   └── utils/                 # PDF & Excel Generator
├── run-dev.bat               # Launcher instan Windows
└── README.md
```
