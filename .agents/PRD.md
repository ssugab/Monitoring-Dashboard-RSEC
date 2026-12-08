# PRODUCT REQUIREMENTS DOCUMENT (PRD) — UNIFIED EDITION

**Nama Aplikasi:** HINTS IT Operations, Readiness Monitoring

**Versi:** 1.0 (Unified Master PRD)

**Target Pengguna:** Tim IT Support, Teknisi IT, Programmer/QA SIMRS, dan IT Supervisor / Mentor RSUD

**Tujuan Utama:** Mendigitalkan dokumentasi monitoring kesiapan perangkat IT poli/ruangan (termasuk kondisi normal maupun temuan gangguan), melacak tindak lanjut temuan dan jadwal preventive maintenance, menyediakan analitik evaluasi bulanan.

---

## 1. BATASAN SISTEM (IN-SCOPE & OUT-OF-SCOPE)

### 1.1 In-Scope (Wajib Dibangun)

1. **Overview Dashboard:** Ringkasan KPI berbasis data aktual, grafik distribusi hasil inspeksi, gangguan per kategori/lokasi, perangkat bermasalah berulang, dan ringkasan maintenance.
2. **Monitoring Session Management (Batch Entry):** Pencatatan inspeksi banyak perangkat dalam satu sesi kunjungan ruangan/poli dengan 4 tipe sesi: `Monitoring Rutin`, `Monitoring yang Ditugaskan`, `Inspeksi Lanjutan`, dan `Maintenance Pencegahan`.
3. **Device Reference & Inspection Records:** Referensi perangkat ringan (tanpa fitur inventaris gudang) dengan penyimpanan *snapshot* historis saat inspeksi dilakukan, mencakup kategori wajib RSUD: `Komputer`, `Jaringan`, `Printer`, `Finger BPJS`, `Webcam BPJS`, dan `Lainnya`.
4. **Finding & Follow-up Documentation (dengan Audit Trail):** Pencatatan temuan masalah dari hasil inspeksi beserta riwayat transisi status kronologis `Butuh Ditindaklanjuti` $\rightarrow$ `Dilaporkan` $\rightarrow$ `Dalam Proses` $\rightarrow$ `Menunggu` $\rightarrow$ `Diselesaikan` $\rightarrow$ `Verified`, serta opsi `Dibuka Kembali`).
5. **One-Click WhatsApp Report Formatter:** Tombol salin teks rekap hasil sesi monitoring/patroli pagi ke clipboard agar mudah ditempel ke grup WhatsApp IT.
6. **Preventive Maintenance Schedule & Execution:** Penjadwalan pemeliharaan rutin yang eksekusinya terintegrasi langsung dengan form *Monitoring Session*.
7. **Reports & Analytics:** Laporan harian, mingguan, bulanan, dan rentang tanggal kustom dengan fitur export CSV.
8. **SIMRS QA Testing Workflow & Defect Tracker (Modul Terpisah):** Manajemen skenario pengujian aplikasi SIMRS (7 tahap QA workflow) dan pencatatan *defect/bug* sebelum rilis ke production.

### 1.2 Out-of-Scope (DILARANG Dibangun)

- **Helpdesk Ticketing & Knowledge Base:** Sudah dibangun oleh tim/peserta magang lain. Jangan membuat form pelaporan keluhan untuk perawat/user umum atau portal artikel tutorial.
- **Full IT Asset Inventory:** Sudah dikelola bagian gudang. Jangan menambahkan harga beli, vendor, penyusutan, pengadaan, atau siklus hidup aset finansial.
- **Real-Time / Automated Network Monitoring:** Tidak ada auto-ping, SNMP, agent background, atau klaim persentase *uptime* perangkat. Status perangkat murni berasal dari pencatatan inspeksi terakhir.
- **Integrasi Eksternal & Data Pasien:** Tidak terhubung ke WhatsApp API otomatis, database ticketing lain, atau database SIMRS production. Dilarang keras menampilkan/menyimpan NIK, No. RM, atau nama pasien asli.

