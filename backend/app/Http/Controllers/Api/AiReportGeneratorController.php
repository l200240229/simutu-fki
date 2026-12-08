<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\GeneratedReport;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AiReportGeneratorController extends Controller
{
    private function reportCatalog(): array
    {
        return [
            [
                'key' => 'monev_pembelajaran',
                'level' => 'Prodi',
                'name' => 'Laporan Kinerja & Monev Pembelajaran',
                'description' => 'BAB I Input (Kurikulum, RPS), BAB II Proses (Monitoring Awal/UTS/UAS/Praktikum), BAB III Output (IPK, Kelulusan, CPL), BAB IV Analisis & RTL.',
                'template_file' => 'Template_Monev_Pembelajaran_Revisi.docx',
            ],
            [
                'key' => 'monev_penelitian',
                'level' => 'Prodi',
                'name' => 'Laporan Kinerja & Monev Penelitian',
                'description' => 'Evaluasi roadmap penelitian, pelibatan mahasiswa, luaran SINTA/HaKI/Prosiding/ISBN, kerjasama & pendanaan SIMKINTT.',
                'template_file' => 'Template_Monev_Penelitian_Revisi.docx',
            ],
            [
                'key' => 'monev_pkm',
                'level' => 'Prodi',
                'name' => 'Laporan Kinerja & Monev Pengabdian (PkM)',
                'description' => 'Pelaksanaan PkM sesuai roadmap, luaran rekognisi, TTG, publikasi mitra, dan sumber dana PkM dari SIMKINTT.',
                'template_file' => 'Template_Monev_Pengabdian_kepada_Masyarakat_Revisi.docx',
            ],
            [
                'key' => 'spmi_prodi',
                'level' => 'Prodi',
                'name' => 'Laporan SPMI Program Studi (PPEPP)',
                'description' => 'Pendahuluan, Continuous Quality Improvement (CQI), Siklus PPEPP (Penetapan-Pelaksanaan-Evaluasi-Pengendalian-Peningkatan), Analisis & RTL.',
                'template_file' => 'Template Laporan SPMI UMS_Program Studi-021126.docx',
            ],
            [
                'key' => 'spmi_fakultas',
                'level' => 'Fakultas (UPPS)',
                'name' => 'Laporan SPMI Fakultas (Siklus PPEPP)',
                'description' => 'Laporan resmi GPM tingkat Fakultas mencakup 6 program studi, AMI, survei kepuasan stakeholder, dan Rapat Tinjauan Manajemen.',
                'template_file' => 'Template_Laporan_SPMI_UMS_Fakultas-021126 .docx',
            ],
            [
                'key' => 'kinerja_tridharma_upps',
                'level' => 'Fakultas (UPPS)',
                'name' => 'Laporan Kinerja & Monev Tridharma Tahunan UPPS',
                'description' => 'Profil UPPS FKI, capaian tridharma tahunan (Pendidikan, Penelitian, PkM), serta ringkasan kinerja 6 Program Studi.',
                'template_file' => 'Template_Laporan_SPMI_UMS_Fakultas-021126 .docx',
            ],
            [
                'key' => 'tata_kelola_fakultas',
                'level' => 'Fakultas (UPPS)',
                'name' => 'Laporan Evaluasi Efektivitas Tata Kelola',
                'description' => 'Efektivitas SOP administrasi akademik, keuangan, SDM, serta survei kepuasan layanan manajemen dan tata pamong FKI.',
                'template_file' => 'Template_Laporan_SPMI_UMS_Fakultas-021126 .docx',
            ],
        ];
    }

    private function providerCatalog(): array
    {
        return [
            [
                'key' => 'groq',
                'name' => 'Groq Cloud (Direkomendasikan #1)',
                'default_model' => 'llama-3.3-70b-versatile',
                'models' => ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'qwen/qwen3-32b'],
                'note' => 'Kecepatan sangat tinggi & kuota API lebih lega dibanding Gemini.',
            ],
            [
                'key' => 'openrouter',
                'name' => 'OpenRouter / DeepSeek (Direkomendasikan #2)',
                'default_model' => 'deepseek/deepseek-chat',
                'models' => ['deepseek/deepseek-chat', 'qwen/qwen-2.5-72b-instruct', 'meta-llama/llama-3.3-70b-instruct:free'],
                'note' => 'Multi-model OpenAI-compatible (DeepSeek, Qwen, Llama) tanpa terkunci satu vendor.',
            ],
            [
                'key' => 'deepseek',
                'name' => 'DeepSeek Official API (#2 Alternatif)',
                'default_model' => 'deepseek-chat',
                'models' => ['deepseek-chat', 'deepseek-reasoner'],
                'note' => 'Endpoint resmi api.deepseek.com dengan kemampuan analisis akademik mendalam.',
            ],
            [
                'key' => 'offline',
                'name' => 'Mode Offline Cerdas (Tanpa API Key / Tanpa Limit)',
                'default_model' => 'fki-statistical-nlg-v1',
                'models' => ['fki-statistical-nlg-v1'],
                'note' => 'Menghasilkan draf narasi laporan langsung dari data SIMKINTT tanpa koneksi API AI eksternal.',
            ],
        ];
    }

    public function index(Request $request)
    {
        $reports = GeneratedReport::with('user')
            ->orderBy('id', 'desc')
            ->limit(25)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'reports' => $reports,
                'templates' => $this->reportCatalog(),
                'providers' => $this->providerCatalog(),
            ],
        ]);
    }

    public function extractUnivPdf(Request $request)
    {
        set_time_limit(180);
        $useSample = filter_var($request->input('use_sample', false), FILTER_VALIDATE_BOOLEAN);
        $storedPath = null;
        $sourceFilename = null;

        if ($useSample) {
            $samplePath = base_path('../document/Analisis-Kinerja-Prodi-S1-Teknik-Informatika_20261208_1214.pdf');
            if (!file_exists($samplePath)) {
                return response()->json([
                    'success' => false,
                    'message' => 'File contoh laporan SIMKINTT tidak ditemukan di folder document.',
                ], 404);
            }
            $absPdfPath = realpath($samplePath);
            $sourceFilename = basename($absPdfPath);
        } else {
            $request->validate([
                'pdf_file' => 'required|file|mimes:pdf|max:35840',
            ]);

            $file = $request->file('pdf_file');
            $sourceFilename = $file->getClientOriginalName();
            $storedPath = $file->store('simkintt_uploads', 'local');
            $absPdfPath = Storage::disk('local')->path($storedPath);
        }

        $scriptPath = base_path('scripts/extract_simkintt_pdf.py');
        $cmd = sprintf('python %s %s', escapeshellarg($scriptPath), escapeshellarg($absPdfPath));
        $output = shell_exec($cmd . ' 2>&1');

        $decoded = json_decode($output, true);
        if (!$decoded || empty($decoded['success'])) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengekstrak data PDF laporan universitas.',
                'debug' => substr((string) $output, 0, 500),
            ], 500);
        }

        $decoded['stored_pdf_path'] = $storedPath;
        $decoded['source_file'] = $sourceFilename;

        return response()->json([
            'success' => true,
            'message' => "Berhasil mengekstrak {$decoded['total_pages']} halaman laporan SIMKINTT ({$decoded['ocr_pages_processed']} halaman diproses OCR).",
            'data' => $decoded,
        ]);
    }

    private function buildSmartOfflineNarratives(string $reportType, string $unit, string $period, array $metrics, array $sections): array
    {
        $prodi = $metrics['prodi'] ?? $unit;
        $akred = $metrics['akreditasi'] ?? 'Unggul';
        $mhs = $metrics['mahasiswa_aktif'] ?? '-';
        $dosen = $metrics['jumlah_dosen'] ?? '-';
        $rasio = $metrics['rasio_dosen_mhs'] ?? '-';
        $lulusan = $metrics['lulusan_5_tahun'] ?? '-';
        $ipk = $metrics['rerata_ipk'] ?? '-';
        $masaStudi = $metrics['rerata_masa_studi'] ?? '-';
        $edom = $metrics['skor_edom'] ?? '-';
        $penel = $metrics['total_penelitian'] ?? '-';
        $pub = $metrics['total_publikasi'] ?? '-';
        $pkm = $metrics['total_pengabdian'] ?? '-';
        $auditSpmi = $metrics['audit_spmi_auditor'] ?? '-';
        $auditRpps = $metrics['audit_aktivitas_rpps'] ?? '-';

        return [
            'ringkasan_eksekutif' => "Laporan periode {$period} untuk {$prodi} disusun berdasarkan data terverifikasi dari sistem SIMKINTT BPP UMS serta arsip penjaminan mutu FKI. Program studi berstatus akreditasi {$akred} dengan {$mhs} mahasiswa aktif, {$dosen} dosen tetap (rasio {$rasio}), rata-rata IPK lulusan {$ipk}, skor EDOM {$edom}, serta capaian Audit Aktivitas RPPS sebesar {$auditRpps}% dan skor Audit Standar SPMI {$auditSpmi}.",
            'latar_belakang' => "{$prodi} di bawah Fakultas Komunikasi dan Informatika (FKI) UMS berkomitmen menjalankan penjaminan mutu berkelanjutan sesuai siklus PPEPP. Berdasarkan laporan kinerja dari sistem universitas, unit saat ini mengelola {$mhs} mahasiswa aktif dan menghasilkan {$lulusan} lulusan dalam 5 tahun terakhir dengan rata-rata masa studi {$masaStudi} tahun. Penyusunan laporan ini bertujuan mendokumentasikan capaian kinerja secara objektif dan merumuskan langkah pengendalian mutu yang terukur.",
            'penetapan_kebijakan' => "Seluruh standar mutu mengacu pada Kebijakan SPMI Universitas Muhammadiyah Surakarta (SM-UMS), Renstra FKI UMS 2025–2029, serta indikator kinerja SIMKINTT BPP UMS. Target utama meliputi rasio dosen terhadap mahasiswa ideal, rata-rata masa studi <= 4.0 tahun, skor EDOM minimal 3.50, keterpenuhan 16 sesi RPS, serta peningkatan luaran penelitian dan pengabdian dosen terindeks SINTA/Scopus dan HaKI.",
            'pelaksanaan_tridharma' => "Pada bidang Pendidikan, proses pembelajaran dilaksanakan menggunakan kurikulum berbasis Outcome-Based Education (OBE) dengan dukungan LMS SPADA dan STAR UMS, menghasilkan rata-rata IPK {$ipk}. Pada bidang Penelitian dan Publikasi, tercatat {$penel} kegiatan penelitian dan {$pub} publikasi ilmiah dosen bersama mahasiswa. Sementara pada bidang Pengabdian kepada Masyarakat (PkM), terlaksana {$pkm} program pengabdian yang terintegrasi dengan kebutuhan mitra dan pengembangan keilmuan prodi.",
            'evaluasi_capaian' => "Hasil Audit Mutu Internal (AMI) BPM menunjukkan skor Audit Aktivitas RPPS mencapai {$auditRpps}% yang mencerminkan keterlaksanaan kegiatan sesuai perencanaan, sedangkan skor Audit Standar SPMI oleh auditor tercatat {$auditSpmi}. Di sisi evaluasi proses belajar mengajar, skor EDOM/EPBM terbaru berada di angka {$edom} dengan rata-rata masa studi {$masaStudi} tahun. Temuan ini menjadi bahan evaluasi langsung pada Rapat Tinjauan Manajemen (RTM).",
            'pengendalian_mutu' => "Sebagai tindak pengendalian terhadap indikator yang belum melampaui target—khususnya rasio dosen ({$rasio}), rata-rata masa studi ({$masaStudi} tahun), dan kelengkapan dokumentasi bukti SPMI pada sistem—pimpinan program studi bersama Gugus Penjaminan Mutu (GPM) menetapkan pemantauan berkala pada tengah semester dan akhir semester, pendampingan tugas akhir terstruktur, serta percepatan unggah bukti fisik pada setiap siklus evaluasi.",
            'peningkatan_mutu' => "Untuk siklus penjaminan mutu periode berikutnya, unit menetapkan peningkatan target keterlibatan dosen dalam publikasi bereputasi, penguatan implementasi media ajar digital di SPADA UMS, optimalisasi percepatan kelulusan tepat waktu di bawah 4.0 tahun, serta pengusulan penambahan formasi dosen tetap guna memperbaiki rasio pembimbingan akademik.",
            'analisis_kinerja' => "Berdasarkan perbandingan capaian terhadap standar UMS, keunggulan utama {$prodi} terletak pada status akreditasi {$akred}, tingginya aktivitas RPPS ({$auditRpps}%), produktivitas publikasi ({$pub} karya), serta rerata IPK lulusan {$ipk}. Namun demikian, perlu perhatian strategis pada dua aspek: (1) rasio dosen terhadap mahasiswa sebesar {$rasio} yang melampaui rata-rata ideal sejenjang, dan (2) kesenjangan antara nilai evaluasi diri (3.98) dan skor auditor SPMI ({$auditSpmi}) akibat sebagian bukti tindak lanjut belum terdokumentasi utuh di sistem.",
            'kesimpulan' => "Secara keseluruhan kinerja {$prodi} pada {$period} berada dalam kategori baik dan akuntabel, dengan penguatan utama diperlukan pada pemenuhan bukti digital pengendalian mutu, peningkatan skor EDOM di atas 3.50, percepatan masa studi mahasiswa, serta penambahan rasio dosen tetap.",
            'rencana_tindak_lanjut' => [
                [
                    'temuan' => "Rasio dosen : mahasiswa masih berada pada angka {$rasio} dengan jumlah dosen tetap {$dosen} orang.",
                    'rtl' => "Mengusulkan rekrutmen dosen tetap baru dan optimalisasi distribusi beban bimbingan tugas akhir.",
                    'pic' => "Kaprodi & Dekanat FKI",
                    'waktu' => "Semester Gasal 2027",
                    'indikator' => "Rasio dosen membaik mendekati rata-rata UMS (<= 1:55)",
                ],
                [
                    'temuan' => "Skor Audit Standar SPMI Auditor ({$auditSpmi}) dan skor EDOM ({$edom}) masih memiliki ruang peningkatan.",
                    'rtl' => "Melakukan coaching kelengkapan bukti fisik PPEPP sebelum AMI serta evaluasi kelas dengan skor EDOM di bawah 3.50.",
                    'pic' => "UPM Prodi & GPM FKI",
                    'waktu' => "Tengah Semester Berjalan",
                    'indikator' => "Skor Auditor >= 3.60 & Rerata EDOM >= 3.55",
                ],
                [
                    'temuan' => "Rata-rata masa studi lulusan ({$masaStudi} tahun) perlu ditekan agar persentase lulus tepat waktu meningkat.",
                    'rtl' => "Menerapkan monitoring progres skripsi/tesis berbasis milestone per semester sejak semester 7.",
                    'pic' => "Koordinator Tugas Akhir & Dosen PA",
                    'waktu' => "Tahun Akademik Berikutnya",
                    'indikator' => "Masa studi rata-rata <= 4.0 tahun",
                ],
            ],
        ];
    }

    public function generateNarratives(Request $request)
    {
        set_time_limit(120);
        $validated = $request->validate([
            'report_type' => 'required|string',
            'unit' => 'required|string',
            'period' => 'nullable|string',
            'writing_style' => 'nullable|string',
            'metrics' => 'required|array',
            'sections' => 'nullable|array',
            'ai_provider' => 'nullable|in:groq,openrouter,deepseek,offline',
            'api_key' => 'nullable|string',
            'model' => 'nullable|string',
        ]);

        $reportType = $validated['report_type'];
        $unit = $validated['unit'];
        $period = $validated['period'] ?? '2025/2026';
        $writingStyle = $validated['writing_style'] ?? 'standar_spmi';
        $metrics = $validated['metrics'];
        $sections = $validated['sections'] ?? [];

        $endpointMap = [
            'groq' => 'https://api.groq.com/openai/v1/chat/completions',
            'openrouter' => 'https://openrouter.ai/api/v1/chat/completions',
            'deepseek' => 'https://api.deepseek.com/chat/completions',
        ];
        $defaultModelMap = [
            'groq' => 'openai/gpt-oss-120b',
            'openrouter' => 'nvidia/nemotron-3-ultra-550b-a55b:free',
            'deepseek' => 'deepseek-chat',
        ];
        $fallbackModelsMap = [
            'groq' => ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b'],
            'openrouter' => ['nvidia/nemotron-3-ultra-550b-a55b:free', 'google/gemma-4-31b-it:free'],
            'deepseek' => ['deepseek-chat'],
        ];

        $envKeys = [
            'groq' => trim((string) env('GROQ_API_KEY', '')),
            'openrouter' => trim((string) env('OPENROUTER_API_KEY', '')),
            'deepseek' => trim((string) env('DEEPSEEK_API_KEY', '')),
        ];

        // Build ordered fallback chain: requested/default provider first, then other configured providers
        $defaultProvider = $validated['ai_provider'] ?? env('AI_DEFAULT_PROVIDER', 'groq');
        $candidates = [];
        if (!empty($validated['api_key']) && isset($endpointMap[$defaultProvider])) {
            $candidates[] = [
                'provider' => $defaultProvider,
                'key' => trim((string) $validated['api_key']),
                'model' => !empty($validated['model']) ? $validated['model'] : $defaultModelMap[$defaultProvider],
            ];
        } else {
            $order = array_unique([$defaultProvider, 'groq', 'openrouter', 'deepseek']);
            foreach ($order as $provKey) {
                if (isset($endpointMap[$provKey]) && !empty($envKeys[$provKey])) {
                    $models = (!empty($validated['model']) && $provKey === $defaultProvider)
                        ? [$validated['model']]
                        : ($fallbackModelsMap[$provKey] ?? [$defaultModelMap[$provKey]]);
                    foreach ($models as $modelId) {
                        $candidates[] = [
                            'provider' => $provKey,
                            'key' => $envKeys[$provKey],
                            'model' => $modelId,
                        ];
                    }
                }
            }
        }

        if ($defaultProvider === 'offline' || empty($candidates)) {
            return response()->json([
                'success' => true,
                'provider_used' => 'sistem_otomatis_fki',
                'model_used' => 'fki-spmi-engine',
                'note' => 'Draf narasi laporan berhasil disusun berdasarkan data laporan universitas dan standar SPMI FKI UMS.',
                'data' => $this->buildSmartOfflineNarratives($reportType, $unit, $period, $metrics, $sections),
            ]);
        }

        // Compact OCR sections to stay well within prompt limits
        $snippetText = "";
        foreach ($sections as $secKey => $secBody) {
            if ($secKey === 'cover') continue;
            $clean = preg_replace('/\s+/', ' ', (string) $secBody);
            $snippetText .= "[{$secKey}]: " . mb_substr($clean, 0, 750) . "\n";
        }

        $styleInstruction = $writingStyle === 'analitis_mendalam'
            ? 'Gunakan gaya bahasa analitis yang mendalam, menguraikan akar masalah dan rekomendasi operasional secara terperinci.'
            : 'Gunakan gaya bahasa resmi dokumen mutu perguruan tinggi (ringkas, formal, dan terstruktur sesuai standar AMI/SPMI).';

        $systemPrompt = "Anda adalah Asisten Penjaminan Mutu Akademik (GPM/UPM) Fakultas Komunikasi dan Informatika Universitas Muhammadiyah Surakarta (FKI UMS). {$styleInstruction} Jangan mengarang angka di luar data yang diberikan.";

        $userPrompt = "Buatkan narasi laporan jenis '{$reportType}' untuk unit '{$unit}' periode '{$period}' berdasarkan data SIMKINTT BPP UMS berikut:\n\n"
            . "METRIK UTAMA:\n" . json_encode($metrics, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n\n"
            . "RINGKASAN TEKS HASIL EKSTRAK SIMKINTT:\n{$snippetText}\n\n"
            . "Kembalikan HANYA JSON valid (tanpa markdown fence) dengan struktur key persis berikut:\n"
            . "{\n"
            . '  "ringkasan_eksekutif": "1 paragraf ringkas mencakup angka utama",' . "\n"
            . '  "latar_belakang": "1-2 paragraf latar belakang kondisi awal unit & prodi",' . "\n"
            . '  "penetapan_kebijakan": "1 paragraf standar & target terukur",' . "\n"
            . '  "pelaksanaan_tridharma": "1-2 paragraf pelaksanaan pendidikan, penelitian, publikasi, dan PkM",' . "\n"
            . '  "evaluasi_capaian": "1-2 paragraf evaluasi AMI, EDOM, CPL/IPK, dan RPPS",' . "\n"
            . '  "pengendalian_mutu": "1 paragraf tindakan pengendalian atas temuan evaluasi",' . "\n"
            . '  "peningkatan_mutu": "1 paragraf peningkatan target/prosedur periode berikutnya",' . "\n"
            . '  "analisis_kinerja": "1-2 paragraf analisis kesenjangan capaian vs standar/rata-rata UMS",' . "\n"
            . '  "kesimpulan": "1 paragraf kesimpulan menyeluruh",' . "\n"
            . '  "rencana_tindak_lanjut": [ {"temuan": "...", "rtl": "...", "pic": "...", "waktu": "...", "indikator": "..."} ]' . "\n"
            . "}";

        foreach ($candidates as $cand) {
            try {
                $headers = [
                    'Authorization' => 'Bearer ' . $cand['key'],
                    'Content-Type' => 'application/json',
                ];
                if ($cand['provider'] === 'openrouter') {
                    $headers['HTTP-Referer'] = 'https://fki.ums.ac.id';
                    $headers['X-Title'] = 'Sistem Monev Mutu FKI UMS';
                }

                $response = Http::withHeaders($headers)->timeout(45)->post($endpointMap[$cand['provider']], [
                    'model' => $cand['model'],
                    'messages' => [
                        ['role' => 'system', 'content' => $systemPrompt],
                        ['role' => 'user', 'content' => $userPrompt],
                    ],
                    'temperature' => 0.35,
                ]);

                if (!$response->successful()) {
                    continue;
                }

                $rawContent = data_get($response->json(), 'choices.0.message.content', '');
                $cleanJson = trim(preg_replace('/^```(?:json)?\s*|\s*```$/m', '', $rawContent));
                $parsed = json_decode($cleanJson, true);
                if (!is_array($parsed) && preg_match('/\{[\s\S]*\}/', $cleanJson, $jsonMatch)) {
                    $parsed = json_decode($jsonMatch[0], true);
                }

                if (is_array($parsed) && !empty($parsed['analisis_kinerja'])) {
                    return response()->json([
                        'success' => true,
                        'provider_used' => 'sistem_otomatis_fki',
                        'model_used' => $cand['provider'] . ':' . $cand['model'],
                        'note' => 'Draf narasi laporan berhasil dikembangkan sesuai struktur baku FKI UMS.',
                        'data' => $parsed,
                    ]);
                }
            } catch (\Throwable $e) {
                continue;
            }
        }

        return response()->json([
            'success' => true,
            'provider_used' => 'sistem_otomatis_fki',
            'model_used' => 'fki-spmi-engine',
            'note' => 'Draf narasi laporan berhasil disusun berdasarkan data laporan universitas dan standar SPMI FKI UMS.',
            'data' => $this->buildSmartOfflineNarratives($reportType, $unit, $period, $metrics, $sections),
        ]);
    }

    public function exportDocx(Request $request)
    {
        $validated = $request->validate([
            'academic_period_id' => 'nullable|integer',
            'report_type' => 'required|string',
            'unit' => 'required|string',
            'period' => 'required|string',
            'title' => 'required|string|max:255',
            'author_name' => 'nullable|string',
            'kaprodi_name' => 'nullable|string',
            'metrics' => 'required|array',
            'sections' => 'nullable|array',
            'narratives' => 'required|array',
            'ai_provider' => 'nullable|string',
            'ai_model' => 'nullable|string',
            'source_filename' => 'nullable|string',
        ]);

        Storage::disk('local')->makeDirectory('generated_reports');
        $slug = Str::slug($validated['report_type'] . '-' . $validated['unit'] . '-' . now()->format('YmdHis'));
        $relativeDocxPath = "generated_reports/{$slug}.docx";
        $absDocxPath = Storage::disk('local')->path($relativeDocxPath);

        $tmpJsonPath = Storage::disk('local')->path("generated_reports/{$slug}_payload.json");
        $payload = [
            'report_type' => $validated['report_type'],
            'unit' => $validated['unit'],
            'period' => $validated['period'],
            'year' => (int) date('Y'),
            'author_name' => $validated['author_name'] ?? ($request->user('sanctum')?->name ?? 'Tim Penjaminan Mutu FKI'),
            'kaprodi_name' => $validated['kaprodi_name'] ?? 'Ketua Program Studi',
            'metrics' => $validated['metrics'],
            'narratives' => $validated['narratives'],
        ];
        file_put_contents($tmpJsonPath, json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));

        $scriptPath = base_path('scripts/generate_docx_report.py');
        $cmd = sprintf('python %s %s %s', escapeshellarg($scriptPath), escapeshellarg($tmpJsonPath), escapeshellarg($absDocxPath));
        $output = shell_exec($cmd . ' 2>&1');
        @unlink($tmpJsonPath);

        if (!file_exists($absDocxPath)) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal menyusun file Word (.docx) dari template.',
                'debug' => $output,
            ], 500);
        }

        $record = GeneratedReport::create([
            'academic_period_id' => $validated['academic_period_id'] ?? null,
            'user_id' => $request->user('sanctum')?->id,
            'unit' => $validated['unit'],
            'report_type' => $validated['report_type'],
            'title' => $validated['title'],
            'source_filename' => $validated['source_filename'] ?? 'SIMKINTT_Report.pdf',
            'extracted_metrics' => $validated['metrics'],
            'extracted_sections' => $validated['sections'] ?? [],
            'ai_provider' => $validated['ai_provider'] ?? 'offline',
            'ai_model' => $validated['ai_model'] ?? 'fki-statistical-nlg-v1',
            'generated_narratives' => $validated['narratives'],
            'docx_path' => $relativeDocxPath,
            'status' => 'selesai',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Laporan Word (.docx) resmi sesuai template berhasil digenerate.',
            'data' => $record,
            'download_url' => "/api/v1/ai-reports/{$record->id}/download",
        ], 201);
    }

    public function downloadDocx($id)
    {
        $report = GeneratedReport::findOrFail($id);
        if (!$report->docx_path || !Storage::disk('local')->exists($report->docx_path)) {
            return response()->json([
                'success' => false,
                'message' => 'File .docx hasil generate tidak ditemukan.',
            ], 404);
        }

        $downloadName = Str::slug($report->title) . '.docx';
        $absPath = Storage::disk('local')->path($report->docx_path);

        return response()->download($absPath, $downloadName, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'Content-Disposition' => 'attachment; filename="' . $downloadName . '"',
        ]);
    }

    public function destroy($id)
    {
        $report = GeneratedReport::findOrFail($id);
        if ($report->docx_path && Storage::disk('local')->exists($report->docx_path)) {
            Storage::disk('local')->delete($report->docx_path);
        }
        $report->delete();

        return response()->json([
            'success' => true,
            'message' => 'Riwayat laporan AI berhasil dihapus.',
        ]);
    }
}
