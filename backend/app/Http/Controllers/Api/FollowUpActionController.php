<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FollowUpAction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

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
            'rubric_scores' => 'nullable|array',
            'rubric_total_score' => 'nullable|numeric|min:0|max:100',
            'audit_recommendation' => 'nullable|string|max:120',
        ]);

        $action->update([
            'status' => $validated['status'],
            'verification_feedback' => $validated['verification_feedback'],
            'rubric_scores' => $validated['rubric_scores'] ?? $action->rubric_scores,
            'rubric_total_score' => $validated['rubric_total_score'] ?? $action->rubric_total_score,
            'audit_recommendation' => $validated['audit_recommendation'] ?? $action->audit_recommendation,
            'verified_by' => $request->user() ? $request->user()->id : null,
            'verified_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Verifikasi rubrik auditor & catatan tindak lanjut berhasil diperbarui',
            'data' => $action->load(['academicPeriod', 'verifier']),
        ]);
    }

    public function uploadEvidence(Request $request, $id)
    {
        $action = FollowUpAction::findOrFail($id);

        $validated = $request->validate([
            'type' => 'required|in:midterm,final',
            'file' => 'required|file|mimes:pdf,doc,docx,jpg,jpeg,png,zip|max:10240',
            'progress_notes' => 'nullable|string',
        ]);

        $file = $request->file('file');
        $path = $file->store('rtl_evidence', 'local');
        $originalName = $file->getClientOriginalName();

        $updates = [];
        if ($validated['type'] === 'midterm') {
            if ($action->midterm_report_path && Storage::disk('local')->exists($action->midterm_report_path)) {
                Storage::disk('local')->delete($action->midterm_report_path);
            }
            $updates['midterm_report_path'] = $path;
            $updates['midterm_report_name'] = $originalName;
            if ($action->status === 'diajukan' || $action->status === 'draft') {
                $updates['status'] = 'sedang_berjalan';
            }
        } else {
            if ($action->final_report_path && Storage::disk('local')->exists($action->final_report_path)) {
                Storage::disk('local')->delete($action->final_report_path);
            }
            $updates['final_report_path'] = $path;
            $updates['final_report_name'] = $originalName;
            if ($action->status !== 'terverifikasi') {
                $updates['status'] = 'selesai';
            }
        }

        if (!empty($validated['progress_notes'])) {
            $updates['progress_notes'] = $validated['progress_notes'];
        }

        $action->update($updates);

        return response()->json([
            'success' => true,
            'message' => $validated['type'] === 'midterm'
                ? 'Laporan kemajuan tengah semester berhasil diunggah.'
                : 'Laporan akhir realisasi tindak lanjut berhasil diunggah.',
            'data' => $action->load(['academicPeriod', 'evaluationRecord', 'creator', 'verifier']),
        ]);
    }

    public function downloadEvidence($id, $type)
    {
        $action = FollowUpAction::findOrFail($id);
        if (!in_array($type, ['midterm', 'final'])) {
            return response()->json(['success' => false, 'message' => 'Tipe berkas tidak valid.'], 400);
        }

        $path = $type === 'midterm' ? $action->midterm_report_path : $action->final_report_path;
        $name = $type === 'midterm' ? $action->midterm_report_name : $action->final_report_name;

        if (!$path || !Storage::disk('local')->exists($path)) {
            return response()->json([
                'success' => false,
                'message' => 'Dokumen bukti belum tersedia di server.',
            ], 404);
        }

        return Storage::disk('local')->download($path, $name ?: basename($path));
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