---

## 2. TECH STACK & ATURAN IMPLEMENTASI (WAJIB)

- **Target Tahap Awal:** High-Fidelity Interactive and Responsive Prototype menggunakan data dummy realistis khas RSUD di Indonesia dengan state management yang reaktif (CRUD sesi, update status finding, filter dashboard berjalan penuh di browser). 
- **Target Arsitektur Produksi:** 
  - **Frontend:** React (Inertia / API) menggunakan **JavaScript ES6+ murni `.jsx`)**. **DILARANG menggunakan TypeScript** `.ts.tsx`**)**, interface, atau anotasi tipe apa pun. 
  - **Styling & Komponen:** Tailwind CSS & ui.shadcn.com/, `lucide-react` untuk ikon, serta library chart ringan `recharts` atau komponen grafik SVG responsif). 
  - **Backend & Database (untuk fase integrasi):** Laravel 13 (PHP 8.5) dan PostgreSQL. 
  - **Bahasa Antarmuka:** Seluruh label UI, status, tombol, dan data dummy wajib menggunakan **Bahasa Indonesia** yang profesional dan natural untuk operasional rumah sakit.

---

## 3. USER ROLES & PERMISSIONS

1. **IT Technician / Staff QA (Peserta Magang):** Membuat sesi monitoring, mengisi checklist perangkat, mencatat finding, memperbarui progres tindak lanjut, menyalin laporan WA, mengeksekusi maintenance, serta membuat/menjalankan QA Test Case & Defect.
2. **IT Supervisor / Mentor:** Memantau seluruh dashboard, meninjau detail temuan & riwayat status, memverifikasi penyelesaian `Verified`), mengevaluasi laporan bulanan, dan memantau status QA sebelum rilis SIMRS.
3. **Administrator:** Mengelola akun pengguna, master lokasi (Gedung/Lantai/Poli), referensi perangkat, dan template checklist per kategori perangkat.

---

## 4. SPESIFIKASI MODUL & FITUR UTAMA

### 4.1 Overview Dashboard

- **Summary KPI Cards (mengikuti filter periode):** Total Sesi Monitoring, Total Perangkat Diperiksa, Hasil `Normal`, Hasil `Needs Attention`, Hasil `Problem Found`, Temuan `Perlu Tindak Lanjut`, Temuan `Resolved & Verified`, serta Jadwal Maintenance `Mendatang` & `Overdue`).
- **Visualisasi Grafik (murni dari data tersimpan, tanpa angka persentase fiktif):**
  1. Distribusi Hasil Inspeksi `Normal`, `Needs Attention`, `Problem Found`).
  2. Jumlah Temuan per Kategori Perangkat `Komputer`, `Jaringan`, `Printer`, `Finger BPJS`, `Webcam BPJS`).
  3. Jumlah Temuan per Lokasi / Poli.
  4. Daftar Perangkat dengan Gangguan Berulang (berdasarkan `Device Reference`).
  5. Tren Temuan Bulanan & Ringkasan Penyelesaian Preventive Maintenance.
- **Widget Aksi Cepat:** Daftar *Pending Follow-ups* dan *Aktivitas Monitoring Terbaru*.

### 4.2 Monitoring Session & Batch Inspection (Core Feature)

- **Konsep UX:** Satu sesi monitoring dilakukan pada satu lokasi/poli dan memuat banyak perangkat sekaligus dalam tampilan tabel/kartu cepat (*batch entry*) tanpa berpindah halaman per perangkat.
- **4 Tipe Sesi Monitoring:**
  1. `Monitoring Rutin` (misal: patroli kesiapan pagi poli pukul 07.30 WIB).
  2. `Assigned Monitoring` (pengecekan khusus berdasarkan penugasan mentor, memuat kolom catatan/referensi penugasan).
  3. `Inspeksi Lanjutan` (pengecekan ulang yang terhubung ke ID *Finding* tertentu).
  4. `Maintenance Pencegahan` (eksekusi yang terhubung ke ID *Maintenance Schedule*).
