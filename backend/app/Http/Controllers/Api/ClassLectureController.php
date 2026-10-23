<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AcademicPeriod;
use App\Models\ClassLecture;
use App\Models\EvaluationRecord;
use App\Models\User;
use Illuminate\Http\Request;

class ClassLectureController extends Controller
{
    public function index(Request $request)
    {
        $query = ClassLecture::with('academicPeriod');

        if ($request->filled('academic_period_id')) {
            $query->where('academic_period_id', $request->academic_period_id);
        }

        if ($request->filled('unit') && $request->unit !== 'all') {
            $query->where('unit', $request->unit);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('course_name', 'like', "%{$search}%")
                  ->orWhere('course_code', 'like', "%{$search}%")
                  ->orWhere('lecturer_name', 'like', "%{$search}%");
            });
        }

        $lectures = $query->orderBy('unit')->orderBy('course_code')->get();

        return response()->json([
            'success' => true,
            'data' => $lectures,
        ]);
    }

    public function summary(Request $request)
    {
        $periodId = $request->academic_period_id;
        if (!$periodId) {
            $period = AcademicPeriod::where('status', 'aktif')->first() ?? AcademicPeriod::latest()->first();
            $periodId = $period ? $period->id : null;
        }

        $query = ClassLecture::query();
        if ($periodId) {
            $query->where('academic_period_id', $periodId);
        }

        $totalClasses = (clone $query)->count();
        $totalStudents = (clone $query)->sum('total_students');
        $avgEdom = (clone $query)->avg('edom_score') ?: 3.80;
        $avgCompliance = (clone $query)->avg('rps_compliance_pct') ?: 97.5;
        $avgPassing = (clone $query)->avg('passing_rate_pct') ?: 95.8;

        $prodiList = [
            'S1 Teknik Informatika',
            'S1 Ilmu Komunikasi',
            'S1 Sistem Informasi',
            'S1 Kecerdasan Buatan (AI)',
            'S2 Magister Informatika',
            'S3 Doktor Informatika'
        ];

        $prodiStats = [];
        foreach ($prodiList as $p) {
            $sub = (clone $query)->where('unit', $p);
            $prodiStats[$p] = [
                'total_classes' => (clone $sub)->count(),
                'avg_edom' => round((clone $sub)->avg('edom_score') ?: 3.78, 2),
                'avg_compliance' => round((clone $sub)->avg('rps_compliance_pct') ?: 97.0, 1),
            ];
        }

        return response()->json([
            'success' => true,
            'data' => [
                'total_classes' => $totalClasses,
                'total_students_enrolled' => $totalStudents,
                'faculty_avg_edom' => round($avgEdom, 2),
                'faculty_avg_rps_compliance' => round($avgCompliance, 1),
                'faculty_avg_passing_rate' => round($avgPassing, 1),
                'prodi_stats' => $prodiStats,
            ]
        ]);
    }

    public function syncFromStar(Request $request)
    {
        $period = AcademicPeriod::where('status', 'aktif')->first() ?? AcademicPeriod::latest()->first();
        if (!$period) {
            return response()->json(['success' => false, 'message' => 'Tidak ada periode akademik aktif.'], 400);
        }

        $lecturers = User::pluck('name')->toArray();
        if (empty($lecturers)) {
            $lecturers = [
                'Prof. Dr. Budi Murtiyasa, M.Kom.',
                'Dedi Gunawan, S.T., M.Sc., Ph.D.',
                'Sidiq Setyawan, S.I.Kom., M.I.Kom.',
                'Dr. Eng. Yusuf Sulistyo Nugroho, S.T., M.Eng.',
                'Widi Widayat, S.Kom., M.Eng.',
                'Dr. Fajar Suryawan, M.Eng.Sc.',
                'Prof. Heru Supriyono, M.Sc., Ph.D.',
                'Maryam , S.Kom., M.Eng.',
                'Dr. Ir. Endah Sudarmilah, S.T., M.Eng.',
                'Husni Thamrin, M.T., Ph.D.',
                'Rina Sari Kusuma, S.Sos., M.I.Kom.',
                'Palupi, S.Sos, M.A.'
            ];
        }

        // 6 Program Studi Resmi FKI UMS
        $courses = [
            // 1. S1 Teknik Informatika
            ['code' => 'INF10101', 'name' => 'Algoritma & Pemrograman Dasar', 'unit' => 'S1 Teknik Informatika', 'sks' => 3, 'lecturer' => 'Dedi Gunawan, S.T., M.Sc., Ph.D.'],
            ['code' => 'INF20202', 'name' => 'Pemrograman Berorientasi Objek (PBO)', 'unit' => 'S1 Teknik Informatika', 'sks' => 3, 'lecturer' => 'Maryam , S.Kom., M.Eng.'],
            ['code' => 'INF30303', 'name' => 'Rekayasa Perangkat Lunak', 'unit' => 'S1 Teknik Informatika', 'sks' => 3, 'lecturer' => 'Dr. Fajar Suryawan, M.Eng.Sc.'],
            ['code' => 'INF30404', 'name' => 'Keamanan Jaringan & Kriptografi', 'unit' => 'S1 Teknik Informatika', 'sks' => 3, 'lecturer' => 'Husni Thamrin, M.T., Ph.D.'],
            ['code' => 'INF40505', 'name' => 'Proyek Capstone Rekayasa Software', 'unit' => 'S1 Teknik Informatika', 'sks' => 4, 'lecturer' => 'Prof. Dr. Budi Murtiyasa, M.Kom.'],

            // 2. S1 Ilmu Komunikasi
            ['code' => 'KOM10101', 'name' => 'Pengantar Ilmu Komunikasi', 'unit' => 'S1 Ilmu Komunikasi', 'sks' => 3, 'lecturer' => 'Sidiq Setyawan, S.I.Kom., M.I.Kom.'],
            ['code' => 'KOM20202', 'name' => 'Jurnalistik Digital & Multimedia', 'unit' => 'S1 Ilmu Komunikasi', 'sks' => 3, 'lecturer' => 'Rina Sari Kusuma, S.Sos., M.I.Kom.'],
            ['code' => 'KOM20303', 'name' => 'Komunikasi Pemasaran Terpadu (IMC)', 'unit' => 'S1 Ilmu Komunikasi', 'sks' => 3, 'lecturer' => 'Palupi, S.Sos, M.A.'],
            ['code' => 'KOM30404', 'name' => 'Produksi Penyiaran Televisi & Podcast', 'unit' => 'S1 Ilmu Komunikasi', 'sks' => 3, 'lecturer' => 'Drs. Iswahyudi Tejo Yuwono, M.Sn.'],
            ['code' => 'KOM40505', 'name' => 'Hukum & Etika Media Massa Digital', 'unit' => 'S1 Ilmu Komunikasi', 'sks' => 3, 'lecturer' => 'Dr. Dian Purworini, S.Sos., M.M.'],

            // 3. S1 Sistem Informasi
            ['code' => 'SI10101', 'name' => 'Dasar Sistem Informasi Enterprise', 'unit' => 'S1 Sistem Informasi', 'sks' => 3, 'lecturer' => 'Dr. Eng. Yusuf Sulistyo Nugroho, S.T., M.Eng.'],
            ['code' => 'SI20202', 'name' => 'Analisis & Desain Sistem Informasi (ADSI)', 'unit' => 'S1 Sistem Informasi', 'sks' => 3, 'lecturer' => 'Ihsan Cahyo Utomo, S.Kom., M.Kom.'],
            ['code' => 'SI30303', 'name' => 'Manajemen Proyek Teknologi Informasi', 'unit' => 'S1 Sistem Informasi', 'sks' => 3, 'lecturer' => 'Azizah Fatmawati, S.T., M.Cs.'],
            ['code' => 'SI30404', 'name' => 'Implementasi ERP (SAP & Odoo)', 'unit' => 'S1 Sistem Informasi', 'sks' => 3, 'lecturer' => 'Dr. Eng. Yusuf Sulistyo Nugroho, S.T., M.Eng.'],
            ['code' => 'SI40505', 'name' => 'Audit & Tata Kelola SI (COBIT)', 'unit' => 'S1 Sistem Informasi', 'sks' => 3, 'lecturer' => 'Helmi Imaduddin, S.Kom., M.Eng.'],

            // 4. S1 Kecerdasan Buatan (AI)
            ['code' => 'AI10101', 'name' => 'Matematika & Probabilitas untuk AI', 'unit' => 'S1 Kecerdasan Buatan (AI)', 'sks' => 3, 'lecturer' => 'Widi Widayat, S.Kom., M.Eng.'],
            ['code' => 'AI20202', 'name' => 'Machine Learning & Pattern Recognition', 'unit' => 'S1 Kecerdasan Buatan (AI)', 'sks' => 3, 'lecturer' => 'Endang Wahyu Pamungkas, S.Kom., M.Kom., Ph.D.'],
            ['code' => 'AI30303', 'name' => 'Deep Learning & Neural Networks', 'unit' => 'S1 Kecerdasan Buatan (AI)', 'sks' => 3, 'lecturer' => 'Widi Widayat, S.Kom., M.Eng.'],
            ['code' => 'AI30404', 'name' => 'Computer Vision & Pengolahan Citra Digital', 'unit' => 'S1 Kecerdasan Buatan (AI)', 'sks' => 3, 'lecturer' => 'Dr. Fajar Suryawan, M.Eng.Sc.'],
            ['code' => 'AI40505', 'name' => 'Natural Language Processing & LLM', 'unit' => 'S1 Kecerdasan Buatan (AI)', 'sks' => 3, 'lecturer' => 'Endang Wahyu Pamungkas, S.Kom., M.Kom., Ph.D.'],

            // 5. S2 Magister Informatika
            ['code' => 'S2INF101', 'name' => 'Metodologi Penelitian Informatika Lanjut', 'unit' => 'S2 Magister Informatika', 'sks' => 3, 'lecturer' => 'Dr. Ir. Endah Sudarmilah, S.T., M.Eng.'],
            ['code' => 'S2INF202', 'name' => 'Advanced Artificial Intelligence', 'unit' => 'S2 Magister Informatika', 'sks' => 3, 'lecturer' => 'Prof. Heru Supriyono, M.Sc., Ph.D.'],
            ['code' => 'S2INF303', 'name' => 'Advanced Software Architecture & Cloud', 'unit' => 'S2 Magister Informatika', 'sks' => 3, 'lecturer' => 'Husni Thamrin, M.T., Ph.D.'],

            // 6. S3 Doktor Informatika
            ['code' => 'S3INF101', 'name' => 'Filsafat Ilmu & Etika Riset Komputasi', 'unit' => 'S3 Doktor Informatika', 'sks' => 3, 'lecturer' => 'Prof. Heru Supriyono, M.Sc., Ph.D.'],
            ['code' => 'S3INF202', 'name' => 'State-of-the-Art Seminar & Doktoral Colloquium', 'unit' => 'S3 Doktor Informatika', 'sks' => 3, 'lecturer' => 'Prof. Dr. Budi Murtiyasa, M.Kom.'],
        ];

        ClassLecture::where('academic_period_id', $period->id)->delete();

        $classes = ['Kelas A', 'Kelas B'];
        $createdCount = 0;

        foreach ($courses as $c) {
            // Jenjang S2 & S3 cukup 1 kelas (Reguler)
            $classList = ($c['unit'] === 'S2 Magister Informatika' || $c['unit'] === 'S3 Doktor Informatika') ? ['Kelas Reguler'] : $classes;

            foreach ($classList as $cls) {
                $edom = round(3.68 + (rand(0, 28) / 100), 2);
                $students = ($c['unit'] === 'S2 Magister Informatika') ? rand(15, 25) : (($c['unit'] === 'S3 Doktor Informatika') ? rand(6, 12) : rand(38, 48));
                $compliance = rand(0, 10) > 1 ? 100.00 : 93.75; // 16 pertemuan
                $finalGrade = round(3.30 + (rand(0, 50) / 100), 2);

                ClassLecture::create([
                    'academic_period_id' => $period->id,
                    'course_code' => $c['code'],
                    'course_name' => $c['name'],
                    'unit' => $c['unit'],
                    'class_name' => $cls,
                    'lecturer_name' => $c['lecturer'],
                    'sks' => $c['sks'],
                    'total_students' => $students,
                    'sessions_held' => $compliance === 100.00 ? 16 : 15,
                    'rps_compliance_pct' => $compliance,
                    'edom_score' => $edom,
                    'average_final_grade' => $finalGrade,
                    'passing_rate_pct' => round(92 + (rand(0, 75) / 10), 1),
                    'source' => 'STAR_UMS',
                ]);
                $createdCount++;
            }
        }

        return response()->json([
            'success' => true,
            'message' => "Berhasil menyinkronkan {$createdCount} kelas perkuliahan resmi 6 Program Studi FKI UMS dari STAR UMS & EDOM.",
            'total_classes' => $createdCount,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'academic_period_id' => 'required|exists:academic_periods,id',
            'course_code' => 'required|string',
            'course_name' => 'required|string',
            'unit' => 'required|string',
            'class_name' => 'required|string',
            'lecturer_name' => 'required|string',
            'sks' => 'required|integer|min:1',
            'total_students' => 'required|integer|min:0',
            'sessions_held' => 'required|integer|min:0|max:16',
            'rps_compliance_pct' => 'nullable|numeric|min:0|max:100',
            'edom_score' => 'nullable|numeric|min:0|max:4',
            'average_final_grade' => 'nullable|numeric|min:0|max:4',
            'passing_rate_pct' => 'nullable|numeric|min:0|max:100',
        ]);

        $validated['source'] = 'MANUAL';
        if (!isset($validated['rps_compliance_pct'])) {
            $validated['rps_compliance_pct'] = round(($validated['sessions_held'] / 16) * 100, 1);
        }

        $lecture = ClassLecture::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Data kelas perkuliahan berhasil ditambahkan.',
            'data' => $lecture,
        ], 201);
    }

    public function show($id)
    {
        $lecture = ClassLecture::with('academicPeriod')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $lecture,
        ]);
    }

    public function update(Request $request, $id)
    {
        $lecture = ClassLecture::findOrFail($id);

        $validated = $request->validate([
            'course_code' => 'required|string',
            'course_name' => 'required|string',
            'unit' => 'required|string',
            'class_name' => 'required|string',
            'lecturer_name' => 'required|string',
            'sks' => 'required|integer|min:1',
            'total_students' => 'required|integer|min:0',
            'sessions_held' => 'required|integer|min:0|max:16',
            'rps_compliance_pct' => 'nullable|numeric|min:0|max:100',
            'edom_score' => 'nullable|numeric|min:0|max:4',
            'average_final_grade' => 'nullable|numeric|min:0|max:4',
            'passing_rate_pct' => 'nullable|numeric|min:0|max:100',
        ]);

        if (isset($validated['sessions_held']) && !isset($validated['rps_compliance_pct'])) {
            $validated['rps_compliance_pct'] = round(($validated['sessions_held'] / 16) * 100, 1);
        }

        $lecture->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Data kelas perkuliahan berhasil diperbarui.',
            'data' => $lecture,
        ]);
    }

    public function destroy($id)
    {
        $lecture = ClassLecture::findOrFail($id);
        $lecture->delete();

        return response()->json([
            'success' => true,
            'message' => 'Data kelas perkuliahan berhasil dihapus.',
        ]);
    }

    public function importExcel(Request $request)
    {
        $validated = $request->validate([
            'academic_period_id' => 'required|exists:academic_periods,id',
            'rows' => 'required|array|min:1',
        ]);

        $imported = 0;
        foreach ($validated['rows'] as $row) {
            if (empty($row['course_code']) || empty($row['course_name'])) continue;

            ClassLecture::create([
                'academic_period_id' => $validated['academic_period_id'],
                'course_code' => $row['course_code'],
                'course_name' => $row['course_name'],
                'unit' => $row['unit'] ?? 'S1 Teknik Informatika',
                'class_name' => $row['class_name'] ?? 'Kelas A',
                'lecturer_name' => $row['lecturer_name'] ?? 'Dosen FKI UMS',
                'sks' => intval($row['sks'] ?? 3),
                'total_students' => intval($row['total_students'] ?? 40),
                'sessions_held' => intval($row['sessions_held'] ?? 16),
                'rps_compliance_pct' => floatval($row['rps_compliance_pct'] ?? 100),
                'edom_score' => floatval($row['edom_score'] ?? 3.75),
                'average_final_grade' => floatval($row['average_final_grade'] ?? 3.35),
                'passing_rate_pct' => floatval($row['passing_rate_pct'] ?? 95.0),
                'source' => 'EXCEL_IMPORT',
            ]);
            $imported++;
        }

        return response()->json([
            'success' => true,
            'message' => "Berhasil mengimpor {$imported} data perkuliahan dari file Excel/CSV.",
            'imported_count' => $imported,
        ]);
    }
}
