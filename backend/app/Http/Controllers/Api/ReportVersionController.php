<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AcademicPeriod;
use App\Models\ClassLecture;
use App\Models\EvaluationRecord;
use App\Models\FollowUpAction;
use App\Models\LecturerOutput;
use App\Models\ReportVersion;
use Illuminate\Http\Request;

class ReportVersionController extends Controller
{
    public function index(Request $request)
    {
        $query = ReportVersion::with(['academicPeriod', 'creator']);

        if ($request->filled('academic_period_id')) {
            $query->where('academic_period_id', $request->academic_period_id);
        }

        if ($request->filled('unit') && $request->unit !== 'all') {
            $query->where('unit', $request->unit);
        }

        $reports = $query->orderBy('id', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $reports,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'academic_period_id' => 'required|exists:academic_periods,id',
            'unit' => 'required|string',
            'report_type' => 'required|string',
            'version_tag' => 'nullable|string',
            'title' => 'required|string',
            'summary' => 'nullable|string',
            'status' => 'required|in:draft,diajukan_ke_gjm,diajukan_ke_gpm,disahkan_dekan,arsip',
        ]);

        if (empty($validated['version_tag'])) {
            $count = ReportVersion::count() + 1;
            $validated['version_tag'] = 'DOK-MONEV-' . date('Y') . '/FKI-' . str_pad($count, 2, '0', STR_PAD_LEFT);
        }

        // Compute statistics snapshot
        $evalQuery = EvaluationRecord::where('academic_period_id', $validated['academic_period_id']);
        if ($validated['unit'] !== 'Fakultas FKI') {
            $evalQuery->where('unit', $validated['unit']);
        }
        $totalIndicators = $evalQuery->count();
        $achievedIndicators = (clone $evalQuery)->whereIn('status', ['melampaui', 'memenuhi'])->count();
        $pct = $totalIndicators > 0 ? round(($achievedIndicators / $totalIndicators) * 100, 1) . '%' : '0%';

        $rtlQuery = FollowUpAction::where('academic_period_id', $validated['academic_period_id']);
        if ($validated['unit'] !== 'Fakultas FKI') {
            $rtlQuery->where('unit', $validated['unit']);
        }
        $totalRtl = $rtlQuery->count();
        $completedRtl = (clone $rtlQuery)->whereIn('status', ['selesai', 'terverifikasi'])->count();

        $validated['statistics_data'] = [
            'total_indikator' => $totalIndicators,
            'indikator_tercapai' => $achievedIndicators,
            'persentase_ketercapaian' => $pct,
            'total_rtl' => $totalRtl,
            'rtl_selesai' => $completedRtl,
            'generated_at' => now()->toIso8601String(),
        ];

        $validated['created_by'] = $request->user() ? $request->user()->id : null;

