<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FollowUpAction;
use Illuminate\Http\Request;

class FollowUpActionController extends Controller
{
    public function index(Request $request)
    {
        $query = FollowUpAction::with(['academicPeriod', 'evaluationRecord', 'creator', 'verifier']);

        if ($request->filled('academic_period_id')) {
            $query->where('academic_period_id', $request->academic_period_id);
        }

        if ($request->filled('unit') && $request->unit !== 'all') {
            $query->where('unit', $request->unit);
        }

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('findings_root_cause', 'like', "%{$search}%")
                  ->orWhere('action_plan', 'like', "%{$search}%")
                  ->orWhere('pic', 'like', "%{$search}%");
            });
        }

        $actions = $query->orderBy('id', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $actions,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'academic_period_id' => 'required|exists:academic_periods,id',
            'evaluation_record_id' => 'nullable|exists:evaluation_records,id',
            'unit' => 'required|string',
            'title' => 'required|string|max:255',
            'findings_root_cause' => 'required|string',
            'action_plan' => 'required|string',
            'pic' => 'required|string|max:255',
            'target_completion_date' => 'required|date',
            'status' => 'required|in:draft,diajukan,sedang_berjalan,selesai,terverifikasi',
            'progress_notes' => 'nullable|string',
        ]);

        $validated['created_by'] = $request->user() ? $request->user()->id : null;

        $action = FollowUpAction::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Rencana Tindak Lanjut (RTL) berhasil disimpan',
            'data' => $action->load(['academicPeriod', 'evaluationRecord']),
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $action = FollowUpAction::findOrFail($id);

        $validated = $request->validate([
            'academic_period_id' => 'required|exists:academic_periods,id',
            'evaluation_record_id' => 'nullable|exists:evaluation_records,id',
            'unit' => 'required|string',
            'title' => 'required|string|max:255',
            'findings_root_cause' => 'required|string',
            'action_plan' => 'required|string',
            'pic' => 'required|string|max:255',
            'target_completion_date' => 'required|date',
            'status' => 'required|in:draft,diajukan,sedang_berjalan,selesai,terverifikasi',
            'progress_notes' => 'nullable|string',
            'verification_feedback' => 'nullable|string',
        ]);

        $action->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Rencana Tindak Lanjut berhasil diperbarui',
            'data' => $action->load(['academicPeriod', 'evaluationRecord', 'creator', 'verifier']),
        ]);
    }

    public function verify(Request $request, $id)
    {
        $action = FollowUpAction::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:diajukan,sedang_berjalan,selesai,terverifikasi',
            'verification_feedback' => 'required|string',
        ]);

        $action->update([
            'status' => $validated['status'],
            'verification_feedback' => $validated['verification_feedback'],
            'verified_by' => $request->user() ? $request->user()->id : null,
            'verified_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Verifikasi & catatan tindak lanjut berhasil diperbarui',
            'data' => $action->load(['academicPeriod', 'verifier']),
        ]);
    }

    public function destroy($id)
    {
        $action = FollowUpAction::findOrFail($id);
        $action->delete();

        return response()->json([
            'success' => true,
            'message' => 'RTL berhasil dihapus',
        ]);
    }
}
