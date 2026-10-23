<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EvaluationRecord;
use App\Models\AcademicPeriod;
use Illuminate\Http\Request;

class EvaluationRecordController extends Controller
{
    public function index(Request $request)
    {
        $query = EvaluationRecord::with('academicPeriod');

        if ($request->filled('academic_period_id')) {
            $query->where('academic_period_id', $request->academic_period_id);
        }

        if ($request->filled('unit') && $request->unit !== 'all') {
            $query->where('unit', $request->unit);
        }

        if ($request->filled('category') && $request->category !== 'all') {
            $query->where('category', $request->category);
        }

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('indicator_name', 'like', "%{$search}%")
                  ->orWhere('indicator_code', 'like', "%{$search}%");
            });
        }

        $records = $query->orderBy('indicator_code')->get();

        return response()->json([
            'success' => true,
            'data' => $records,
        ]);
    }

    public function summary(Request $request)
    {
        $periodId = $request->academic_period_id;
        if (!$periodId) {
            $activePeriod = AcademicPeriod::where('status', 'aktif')->first() ?? AcademicPeriod::latest()->first();
            $periodId = $activePeriod ? $activePeriod->id : null;
        }

        $query = EvaluationRecord::query();
        if ($periodId) {
            $query->where('academic_period_id', $periodId);
        }

        $totalRecords = (clone $query)->count();
        $melampaui = (clone $query)->where('status', 'melampaui')->count();
        $memenuhi = (clone $query)->where('status', 'memenuhi')->count();
        $belumMemenuhi = (clone $query)->where('status', 'belum_memenuhi')->count();

        $tercapaiCount = $melampaui + $memenuhi;
        $achievePercentage = $totalRecords > 0 ? round(($tercapaiCount / $totalRecords) * 100, 1) : 0;

        // Breakdown by unit
        $unitStats = (clone $query)->selectRaw('unit, count(*) as total, sum(case when status in ("melampaui", "memenuhi") then 1 else 0 end) as achieved')
            ->groupBy('unit')
            ->get();

        // Breakdown by category
        $categoryStats = (clone $query)->selectRaw('category, count(*) as total, avg(realization_value) as avg_realization')
            ->groupBy('category')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'period_id' => $periodId,
                'total_indicators' => $totalRecords,
                'achieved_count' => $tercapaiCount,
                'achieve_percentage' => $achievePercentage,
                'melampaui' => $melampaui,
                'memenuhi' => $memenuhi,
                'belum_memenuhi' => $belumMemenuhi,
                'unit_stats' => $unitStats,
                'category_stats' => $categoryStats,
            ]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'academic_period_id' => 'required|exists:academic_periods,id',
            'unit' => 'required|string',
            'category' => 'required|string',
            'indicator_code' => 'required|string',
            'indicator_name' => 'required|string',
            'target_value' => 'required|numeric',
            'realization_value' => 'required|numeric',
            'unit_measurement' => 'required|string',
            'status' => 'required|in:melampaui,memenuhi,belum_memenuhi',
            'analysis_summary' => 'nullable|string',
        ]);

        $record = EvaluationRecord::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Indikator evaluasi mutu berhasil ditambahkan',
            'data' => $record,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $record = EvaluationRecord::findOrFail($id);

        $validated = $request->validate([
            'academic_period_id' => 'required|exists:academic_periods,id',
            'unit' => 'required|string',
            'category' => 'required|string',
            'indicator_code' => 'required|string',
            'indicator_name' => 'required|string',
            'target_value' => 'required|numeric',
            'realization_value' => 'required|numeric',
            'unit_measurement' => 'required|string',
            'status' => 'required|in:melampaui,memenuhi,belum_memenuhi',
            'analysis_summary' => 'nullable|string',
        ]);

        $record->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Indikator evaluasi mutu berhasil diperbarui',
            'data' => $record,
        ]);
    }

    public function destroy($id)
    {
        $record = EvaluationRecord::findOrFail($id);
        $record->delete();

        return response()->json([
            'success' => true,
            'message' => 'Indikator evaluasi berhasil dihapus',
        ]);
    }
}
