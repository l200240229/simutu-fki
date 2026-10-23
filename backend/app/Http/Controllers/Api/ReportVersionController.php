<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AcademicPeriod;
use App\Models\EvaluationRecord;
use App\Models\FollowUpAction;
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
            'version_tag' => 'required|string',
            'title' => 'required|string',
            'summary' => 'nullable|string',
            'status' => 'required|in:draft,diajukan_ke_gjm,disahkan_dekan,arsip',
        ]);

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
            'message' => 'Versi laporan periode berhasil digenerate',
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

        return response()->json([
            'success' => true,
            'data' => [
                'report' => $report,
                'evaluations' => $evaluations,
                'follow_ups' => $followUps,
                'institution' => [
                    'university' => 'Universitas Muhammadiyah Surakarta',
                    'faculty' => 'Fakultas Komunikasi dan Informatika',
                    'address' => 'Jl. A. Yani, Pabelan, Kartasura, Sukoharjo, Jawa Tengah 57162',
                    'website' => 'https://fki.ums.ac.id',
                    'portal' => 'Sistem Monitoring & Evaluasi Mutu FKI',
                ]
            ]
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $report = ReportVersion::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:draft,diajukan_ke_gjm,disahkan_dekan,arsip',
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
            'message' => 'Status versi laporan berhasil diperbarui',
            'data' => $report,
        ]);
    }

    public function destroy($id)
    {
        $report = ReportVersion::findOrFail($id);
        $report->delete();

        return response()->json([
            'success' => true,
            'message' => 'Versi laporan berhasil dihapus',
        ]);
    }
}