- **Template Checklist Berdasarkan Kategori Perangkat (Opsi item: `Normal`, `Needs Attention`, `Problem`, `Not Checked`, `N/A`):**
  - **Komputer:** Kondisi fisik, daya & startup, performa umum, kapasitas penyimpanan, koneksi jaringan, akses aplikasi SIMRS/PACS/HINTS.
  - **Jaringan:** Kondisi fisik perangkat/switch, lampu indikator, kondisi kabel LAN/konektor, verifikasi konektivitas jaringan lokal/internet.
  - **Printer:** Kondisi fisik, daya, ketersediaan kertas, pemeriksaan *paper jam*, fungsi cetak lokal, fungsi *printer sharing*.
  - **Finger BPJS:** Kondisi fisik & kabel USB, lampu indikator sensor, deteksi perangkat di PC, uji pembacaan sidik jari pada aplikasi BPJS.
  - **Webcam BPJS:** Kondisi fisik & kabel USB, deteksi kamera di sistem, kualitas/fokus tangkapan gambar untuk validasi wajah (FRISTA).
- **Status Hasil Inspeksi Perangkat (Terpisah dari Status Follow-up):**
  - `Normal`: Tidak ada masalah (tetap wajib tersimpan di riwayat).
  - `Needs Attention`: Perlu perhatian/pemantauan, belum menghambat layanan.
  - `Problem Found`: Ditemukan gangguan nyata (wajib mengisi deskripsi masalah dan otomatis memicu pembuatan record *Finding*).
- **Fitur Salin Laporan WhatsApp:** Pada halaman detail sesi, tersedia tombol **"Salin Laporan ke WA"** yang menyusun ringkasan rapi (Tanggal, Poli/Lokasi, Petugas, daftar perangkat `Normal`, dan detail perangkat `Problem Found`) ke clipboard.

### 4.3 Finding & Follow-up Management (dengan Chronological Audit Trail)

- Hanya dibuat jika hasil inspeksi adalah `Needs Attention` atau `Problem Found`.
- **Alur Status Tindak Lanjut:**

  `Needs Follow-up` $\rightarrow$ `Reported` (sudah diinfokan ke grup WA/mentor) $\rightarrow$ `In Progress` $\rightarrow$ `Waiting / Escalated` $\rightarrow$ `Resolved` $\rightarrow$ `Verified`.
- **Aturan Bisnis Ketat:**
  - Setiap perubahan status wajib mencatat entri baru di tabel riwayat `previous_status`, `new_status`, `changed_by`, `changed_at`, `change_note`). Riwayat lama tidak boleh ditimpa atau dihapus.
  - Status `Resolved` wajib menyertakan catatan penyelesaian `resolution_notes`).
  - Status `Verified` mencatat waktu dan pihak yang memverifikasi.
  - Temuan berstatus `ResolvedVerified` dapat dibuka kembali `Reopened`) jika kendala berulang, dengan tetap mempertahankan riwayat sebelumnya.

### 4.4 Preventive Maintenance

- Pembuatan jadwal rutin `One-time`, `Weekly`, `Monthly`, `Custom`) untuk kategori perangkat atau perangkat spesifik di lokasi tertentu.
- Status jadwal: `Scheduled`, `Due`, `Overdue` (dihitung otomatis dari tanggal jatuh tempo), `Completed`, `Cancelled`.
- **Eksekusi Terpadu:** Saat teknisi menjalankan maintenance, sistem membuka form *Monitoring Session* bertipe `Preventive Maintenance` yang sudah terisi perangkat/lokasi terkait, sehingga tidak ada duplikasi form inspeksi.

### 4.5 Reports & Analytics

