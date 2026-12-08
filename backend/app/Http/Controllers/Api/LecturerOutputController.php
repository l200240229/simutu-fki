<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LecturerOutput;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class LecturerOutputController extends Controller
{
    public function index(Request $request)
    {
        $query = LecturerOutput::with(['academicPeriod', 'user', 'validator']);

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

        if ($request->filled('lecturer_email')) {
            $email = strtolower(trim($request->lecturer_email));
            $query->whereRaw('LOWER(lecturer_email) = ?', [$email]);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('lecturer_name', 'like', "%{$search}%")
                  ->orWhere('publisher_or_venue', 'like', "%{$search}%")
                  ->orWhere('identifier', 'like', "%{$search}%");
            });
        }

        $outputs = $query->orderBy('id', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $outputs,
            'summary' => [
                'total' => $outputs->count(),
                'tervalidasi' => $outputs->where('status', 'tervalidasi')->count(),
                'diajukan' => $outputs->where('status', 'diajukan')->count(),
                'perlu_revisi' => $outputs->where('status', 'perlu_revisi')->count(),
                'by_category' => [
                    'jurnal_sinta' => $outputs->where('category', 'jurnal_sinta')->count(),
                    'prosiding' => $outputs->where('category', 'prosiding')->count(),
                    'buku_isbn' => $outputs->where('category', 'buku_isbn')->count(),
                    'haki' => $outputs->where('category', 'haki')->count(),
                ],
            ],
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'academic_period_id' => 'required|exists:academic_periods,id',
            'lecturer_name' => 'required|string|max:255',
            'lecturer_email' => 'nullable|email|max:255',
            'unit' => 'required|string|max:255',
            'category' => 'required|in:jurnal_sinta,prosiding,buku_isbn,haki',
            'title' => 'required|string|max:500',
            'publisher_or_venue' => 'required|string|max:255',
            'identifier' => 'nullable|string|max:120',
            'year' => 'required|integer|min:2015|max:2035',
            'url_link' => 'nullable|string|max:500',
            'certificate_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png,doc,docx|max:10240',
        ]);

        if ($request->hasFile('certificate_file')) {
            $file = $request->file('certificate_file');
            $path = $file->store('lecturer_outputs', 'local');
            $validated['certificate_path'] = $path;
            $validated['certificate_name'] = $file->getClientOriginalName();
        }

        $validated['user_id'] = $request->user() ? $request->user()->id : null;
        $validated['status'] = 'diajukan';
        unset($validated['certificate_file']);

        $output = LecturerOutput::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Luaran dosen berhasil diajukan untuk validasi GPM.',
            'data' => $output->load(['academicPeriod', 'user']),
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $output = LecturerOutput::findOrFail($id);

        $validated = $request->validate([
            'academic_period_id' => 'required|exists:academic_periods,id',
            'lecturer_name' => 'required|string|max:255',
            'lecturer_email' => 'nullable|email|max:255',
            'unit' => 'required|string|max:255',
            'category' => 'required|in:jurnal_sinta,prosiding,buku_isbn,haki',
            'title' => 'required|string|max:500',
            'publisher_or_venue' => 'required|string|max:255',
            'identifier' => 'nullable|string|max:120',
            'year' => 'required|integer|min:2015|max:2035',
            'url_link' => 'nullable|string|max:500',
            'certificate_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png,doc,docx|max:10240',
        ]);

        if ($request->hasFile('certificate_file')) {
            if ($output->certificate_path && Storage::disk('local')->exists($output->certificate_path)) {
                Storage::disk('local')->delete($output->certificate_path);
            }
            $file = $request->file('certificate_file');
            $validated['certificate_path'] = $file->store('lecturer_outputs', 'local');
            $validated['certificate_name'] = $file->getClientOriginalName();
        }

        // Reset back to diajukan if previously perlu_revisi and lecturer updated it
        if ($output->status === 'perlu_revisi') {
            $validated['status'] = 'diajukan';
        }
        unset($validated['certificate_file']);

        $output->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Data luaran dosen berhasil diperbarui.',
            'data' => $output->load(['academicPeriod', 'user', 'validator']),
        ]);
    }

    public function validateOutput(Request $request, $id)
    {
        $output = LecturerOutput::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:diajukan,perlu_revisi,tervalidasi',
            'validator_notes' => 'required|string',
        ]);

        $output->update([
            'status' => $validated['status'],
            'validator_notes' => $validated['validator_notes'],
            'validated_by' => $request->user() ? $request->user()->id : null,
            'validated_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Status validasi luaran berhasil disimpan.',
            'data' => $output->load(['academicPeriod', 'user', 'validator']),
        ]);
    }

    public function downloadCertificate($id)
    {
        $output = LecturerOutput::findOrFail($id);
        if (!$output->certificate_path || !Storage::disk('local')->exists($output->certificate_path)) {
            return response()->json([
                'success' => false,
                'message' => 'Berkas bukti/sertifikat luaran tidak ditemukan.',
            ], 404);
        }

        return Storage::disk('local')->download(
            $output->certificate_path,
            $output->certificate_name ?: basename($output->certificate_path)
        );
    }

    public function destroy($id)
    {
        $output = LecturerOutput::findOrFail($id);
        if ($output->certificate_path && Storage::disk('local')->exists($output->certificate_path)) {
            Storage::disk('local')->delete($output->certificate_path);
        }
        $output->delete();

        return response()->json([
            'success' => true,
            'message' => 'Data luaran dosen berhasil dihapus.',
        ]);
    }
}
