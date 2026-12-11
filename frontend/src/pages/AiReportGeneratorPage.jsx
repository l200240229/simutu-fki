import React, { useState, useEffect } from 'react';
import { aiReportService } from '../services/api';
import { extractSimkinttPdfInBrowser } from '../utils/clientPdfExtractor';
import { extractExcelReportInBrowser, downloadExcelReportTemplate } from '../utils/clientExcelExtractor';
import { useAuth } from '../context/AuthContext';
import {
  FileUp,
  FileText,
  FileSpreadsheet,
  PenLine,
  Download,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  FileCheck2,
  ChevronRight,
  BookOpen,
  ClipboardEdit,
  ShieldCheck,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export default function AiReportGeneratorPage() {
  const { activePeriod, user } = useAuth();
  const [templates, setTemplates] = useState([]);
  const [historyReports, setHistoryReports] = useState([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [showGuide, setShowGuide] = useState(true);

  // Step 1: Sumber Data (Excel, PDF SIMKINTT, atau Input Nilai Manual)
  const [inputMode, setInputMode] = useState('excel'); // 'excel' | 'pdf' | 'manual'
  const [excelFile, setExcelFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [extracting, setExtracting] = useState(false);
  const [extractInfo, setExtractInfo] = useState(null);
  const [manualNotes, setManualNotes] = useState('');
  const [metrics, setMetrics] = useState({
    prodi: 'S1 Teknik Informatika',
    fakultas: 'Fakultas Komunikasi dan Informatika',
    akreditasi: '',
    mahasiswa_aktif: '',
    jumlah_dosen: '',
    rasio_dosen_mhs: '',
    lulusan_5_tahun: '',
    rerata_ipk: '',
    rerata_masa_studi: '',
    skor_edom: '',
    total_penelitian: '',
    total_publikasi: '',
    total_pengabdian: '',
    audit_spmi_auditor: '',
    audit_aktivitas_rpps: '',
  });
  const [sections, setSections] = useState({});

  // Step 2: Template & Metadata
  const [reportType, setReportType] = useState('monev_pembelajaran');
  const [unit, setUnit] = useState('S1 Teknik Informatika');
  const [periodStr, setPeriodStr] = useState(activePeriod?.name || '2025/2026');
  const [title, setTitle] = useState('Laporan Kinerja & Monev Pembelajaran S1 Teknik Informatika 2025/2026');
  const [authorName, setAuthorName] = useState(user?.name || 'Tim Penjaminan Mutu FKI');
  const [kaprodiName, setKaprodiName] = useState('Dedi Gunawan, S.T., M.Sc., Ph.D.');

  // Step 3: Formal Academic Drafting Style (No API keys / technical jargon exposed to lecturers)
  const [writingStyle, setWritingStyle] = useState('standar_spmi');
  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [draftNote, setDraftNote] = useState('');
  const [narratives, setNarratives] = useState(null);

  // Step 4: Export DOCX
  const [exportingDocx, setExportingDocx] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  const loadInitial = async () => {
    setLoadingInit(true);
    try {
      const res = await aiReportService.getAll();
      if (res.success && res.data) {
        setTemplates(res.data.templates || []);
        setHistoryReports(res.data.reports || []);
      }
    } catch (err) {
      console.error('Failed to load report templates:', err);
    } finally {
      setLoadingInit(false);
    }
  };

  useEffect(() => {
    loadInitial();
  }, []);

  useEffect(() => {
    const selectedTpl = templates.find((t) => t.key === reportType);
    if (selectedTpl) {
      const targetUnit = selectedTpl.level.includes('Fakultas')
        ? 'Fakultas Komunikasi dan Informatika'
        : unit;
      setTitle(`${selectedTpl.name} - ${targetUnit} (${periodStr})`);
    }
  }, [reportType, unit, periodStr, templates]);

  const handleExtractPdf = async (useSample = false, autoCompose = false) => {
    if (!useSample && !pdfFile) {
      setStatusMessage({ type: 'error', text: 'Silakan pilih berkas PDF laporan SIMKINTT BPP UMS terlebih dahulu.' });
      return;
    }
    setExtracting(true);
    setStatusMessage(null);
    try {
      let res;
      if (useSample) {
        const fd = new FormData();
        fd.append('use_sample', 'true');
        res = await aiReportService.extractPdf(fd);
      } else {
        const localExtracted = await extractSimkinttPdfInBrowser(pdfFile, (progressText) => {
          setStatusMessage({ type: 'info', text: progressText });
        });
        try {
          res = await aiReportService.extractPdf({
            source_file: localExtracted.source_file,
            ocr_pages_processed: localExtracted.ocr_pages_processed,
            pages: localExtracted.raw_pages,
          });
        } catch {
          res = { success: true, data: localExtracted };
        }
      }
      if (res.success && res.data) {
        setExtractInfo({
          source_type: 'pdf',
          source_file: res.data.source_file,
          total_pages: res.data.total_pages,
          ocr_pages_processed: res.data.ocr_pages_processed,
        });
        const nextMetrics = res.data.metrics || metrics;
        const nextUnit =
          nextMetrics.prodi && nextMetrics.prodi !== '-' ? nextMetrics.prodi : unit;
        const nextSections = res.data.sections || sections;
        if (res.data.metrics) {
          setMetrics(nextMetrics);
          setUnit(nextUnit);
        }
        if (res.data.sections) {
          setSections(nextSections);
        }
        if (autoCompose) {
          setStatusMessage({
            type: 'info',
            text: `Berkas PDF (${res.data.total_pages} halaman) terbaca. Sedang langsung menyusun draf narasi laporan...`,
          });
          await composeNarrativesDraft(nextMetrics, nextSections, nextUnit);
        } else {
          setStatusMessage({
            type: 'success',
            text: `Data berkas PDF (${res.data.total_pages} halaman, ${Object.keys(nextSections).length} bagian) berhasil dibaca. Lanjutkan klik "Susun Draf Narasi Laporan" pada Langkah 3.`,
          });
        }
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.message || 'Gagal membaca berkas PDF laporan universitas.',
      });
    } finally {
      setExtracting(false);
    }
  };

  const handleExtractExcel = async (autoCompose = false) => {
    if (!excelFile) {
      setStatusMessage({ type: 'error', text: 'Silakan pilih berkas Excel (.xlsx / .xls / .csv) terlebih dahulu.' });
      return;
    }
    setExtracting(true);
    setStatusMessage(null);
    try {
      const parsed = await extractExcelReportInBrowser(excelFile);
      setExtractInfo({
        source_type: 'excel',
        source_file: parsed.source_file,
        total_pages: parsed.total_sheets,
        total_rows: parsed.total_rows,
      });
      const cleanedMetrics = { ...metrics };
      if (parsed.metrics) {
        for (const [k, v] of Object.entries(parsed.metrics)) {
          if (v && v !== '-') cleanedMetrics[k] = v;
        }
      }
      const nextUnit =
        parsed.metrics?.prodi && parsed.metrics.prodi !== 'Program Studi FKI' && parsed.metrics.prodi !== '-'
          ? parsed.metrics.prodi
          : unit;
      const nextSections = parsed.sections || sections;
      setMetrics(cleanedMetrics);
      setUnit(nextUnit);
      setSections(nextSections);

      if (autoCompose) {
        setStatusMessage({
          type: 'info',
          text: `Berkas Excel "${parsed.source_file}" terbaca. Sedang langsung menyusun draf narasi laporan...`,
        });
        await composeNarrativesDraft(cleanedMetrics, nextSections, nextUnit);
      } else {
        setStatusMessage({
          type: 'success',
          text: `Data berkas Excel "${parsed.source_file}" (${parsed.total_sheets} sheet, ${parsed.total_rows} baris) berhasil dibaca dan dimasukkan ke kolom laporan.`,
        });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: 'Gagal membaca berkas Excel. Pastikan format file (.xlsx, .xls, atau .csv) valid.',
      });
    } finally {
      setExtracting(false);
    }
  };

  const handleResetManualMetrics = () => {
    setExtractInfo(null);
    setSections({});
    setManualNotes('');
    setMetrics({
      prodi: unit || 'S1 Teknik Informatika',
      fakultas: 'Fakultas Komunikasi dan Informatika',
      akreditasi: '',
      mahasiswa_aktif: '',
      jumlah_dosen: '',
      rasio_dosen_mhs: '',
      lulusan_5_tahun: '',
      rerata_ipk: '',
      rerata_masa_studi: '',
      skor_edom: '',
      total_penelitian: '',
      total_publikasi: '',
      total_pengabdian: '',
      audit_spmi_auditor: '',
      audit_aktivitas_rpps: '',
    });
    setStatusMessage({
      type: 'success',
      text: 'Kolom input nilai telah dikosongkan. Silakan isi data capaian unit secara manual.',
    });
  };

  const buildPayloadSections = (baseSections = sections) => {
    const merged = { ...baseSections };
    if (manualNotes.trim()) {
      merged.catatan_manual = manualNotes.trim();
    }
    return merged;
  };

  const buildSanitizedMetrics = (rawMetrics = metrics, targetUnit = unit) => {
    const out = { ...rawMetrics, prodi: rawMetrics.prodi || targetUnit };
    for (const [k, v] of Object.entries(out)) {
      if (v === '' || v === null || v === undefined) {
        out[k] = '-';
      }
    }
    return out;
  };

  const composeNarrativesDraft = async (customMetrics = metrics, customSections = sections, customUnit = unit) => {
    setGeneratingDraft(true);
    setDraftNote('');
    try {
      const res = await aiReportService.generateNarratives({
        report_type: reportType,
        unit: customUnit,
        period: periodStr,
        writing_style: writingStyle,
        metrics: buildSanitizedMetrics(customMetrics, customUnit),
        sections: buildPayloadSections(customSections),
      });
      if (res.success && res.data) {
        setNarratives(res.data);
        const msg =
          res.note ||
          'Draf narasi laporan berhasil disusun sesuai format baku FKI UMS. Silakan tinjau pada Langkah 4 lalu unduh Word (.docx).';
        setDraftNote(msg);
        setStatusMessage({
          type: 'success',
          text: 'Draf narasi laporan berhasil disusun otomatis! Silakan tinjau di Langkah 4 dan klik "Buat & Unduh Word (.docx)".',
        });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.message || 'Gagal menyusun draf narasi laporan.',
      });
    } finally {
      setGeneratingDraft(false);
    }
  };

  const handleGenerateNarratives = async () => {
    setStatusMessage(null);
    await composeNarrativesDraft(metrics, sections, unit);
  };

  const triggerBlobDownload = async (reportId, reportTitle) => {
    try {
      const blob = await aiReportService.downloadBlob(reportId);
      const url = window.URL.createObjectURL(
        new Blob([blob], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })
      );
      const link = document.createElement('a');
      const safeName = (reportTitle || `Laporan_FKI_${reportId}`)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      link.href = url;
      link.setAttribute('download', `${safeName}.docx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Gagal mengunduh berkas Word (.docx) dari server.' });
    }
  };

  const handleExportDocx = async () => {
    if (!narratives) {
      setStatusMessage({ type: 'error', text: 'Silakan susun draf narasi laporan terlebih dahulu pada Langkah 3.' });
      return;
    }
    setExportingDocx(true);
    setStatusMessage(null);
    try {
      const res = await aiReportService.exportDocx({
        academic_period_id: activePeriod?.id || null,
        report_type: reportType,
        unit,
        period: periodStr,
        title,
        author_name: authorName,
        kaprodi_name: kaprodiName,
        metrics: buildSanitizedMetrics(),
        sections: buildPayloadSections(),
        narratives,
        ai_provider: 'sistem_otomatis_fki',
        ai_model: writingStyle,
        source_filename: extractInfo?.source_file || 'Input Manual Dosen / UPM',
      });
      if (res.success && res.data) {
        setStatusMessage({
          type: 'success',
          text: 'Dokumen Word (.docx) sesuai template resmi FKI UMS berhasil dibuat dan diunduh.',
        });
        await loadInitial();
        await triggerBlobDownload(res.data.id, res.data.title);
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.message || 'Gagal menyusun dokumen Word (.docx).',
      });
    } finally {
      setExportingDocx(false);
    }
  };

  const handleDeleteHistory = async (id) => {
    if (!window.confirm('Hapus riwayat dokumen laporan ini?')) return;
    try {
      await aiReportService.delete(id);
      await loadInitial();
    } catch (err) {
      alert('Gagal menghapus riwayat.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#001738] via-[#002b66] to-[#045cb4] text-white p-6 rounded-2xl shadow-sm border border-sky-900/40 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-48 h-48 bg-amber-400/15 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/30 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
              <FileText className="w-3.5 h-3.5" />
              <span>Sistem Penyusunan Laporan Mutu FKI UMS</span>
            </div>
            <h1 className="text-xl font-black tracking-tight">
              Penyusunan Laporan Mutu &amp; Tridharma Berbasis Data Universitas
            </h1>
            <p className="text-xs text-sky-100 max-w-3xl leading-relaxed">
              Mengolah data laporan dari berkas <strong>Excel (.xlsx/.csv)</strong>, berkas <strong>PDF SIMKINTT BPP UMS</strong>, maupun <strong>pengisian nilai manual</strong> menjadi draf narasi analisis terstruktur dan dokumen Microsoft Word (<strong>.docx</strong>) sesuai format baku SPMI Fakultas Komunikasi dan Informatika UMS.
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 text-xs shrink-0">
            <div className="text-sky-200 text-[10px] font-bold uppercase">Format Tersedia</div>
            <div className="text-lg font-black text-white">{templates.length || 7} Jenis Laporan</div>
            <div className="text-[11px] text-amber-300 font-semibold">4 Prodi + 3 Fakultas (UPPS)</div>
          </div>
        </div>
      </div>

      {/* Panduan Singkat Dosen (Mudah Dipahami) */}
      <div className="bg-sky-50/70 rounded-2xl border border-sky-200 shadow-2xs p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#002b66]">
            <HelpCircle className="w-4 h-4 text-[#045cb4] shrink-0" />
            <span>Panduan Singkat Penggunaan — Cara Cepat Menyusun Laporan Otomatis</span>
          </div>
          <button
            type="button"
            onClick={() => setShowGuide(!showGuide)}
            className="text-[11px] font-semibold text-[#045cb4] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>{showGuide ? 'Sembunyikan' : 'Tampilkan Panduan'}</span>
            {showGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {showGuide && (
          <div className="space-y-3 text-xs text-slate-700">
            <p className="leading-relaxed text-slate-600">
              Bapak/Ibu dosen tidak perlu menyalin angka laporan universitas secara manual ke Microsoft Word. Cukup masukkan berkas laporan PDF dari <strong>SIMKINTT BPP UMS</strong> atau berkas <strong>Excel</strong> prodi — sistem otomatis membaca seluruh bagian datanya (<em>Profil Prodi, SDM Dosen, Pendidikan/IPK/EDOM, Penelitian, Publikasi, Pengabdian, Prestasi, Lulusan, Kelembagaan APPLES, Tren Mahasiswa, MBKM, hingga Audit BPM</em>) dan menyusunnya menjadi dokumen Word (<strong>.docx</strong>) sesuai template resmi FKI UMS.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-white rounded-xl border border-sky-100 p-3 space-y-1">
                <div className="font-bold text-[#002b66]">1. Masukkan Data Laporan</div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Pilih tab <strong>Unggah Excel</strong> atau <strong>Unggah PDF SIMKINTT</strong> lalu pilih file Anda. Jika belum memiliki berkas, pilih tab <strong>Input Nilai Manual</strong> dan isi kolom yang tersedia.
                </p>
              </div>
              <div className="bg-white rounded-xl border border-sky-100 p-3 space-y-1">
                <div className="font-bold text-[#002b66]">2. Baca &amp; Susun Otomatis (1 Klik)</div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Klik tombol <strong>Baca &amp; Langsung Susun Draf</strong> (atau cek angka terlebih dahulu lalu tekan <strong>Susun Draf Narasi Laporan</strong> pada Langkah 3). Pilih format template yang diinginkan di Langkah 2.
                </p>
              </div>
              <div className="bg-white rounded-xl border border-sky-100 p-3 space-y-1">
                <div className="font-bold text-[#002b66]">3. Tinjau &amp; Unduh Word (.docx)</div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Periksa atau sunting draf narasi di Langkah 4 bila ada catatan tambahan, lalu klik <strong>Buat &amp; Unduh Word (.docx)</strong>. Dokumen resmi langsung terunduh siap pakai.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Feedback Alert */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2.5 animate-in fade-in ${
            statusMessage.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : statusMessage.type === 'info'
                ? 'bg-sky-50 border-sky-200 text-sky-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {statusMessage.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          ) : statusMessage.type === 'info' ? (
            <Loader2 className="w-4 h-4 text-[#045cb4] animate-spin shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          )}
          <span className="font-medium">{statusMessage.text}</span>
        </div>
      )}

      {/* LANGKAH 1: SUMBER DATA BERKAS UNIVERSITAS / EXCEL / INPUT MANUAL */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-[#002b66] text-white font-black text-xs flex items-center justify-center shrink-0">
              1
            </span>
            <div>
              <h2 className="text-sm font-bold text-[#002b66]">
                Sumber Data Laporan: Unggah Excel, PDF SIMKINTT, atau Input Nilai Manual
              </h2>
              <p className="text-[11px] text-slate-500">
                Unggah file laporan Excel/PDF agar nilai terbaca otomatis ke laporan, atau isi langsung kolom nilai jika belum memiliki berkas.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => setInputMode('excel')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                inputMode === 'excel'
                  ? 'bg-[#002b66] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#002b66]'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Unggah Excel</span>
            </button>
            <button
              type="button"
              onClick={() => setInputMode('pdf')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                inputMode === 'pdf'
                  ? 'bg-[#002b66] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#002b66]'
              }`}
            >
              <FileUp className="w-3.5 h-3.5" />
              <span>Unggah PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setInputMode('manual')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                inputMode === 'manual'
                  ? 'bg-[#002b66] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#002b66]'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>Input Nilai Manual</span>
            </button>
          </div>
        </div>

        {/* Mode 1: Upload Excel (.xlsx / .xls / .csv) */}
        {inputMode === 'excel' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-center">
              <div className="lg:col-span-5">
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => setExcelFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2.5 border border-dashed border-emerald-300 rounded-xl bg-emerald-50/30 text-xs file:mr-3 file:py-1.5 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-emerald-700 file:text-white hover:file:bg-emerald-800 cursor-pointer"
                />
              </div>
              <div className="lg:col-span-2">
                <button
                  type="button"
                  onClick={() => handleExtractExcel(false)}
                  disabled={extracting || generatingDraft || !excelFile}
                  className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {extracting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSpreadsheet className="w-4 h-4" />}
                  <span>{extracting ? 'Membaca...' : 'Baca Data'}</span>
                </button>
              </div>
              <div className="lg:col-span-3">
                <button
                  type="button"
                  onClick={() => handleExtractExcel(true)}
                  disabled={extracting || generatingDraft || !excelFile}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#002b66] hover:bg-[#045cb4] text-white font-bold text-xs shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {extracting || generatingDraft ? <Loader2 className="w-4 h-4 animate-spin" /> : <ClipboardEdit className="w-4 h-4 text-amber-300" />}
                  <span>Baca &amp; Langsung Susun Draf</span>
                </button>
              </div>
              <div className="lg:col-span-2">
                <button
                  type="button"
                  onClick={downloadExcelReportTemplate}
                  className="w-full py-2.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#f5890e]" />
                  <span>Template Excel</span>
                </button>
              </div>
            </div>
            <p className="text-[11px] text-slate-500">
              Mendukung file Excel (.xlsx, .xls, .csv) baik berformat rekap indikator maupun rekap kelas/EDOM. Pilih <strong>Baca &amp; Langsung Susun Draf</strong> untuk memproses file menjadi draf laporan dalam 1 klik.
            </p>
          </div>
        )}

        {/* Mode 2: Upload PDF SIMKINTT */}
        {inputMode === 'pdf' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-center">
              <div className="lg:col-span-5">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2.5 border border-dashed border-sky-300 rounded-xl bg-sky-50/40 text-xs file:mr-3 file:py-1.5 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#002b66] file:text-white hover:file:bg-[#045cb4] cursor-pointer"
                />
              </div>
              <div className="lg:col-span-2">
                <button
                  type="button"
                  onClick={() => handleExtractPdf(false, false)}
                  disabled={extracting || generatingDraft || !pdfFile}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#045cb4] hover:bg-[#002b66] text-white font-bold text-xs shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {extracting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileUp className="w-4 h-4" />}
                  <span>{extracting ? 'Membaca...' : 'Baca Data'}</span>
                </button>
              </div>
              <div className="lg:col-span-3">
                <button
                  type="button"
                  onClick={() => handleExtractPdf(false, true)}
                  disabled={extracting || generatingDraft || !pdfFile}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#002b66] hover:bg-[#045cb4] text-white font-bold text-xs shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {extracting || generatingDraft ? <Loader2 className="w-4 h-4 animate-spin" /> : <ClipboardEdit className="w-4 h-4 text-amber-300" />}
                  <span>Baca &amp; Langsung Susun Draf</span>
                </button>
              </div>
              <div className="lg:col-span-2">
                <button
                  type="button"
                  onClick={() => handleExtractPdf(true, false)}
                  disabled={extracting || generatingDraft}
                  className="w-full py-2.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {extracting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BookOpen className="w-3.5 h-3.5 text-[#f5890e]" />}
                  <span>Contoh S1 TI</span>
                </button>
              </div>
            </div>
            <p className="text-[11px] text-slate-500">
              Sistem otomatis membaca seluruh 12 bagian PDF laporan kinerja SIMKINTT BPP UMS (Profil, SDM, Pendidikan/IPK/EDOM, Penelitian, Publikasi, Pengabdian, Prestasi, Lulusan, APPLES, Tren Mahasiswa, MBKM, hingga Hasil Audit BPM).
            </p>
          </div>
        )}

        {/* Mode 3: Input Manual Tanpa File */}
        {inputMode === 'manual' && (
          <div className="p-3.5 rounded-xl bg-sky-50/60 border border-sky-200 text-xs text-slate-700 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="font-semibold text-[#002b66]">
                Mode Input Manual Aktif — tidak perlu mengunggah file PDF/Excel. Silakan isi langsung kolom nilai capaian di bawah ini, lalu lanjut ke Langkah 2 &amp; 3.
              </div>
              <button
                type="button"
                onClick={handleResetManualMetrics}
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-[11px] font-bold shrink-0 cursor-pointer"
              >
                Kosongkan Semua Kolom
              </button>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Catatan / Temuan Khusus Unit (Opsional — ikut dimasukkan ke narasi laporan)
              </label>
              <textarea
                rows="2"
                value={manualNotes}
                onChange={(e) => setManualNotes(e.target.value)}
                placeholder="Contoh: Kehadiran dosen mencapai 16 pertemuan penuh di SPADA, kendala rasio pembimbingan tugas akhir masih tinggi, publikasi SINTA meningkat 20%..."
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs focus:outline-hidden focus:ring-2 focus:ring-[#045cb4]/30"
              />
            </div>
          </div>
        )}

        {extractInfo && (
          <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong>Berkas Sumber Aktif:</strong> {extractInfo.source_file}{' '}
              {extractInfo.source_type === 'excel'
                ? `(${extractInfo.total_pages} sheet, ${extractInfo.total_rows || 0} baris terbaca)`
                : `(${extractInfo.total_pages} halaman terbaca)`}
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
              {Object.keys(sections).length} Bagian Data Terindeks
            </span>
          </div>
        )}

        {/* Metrics Grid — selalu dapat diisi/diedit langsung */}
        <div>
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
            Kolom Nilai Capaian Unit (Otomatis Terisi dari Excel/PDF atau Dapat Diinput Langsung)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs">
            {[
              { key: 'akreditasi', label: 'Akreditasi', ph: 'Unggul' },
              { key: 'mahasiswa_aktif', label: 'Mhs Aktif', ph: '1032' },
              { key: 'jumlah_dosen', label: 'Dosen Tetap', ph: '24' },
              { key: 'rasio_dosen_mhs', label: 'Rasio Dosen:Mhs', ph: '1 : 43' },
              { key: 'rerata_ipk', label: 'Rerata IPK', ph: '3.62' },
              { key: 'skor_edom', label: 'Skor EDOM', ph: '3.78' },
              { key: 'audit_aktivitas_rpps', label: 'RPPS / RPS (%)', ph: '98.5' },
              { key: 'audit_spmi_auditor', label: 'Audit SPMI', ph: '3.72' },
              { key: 'rerata_masa_studi', label: 'Masa Studi (Thn)', ph: '3.9' },
              { key: 'lulusan_5_tahun', label: 'Lulusan 5 Thn', ph: '845' },
              { key: 'total_penelitian', label: 'Penelitian', ph: '38' },
              { key: 'total_publikasi', label: 'Publikasi', ph: '74' },
              { key: 'total_pengabdian', label: 'Pengabdian (PkM)', ph: '29' },
            ].map((item) => (
              <div key={item.key} className="bg-slate-50 border border-slate-200 rounded-xl p-2">
                <label className="block text-[10px] text-slate-600 font-semibold truncate">{item.label}</label>
                <input
                  type="text"
                  placeholder={item.ph}
                  value={metrics[item.key] ?? ''}
                  onChange={(e) => setMetrics({ ...metrics, [item.key]: e.target.value })}
                  className="w-full mt-0.5 font-bold text-[#002b66] bg-white border border-slate-200 rounded px-1.5 py-1 text-xs placeholder:text-slate-300 placeholder:font-normal focus:outline-hidden focus:ring-1 focus:ring-[#045cb4]"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LANGKAH 2 & 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Step 2: Template Picker */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <span className="w-7 h-7 rounded-lg bg-[#002b66] text-white font-black text-xs flex items-center justify-center">
              2
            </span>
            <div>
              <h2 className="text-sm font-bold text-[#002b66]">Pilih Format Template Laporan Resmi</h2>
              <p className="text-[11px] text-slate-500">Mencakup 7 format laporan tingkat Program Studi dan Fakultas (UPPS).</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Jenis Dokumen Laporan</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-white font-semibold text-[#002b66]"
              >
                {templates.map((t) => (
                  <option key={t.key} value={t.key}>
                    [{t.level}] {t.name}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500 mt-1">
                {templates.find((t) => t.key === reportType)?.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Program Studi / Unit</label>
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Periode Akademik</label>
                <input
                  type="text"
                  value={periodStr}
                  onChange={(e) => setPeriodStr(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Judul Dokumen Laporan</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Penyusun (UPM / GPM)</label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Kaprodi / Pejabat Pengesah</label>
                <input
                  type="text"
                  value={kaprodiName}
                  onChange={(e) => setKaprodiName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Step 3: Clean Academic Drafting Card (No API keys / technical model selectors) */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3.5 text-xs">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <span className="w-7 h-7 rounded-lg bg-[#002b66] text-white font-black text-xs flex items-center justify-center">
                3
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#002b66]">Penyusunan Draf Narasi &amp; Analisis Laporan</h2>
                <p className="text-[11px] text-slate-500">Menyusun narasi tiap bab secara otomatis berdasarkan data capaian prodi/fakultas.</p>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Fokus &amp; Gaya Redaksi Dokumen</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setWritingStyle('standar_spmi')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    writingStyle === 'standar_spmi'
                      ? 'border-[#045cb4] bg-sky-50/70 ring-1 ring-[#045cb4]'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-bold text-[#002b66]">Standar Resmi AMI / SPMI</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Bahasa formal, ringkas, dan terstruktur mengikuti pedoman BPM UMS.
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setWritingStyle('analitis_mendalam')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    writingStyle === 'analitis_mendalam'
                      ? 'border-[#045cb4] bg-sky-50/70 ring-1 ring-[#045cb4]'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-bold text-[#002b66]">Analitis &amp; Evaluatif</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Menyoroti analisis kesenjangan capaian dan rekomendasi RTL operasional.
                  </div>
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-[11.5px] text-slate-600 leading-relaxed flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#045cb4] shrink-0 mt-0.5" />
              <span>
                Seluruh draf narasi disusun langsung dari data berkas Excel, PDF SIMKINTT, maupun input nilai manual pada Langkah 1, tanpa memerlukan pengaturan teknis tambahan dari Bapak/Ibu dosen. Hasilnya dapat langsung disunting sebelum diunduh.
              </span>
            </div>

            {draftNote && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-medium">
                {draftNote}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleGenerateNarratives}
            disabled={generatingDraft}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#002b66] to-[#045cb4] hover:opacity-95 text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {generatingDraft ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sedang Menyusun Draf Narasi Laporan...</span>
              </>
            ) : (
              <>
                <ClipboardEdit className="w-4 h-4 text-amber-300" />
                <span>Susun Draf Narasi Laporan</span>
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* LANGKAH 4: EDITOR NARASI & EXPORT DOCX */}
      {narratives && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-4 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white font-black text-xs flex items-center justify-center">
                4
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#002b66]">
                  Tinjau / Sunting Draf Narasi &amp; Unduh Dokumen Word (.docx)
                </h2>
                <p className="text-[11px] text-slate-500">
                  Silakan periksa dan sesuaikan redaksi tiap bagian di bawah ini sebelum dikompilasi ke template Microsoft Word resmi FKI UMS.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportDocx}
              disabled={exportingDocx}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
            >
              {exportingDocx ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyusun Dokumen...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Buat &amp; Unduh Word (.docx)</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {[
              { key: 'ringkasan_eksekutif', label: 'Ringkasan Eksekutif / CQI' },
              { key: 'latar_belakang', label: 'BAB I: Latar Belakang Mutu Unit' },
              { key: 'penetapan_kebijakan', label: 'Tahap Penetapan (P) & Standar' },
              { key: 'pelaksanaan_tridharma', label: 'Tahap Pelaksanaan (P) Tridharma' },
              { key: 'evaluasi_capaian', label: 'Tahap Evaluasi (E): AMI, EDOM & CPL' },
              { key: 'pengendalian_mutu', label: 'Tahap Pengendalian (P) & RTM' },
              { key: 'peningkatan_mutu', label: 'Tahap Peningkatan (P) Periode Berikutnya' },
              { key: 'analisis_kinerja', label: 'BAB IV: Analisis Kinerja & Kesenjangan' },
            ].map((field) => (
              <div key={field.key}>
                <label className="block font-bold text-slate-700 mb-1">{field.label}</label>
                <textarea
                  rows="4"
                  value={narratives[field.key] || ''}
                  onChange={(e) => setNarratives({ ...narratives, [field.key]: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs leading-relaxed focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RIWAYAT DOKUMEN TER-GENERATE — hanya muncul setelah dosen menyusun draf narasi laporan */}
      {narratives && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#002b66] flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-[#045cb4]" />
              <span>Arsip Dokumen Word (.docx) Tersusun</span>
            </h2>
            <span className="text-xs text-slate-400">{historyReports.length} Dokumen</span>
          </div>

          {loadingInit ? (
            <div className="py-6 text-center text-xs text-slate-400">Memuat arsip dokumen...</div>
          ) : historyReports.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">
              Draf siap! Klik tombol <strong>Buat &amp; Unduh Word (.docx)</strong> di atas untuk menyimpan &amp; mengunduh file Word resminya.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {historyReports.map((rep) => (
                <div key={rep.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-800 truncate">{rep.title}</div>
                    <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-[#045cb4] font-semibold">{rep.unit}</span>
                      <span>Sumber: {rep.source_filename}</span>
                      <span>• Penyusunan Otomatis FKI</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => triggerBlobDownload(rep.id, rep.title)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh .DOCX</span>
                    </button>
                    <button
                      onClick={() => handleDeleteHistory(rep.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      title="Hapus Dokumen"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