- Filter periode: Harian, Mingguan, Bulanan, dan Rentang Tanggal Kustom.
- Memisahkan dengan tegas metrik **Hasil Inspeksi**, **Status Tindak Lanjut Finding**, dan **Status Eksekusi Maintenance**.
- Menyediakan tombol **Export CSV** yang fungsional pada prototipe.

---

## 5. STRUKTUR NAVIGASI (SIDEBAR)

Gunakan pemisahan dua grup menu yang jelas:

**Grup 1: Operasional Infrastruktur IT**

1. **Dashboard Overview**
2. **Sesi Monitoring** (Daftar Sesi, Buat Sesi Baru, Riwayat Inspeksi)
3. **Temuan & Tindak Lanjut** (Semua Temuan, Perlu Tindak Lanjut)
4. **Preventive Maintenance** (Jadwal & Riwayat Maintenance)
5. **Laporan & Analitik** (Rekap Periode & Export CSV)
6. **Referensi Data** (Daftar Perangkat, Lokasi/Poli, Template Checklist.

---

## 6. MODEL DATA RELASIONAL (KONSEP POSTGRESQL)

1. `users`: `id`, `name`, `username`, `password_hash`, `role`, `is_active`
2. `locations`: `id`, `building_name`, `floor_name`, `room_name` (contoh: Gedung Rawat Jalan, Lantai 1, Poli Anak / Loket SEP 1)
3. `device_references`: `id`, `device_label`, `device_category` `komputer`, `jaringan`, `printer`, `finger_bpjs`, `webcam_bpjs`, `lainnya`), `location_id`, `optional_asset_code`, `is_active`
4. `monitoring_sessions`: `id`, `session_type`, `session_date`, `start_time`, `end_time`, `inspector_id`, `location_id`, `assignment_reference`, `maintenance_schedule_id`, `notes`, `status`
5. `inspection_records`: `id`, `session_id`, `device_reference_id`, `device_label_snapshot`, `device_category_snapshot`, `location_snapshot`, `inspection_result` `normal`, `needs_attention`, `problem_found`), `notes`, `inspected_at`, `inspected_by`
6. `checklist_templates` & `checklist_items` & `inspection_checklist_results`: menyimpan template checklist per kategori perangkat dan hasil per itemnya.
7. `findings`: `id`, `inspection_record_id`, `issue_title`, `issue_description`, `issue_category`, `impact_level`, `current_follow_up_status`, `resolution_notes`, `resolved_at`, `verified_at`
8. `finding_status_histories`: `id`, `finding_id`, `previous_status`, `new_status`, `changed_by`, `changed_at`, `change_note`
9. `maintenance_schedules` & `maintenance_records`: menyimpan jadwal rutin, frekuensi, `next_due_date`, dan relasi ke `monitoring_session_id` saat dieksekusi.

---

## 7. INSTRUKSI EKSEKUSI UNTUK AI AGENT

1. Pahami seluruh spesifikasi PRD v2.0 ini sebelum menulis kode.
2. Sebelum menghasilkan kode komponen, tampilkan secara ringkas: (a) Sitemap aplikasi, (b) Alur utama pengguna, dan (c) Rancangan struktur form *Batch Monitoring Session*.
3. Bangun prototipe web interaktif yang lengkap, responsif (desktop-first namun nyaman di tablet/HP saat keliling poli), dan bersih dengan konvensi warna semantik:
   - **Hijau:** `Normal` / `Verified` / `Completed` / `Pass`
   - **Kuning/Amber:** `Needs Attention` / `In Progress` / `Due` / `Need Retest`
   - **Merah:** `Problem Found` / `Overdue` / `Fail` / `Critical`
   - **Biru:** `Reported` / `Scheduled`
   - **Abu-abu:** `Draft` / `Pending` / `Not Checked`
4. Pastikan seluruh perhitungan kartu KPI, grafik analitik, dan fitur *Export CSV* berjalan dinamis mengikuti perubahan data dummy di state React.

