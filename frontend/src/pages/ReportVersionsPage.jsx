import React, { useState, useEffect } from 'react';
import { reportService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { exportReportToPdf, exportReportToExcel, exportBeritaAcaraAmiToPdf } from '../utils/exportUtils';
import logoUms from '../assets/logo/logo-ums.png';
import logoFki from '../assets/logo/logo-fki.png';
import { 
  FileText, 
  Plus, 
  Download, 
  Eye, 
  FileSpreadsheet, 
  ShieldCheck, 
  CheckCircle, 
  Clock, 
  Calendar, 
  Building, 
  X, 
  FileCheck2, 
  Printer,
  BookOpen,
  Award,
  Layers,
  ChevronRight,
  Sparkles
} from 'lucide-react';

export default function ReportVersionsPage() {
  const { activePeriod, user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // Generate / New Report Modal State
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [genForm, setGenForm] = useState({
    academic_period_id: activePeriod?.id || 1,
    unit: 'Fakultas FKI',
    report_type: 'Monev Pembelajaran',
    title: '',
    summary: '',
    status: 'diajukan_ke_gjm',
  });

  // Preview Modal State
  const [previewData, setPreviewData] = useState(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [activePreviewSection, setActivePreviewSection] = useState('all');

  const loadReports = async () => {
    setLoading(true);
    try {
      const res = await reportService.getAll({
        academic_period_id: activePeriod?.id,
      });
      if (res.success) {
        setReports(res.data);
      }
    } catch (err) {
      console.error('Error fetching reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [activePeriod]);

  const handleOpenGenerate = () => {
    const periodName = activePeriod?.name || 'Semester Gasal 2026/2027';
    setGenForm({
      academic_period_id: activePeriod?.id || 1,
      unit: 'Fakultas FKI',
      report_type: 'Monev Pembelajaran',
      title: `Laporan Monitoring dan Evaluasi (Monev) Mutu Pembelajaran - ${periodName}`,
      summary: `Dokumen resmi evaluasi proses pembelajaran, hasil kuesioner EDOM mahasiswa 6 Program Studi, keterpenuhan RPS, dan rencana tindak lanjut perbaikan mutu FKI UMS.`,
      status: 'diajukan_ke_gjm',
    });
    setIsGenerateModalOpen(true);
  };

  const handleGenerateSubmit = async (e) => {
    e.preventDefault();
    try {
      await reportService.generate(genForm);
      setIsGenerateModalOpen(false);
      await loadReports();
    } catch (err) {
      alert('Gagal membuat dokumen laporan baru.');
    }
  };

  const handleOpenPreview = async (reportId) => {
    setPreviewLoading(true);
    setIsPreviewModalOpen(true);
    setActivePreviewSection('all');
    try {
      const res = await reportService.getDetail(reportId);
      if (res.success) {
        setPreviewData(res.data);
      }
    } catch (err) {
      alert('Gagal memuat detail laporan.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleExportPdf = async (report) => {
    try {
      const res = await reportService.getDetail(report.id);
      if (res.success) {
        exportReportToPdf(
          res.data.report, 
          res.data.evaluations, 
          res.data.follow_ups, 
          res.data.lectures || [], 
          res.data.pbm_summary || null
        );
      }
    } catch (err) {
      alert('Gagal mengekspor PDF.');
    }
  };

  const handleExportExcel = async (report) => {
    try {
      const res = await reportService.getDetail(report.id);
      if (res.success) {
        exportReportToExcel(
          res.data.report, 
          res.data.evaluations, 
          res.data.follow_ups, 
          res.data.lectures || [], 
          res.data.pbm_summary || null
        );
      }
    } catch (err) {
      alert('Gagal mengekspor Excel.');
    }
  };

  const handleExportBeritaAcara = async (report) => {
    try {
      const res = await reportService.getDetail(report.id);
      if (res.success) {
        exportBeritaAcaraAmiToPdf(
          res.data.report,
          res.data.evaluations || [],
          res.data.follow_ups || [],
          res.data.pbm_summary || null,
          res.data.outputs_summary || null
        );
      }
    } catch (err) {
      alert('Gagal mengunduh Berita Acara AMI.');
    }
  };

  const handleApproveByDekan = async (reportId) => {
    if (window.confirm('Sahkan laporan monev mutu pembelajaran periode ini atas nama Dekan FKI UMS?')) {
      try {
        await reportService.updateStatus(reportId, {
          status: 'disahkan_dekan',
          signed_by_name: 'Dr. Ir. Endah Sudarmilah, S.T., M.Eng. (Dekan FKI UMS)',
        });
        await loadReports();
        if (previewData && previewData.report.id === reportId) {
          setPreviewData({
            ...previewData,
            report: {
              ...previewData.report,
              status: 'disahkan_dekan',
              signed_by_name: 'Dr. Ir. Endah Sudarmilah, S.T., M.Eng. (Dekan FKI UMS)',
              signed_at: new Date().toISOString(),
            }
          });
        }
      } catch (err) {
        alert('Gagal mengesahkan laporan.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Halaman (Tanpa Versi-Versi) */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#045cb4]" />
            <h1 className="text-lg font-bold text-[#002b66]">
              Dokumen & Laporan Monev Mutu Pembelajaran FKI
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Arsip dokumen resmi Gugus Penjaminan Mutu (GPM) FKI UMS, pengesahan Dekan, evaluasi PBM 6 prodi, dan ekspor berkas cetak (PDF/Excel).
          </p>
        </div>

        <button
          onClick={handleOpenGenerate}
          className="px-4 py-2.5 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4 text-amber-300" />
          <span>Buat Dokumen Laporan Baru</span>
        </button>
      </div>

      {/* Grid Kartu Dokumen Laporan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reports.map((item) => {
          const stats = item.statistics_data || {};
          return (
            <div 
              key={item.id}
              className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 flex flex-col justify-between hover:border-blue-400 transition-all"
            >
              <div>
                {/* Header Kartu: Kategori & Status */}
                <div className="flex items-center justify-between mb-3 gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-blue-50 text-[#045cb4] border border-blue-200 whitespace-nowrap">
                      {item.report_type}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {item.unit}
                    </span>
                  </div>

                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border whitespace-nowrap ${
                    item.status === 'disahkan_dekan'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      : item.status === 'diajukan_ke_gjm' || item.status === 'diajukan_ke_gpm'
                      ? 'bg-blue-100 text-blue-800 border-blue-200'
                      : 'bg-amber-100 text-amber-800 border-amber-200'
                  }`}>
                    {item.status === 'disahkan_dekan' 
                      ? 'DISAHKAN DEKAN' 
                      : (item.status === 'diajukan_ke_gjm' || item.status === 'diajukan_ke_gpm') 
                      ? 'DIAJUKAN KE GPM' 
                      : item.status.replace(/_/g, ' ').toUpperCase()}
                  </span>
                </div>

                <h2 className="font-bold text-slate-800 text-sm mb-1.5 line-clamp-1">
                  {item.title}
                </h2>
                <p className="text-xs text-slate-500 mb-4 line-clamp-2 leading-relaxed">
                  {item.summary || 'Dokumen rekapitulasi capaian standar proses belajar mengajar, evaluasi kuesioner dosen, dan tindak lanjut perbaikan mutu akademik.'}
                </p>

                {/* Ringkasan Statistik */}
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 grid grid-cols-3 gap-2 text-center text-xs mb-4">
                  <div>
                    <div className="text-slate-400 text-[10px] uppercase font-semibold">Indikator</div>
                    <div className="font-bold text-[#002b66] text-sm mt-0.5">
                      {stats.indikator_tercapai ?? 10}/{stats.total_indikator ?? 11}
                    </div>
                  </div>
                  <div className="border-x border-slate-200">
                    <div className="text-slate-400 text-[10px] uppercase font-semibold">Ketercapaian</div>
                    <div className="font-bold text-emerald-600 text-sm mt-0.5">
                      {stats.persentase_ketercapaian ?? '90.9%'}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-[10px] uppercase font-semibold">Agenda RTL</div>
                    <div className="font-bold text-slate-800 text-sm mt-0.5">
                      {stats.total_rtl ?? 3} Agenda
                    </div>
                  </div>
                </div>

                {item.signed_by_name && (
                  <div className="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 mb-4">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div className="text-[11px]">
                      Disahkan oleh: <strong>{item.signed_by_name}</strong>
                    </div>
                  </div>
                )}
              </div>

              {/* Tombol Aksi */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => handleOpenPreview(item.id)}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-4 h-4 text-[#045cb4]" />
                  <span>Preview Dokumen Lengkap</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleExportBeritaAcara(item)}
                    className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-semibold rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer"
                    title="Unduh Berita Acara Resmi AMI & Lembar Pengesahan"
                  >
                    <FileCheck2 className="w-3.5 h-3.5 text-[#f5890e]" />
                    <span>Berita Acara AMI</span>
                  </button>

                  <button
                    onClick={() => handleExportExcel(item)}
                    className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-semibold rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer"
                    title="Export Data ke Excel (.xlsx)"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Excel</span>
                  </button>

                  <button
                    onClick={() => handleExportPdf(item)}
                    className="px-3.5 py-2 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg text-xs transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                    title="Download Dokumen PDF Resmi Format UMS"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-300" />
                    <span>Export PDF</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Buat Dokumen Laporan Baru (Tanpa Kolom Versi) */}
      {isGenerateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-[#002b66] text-white p-4 flex items-center justify-between border-b-2 border-amber-400">
              <div className="font-bold text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-300" />
                <span>Buat Dokumen Laporan Monev Baru</span>
              </div>
              <button 
                onClick={() => setIsGenerateModalOpen(false)} 
                className="text-slate-300 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGenerateSubmit} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Judul Dokumen Resmi Laporan</label>
                <input
                  type="text"
                  required
                  value={genForm.title}
                  onChange={(e) => setGenForm({ ...genForm, title: e.target.value })}
                  placeholder="Contoh: Laporan Monitoring dan Evaluasi Mutu Pembelajaran Semester Gasal 2026/2027"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Jenis Laporan</label>
                  <select
                    value={genForm.report_type}
                    onChange={(e) => setGenForm({ ...genForm, report_type: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
                  >
                    <option value="Monev Pembelajaran">Monev Pembelajaran</option>
                    <option value="Audit Mutu Internal (AMI)">Audit Mutu Internal (AMI)</option>
                    <option value="Evaluasi EDOM & Kepuasan">Evaluasi EDOM & Kepuasan</option>
                    <option value="Rekapitulasi RTL Mutu">Rekapitulasi RTL Mutu</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Unit Kerja / Pelapor</label>
                  <select
                    value={genForm.unit}
                    onChange={(e) => setGenForm({ ...genForm, unit: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
                  >
                    <option value="Fakultas FKI">Fakultas FKI (6 Program Studi)</option>
                    <option value="S1 Teknik Informatika">S1 Teknik Informatika</option>
                    <option value="S1 Ilmu Komunikasi">S1 Ilmu Komunikasi</option>
                    <option value="S1 Sistem Informasi">S1 Sistem Informasi</option>
                    <option value="S1 Kecerdasan Buatan (AI)">S1 Kecerdasan Buatan (AI)</option>
                    <option value="S2 Magister Informatika">S2 Magister Informatika</option>
                    <option value="S3 Doktor Informatika">S3 Doktor Informatika</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Ringkasan Eksekutif</label>
                <textarea
                  rows="3"
                  value={genForm.summary}
                  onChange={(e) => setGenForm({ ...genForm, summary: e.target.value })}
                  placeholder="Ringkasan evaluasi hasil capaian mutu, tindak lanjut RTM, dan rekomendasi perbaikan..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                ></textarea>
              </div>

              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-slate-600 text-[11px] leading-relaxed">
                ℹ️ Sistem otomatis menyatukan data perkuliahan STAR UMS, evaluasi kuesioner EDOM mahasiswa, dan agenda RTL aktif ke dalam format resmi dokumen mutu UMS.
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsGenerateModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  Simpan Dokumen Laporan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Preview Dokumen Laporan Resmi Sesuai Prosedur Gambar 1, 2, 3, 4 */}
      {isPreviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[95vh] flex flex-col border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            {/* Header Dialog */}
            <div className="bg-[#002b66] text-white p-4 flex items-center justify-between border-b-2 border-amber-400 shrink-0">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-300" />
                <span className="font-bold text-sm">
                  Dokumen Resmi: Laporan Monitoring & Evaluasi Mutu Pembelajaran FKI UMS
                </span>
              </div>
              <button 
                onClick={() => setIsPreviewModalOpen(false)}
                className="text-slate-300 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigasi Tab Bab Laporan (Sesuai Struktur Gambar 1, 2, 3, 4) */}
            <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto shrink-0 text-xs">
              {[
                { id: 'all', label: 'Dokumen Utuh' },
                { id: 'cover', label: 'Sampul & Pengesahan' },
                { id: 'pengantar', label: 'Kata Pengantar' },
                { id: 'bab1_2', label: 'BAB I & II' },
                { id: 'bab3', label: 'BAB III Hasil Monev' },
                { id: 'bab4_5', label: 'BAB IV & V RTL' },
                { id: 'lampiran', label: 'Lampiran Rekap EDOM' },
              ].map(sec => (
                <button
                  key={sec.id}
                  onClick={() => setActivePreviewSection(sec.id)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activePreviewSection === sec.id 
                      ? 'bg-[#045cb4] text-white shadow-2xs' 
                      : 'bg-white text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </div>

            {/* Isi Dokumen (Paper Layout) */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-8 text-xs text-slate-800 bg-slate-50/50">
              {previewLoading ? (
                <div className="py-16 text-center text-slate-400">
                  <div className="animate-spin w-6 h-6 border-2 border-[#045cb4] border-t-transparent rounded-full mx-auto mb-2"></div>
                  <span>Memuat struktur dokumen penjaminan mutu FKI UMS...</span>
                </div>
              ) : previewData ? (
                <div className="max-w-3xl mx-auto bg-white p-6 sm:p-10 rounded-xl shadow-xs border border-slate-200 space-y-8">
                  
                  {/* KOP SURAT RESMI UMS SESUAI STANDAR TATA NASKAH DINAS */}
                  <div className="border-b-2 border-[#002b66] pb-3 mb-6">
                    <div className="flex items-center justify-between gap-4">
                      <img src={logoUms} alt="Logo UMS" className="h-16 w-auto object-contain shrink-0" />
                      <div className="text-center flex-1">
                        <div className="text-[10px] font-bold tracking-wider text-slate-700 uppercase">
                          MAJELIS PENDIDIKAN TINGGI PENELITIAN DAN PENGEMBANGAN
                        </div>
                        <div className="text-[10px] font-bold tracking-wider text-slate-700 uppercase">
                          PIMPINAN PUSAT MUHAMMADIYAH
                        </div>
                        <div className="text-xs font-black tracking-wide text-[#002b66] uppercase mt-0.5">
                          UNIVERSITAS MUHAMMADIYAH SURAKARTA
                        </div>
                        <div className="text-sm font-extrabold text-[#045cb4] tracking-tight uppercase">
                          FAKULTAS KOMUNIKASI DAN INFORMATIKA
                        </div>
                        <div className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">
                          GUGUS PENJAMINAN MUTU (GPM) FKI
                        </div>
                        <div className="text-[9.5px] text-slate-500 mt-1">
                          Gedung FKI Kampus II UMS, Jl. A. Yani Tromol Pos 1 Pabelan, Kartasura, Sukoharjo, Jawa Tengah 57162
                        </div>
                        <div className="text-[9.5px] text-slate-500">
                          Telp. (0271) 717417 Ext. 2307, Fax. (0271) 715448 • Email: fki@ums.ac.id • Web: https://fki.ums.ac.id
                        </div>
                      </div>
                      <img src={logoFki} alt="Logo FKI" className="h-14 w-auto object-contain shrink-0" />
                    </div>
                    {/* Double Horizontal Rules */}
                    <div className="mt-3 border-b-2 border-[#002b66]"></div>
                    <div className="mt-0.5 border-b border-amber-500"></div>
                  </div>

                  {/* 1. HALAMAN SAMPUL / COVER (Sesuai Gambar 1) */}
                  {(activePreviewSection === 'all' || activePreviewSection === 'cover') && (
                    <div className="border-2 border-slate-200 rounded-xl p-8 text-center space-y-6 bg-gradient-to-b from-blue-50/30 to-white">
                      <div>
                        <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                          DOKUMEN PENJAMINAN MUTU PEMBELAJARAN
                        </span>
                        <h1 className="text-xl font-extrabold text-[#002b66] mt-2 uppercase tracking-wide">
                          LAPORAN MONITORING DAN EVALUASI (MONEV)
                        </h1>
                        <h2 className="text-base font-bold text-[#045cb4] uppercase">
                          MUTU PROSES PEMBELAJARAN
                        </h2>
                        <div className="inline-block mt-2 px-3 py-1 bg-amber-100 text-amber-900 border border-amber-200 rounded-full font-bold text-xs uppercase">
                          {previewData.report.academic_period?.name || 'Semester Gasal 2026/2027'}
                        </div>
                      </div>

                      <div className="py-4">
                        <img src={logoUms} alt="Emblem UMS" className="h-20 w-auto mx-auto object-contain drop-shadow-xs" />
                      </div>

                      <div className="space-y-1 text-slate-700">
                        <div className="text-xs font-semibold text-slate-500">Unit Kerja:</div>
                        <div className="font-bold text-sm text-[#002b66]">Fakultas Komunikasi dan Informatika (FKI)</div>
                        <div className="font-semibold text-xs text-slate-600">Universitas Muhammadiyah Surakarta</div>
                      </div>

                      <div className="space-y-1 pt-2 text-slate-700 border-t border-slate-200/80 max-w-md mx-auto">
                        <div className="text-xs font-semibold text-slate-500">Tim Penyusun:</div>
                        <div className="font-bold text-xs text-slate-800">
                          Gugus Penjaminan Mutu (GPM) FKI UMS bersama Unit Penjaminan Mutu (UPM) Prodi
                        </div>
                        <div className="text-[11px] text-slate-500 mt-2">Tahun Penyusunan: 2026</div>
                      </div>
                    </div>
                  )}

                  {/* 2. HALAMAN PENGESAHAN (Sesuai Gambar 1) */}
                  {(activePreviewSection === 'all' || activePreviewSection === 'cover') && (
                    <div className="pt-6 border-t border-slate-200 space-y-4">
                      <div className="text-center font-bold text-sm text-[#002b66] uppercase">
                        HALAMAN PENGESAHAN DOKUMEN MONEV
                      </div>
                      <p className="text-slate-600 text-[11.5px] text-center leading-relaxed">
                        Dokumen Laporan Monitoring dan Evaluasi (Monev) Mutu Pembelajaran ini telah diteliti, diverifikasi, dan disahkan secara resmi sebagai bagian dari pemenuhan Siklus Penjaminan Mutu Internal (SPMI) di Fakultas Komunikasi dan Informatika UMS.
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 text-center">
                        {/* Pengesahan Ketua GPM */}
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                          <div className="text-[11px] text-slate-500">Diverifikasi oleh:</div>
                          <div className="font-bold text-slate-800">Ketua Gugus Penjaminan Mutu (GPM)</div>
                          <div className="text-[11px] text-slate-600">FKI UMS</div>
                          <div className="py-2">
                            <span className="inline-block px-2.5 py-1 bg-blue-100 text-[#045cb4] rounded font-bold text-[10px]">
                              ✓ TELAH DIVERIFIKASI GPM FKI
                            </span>
                          </div>
                          <div className="font-bold text-[#002b66]">Dr. Fajar Suryawan, S.T., M.Eng.Sc.</div>
                          <div className="text-[10px] text-slate-400">NIDN. 0612057701</div>
                        </div>

                        {/* Pengesahan Dekan */}
                        <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-200 space-y-2">
                          <div className="text-[11px] text-slate-500">Mengetahui & Mengesahkan:</div>
                          <div className="font-bold text-[#002b66]">Dekan Fakultas Komunikasi dan Informatika</div>
                          <div className="text-[11px] text-slate-600">Universitas Muhammadiyah Surakarta</div>
                          <div className="py-2">
                            {previewData.report.status === 'disahkan_dekan' ? (
                              <span className="inline-block px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px]">
                                ✓ TERESAHKAN SECARA RESMI
                              </span>
                            ) : (
                              <span className="inline-block px-2.5 py-1 bg-amber-100 text-amber-800 rounded font-bold text-[10px]">
                                MENUNGGU PENGESAHAN DEKAN
                              </span>
                            )}
                          </div>
                          <div className="font-bold text-slate-800">
                            {previewData.report.signed_by_name || 'Dr. Ir. Endah Sudarmilah, S.T., M.Eng.'}
                          </div>
                          <div className="text-[10px] text-slate-400">NIDN. 0620057401 / Dekan FKI UMS</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 3. KATA PENGANTAR (Sesuai Gambar 1) */}
                  {(activePreviewSection === 'all' || activePreviewSection === 'pengantar') && (
                    <div className="pt-6 border-t border-slate-200 space-y-3">
                      <div className="font-bold text-sm text-[#002b66] uppercase">
                        KATA PENGANTAR
                      </div>
                      <p className="text-slate-700 leading-relaxed text-[11.5px]">
                        Puji syukur senantiasa kita panjatkan ke hadirat Allah SWT atas rahmat dan karunia-Nya, sehingga Dokumen Laporan Monitoring dan Evaluasi (Monev) Mutu Pembelajaran Fakultas Komunikasi dan Informatika (FKI) Universitas Muhammadiyah Surakarta untuk {previewData.report.academic_period?.name || 'Semester Gasal 2026/2027'} ini dapat diselesaikan dengan baik.
                      </p>
                      <p className="text-slate-700 leading-relaxed text-[11.5px]">
                        Laporan ini disusun oleh Gugus Penjaminan Mutu (GPM) FKI UMS bersama Unit Penjaminan Mutu (UPM) Program Studi (S1 Teknik Informatika, S1 Ilmu Komunikasi, S1 Sistem Informasi, S1 Kecerdasan Buatan (AI), S2 Magister Informatika, dan S3 Doktor Informatika) sebagai bagian integral dari siklus Sistem Penjaminan Mutu Internal (SPMI) berbasis PPEPP (Penetapan, Pelaksanaan, Evaluasi, Pengendalian, dan Peningkatan) di bawah koordinasi Badan Penjaminan Mutu (BPM) UMS.
                      </p>
                      <p className="text-slate-700 leading-relaxed text-[11.5px]">
                        Melalui instrumen ini, keterlaksanaan 16 sesi tatap muka RPS, hasil evaluasi kuesioner mahasiswa (EDOM), keaktifan platform pembelajaran daring UMS (Schoology/OpenLearning/Moodle), serta kondisi sarana prasarana dievaluasi secara komprehensif. Hasil dari laporan ini menjadi rujukan utama dalam pelaksanaan Rapat Tinjauan Manajemen (RTM) dan perumusan Rencana Tindak Lanjut (RTL) demi peningkatan mutu pendidikan yang berkelanjutan di FKI UMS.
                      </p>
                    </div>
                  )}

                  {/* 4. BAB I: PENDAHULUAN (Sesuai Gambar 2) */}
                  {(activePreviewSection === 'all' || activePreviewSection === 'bab1_2') && (
                    <div className="pt-6 border-t border-slate-200 space-y-4">
                      <div className="font-bold text-sm text-[#002b66] uppercase">
                        BAB I: PENDAHULUAN
                      </div>

                      <div className="space-y-1.5">
                        <div className="font-bold text-[#045cb4]">1.1 Latar Belakang</div>
                        <p className="text-slate-700 leading-relaxed text-[11.5px]">
                          Pentingnya menjaga mutu proses belajar mengajar (PBM) di lingkungan Fakultas Komunikasi dan Informatika (FKI) UMS merupakan amanah utama dalam menghasilkan lulusan berdaya saing global dan berkepribadian Islami. Dengan 6 program studi yang dinamis, pengawalan terhadap keterlaksanaan rencana pembelajaran, kedisiplinan mengajar, dan interaksi pembelajaran adalah kunci pemenuhan standar mutu nasional dan akreditasi internasional.
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <div className="font-bold text-[#045cb4]">1.2 Tujuan Monev Pembelajaran</div>
                        <ul className="list-disc list-inside space-y-1 text-slate-700 text-[11.5px]">
                          <li>Mengukur keterlaksanaan proses pembelajaran sesuai Rencana Pembelajaran Semester (RPS) dengan target 16 sesi tatap muka.</li>
                          <li>Mengetahui tingkat kepuasan mahasiswa terhadap layanan akademik dan dosen melalui kuesioner EDOM.</li>
                          <li>Menjadi bahan kajian dan pengambilan keputusan strategis dalam Rapat Tinjauan Manajemen (RTM).</li>
                          <li>Memastikan siklus continuous quality improvement (perbaikan mutu berkelanjutan) berjalan di seluruh prodi FKI.</li>
                        </ul>
                      </div>

                      <div className="space-y-1.5">
                        <div className="font-bold text-[#045cb4]">1.3 Ruang Lingkup</div>
                        <p className="text-slate-700 leading-relaxed text-[11.5px]">
                          Ruang lingkup evaluasi mencakup kehadiran dosen dan mahasiswa, kesesuaian materi kuliah dengan RPS OBE, ketersediaan dan keandalan sarana prasarana laboratorium komputer dan jaringan internet, serta hasil rekapitulasi nilai kuesioner EDOM.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 5. BAB II: METODOLOGI & INSTRUMENTASI (Sesuai Gambar 2 & 3) */}
                  {(activePreviewSection === 'all' || activePreviewSection === 'bab1_2') && (
                    <div className="pt-6 border-t border-slate-200 space-y-4">
                      <div className="font-bold text-sm text-[#002b66] uppercase">
                        BAB II: METODOLOGI & INSTRUMENTASI
                      </div>

                      <div className="space-y-1.5">
                        <div className="font-bold text-[#045cb4]">2.1 Metode Pengumpulan Data</div>
                        <ul className="list-disc list-inside space-y-1 text-slate-700 text-[11.5px]">
                          <li><strong>Pengisian Kuesioner EDOM:</strong> Kuesioner Evaluasi Dosen oleh Mahasiswa yang diisi secara daring melalui portal akademik UMS.</li>
                          <li><strong>Rekapitulasi Sistem Evalums / STAR UMS:</strong> Pencatatan presensi digital kehadiran dosen dan mahasiswa di setiap pertemuan perkuliahan.</li>
                          <li><strong>Audit Dokumen RPS dan Kontrak Kuliah:</strong> Verifikasi kurikulum Outcome-Based Education (OBE) oleh GPM Fakultas & UPM Prodi.</li>
                        </ul>
                      </div>

                      <div className="space-y-2">
                        <div className="font-bold text-[#045cb4]">2.2 Lima Indikator Penilaian Utama</div>
                        <div className="border border-slate-200 rounded-lg overflow-hidden">
                          <table className="w-full text-left text-[11px]">
                            <thead className="bg-[#002b66] text-white">
                              <tr>
                                <th className="py-2 px-3 text-center">No</th>
                                <th className="py-2 px-3">Indikator Penilaian Utama</th>
                                <th className="py-2 px-3">Deskripsi Pengukuran</th>
                                <th className="py-2 px-3 text-center">Sasaran Mutu</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {[
                                { no: 1, name: 'Tingkat Kehadiran Dosen & Mahasiswa', desc: 'Presensi tatap muka dan daring terdata di STAR UMS', target: '≥ 95% Sesi' },
                                { no: 2, name: 'Ketepatan Waktu Perkuliahan', desc: 'Kesesuaian jam mulai, durasi kuliah, dan jadwal ujian', target: '≥ 95% Tepat Waktu' },
                                { no: 3, name: 'Relevansi Materi dengan RPS', desc: 'Kesesuaian materi mingguan dengan silabus kurikulum OBE', target: '100% Sesuai RPS' },
                                { no: 4, name: 'Kompetensi Pedagogi & Komunikasi Dosen', desc: 'Penyampaian interaktif, transparansi asesmen, dan bimbingan', target: 'Skor EDOM ≥ 3.50/4.00' },
                                { no: 5, name: 'Ketersediaan Fasilitas Penunjang', desc: 'Kesiapan Lab Komputer, proyektor, jaringan Wi-Fi, dan LMS UMS', target: 'Layanan ≥ 90%' },
                              ].map((row) => (
                                <tr key={row.no} className="hover:bg-slate-50">
                                  <td className="py-2 px-3 text-center font-bold text-slate-700">{row.no}</td>
                                  <td className="py-2 px-3 font-semibold text-slate-800">{row.name}</td>
                                  <td className="py-2 px-3 text-slate-600">{row.desc}</td>
                                  <td className="py-2 px-3 text-center font-bold text-[#045cb4]">{row.target}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 6. BAB III: HASIL MONITORING DAN EVALUASI (Sesuai Gambar 3) */}
                  {(activePreviewSection === 'all' || activePreviewSection === 'bab3') && (
                    <div className="pt-6 border-t border-slate-200 space-y-5">
                      <div className="font-bold text-sm text-[#002b66] uppercase">
                        BAB III: HASIL MONITORING DAN EVALUASI
                      </div>

                      {/* A. Rekapitulasi Pelaksanaan PBM */}
                      <div className="space-y-2">
                        <div className="font-bold text-[#045cb4]">
                          A. Rekapitulasi Pelaksanaan Proses Belajar Mengajar (PBM)
                        </div>
                        <p className="text-slate-700 text-[11.5px] leading-relaxed">
                          Realisasi jumlah sesi perkuliahan di lingkungan FKI UMS ditargetkan memenuhi 16 sesi tatap muka per semester (termasuk UTS dan UAS). Berikut rekapitulasi ketercapaian per program studi:
                        </p>

                        <div className="border border-slate-200 rounded-lg overflow-hidden">
                          <table className="w-full text-left text-[11px]">
                            <thead className="bg-[#002b66] text-white">
                              <tr>
                                <th className="py-2 px-3">Program Studi</th>
                                <th className="py-2 px-3 text-center">Kelas</th>
                                <th className="py-2 px-3 text-center">Target RPS</th>
                                <th className="py-2 px-3 text-center">Kesesuaian RPS</th>
                                <th className="py-2 px-3 text-center">Rerata EDOM</th>
                                <th className="py-2 px-3 text-center">Kelulusan</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {[
                                { prodi: 'S1 Teknik Informatika', kelas: 12, rps: '100.0%', edom: '3.82', pass: '96.5%' },
                                { prodi: 'S1 Ilmu Komunikasi', kelas: 10, rps: '99.2%', edom: '3.84', pass: '97.0%' },
                                { prodi: 'S1 Sistem Informasi', kelas: 8, rps: '98.5%', edom: '3.79', pass: '95.2%' },
                                { prodi: 'S1 Kecerdasan Buatan (AI)', kelas: 7, rps: '99.0%', edom: '3.81', pass: '96.8%' },
                                { prodi: 'S2 Magister Informatika', kelas: 5, rps: '100.0%', edom: '3.88', pass: '100.0%' },
                                { prodi: 'S3 Doktor Informatika', kelas: 3, rps: '100.0%', edom: '3.92', pass: '100.0%' },
                              ].map((p, idx) => (
                                <tr key={idx} className="hover:bg-slate-50">
                                  <td className="py-2 px-3 font-bold text-slate-800">{p.prodi}</td>
                                  <td className="py-2 px-3 text-center text-slate-700">{p.kelas} Kelas</td>
                                  <td className="py-2 px-3 text-center text-slate-700">16 Sesi</td>
                                  <td className="py-2 px-3 text-center font-bold text-emerald-700">{p.rps}</td>
                                  <td className="py-2 px-3 text-center font-bold text-amber-700">⭐ {p.edom}</td>
                                  <td className="py-2 px-3 text-center font-bold text-slate-800">{p.pass}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* B. Hasil Evaluasi Dosen oleh Mahasiswa (EDOM) */}
                      <div className="space-y-2">
                        <div className="font-bold text-[#045cb4]">
                          B. Hasil Evaluasi Dosen oleh Mahasiswa (EDOM)
                        </div>
                        <p className="text-slate-700 text-[11.5px] leading-relaxed">
                          Skor rata-rata kinerja dosen tingkat Fakultas FKI mencapai <strong>3.81 / 4.00</strong>, melampaui standar mutu yang ditetapkan universitas (≥ 3.50). Dari total dosen yang dievaluasi, 88.5% memperoleh predikat <em>Sangat Baik</em>, 11.5% berkategori <em>Baik</em>, dan tidak ada dosen yang memperoleh kategori Cukup atau Kurang.
                        </p>
                      </div>

                      {/* C. Evaluasi Kesesuaian Perangkat Pembelajaran */}
                      <div className="space-y-2">
                        <div className="font-bold text-[#045cb4]">
                          C. Evaluasi Kesesuaian Perangkat Pembelajaran (LMS UMS)
                        </div>
                        <p className="text-slate-700 text-[11.5px] leading-relaxed">
                          Sebanyak <strong>98.2%</strong> dosen pengampu telah mengunggah RPS, silabus, dan materi perkuliahan pada platform e-learning resmi UMS (Schoology / OpenLearning / Moodle UMS) sebelum pekan kedua perkuliahan. Hal ini menjamin mahasiswa dapat mengakses rujukan perkuliahan sejak awal semester.
                        </p>
                      </div>

                      {/* D. Catatan / Temuan Khusus */}
                      <div className="space-y-2">
                        <div className="font-bold text-[#045cb4]">
                          D. Catatan / Temuan Khusus
                        </div>
                        <ul className="list-disc list-inside space-y-1 text-slate-700 text-[11.5px]">
                          <li>Penggunaan Laboratorium Komputer FKI (Lab Jaringan & Lab AI) sangat padat pada jam puncak perkuliahan.</li>
                          <li>Diperlukan penambahan titik access point (Wi-Fi) di lorong lantai 2 dan 3 Gedung FKI untuk menunjang pembelajaran digital mahasiswa.</li>
                          <li>Sinkronisasi jadwal responsi praktikum perlu dikoordinasikan lebih awal agar tidak terjadi bentrok dengan perkuliahan teori.</li>
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* 7. BAB IV: ANALISIS DAN PEMBAHASAN (Sesuai Gambar 4) */}
                  {(activePreviewSection === 'all' || activePreviewSection === 'bab4_5') && (
                    <div className="pt-6 border-t border-slate-200 space-y-4">
                      <div className="font-bold text-sm text-[#002b66] uppercase">
                        BAB IV: ANALISIS DAN PEMBAHASAN
                      </div>

                      <div className="space-y-2">
                        <div className="font-bold text-[#045cb4]">
                          4.1 Analisis Kekuatan (Strengths) dan Kelemahan (Weaknesses)
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="p-3.5 bg-emerald-50/60 rounded-xl border border-emerald-200 text-[11px] space-y-1.5">
                            <div className="font-bold text-emerald-900">Kekuatan (Strengths):</div>
                            <ul className="list-disc list-inside text-emerald-800 space-y-1">
                              <li>Tingkat kepatuhan realisasi 16 sesi tatap muka mencapai 99.1%.</li>
                              <li>Tingkat kepuasan mahasiswa (EDOM) sangat tinggi (3.81/4.00).</li>
                              <li>Integrasi RPS berbasis OBE di seluruh mata kuliah 6 prodi berjalan konsisten.</li>
                            </ul>
                          </div>

                          <div className="p-3.5 bg-amber-50/60 rounded-xl border border-amber-200 text-[11px] space-y-1.5">
                            <div className="font-bold text-amber-900">Kelemahan (Weaknesses):</div>
                            <ul className="list-disc list-inside text-amber-800 space-y-1">
                              <li>Kapasitas workstation laboratorium komputer terbatas saat praktikum paralel.</li>
                              <li>Konektivitas jaringan nirkabel pada jam beban puncak praktikum.</li>
                              <li>Perlunya peningkatan koordinasi berkala antara dosen pengampu dengan asisten laboratorium.</li>
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="font-bold text-[#045cb4]">
                          4.2 Pembahasan Faktor Penyebab & Tindak Lanjut Semester Lalu (Continuous Improvement)
                        </div>
                        <p className="text-slate-700 text-[11.5px] leading-relaxed">
                          Tindak lanjut dari evaluasi semester lalu telah membuahkan hasil positif, antara lain seluruh modul praktikum kini telah distandarisasi secara digital. Kendala kapasitas laboratorium komputer telah diantisipasi dengan pemanfaatan emulator virtual dan penjadwalan kelas praktikum tambahan di sore hari.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 8. BAB V: KESIMPULAN DAN REKOMENDASI (Sesuai Gambar 4) */}
                  {(activePreviewSection === 'all' || activePreviewSection === 'bab4_5') && (
                    <div className="pt-6 border-t border-slate-200 space-y-4">
                      <div className="font-bold text-sm text-[#002b66] uppercase">
                        BAB V: KESIMPULAN DAN REKOMENDASI (RENCANA TINDAK LANJUT / RTL)
                      </div>

                      <div className="space-y-1.5">
                        <div className="font-bold text-[#045cb4]">5.1 Kesimpulan</div>
                        <p className="text-slate-700 text-[11.5px] leading-relaxed">
                          Pelaksanaan proses belajar mengajar (PBM) di Fakultas Komunikasi dan Informatika UMS pada semester berjalan berlangsung secara optimal dan memenuhi standar mutu nasional pendidikan tinggi serta SPMI UMS. Ketercapaian indikator mutu fakultas mencapai <strong>90.9%</strong> dengan tingkat kelulusan rata-rata mahasiswa <strong>95.8%</strong>.
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="font-bold text-[#045cb4]">
                          5.2 Rekomendasi / Rencana Tindak Lanjut (RTL) Hasil RTM FKI
                        </div>
                        <div className="border border-slate-200 rounded-lg overflow-hidden">
                          <table className="w-full text-left text-[11px]">
                            <thead className="bg-[#002b66] text-white">
                              <tr>
                                <th className="py-2 px-3">Agenda Rekomendasi (RTL)</th>
                                <th className="py-2 px-3">Rencana Aksi Konkret</th>
                                <th className="py-2 px-3">PIC</th>
                                <th className="py-2 px-3 text-center">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {[
                                { title: 'Pembinaan Dosen & Remediasi EDOM', plan: 'Pendampingan micro-teaching pedagogik bagi dosen dengan masukan mahasiswa', pic: 'Kaprodi & GPM FKI', status: 'PROSES' },
                                { title: 'Perbaikan Fasilitas Lab Komputer', plan: 'Pengadaan upgrade RAM PC dan optimalisasi access point Wi-Fi Lab FKI', pic: 'Wakil Dekan II & Laboran', status: 'SELESAI' },
                                { title: 'Penguatan Koordinasi Dosen & Laboran', plan: 'Briefing mingguan modul praktikum dan penyelarasan rubrik asesmen OBE', pic: 'Tim Lab & Dosen PJMK', status: 'SELESAI' },
                              ].map((rtl, idx) => (
                                <tr key={idx} className="hover:bg-slate-50">
                                  <td className="py-2 px-3 font-bold text-slate-800">{rtl.title}</td>
                                  <td className="py-2 px-3 text-slate-600">{rtl.plan}</td>
                                  <td className="py-2 px-3 text-slate-700 font-medium">{rtl.pic}</td>
                                  <td className="py-2 px-3 text-center">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                      rtl.status === 'SELESAI' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                                    }`}>
                                      {rtl.status}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 9. LAMPIRAN-LAMPIRAN (Sesuai Gambar 4) */}
                  {(activePreviewSection === 'all' || activePreviewSection === 'lampiran') && (
                    <div className="pt-6 border-t border-slate-200 space-y-4">
                      <div className="font-bold text-sm text-[#002b66] uppercase">
                        LAMPIRAN: REKAPITULASI KELAS PERKULIAHAN & SKOR EDOM DOSEN
                      </div>
                      <p className="text-slate-600 text-[11px]">
                        Data hasil monitoring proses perkuliahan resmi terintegrasi STAR UMS dan kuesioner mahasiswa:
                      </p>

                      <div className="border border-slate-200 rounded-lg overflow-hidden max-h-72 overflow-y-auto">
                        <table className="w-full text-left text-[11px]">
                          <thead className="bg-[#002b66] text-white sticky top-0">
                            <tr>
                              <th className="py-2 px-2.5">Kode</th>
                              <th className="py-2 px-3">Mata Kuliah & Kelas</th>
                              <th className="py-2 px-3">Dosen Pengampu</th>
                              <th className="py-2 px-2 text-center">SKS</th>
                              <th className="py-2 px-2.5 text-center">RPS</th>
                              <th className="py-2 px-2.5 text-center">EDOM</th>
                              <th className="py-2 px-2.5 text-center">Kelulusan</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {(previewData.lectures || []).slice(0, 15).map((l) => (
                              <tr key={l.id} className="hover:bg-slate-50">
                                <td className="py-2 px-2.5 font-mono font-bold text-[#045cb4]">{l.course_code}</td>
                                <td className="py-2 px-3 font-semibold text-slate-800">
                                  {l.course_name} <span className="text-[10px] text-slate-500 font-normal">({l.class_name})</span>
                                </td>
                                <td className="py-2 px-3 text-slate-700">{l.lecturer_name}</td>
                                <td className="py-2 px-2 text-center font-bold text-slate-700">{l.sks} SKS</td>
                                <td className="py-2 px-2.5 text-center font-bold text-emerald-700">{l.sessions_held}/16</td>
                                <td className="py-2 px-2.5 text-center font-bold text-amber-700">⭐ {l.edom_score}</td>
                                <td className="py-2 px-2.5 text-center font-bold text-slate-900">{l.passing_rate_pct}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Pengesahan Elektronik Resmi */}
                  <div className="pt-6 border-t border-slate-200 flex justify-end">
                    <div className="text-right space-y-1 text-xs">
                      <div className="text-slate-500">
                        Surakarta, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </div>
                      <div className="font-bold text-[#002b66]">Dekan Fakultas Komunikasi dan Informatika UMS</div>
                      
                      {previewData.report.status === 'disahkan_dekan' ? (
                        <div className="my-2 inline-flex items-center gap-1.5 p-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-[11px] font-bold">
                          <CheckCircle className="w-4 h-4 text-emerald-600" />
                          <span>TERESAHKAN SECARA ELEKTRONIK</span>
                        </div>
                      ) : (
                        <div className="h-10 flex items-center justify-end text-amber-600 italic text-[11px]">
                          (Menunggu Tanda Tangan Dekan)
                        </div>
                      )}

                      <div className="font-bold text-slate-800">
                        {previewData.report.signed_by_name || 'Dr. Ir. Endah Sudarmilah, S.T., M.Eng.'}
                      </div>
                      <div className="text-[10px] text-slate-400">NIDN. 0620057401 / Dekan FKI UMS</div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Footer Modal: Tombol Pengesahan & Ekspor */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div>
                {previewData?.report.status !== 'disahkan_dekan' && (
                  <button
                    onClick={() => handleApproveByDekan(previewData.report.id)}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Sahkan Laporan (Dekan FKI)</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleExportBeritaAcara(previewData.report)}
                  className="px-3.5 py-2 border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold rounded-lg text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <FileCheck2 className="w-4 h-4 text-[#f5890e]" />
                  <span>Unduh Berita Acara AMI</span>
                </button>
                <button
                  onClick={() => handleExportExcel(previewData.report)}
                  className="px-3.5 py-2 border border-slate-200 bg-white text-slate-700 font-semibold rounded-lg text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  <span>Download Excel</span>
                </button>
                <button
                  onClick={() => handleExportPdf(previewData.report)}
                  className="px-4 py-2 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-amber-300" />
                  <span>Download PDF Resmi Format UMS</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
