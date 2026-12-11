import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getAll, findById, insertRow, deleteById } from './db.js';
import { generateDocxBuffer } from './docxGenerator.js';
import { slugify, sendJson, sendBinary } from './authHelper.js';
import { buildSectionsFromPages } from '../src/utils/simkinttParser.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function reportCatalog() {
  return [
    {
      key: 'monev_pembelajaran',
      level: 'Prodi',
      name: 'Laporan Kinerja & Monev Pembelajaran',
      description: 'BAB I Input (Kurikulum, RPS), BAB II Proses (Monitoring Awal/UTS/UAS/Praktikum), BAB III Output (IPK, Kelulusan, CPL), BAB IV Analisis & RTL.',
      template_file: 'Template_Monev_Pembelajaran_Revisi.docx',
    },
    {
      key: 'monev_penelitian',
      level: 'Prodi',
      name: 'Laporan Kinerja & Monev Penelitian',
      description: 'Evaluasi roadmap penelitian, pelibatan mahasiswa, luaran SINTA/HaKI/Prosiding/ISBN, kerjasama & pendanaan SIMKINTT.',
      template_file: 'Template_Monev_Penelitian_Revisi.docx',
    },
    {
      key: 'monev_pkm',
      level: 'Prodi',
      name: 'Laporan Kinerja & Monev Pengabdian (PkM)',
      description: 'Pelaksanaan PkM sesuai roadmap, luaran rekognisi, TTG, publikasi mitra, dan sumber dana PkM dari SIMKINTT.',
      template_file: 'Template_Monev_Pengabdian_kepada_Masyarakat_Revisi.docx',
    },
    {
      key: 'spmi_prodi',
      level: 'Prodi',
      name: 'Laporan SPMI Program Studi (PPEPP)',
      description: 'Pendahuluan, Continuous Quality Improvement (CQI), Siklus PPEPP (Penetapan-Pelaksanaan-Evaluasi-Pengendalian-Peningkatan), Analisis & RTL.',
      template_file: 'Template Laporan SPMI UMS_Program Studi-021126.docx',
    },
    {
      key: 'spmi_fakultas',
      level: 'Fakultas (UPPS)',
      name: 'Laporan SPMI Fakultas (Siklus PPEPP)',
      description: 'Laporan resmi GPM tingkat Fakultas mencakup 6 program studi, AMI, survei kepuasan stakeholder, dan Rapat Tinjauan Manajemen.',
      template_file: 'Template_Laporan_SPMI_UMS_Fakultas-021126 .docx',
    },
    {
      key: 'kinerja_tridharma_upps',
      level: 'Fakultas (UPPS)',
      name: 'Laporan Kinerja & Monev Tridharma Tahunan UPPS',
      description: 'Profil UPPS FKI, capaian tridharma tahunan (Pendidikan, Penelitian, PkM), serta ringkasan kinerja 6 Program Studi.',
      template_file: 'Template_Laporan_SPMI_UMS_Fakultas-021126 .docx',
    },
    {
      key: 'tata_kelola_fakultas',
      level: 'Fakultas (UPPS)',
      name: 'Laporan Evaluasi Efektivitas Tata Kelola',
      description: 'Efektivitas SOP administrasi akademik, keuangan, SDM, serta survei kepuasan layanan manajemen dan tata pamong FKI.',
      template_file: 'Template_Laporan_SPMI_UMS_Fakultas-021126 .docx',
    },
  ];
}

