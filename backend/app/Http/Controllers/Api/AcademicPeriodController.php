<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AcademicPeriod;
use Illuminate\Http\Request;

class AcademicPeriodController extends Controller
{
    public function index()
    {
        $periods = AcademicPeriod::withCount(['evaluationRecords', 'followUpActions', 'reportVersions'])
            ->orderBy('id', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $periods,
        ]);
    }

    public function active()
    {
        $period = AcademicPeriod::where('status', 'aktif')->first() ?? AcademicPeriod::latest()->first();

        return response()->json([
            'success' => true,
            'data' => $period,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => 'required|string|unique:academic_periods',
            'name' => 'required|string',
            'academic_year' => 'required|string',
            'semester' => 'required|in:Gasal,Genap',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'status' => 'required|in:aktif,selesai,arsip',
            'description' => 'nullable|string',
        ]);

        if ($validated['status'] === 'aktif') {
            AcademicPeriod::where('status', 'aktif')->update(['status' => 'selesai']);
        }

        $period = AcademicPeriod::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Periode akademik berhasil ditambahkan',
            'data' => $period,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $period = AcademicPeriod::findOrFail($id);

        $validated = $request->validate([
            'code' => 'required|string|unique:academic_periods,code,' . $period->id,
            'name' => 'required|string',
            'academic_year' => 'required|string',
            'semester' => 'required|in:Gasal,Genap',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'status' => 'required|in:aktif,selesai,arsip',
            'description' => 'nullable|string',
        ]);

        if ($validated['status'] === 'aktif' && $period->status !== 'aktif') {
            AcademicPeriod::where('status', 'aktif')->where('id', '!=', $period->id)->update(['status' => 'selesai']);
        }

        $period->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Periode akademik berhasil diperbarui',
            'data' => $period,
        ]);
    }

    public function destroy($id)
    {
        $period = AcademicPeriod::findOrFail($id);
        $period->delete();

        return response()->json([
            'success' => true,
            'message' => 'Periode akademik berhasil dihapus',
        ]);
    }
}
