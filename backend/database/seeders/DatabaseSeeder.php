<?php

namespace Database\Seeders;

use App\Models\AcademicPeriod;
use App\Models\ApiIntegration;
use App\Models\EvaluationRecord;
use App\Models\FollowUpAction;
use App\Models\ReportVersion;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        // 1. Seed Users Pimpinan & Kaprodi Seluruh Program Studi di FKI UMS
        $admin = User::create([
            'name' => 'Admin IT & Sistem FKI',
            'email' => 'admin@fki.ums.ac.id',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'unit' => 'Fakultas FKI',
            'nip_nidn' => '198701012015041001',
            'phone' => '081234567890',
            'status' => 'aktif',
        ]);

        $dekan = User::create([
            'name' => 'Dr. Ir. Endah Sudarmilah, S.T., M.Eng.',
            'email' => 'endah.sudarmilah@ums.ac.id',
            'password' => Hash::make('password'),
            'role' => 'fki_leader',
            'unit' => 'Fakultas FKI',
            'nip_nidn' => '0620057401',
            'phone' => '081229988776',
            'status' => 'aktif',
        ]);

        $auditor = User::create([
            'name' => 'Endang Wahyu Pamungkas, S.Kom., M.Kom., Ph.D.',
            'email' => 'endang.wahyu@ums.ac.id',
            'password' => Hash::make('password'),
            'role' => 'auditor', // Wakil Dekan I (Akademik & Penjaminan Mutu)
            'unit' => 'Fakultas FKI',
            'nip_nidn' => '0618038801',
            'phone' => '081556677889',
            'status' => 'aktif',
        ]);

        $buMaryam = User::create([
            'name' => 'Maryam, S.Kom., M.Eng.',
            'email' => 'maryam@ums.ac.id',
            'password' => Hash::make('password'),
            'role' => 'dosen', // Dosen Teknik Informatika & Tim GJM FKI
            'unit' => 'S1 Teknik Informatika',
            'nip_nidn' => '0622109004',
            'phone' => '081398765432',
            'status' => 'aktif',
        ]);

        // Kaprodi 6 Program Studi Resmi FKI UMS
        $kaprodiTI = User::create([
            'name' => 'Dedi Gunawan, S.T., M.Sc., Ph.D.',
            'email' => 'dedi.gunawan@ums.ac.id',
            'password' => Hash::make('password'),
            'role' => 'prodi_leader',
            'unit' => 'S1 Teknik Informatika',
            'nip_nidn' => '0614058201',
            'phone' => '081223344556',
            'status' => 'aktif',
        ]);

        $kaprodiIlkom = User::create([
            'name' => 'Sidiq Setyawan, S.I.Kom., M.I.Kom.',
            'email' => 'sidiq.setyawan@ums.ac.id',
            'password' => Hash::make('password'),
            'role' => 'prodi_leader',
            'unit' => 'S1 Ilmu Komunikasi',
            'nip_nidn' => '0628048402',
            'phone' => '081334455667',
            'status' => 'aktif',
        ]);

        $kaprodiSI = User::create([
            'name' => 'Dr. Eng. Yusuf Sulistyo Nugroho, S.T., M.Eng.',
            'email' => 'yusuf.sulistyo@ums.ac.id',
            'password' => Hash::make('password'),
            'role' => 'prodi_leader',
            'unit' => 'S1 Sistem Informasi',
            'nip_nidn' => '0614078701',
            'phone' => '081233445588',
            'status' => 'aktif',
        ]);

        $kaprodiAI = User::create([
            'name' => 'Widi Widayat, S.Kom., M.Eng.',
            'email' => 'widi.widayat@ums.ac.id',
            'password' => Hash::make('password'),
            'role' => 'prodi_leader',
            'unit' => 'S1 Kecerdasan Buatan (AI)',
            'nip_nidn' => '0612089201',
            'phone' => '081344556699',
            'status' => 'aktif',
        ]);

        $kaprodiS2 = User::create([
            'name' => 'Dr. Fajar Suryawan, M.Eng.Sc.',
            'email' => 'fajar.suryawan@ums.ac.id',
            'password' => Hash::make('password'),
            'role' => 'prodi_leader',
            'unit' => 'S2 Magister Informatika',
            'nip_nidn' => '0612067701',
            'phone' => '081255667700',
            'status' => 'aktif',
        ]);

        $kaprodiS3 = User::create([
            'name' => 'Prof. Heru Supriyono, M.Sc., Ph.D.',
            'email' => 'heru.supriyono@ums.ac.id',
            'password' => Hash::make('password'),
            'role' => 'prodi_leader',
            'unit' => 'S3 Doktor Informatika',
            'nip_nidn' => '0603097101',
            'phone' => '081266778811',
            'status' => 'aktif',
        ]);

        // 2. Seed Academic Periods Terbaru (2026/2027)
        $periodGasal26 = AcademicPeriod::create([
            'code' => '2026/2027-GASAL',
            'name' => 'Semester Gasal 2026/2027',
            'academic_year' => '2026/2027',
            'semester' => 'Gasal',
            'start_date' => '2026-09-01',
            'end_date' => '2027-01-31',
            'status' => 'aktif',
            'description' => 'Periode berjalan saat ini untuk Monitoring & Evaluasi Mutu Pembelajaran FKI UMS',
        ]);

        $periodGenap25 = AcademicPeriod::create([
            'code' => '2025/2026-GENAP',
            'name' => 'Semester Genap 2025/2026',
            'academic_year' => '2025/2026',
            'semester' => 'Genap',
            'start_date' => '2026-02-01',
            'end_date' => '2026-07-31',
            'status' => 'selesai',
            'description' => 'Periode evaluasi semester lalu selesai dan arsip laporan resmi tersimpan',
        ]);

        $periodGasal25 = AcademicPeriod::create([
            'code' => '2025/2026-GASAL',
            'name' => 'Semester Gasal 2025/2026',
            'academic_year' => '2025/2026',
            'semester' => 'Gasal',
            'start_date' => '2025-09-01',
            'end_date' => '2026-01-31',
            'status' => 'arsip',
            'description' => 'Arsip periode tahun akademik sebelumnya',
        ]);

        // 3. Seed API Integrations
        ApiIntegration::create([
            'system_key' => 'STAR_UMS',
            'system_name' => 'STAR UMS (Sistem Akademik Terpadu)',
            'endpoint_url' => 'https://api-star.ums.ac.id/v2/fki/academic-sync',
            'auth_type' => 'bearer',
            'status' => 'connected',
            'last_synced_at' => now()->subHours(2),
            'total_records_synced' => 2850,
            'last_response_summary' => [
                'status_code' => 200,
                'prodi_synced' => [
                    'S1 Teknik Informatika',
                    'S1 Ilmu Komunikasi',
                    'S1 Sistem Informasi',
                    'S1 Kecerdasan Buatan (AI)',
                    'S2 Magister Informatika',
                    'S3 Doktor Informatika'
                ],
                'total_mata_kuliah' => 210,
                'total_dosen' => 64,
                'sync_duration_ms' => 450,
            ],
            'notes' => 'Integrasi jadwal, absensi kuliah, dan nilai akhir mahasiswa per semester',
        ]);

        ApiIntegration::create([
            'system_key' => 'EDOM_PORTAL',
            'system_name' => 'Portal EDOM Mahasiswa UMS',
            'endpoint_url' => 'https://edom-api.ums.ac.id/v1/survey/recap-fki',
            'auth_type' => 'api_key',
            'status' => 'connected',
            'last_synced_at' => now()->subHours(4),
            'total_records_synced' => 5420,
            'last_response_summary' => [
                'status_code' => 200,
                'total_kuesioner' => 5420,
                'rerata_skor_fakultas' => 3.79,
                'responden_rate' => '91.2%',
            ],
            'notes' => 'Sinkronisasi kuesioner evaluasi dosen oleh mahasiswa tiap akhir perkuliahan',
        ]);

        ApiIntegration::create([
            'system_key' => 'PORTAL_FKI_WEB',
            'system_name' => 'Direktori Dosen Resmi fki.ums.ac.id',
            'endpoint_url' => 'https://fki.ums.ac.id/wp-json/wp/v2/pages/39',
            'auth_type' => 'none',
            'status' => 'connected',
            'last_synced_at' => now()->subMinutes(30),
            'total_records_synced' => 64,
            'last_response_summary' => [
                'status_code' => 200,
                'total_dosen' => 64,
                'sumber' => 'https://fki.ums.ac.id/dosen/',
            ],
            'notes' => 'Sinkronisasi daftar dosen asli FKI UMS dari portal publik resmi',
        ]);

        // 4. Seed Evaluation Records per Prodi di FKI UMS
        // S1 Teknik Informatika
        $evalTI1 = EvaluationRecord::create([
            'academic_period_id' => $periodGasal26->id,
            'unit' => 'S1 Teknik Informatika',
            'category' => 'Kualifikasi Dosen & EDOM',
            'indicator_code' => 'TI-EDOM01',
            'indicator_name' => 'Rata-rata Skor Evaluasi Kinerja Dosen oleh Mahasiswa (EDOM)',
            'target_value' => 3.50,
            'realization_value' => 3.76,
            'unit_measurement' => 'Skala 4.0',
            'status' => 'melampaui',
            'analysis_summary' => 'Capaian EDOM Teknik Informatika mencapai 3.76, melampaui target standar mutu fakultas 3.50.',
        ]);

        $evalTI2 = EvaluationRecord::create([
            'academic_period_id' => $periodGasal26->id,
            'unit' => 'S1 Teknik Informatika',
            'category' => 'Standar Pembelajaran',
            'indicator_code' => 'TI-OBE01',
            'indicator_name' => 'Kesesuaian Pelaksanaan 16 Sesi Kuliah dengan RPS Berbasis OBE',
            'target_value' => 90.00,
            'realization_value' => 95.80,
            'unit_measurement' => '%',
            'status' => 'melampaui',
            'analysis_summary' => 'Perkuliahan berjalan 16 pertemuan penuh sesuai kurikulum OBE.',
        ]);

        // S1 Ilmu Komunikasi
        $evalIlkom1 = EvaluationRecord::create([
            'academic_period_id' => $periodGasal26->id,
            'unit' => 'S1 Ilmu Komunikasi',
            'category' => 'Kualifikasi Dosen & EDOM',
            'indicator_code' => 'IK-EDOM01',
            'indicator_name' => 'Rata-rata Skor Evaluasi Kinerja Dosen oleh Mahasiswa (EDOM)',
            'target_value' => 3.50,
            'realization_value' => 3.82,
            'unit_measurement' => 'Skala 4.0',
            'status' => 'melampaui',
            'analysis_summary' => 'Capaian EDOM Ilmu Komunikasi sangat memuaskan pada interaksi dosen & mahasiswa.',
        ]);

        $evalIlkom2 = EvaluationRecord::create([
            'academic_period_id' => $periodGasal26->id,
            'unit' => 'S1 Ilmu Komunikasi',
            'category' => 'Penelitian & Publikasi',
            'indicator_code' => 'IK-PUB01',
            'indicator_name' => 'Rasio Publikasi Ilmiah Mahasiswa Bersama Dosen pada Media & Jurnal',
            'target_value' => 60.00,
            'realization_value' => 68.50,
            'unit_measurement' => '%',
            'status' => 'memenuhi',
            'analysis_summary' => 'Kolaborasi publikasi mahasiswa komunikasi digital meningkat.',
        ]);

        // S1 Sistem Informasi
        $evalSI1 = EvaluationRecord::create([
            'academic_period_id' => $periodGasal26->id,
            'unit' => 'S1 Sistem Informasi',
            'category' => 'Standar Pembelajaran',
            'indicator_code' => 'SI-CAP01',
            'indicator_name' => 'Ketercapaian Kompetensi Manajemen Proyek & Enterprise Systems',
            'target_value' => 85.00,
            'realization_value' => 88.40,
            'unit_measurement' => '%',
            'status' => 'memenuhi',
            'analysis_summary' => 'Mahasiswa berhasil menyelesaikan proyek implementasi ERP/CRM skala UMKM.',
        ]);

        $evalSI2 = EvaluationRecord::create([
            'academic_period_id' => $periodGasal26->id,
            'unit' => 'S1 Sistem Informasi',
            'category' => 'Kualifikasi Dosen & EDOM',
            'indicator_code' => 'SI-EDOM01',
            'indicator_name' => 'Rata-rata Skor EDOM Dosen Sistem Informasi',
            'target_value' => 3.50,
            'realization_value' => 3.79,
            'unit_measurement' => 'Skala 4.0',
            'status' => 'melampaui',
            'analysis_summary' => 'Interaksi praktikum dan studi kasus bisnis dinilai sangat aplikatif.',
        ]);

        // S1 Kecerdasan Buatan (AI)
        $evalAI1 = EvaluationRecord::create([
            'academic_period_id' => $periodGasal26->id,
            'unit' => 'S1 Kecerdasan Buatan (AI)',
            'category' => 'Sarana & Lab',
            'indicator_code' => 'AI-LAB01',
            'indicator_name' => 'Kesiapan Server GPU Cloud Computing & Workstation AI Lab',
            'target_value' => 85.00,
            'realization_value' => 76.20,
            'unit_measurement' => '%',
            'status' => 'belum_memenuhi',
            'analysis_summary' => 'Dukungan cluster komputasi GPU untuk pelatihan model LLM & Deep Learning perlu ditambah kuotanya.',
        ]);

        $evalAI2 = EvaluationRecord::create([
            'academic_period_id' => $periodGasal26->id,
            'unit' => 'S1 Kecerdasan Buatan (AI)',
            'category' => 'Kualifikasi Dosen & EDOM',
            'indicator_code' => 'AI-EDOM01',
            'indicator_name' => 'Rata-rata Skor EDOM Dosen Prodi AI',
            'target_value' => 3.50,
            'realization_value' => 3.84,
            'unit_measurement' => 'Skala 4.0',
            'status' => 'melampaui',
            'analysis_summary' => 'Tingkat antusiasme mahasiswa pada mata kuliah Generative AI & Machine Learning sangat tinggi.',
        ]);

        // S2 Magister Informatika
        $evalS2 = EvaluationRecord::create([
            'academic_period_id' => $periodGasal26->id,
            'unit' => 'S2 Magister Informatika',
            'category' => 'Penelitian & Publikasi',
            'indicator_code' => 'S2-SCOPUS01',
            'indicator_name' => 'Publikasi Mahasiswa S2 pada Jurnal Internasional Bereputasi (Scopus/WoS)',
            'target_value' => 80.00,
            'realization_value' => 85.00,
            'unit_measurement' => '%',
            'status' => 'memenuhi',
            'analysis_summary' => 'Target luaran tesis magister terindeks Scopus Q2/Q3 tercapai dengan baik.',
        ]);

        // S3 Doktor Informatika
        $evalS3 = EvaluationRecord::create([
            'academic_period_id' => $periodGasal26->id,
            'unit' => 'S3 Doktor Informatika',
            'category' => 'Penelitian & Publikasi',
            'indicator_code' => 'S3-DISERTASI01',
            'indicator_name' => 'Kemajuan Riset Disertasi & Publikasi Scopus Q1 Promovendus S3',
            'target_value' => 90.00,
            'realization_value' => 92.50,
            'unit_measurement' => '%',
            'status' => 'melampaui',
            'analysis_summary' => 'Riset kolaborasi internasional doktor informatika berjalan aktif.',
        ]);

        // Tingkat Fakultas FKI
        $evalFKI = EvaluationRecord::create([
            'academic_period_id' => $periodGasal26->id,
            'unit' => 'Fakultas FKI',
            'category' => 'Kepuasan Mahasiswa',
            'indicator_code' => 'FKI-SAT01',
            'indicator_name' => 'Indeks Kepuasan Layanan Akademik & Kemahasiswaan Terpadu FKI',
            'target_value' => 85.00,
            'realization_value' => 88.60,
            'unit_measurement' => '%',
            'status' => 'memenuhi',
            'analysis_summary' => 'Layanan administrasi satu pintu fakultas mendapat respon sangat positif dari mahasiswa S1, S2, dan S3.',
        ]);

        // 5. Seed Follow-up Actions (RTL)
        FollowUpAction::create([
            'academic_period_id' => $periodGasal26->id,
            'evaluation_record_id' => $evalAI1->id,
            'unit' => 'S1 Kecerdasan Buatan (AI)',
            'title' => 'Pengadaan Cluster Server GPU High-Performance untuk Lab AI FKI',
            'findings_root_cause' => 'Berdasarkan evaluasi sarana lab AI (76.2%), beban komputasi training model Deep Learning mahasiswa meningkat pesat.',
            'action_plan' => 'Mengajukan pengadaan 2 unit node server GPU A100/H100 melalui pendanaan RKAT Fakultas & Hibah Dikti.',
            'pic' => 'Widi Widayat, S.Kom., M.Eng. (Kaprodi AI)',
            'target_completion_date' => '2026-12-30',
            'status' => 'sedang_berjalan',
            'progress_notes' => 'Spesifikasi teknis telah disusun bersama tim lab dan disetujui pimpinan dekanat.',
            'verification_feedback' => 'Disetujui Dekanat. Masuk prioritas pengadaan sarana FKI.',
            'created_by' => $kaprodiAI->id,
            'verified_by' => $dekan->id,
            'verified_at' => now()->subDays(1),
        ]);

        FollowUpAction::create([
            'academic_period_id' => $periodGasal26->id,
            'evaluation_record_id' => $evalTI1->id,
            'unit' => 'S1 Teknik Informatika',
            'title' => 'Workshop Coaching Rubrik Asesmen OBE untuk Dosen Pengampu',
            'findings_root_cause' => 'Meskipun skor rerata EDOM tinggi (3.76), rubrik umpan balik tugas pemrograman perlu diseragamkan antar-dosen paralel.',
            'action_plan' => 'Menyelenggarakan klinik rubrik OBE bersama GJM FKI di Learning Management System.',
            'pic' => 'Dedi Gunawan, S.T., M.Sc., Ph.D. (Kaprodi TI)',
            'target_completion_date' => '2026-11-15',
            'status' => 'terverifikasi',
            'progress_notes' => 'Coaching telah terselenggara dengan kehadiran 100% dosen pengampu kelas paralel.',
            'verification_feedback' => 'Sangat baik. Standar penilaian telah tervalidasi.',
            'created_by' => $kaprodiTI->id,
            'verified_by' => $dekan->id,
            'verified_at' => now()->subDay(),
        ]);

        FollowUpAction::create([
            'academic_period_id' => $periodGasal26->id,
            'evaluation_record_id' => $evalSI1->id,
            'unit' => 'S1 Sistem Informasi',
            'title' => 'Kerjasama Sertifikasi Internasional SAP / Oracle untuk Mahasiswa SI',
            'findings_root_cause' => 'Kebutuhan industri terhadap sertifikasi kompetensi enterprise ERP lulusan Sistem Informasi sangat tinggi.',
            'action_plan' => 'Menginisiasi MoU program University Alliances dengan vendor enterprise ERP.',
            'pic' => 'Dr. Eng. Yusuf Sulistyo Nugroho, S.T., M.Eng. (Kaprodi SI)',
            'target_completion_date' => '2026-12-20',
            'status' => 'diajukan',
            'progress_notes' => 'Draft perjanjian kerjasama sedang ditelaah oleh tim fakultas.',
            'created_by' => $kaprodiSI->id,
        ]);

        FollowUpAction::create([
            'academic_period_id' => $periodGasal26->id,
            'evaluation_record_id' => $evalIlkom1->id,
            'unit' => 'S1 Ilmu Komunikasi',
            'title' => 'Penguatan Jurnal Ilmiah Mahasiswa Bereputasi Sinta 2',
            'findings_root_cause' => 'Publikasi riset kolaborasi dosen dan mahasiswa mencapai 68%, perlu difasilitasi insentif publikasi Sinta 2.',
            'action_plan' => 'Menyelenggarakan klinik artikel ilmiah terakreditasi dan alokasi dana pendampingan jurnal.',
            'pic' => 'Sidiq Setyawan, S.I.Kom., M.I.Kom. (Kaprodi Ilkom)',
            'target_completion_date' => '2026-11-30',
            'status' => 'sedang_berjalan',
            'progress_notes' => 'Workshop tahap I penulisan karya ilmiah mahasiswa telah selesai diselenggarakan.',
            'created_by' => $kaprodiIlkom->id,
        ]);

        FollowUpAction::create([
            'academic_period_id' => $periodGasal26->id,
            'evaluation_record_id' => $evalS2->id,
            'unit' => 'S2 Magister Informatika',
            'title' => 'Percepatan Sidang Kolokium & Publikasi Tesis Terindeks Scopus',
            'findings_root_cause' => 'Masa studi rata-rata 2.2 tahun, ditargetkan menjadi 2.0 tahun (4 semester tepat).',
            'action_plan' => 'Menetapkan jadwal monitoring mingguan progres bimbingan tesis via portal riset FKI.',
            'pic' => 'Dr. Fajar Suryawan, M.Eng.Sc. (Kaprodi S2)',
            'target_completion_date' => '2026-12-15',
            'status' => 'terverifikasi',
            'progress_notes' => 'Jadwal kolokium tesis telah dirilis dan disepakati oleh seluruh dosen pembimbing.',
            'verification_feedback' => 'Disetujui Dekanat. Sangat penting bagi akreditasi internasional Magister.',
            'created_by' => $kaprodiS2->id,
            'verified_by' => $dekan->id,
            'verified_at' => now(),
        ]);

        FollowUpAction::create([
            'academic_period_id' => $periodGasal26->id,
            'evaluation_record_id' => $evalS3->id,
            'unit' => 'S3 Doktor Informatika',
            'title' => 'Joint Research & Co-Supervision dengan Mitra Perguruan Tinggi Luar Negeri',
            'findings_root_cause' => 'Publikasi jurnal berfaktor dampak tinggi (Q1) membutuhkan jejaring kolaborator global.',
            'action_plan' => 'Menjalin kemitraan formal co-supervision bersama profesor mitra di Australia, Malaysia, dan Taiwan.',
            'pic' => 'Prof. Heru Supriyono, M.Sc., Ph.D. (Kaprodi S3)',
            'target_completion_date' => '2027-01-15',
            'status' => 'sedang_berjalan',
            'progress_notes' => 'MoU preliminary riset sedang dipersiapkan oleh biro kerjasama UMS.',
            'created_by' => $kaprodiS3->id,
        ]);

        // 6. Seed Report Documents
        ReportVersion::create([
            'academic_period_id' => $periodGasal26->id,
            'unit' => 'Fakultas FKI',
            'report_type' => 'Monev Pembelajaran',
            'version_tag' => 'DOK-MONEV-2026/GKM-01',
            'title' => 'Laporan Monitoring & Evaluasi Mutu Pembelajaran Semester Gasal 2026/2027',
            'summary' => 'Laporan komprehensif capaian 6 Program Studi FKI (S1 Informatika, S1 Ilkom, S1 SI, S1 AI, S2 Magister, S3 Doktor) pada semester berjalan.',
            'statistics_data' => [
                'total_indikator' => 11,
                'indikator_tercapai' => 10,
                'persentase_ketercapaian' => '90.9%',
                'total_rtl' => 3,
                'rtl_selesai' => 1,
            ],
            'status' => 'diajukan_ke_gjm',
            'created_by' => $kaprodiTI->id,
        ]);

        ReportVersion::create([
            'academic_period_id' => $periodGenap25->id,
            'unit' => 'Fakultas FKI',
            'report_type' => 'Audit Mutu Internal (AMI)',
            'version_tag' => 'DOK-AMI-2026/GKM-02',
            'title' => 'Laporan Akhir Audit Mutu Internal & Tindak Lanjut FKI UMS TA 2025/2026',
            'summary' => 'Dokumen resmi hasil audit mutu internal komprehensif 6 Program Studi FKI UMS dan penandatanganan pengesahan Dekan FKI UMS.',
            'statistics_data' => [
                'total_indikator' => 18,
                'indikator_tercapai' => 17,
                'persentase_ketercapaian' => '94.4%',
                'total_rtl' => 6,
                'rtl_selesai' => 6,
            ],
            'status' => 'disahkan_dekan',
            'signed_by_name' => 'Dr. Ir. Endah Sudarmilah, S.T., M.Eng. (Dekan FKI UMS)',
            'signed_at' => '2026-07-28 14:00:00',
            'created_by' => $admin->id,
        ]);
    }
}