export function buildSmartOfflineNarratives(unit, period, metrics = {}) {
  const prodi = metrics.prodi || unit;
  const akred = metrics.akreditasi || 'Unggul';
  const mhs = metrics.mahasiswa_aktif || '-';
  const dosen = metrics.jumlah_dosen || '-';
  const rasio = metrics.rasio_dosen_mhs || '-';
  const lulusan = metrics.lulusan_5_tahun || '-';
  const ipk = metrics.rerata_ipk || '-';
  const masaStudi = metrics.rerata_masa_studi || '-';
  const edom = metrics.skor_edom || '-';
  const penel = metrics.total_penelitian || '-';
  const pub = metrics.total_publikasi || '-';
  const pkm = metrics.total_pengabdian || '-';
  const auditSpmi = metrics.audit_spmi_auditor || '-';
  const auditRpps = metrics.audit_aktivitas_rpps || '-';

  return {
    ringkasan_eksekutif: `Laporan periode ${period} untuk ${prodi} disusun berdasarkan data terverifikasi dari sistem SIMKINTT BPP UMS serta arsip penjaminan mutu FKI. Program studi berstatus akreditasi ${akred} dengan ${mhs} mahasiswa aktif, ${dosen} dosen tetap (rasio ${rasio}), rata-rata IPK lulusan ${ipk}, skor EDOM ${edom}, serta capaian Audit Aktivitas RPPS sebesar ${auditRpps}% dan skor Audit Standar SPMI ${auditSpmi}.`,
    latar_belakang: `${prodi} di bawah Fakultas Komunikasi dan Informatika (FKI) UMS berkomitmen menjalankan penjaminan mutu berkelanjutan sesuai siklus PPEPP. Berdasarkan laporan kinerja dari sistem universitas, unit saat ini mengelola ${mhs} mahasiswa aktif dan menghasilkan ${lulusan} lulusan dalam 5 tahun terakhir dengan rata-rata masa studi ${masaStudi} tahun. Penyusunan laporan ini bertujuan mendokumentasikan capaian kinerja secara objektif dan merumuskan langkah pengendalian mutu yang terukur.`,
    penetapan_kebijakan: 'Seluruh standar mutu mengacu pada Kebijakan SPMI Universitas Muhammadiyah Surakarta (SM-UMS), Renstra FKI UMS 2025–2029, serta indikator kinerja SIMKINTT BPP UMS. Target utama meliputi rasio dosen terhadap mahasiswa ideal, rata-rata masa studi <= 4.0 tahun, skor EDOM minimal 3.50, keterpenuhan 16 sesi RPS, serta peningkatan luaran penelitian dan pengabdian dosen terindeks SINTA/Scopus dan HaKI.',
    pelaksanaan_tridharma: `Pada bidang Pendidikan, proses pembelajaran dilaksanakan menggunakan kurikulum berbasis Outcome-Based Education (OBE) dengan dukungan LMS SPADA dan STAR UMS, menghasilkan rata-rata IPK ${ipk}. Pada bidang Penelitian dan Publikasi, tercatat ${penel} kegiatan penelitian dan ${pub} publikasi ilmiah dosen bersama mahasiswa. Sementara pada bidang Pengabdian kepada Masyarakat (PkM), terlaksana ${pkm} program pengabdian yang terintegrasi dengan kebutuhan mitra dan pengembangan keilmuan prodi.`,
    evaluasi_capaian: `Hasil Audit Mutu Internal (AMI) BPM menunjukkan skor Audit Aktivitas RPPS mencapai ${auditRpps}% yang mencerminkan keterlaksanaan kegiatan sesuai perencanaan, sedangkan skor Audit Standar SPMI oleh auditor tercatat ${auditSpmi}. Di sisi evaluasi proses belajar mengajar, skor EDOM/EPBM terbaru berada di angka ${edom} dengan rata-rata masa studi ${masaStudi} tahun. Temuan ini menjadi bahan evaluasi langsung pada Rapat Tinjauan Manajemen (RTM).`,
    pengendalian_mutu: `Sebagai tindak pengendalian terhadap indikator yang belum melampaui target—khususnya rasio dosen (${rasio}), rata-rata masa studi (${masaStudi} tahun), dan kelengkapan dokumentasi bukti SPMI pada sistem—pimpinan program studi bersama Gugus Penjaminan Mutu (GPM) menetapkan pemantauan berkala pada tengah semester dan akhir semester, pendampingan tugas akhir terstruktur, serta percepatan unggah bukti fisik pada setiap siklus evaluasi.`,
    peningkatan_mutu: 'Untuk siklus penjaminan mutu periode berikutnya, unit menetapkan peningkatan target keterlibatan dosen dalam publikasi bereputasi, penguatan implementasi media ajar digital di SPADA UMS, optimalisasi percepatan kelulusan tepat waktu di bawah 4.0 tahun, serta pengusulan penambahan formasi dosen tetap guna memperbaiki rasio pembimbingan akademik.',
    analisis_kinerja: `Berdasarkan perbandingan capaian terhadap standar UMS, keunggulan utama ${prodi} terletak pada status akreditasi ${akred}, tingginya aktivitas RPPS (${auditRpps}%), produktivitas publikasi (${pub} karya), serta rerata IPK lulusan ${ipk}. Namun demikian, perlu perhatian strategis pada dua aspek: (1) rasio dosen terhadap mahasiswa sebesar ${rasio} yang melampaui rata-rata ideal sejenjang, dan (2) kesenjangan antara nilai evaluasi diri dan skor auditor SPMI (${auditSpmi}) akibat sebagian bukti tindak lanjut belum terdokumentasi utuh di sistem.`,
    kesimpulan: `Secara keseluruhan kinerja ${prodi} pada ${period} berada dalam kategori baik dan akuntabel, dengan penguatan utama diperlukan pada pemenuhan bukti digital pengendalian mutu, peningkatan skor EDOM di atas 3.50, percepatan masa studi mahasiswa, serta penambahan rasio dosen tetap.`,
    rencana_tindak_lanjut: [
      {
        temuan: `Rasio dosen : mahasiswa masih berada pada angka ${rasio} dengan jumlah dosen tetap ${dosen} orang.`,
        rtl: 'Mengusulkan rekrutmen dosen tetap baru dan optimalisasi distribusi beban bimbingan tugas akhir.',
        pic: 'Kaprodi & Dekanat FKI',
        waktu: 'Semester Gasal 2027',
        indikator: 'Rasio dosen membaik mendekati rata-rata UMS (<= 1:55)',
      },
      {
        temuan: `Skor Audit Standar SPMI Auditor (${auditSpmi}) dan skor EDOM (${edom}) masih memiliki ruang peningkatan.`,
        rtl: 'Melakukan coaching kelengkapan bukti fisik PPEPP sebelum AMI serta evaluasi kelas dengan skor EDOM di bawah 3.50.',
        pic: 'UPM Prodi & GPM FKI',
        waktu: 'Tengah Semester Berjalan',
        indikator: 'Skor Auditor >= 3.60 & Rerata EDOM >= 3.55',
      },
      {
        temuan: `Rata-rata masa studi lulusan (${masaStudi} tahun) perlu ditekan agar persentase lulus tepat waktu meningkat.`,
        rtl: 'Menerapkan monitoring progres skripsi/tesis berbasis milestone per semester sejak semester 7.',
        pic: 'Koordinator Tugas Akhir & Dosen PA',
        waktu: 'Tahun Akademik Berikutnya',
        indikator: 'Masa studi rata-rata <= 4.0 tahun',
      },
    ],
  };
}