        $report = ReportVersion::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Dokumen laporan monev berhasil dibuat',
            'data' => $report->load('academicPeriod'),
        ], 201);
    }

    public function show($id)
    {
        $report = ReportVersion::with(['academicPeriod', 'creator'])->findOrFail($id);

        // Fetch detailed data for this report's period & unit
        $evalQuery = EvaluationRecord::where('academic_period_id', $report->academic_period_id);
        if ($report->unit !== 'Fakultas FKI') {
            $evalQuery->where('unit', $report->unit);
        }
        $evaluations = $evalQuery->get();

        $rtlQuery = FollowUpAction::where('academic_period_id', $report->academic_period_id);
        if ($report->unit !== 'Fakultas FKI') {
            $rtlQuery->where('unit', $report->unit);
        }
        $followUps = $rtlQuery->get();

        // Fetch class lectures & calculate real-time PBM recap for Bab III
        $lectureQuery = ClassLecture::where('academic_period_id', $report->academic_period_id);
        if ($report->unit !== 'Fakultas FKI') {
            $lectureQuery->where('unit', $report->unit);
        }
        $lectures = $lectureQuery->orderBy('unit')->orderBy('course_code')->get();

        $totalClasses = $lectures->count();
        $totalStudents = $lectures->sum('total_students');
        $avgEdom = $totalClasses > 0 ? round($lectures->avg('edom_score'), 2) : 3.80;
        $avgCompliance = $totalClasses > 0 ? round($lectures->avg('rps_compliance_pct'), 1) : 98.5;
        $avgPassing = $totalClasses > 0 ? round($lectures->avg('passing_rate_pct'), 1) : 95.8;

        // Prodi Breakdown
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
            $sub = $lectures->where('unit', $p);
            $prodiStats[$p] = [
                'total_classes' => $sub->count(),
                'avg_edom' => $sub->count() > 0 ? round($sub->avg('edom_score'), 2) : 3.80,
                'avg_compliance' => $sub->count() > 0 ? round($sub->avg('rps_compliance_pct'), 1) : 98.0,
                'avg_passing' => $sub->count() > 0 ? round($sub->avg('passing_rate_pct'), 1) : 96.0,
            ];
        }

        // Validated Lecturer Outputs Summary (SINTA, Prosiding, Buku ISBN, HaKI)
        $outputQuery = LecturerOutput::where('academic_period_id', $report->academic_period_id);
        if ($report->unit !== 'Fakultas FKI') {
            $outputQuery->where('unit', $report->unit);
        }
        $outputs = $outputQuery->get();
        $validatedOutputs = $outputs->where('status', 'tervalidasi');
        $outputsSummary = [
            'total_submitted' => $outputs->count(),
            'total_validated' => $validatedOutputs->count(),
            'jurnal_sinta' => $validatedOutputs->where('category', 'jurnal_sinta')->count(),
            'prosiding' => $validatedOutputs->where('category', 'prosiding')->count(),
            'buku_isbn' => $validatedOutputs->where('category', 'buku_isbn')->count(),
            'haki' => $validatedOutputs->where('category', 'haki')->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => [
                'report' => $report,
                'evaluations' => $evaluations,
                'follow_ups' => $followUps,
                'lectures' => $lectures,
                'outputs_summary' => $outputsSummary,
                'pbm_summary' => [
                    'total_classes' => $totalClasses,
                    'total_students' => $totalStudents,
                    'faculty_avg_edom' => $avgEdom,
                    'faculty_avg_rps_compliance' => $avgCompliance,
                    'faculty_avg_passing_rate' => $avgPassing,
                    'prodi_stats' => $prodiStats,
                ],
                'institution' => [
                    'kop_line1' => 'MAJELIS PENDIDIKAN TINGGI PENELITIAN DAN PENGEMBANGAN',
                    'kop_line2' => 'PIMPINAN PUSAT MUHAMMADIYAH',
                    'university' => 'UNIVERSITAS MUHAMMADIYAH SURAKARTA',
                    'faculty' => 'FAKULTAS KOMUNIKASI DAN INFORMATIKA',
                    'sub_unit' => 'GUGUS PENJAMINAN MUTU (GPM) FKI',
                    'university_qa_body' => 'Badan Penjaminan Mutu (BPM) UMS',
                    'prodi_qa_unit' => 'Unit Penjaminan Mutu (UPM) Program Studi',
                    'address' => 'Gedung FKI Kampus II UMS, Jl. A. Yani Tromol Pos 1 Pabelan, Kartasura, Sukoharjo, Jawa Tengah 57162',
                    'phone' => 'Telp: (0271) 717417 Ext. 2307, Fax: (0271) 715448',
                    'website' => 'https://fki.ums.ac.id',
                    'email' => 'fki@ums.ac.id',
                    'dekan_name' => 'Dr. Ir. Endah Sudarmilah, S.T., M.Eng.',
                    'dekan_nidn' => '0620057401',
                    'gpm_chair_name' => 'Dr. Fajar Suryawan, S.T., M.Eng.Sc.',
                    'gpm_chair_nidn' => '0612057701',
                ]
            ]
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $report = ReportVersion::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:draft,diajukan_ke_gjm,diajukan_ke_gpm,disahkan_dekan,arsip',
            'signed_by_name' => 'nullable|string',
        ]);

        if ($validated['status'] === 'disahkan_dekan') {
            $validated['signed_at'] = now();
            if (empty($validated['signed_by_name'])) {
                $validated['signed_by_name'] = 'Dr. Ir. Endah Sudarmilah, S.T., M.Eng. (Dekan FKI UMS)';
            }
        }

        $report->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Status laporan monev berhasil diperbarui',
            'data' => $report,
        ]);
    }

    public function destroy($id)
    {
        $report = ReportVersion::findOrFail($id);
        $report->delete();

        return response()->json([
            'success' => true,
            'message' => 'Dokumen laporan berhasil dihapus',
        ]);
    }
}