function loadSampleSimkinttJson() {
  const candidates = [
    path.join(__dirname, 'sampleSimkintt.json'),
    path.join(process.cwd(), 'server', 'sampleSimkintt.json'),
    path.join(process.cwd(), 'frontend', 'server', 'sampleSimkintt.json'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const txt = fs.readFileSync(p, 'utf-8').replace(/^\uFEFF/, '');
      return JSON.parse(txt);
    }
  }
  return null;
}

export async function handleAiReports(req, res, subPath, body, authCtx) {
  const { fields } = body;

  // GET /api/v1/ai-reports
  if (req.method === 'GET' && !subPath) {
    const reports = (await getAll('generated_reports'))
      .sort((a, b) => Number(b.id) - Number(a.id))
      .slice(0, 25);
    const users = await getAll('users');
    const enriched = reports.map((r) => ({
      ...r,
      user: users.find((u) => Number(u.id) === Number(r.user_id)) || null,
    }));
    return sendJson(res, 200, {
      success: true,
      data: {
        reports: enriched,
        templates: reportCatalog(),
      },
    });
  }

  // POST /api/v1/ai-reports/extract-pdf
  if (req.method === 'POST' && subPath === '/extract-pdf') {
    const useSample = fields.use_sample === 'true' || fields.use_sample === true;
    if (useSample) {
      const sample = loadSampleSimkinttJson();
      if (!sample) {
        return sendJson(res, 404, { success: false, message: 'Data contoh SIMKINTT belum tersedia di server.' });
      }
      return sendJson(res, 200, {
        success: true,
        message: `Berhasil mengekstrak ${sample.total_pages} halaman contoh laporan SIMKINTT (${sample.ocr_pages_processed || 0} halaman OCR).`,
        data: sample,
      });
    }

    // Accept structured extracted pages sent from browser pdfjs-dist (avoids 4.5MB limit!)
    if (Array.isArray(fields.pages) && fields.pages.length > 0) {
      const parsed = buildSectionsFromPages(fields.pages);
      return sendJson(res, 200, {
        success: true,
        message: `Berhasil memproses ${parsed.total_pages} halaman laporan SIMKINTT.`,
        data: {
          success: true,
          source_file: fields.source_file || 'SIMKINTT_Report.pdf',
          ocr_pages_processed: Number(fields.ocr_pages_processed || 0),
          ...parsed,
        },
      });
    }

    return sendJson(res, 400, {
      success: false,
      message: 'Unggah PDF melalui antarmuka web agar diekstrak secara aman atau gunakan tombol Contoh SIMKINTT.',
    });
  }

  // POST /api/v1/ai-reports/generate-narratives
  if (req.method === 'POST' && subPath === '/generate-narratives') {
    const reportType = fields.report_type;
    const unit = fields.unit;
    if (!reportType || !unit || !fields.metrics) {
      return sendJson(res, 422, { success: false, message: 'Field report_type, unit, dan metrics wajib diisi.' });
    }

    const period = fields.period || '2025/2026';
    const writingStyle = fields.writing_style || 'standar_spmi';
    const metrics = fields.metrics || {};
    const sections = fields.sections || {};

    const endpointMap = {
      groq: 'https://api.groq.com/openai/v1/chat/completions',
      openrouter: 'https://openrouter.ai/api/v1/chat/completions',
      deepseek: 'https://api.deepseek.com/chat/completions',
    };
    const fallbackModelsMap = {
      groq: ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b'],
      openrouter: ['nvidia/nemotron-3-ultra-550b-a55b:free', 'google/gemma-4-31b-it:free'],
      deepseek: ['deepseek-chat'],
    };
    const envKeys = {
      groq: String(process.env.GROQ_API_KEY || '').trim(),
      openrouter: String(process.env.OPENROUTER_API_KEY || '').trim(),
      deepseek: String(process.env.DEEPSEEK_API_KEY || '').trim(),
    };

    const defaultProvider = fields.ai_provider || process.env.AI_DEFAULT_PROVIDER || 'groq';
    const candidates = [];

    if (defaultProvider !== 'offline') {
      const order = Array.from(new Set([defaultProvider, 'groq', 'openrouter', 'deepseek']));
      for (const prov of order) {
        if (endpointMap[prov] && envKeys[prov]) {
          const models =
            fields.model && prov === defaultProvider
              ? [fields.model]
              : fallbackModelsMap[prov] || [];
          for (const modelId of models) {
            candidates.push({ provider: prov, key: envKeys[prov], model: modelId });
          }
        }
      }
    }

    if (candidates.length === 0) {
      return sendJson(res, 200, {
        success: true,
        provider_used: 'sistem_otomatis_fki',
        model_used: 'fki-spmi-engine',
        note: 'Draf narasi laporan berhasil disusun berdasarkan data laporan universitas dan standar SPMI FKI UMS.',
        data: buildSmartOfflineNarratives(unit, period, metrics),
      });
    }

    let snippetText = '';
    for (const [secKey, secBody] of Object.entries(sections)) {
      if (secKey === 'cover') continue;
      const limit = secKey.startsWith('excel_') || secKey === 'catatan_manual' ? 1400 : 750;
      const clean = String(secBody || '').replace(/\s+/g, ' ').slice(0, limit);
      snippetText += `[${secKey}]: ${clean}\n`;
    }

    const styleInstruction =
      writingStyle === 'analitis_mendalam'
        ? 'Gunakan gaya bahasa analitis yang mendalam, menguraikan akar masalah dan rekomendasi operasional secara terperinci.'
        : 'Gunakan gaya bahasa resmi dokumen mutu perguruan tinggi (ringkas, formal, dan terstruktur sesuai standar AMI/SPMI).';

    const systemPrompt = `Anda adalah Asisten Penjaminan Mutu Akademik (GPM/UPM) Fakultas Komunikasi dan Informatika Universitas Muhammadiyah Surakarta (FKI UMS). ${styleInstruction} Jangan mengarang angka di luar data yang diberikan.`;
    const contextLabel = snippetText ? `RINGKASAN DATA BERKAS / CATATAN TAMBAHAN:\n${snippetText}\n\n` : '';
    const userPrompt = `Buatkan narasi laporan jenis '${reportType}' untuk unit '${unit}' periode '${period}' berdasarkan data capaian resmi (dari Excel/PDF/input manual) berikut:\n\nMETRIK UTAMA:\n${JSON.stringify(metrics, null, 2)}\n\n${contextLabel}Kembalikan HANYA JSON valid (tanpa markdown fence) dengan struktur key persis berikut:\n{\n  "ringkasan_eksekutif": "1 paragraf ringkas mencakup angka utama",\n  "latar_belakang": "1-2 paragraf latar belakang kondisi awal unit & prodi",\n  "penetapan_kebijakan": "1 paragraf standar & target terukur",\n  "pelaksanaan_tridharma": "1-2 paragraf pelaksanaan pendidikan, penelitian, publikasi, dan PkM",\n  "evaluasi_capaian": "1-2 paragraf evaluasi AMI, EDOM, CPL/IPK, dan RPPS",\n  "pengendalian_mutu": "1 paragraf tindakan pengendalian atas temuan evaluasi",\n  "peningkatan_mutu": "1 paragraf peningkatan target/prosedur periode berikutnya",\n  "analisis_kinerja": "1-2 paragraf analisis kesenjangan capaian vs standar/rata-rata UMS",\n  "kesimpulan": "1 paragraf kesimpulan menyeluruh",\n  "rencana_tindak_lanjut": [ {"temuan": "...", "rtl": "...", "pic": "...", "waktu": "...", "indikator": "..."} ]\n}`;

    for (const cand of candidates) {
      try {
        const headers = {
          Authorization: `Bearer ${cand.key}`,
          'Content-Type': 'application/json',
        };
        if (cand.provider === 'openrouter') {
          headers['HTTP-Referer'] = 'https://fki.ums.ac.id';
          headers['X-Title'] = 'Sistem Monev Mutu FKI UMS';
        }
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 38000);
        const apiResp = await fetch(endpointMap[cand.provider], {
          method: 'POST',
          headers,
          signal: controller.signal,
          body: JSON.stringify({
            model: cand.model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            temperature: 0.35,
          }),
        });
        clearTimeout(timer);

        if (!apiResp.ok) continue;
        const jsonResp = await apiResp.json();
        const rawContent = jsonResp?.choices?.[0]?.message?.content || '';
        const cleanJson = rawContent.replace(/^```(?:json)?\s*|\s*```$/gm, '').trim();
        let parsed = null;
        try {
          parsed = JSON.parse(cleanJson);
        } catch {
          const match = cleanJson.match(/\{[\s\S]*\}/);
          if (match) parsed = JSON.parse(match[0]);
        }

        if (parsed && typeof parsed === 'object' && parsed.analisis_kinerja) {
          return sendJson(res, 200, {
            success: true,
            provider_used: 'sistem_otomatis_fki',
            model_used: `${cand.provider}:${cand.model}`,
            note: 'Draf narasi laporan berhasil dikembangkan sesuai struktur baku FKI UMS.',
            data: parsed,
          });
        }
      } catch {
        // Fallback to next candidate
      }
    }

    return sendJson(res, 200, {
      success: true,
      provider_used: 'sistem_otomatis_fki',
      model_used: 'fki-spmi-engine',
      note: 'Draf narasi laporan berhasil disusun berdasarkan data laporan universitas dan standar SPMI FKI UMS.',
      data: buildSmartOfflineNarratives(unit, period, metrics),
    });
  }

  // POST /api/v1/ai-reports/export-docx
  if (req.method === 'POST' && subPath === '/export-docx') {
    const {
      academic_period_id = null,
      report_type,
      unit,
      period,
      title,
      author_name,
      kaprodi_name,
      metrics,
      sections = {},
      narratives,
      ai_provider = 'offline',
      ai_model = 'fki-statistical-nlg-v1',
      source_filename = 'SIMKINTT_Report.pdf',
    } = fields;

    if (!report_type || !unit || !period || !title || !metrics || !narratives) {
      return sendJson(res, 422, { success: false, message: 'Data laporan belum lengkap untuk diexport ke .docx.' });
    }

    const docxBuffer = generateDocxBuffer({
      report_type,
      unit,
      period,
      year: new Date().getFullYear(),
      author_name: author_name || authCtx?.user?.name || 'Tim Penjaminan Mutu FKI',
      kaprodi_name: kaprodi_name || 'Ketua Program Studi',
      source_filename,
      metrics,
      narratives,
    });

    const filename = `${slugify(title) || slugify(report_type)}.docx`;
    const fileRec = await insertRow('stored_files', {
      filename,
      mime_type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      content_base64: docxBuffer.toString('base64'),
    });

    const record = await insertRow('generated_reports', {
      academic_period_id: academic_period_id ? Number(academic_period_id) : null,
      user_id: authCtx?.user?.id || null,
      unit,
      report_type,
      title,
      period,
      author_name: author_name || authCtx?.user?.name || 'Tim Penjaminan Mutu FKI',
      kaprodi_name: kaprodi_name || 'Ketua Program Studi',
      source_filename,
      extracted_metrics: metrics,
      extracted_sections: sections,
      ai_provider,
      ai_model,
      generated_narratives: narratives,
      docx_path: `stored:${fileRec.id}`,
      status: 'selesai',
    });

    return sendJson(res, 201, {
      success: true,
      message: 'Laporan Word (.docx) resmi sesuai template berhasil digenerate.',
      data: record,
      download_url: `/api/v1/ai-reports/${record.id}/download`,
    });
  }

  // GET /api/v1/ai-reports/:id/download
  const dlMatch = subPath.match(/^\/(\d+)\/download$/);
  if (req.method === 'GET' && dlMatch) {
    const report = await findById('generated_reports', dlMatch[1]);
    if (!report) {
      return sendJson(res, 404, { success: false, message: 'Riwayat laporan tidak ditemukan.' });
    }

    const downloadName = `${slugify(report.title) || 'laporan-fki'}.docx`;
    const mime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

    if (String(report.docx_path || '').startsWith('stored:')) {
      const fileId = report.docx_path.replace('stored:', '');
      const stored = await findById('stored_files', fileId);
      if (stored?.content_base64) {
        return sendBinary(res, 200, Buffer.from(stored.content_base64, 'base64'), downloadName, mime);
      }
    }

    // Regenerate on-the-fly from stored JSON snapshot so stateless instances never lose downloads
    const buf = generateDocxBuffer({
      report_type: report.report_type,
      unit: report.unit,
      period: report.period || '2025/2026',
      year: new Date().getFullYear(),
      author_name: report.author_name || 'Tim Penjaminan Mutu FKI',
      kaprodi_name: report.kaprodi_name || 'Ketua Program Studi',
      source_filename: report.source_filename,
      metrics: report.extracted_metrics || {},
      narratives: report.generated_narratives || {},
    });
    return sendBinary(res, 200, buf, downloadName, mime);
  }

  // DELETE /api/v1/ai-reports/:id
  const delMatch = subPath.match(/^\/(\d+)$/);
  if (req.method === 'DELETE' && delMatch) {
    const report = await findById('generated_reports', delMatch[1]);
    if (!report) {
      return sendJson(res, 404, { success: false, message: 'Data tidak ditemukan.' });
    }
    if (String(report.docx_path || '').startsWith('stored:')) {
      await deleteById('stored_files', report.docx_path.replace('stored:', ''));
    }
    await deleteById('generated_reports', delMatch[1]);
    return sendJson(res, 200, { success: true, message: 'Riwayat laporan AI berhasil dihapus.' });
  }

  return sendJson(res, 404, { success: false, message: 'Endpoint AI Reports tidak ditemukan.' });
}
