import React, { useState, useEffect } from 'react';
import { reportService, evaluationService, followUpService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { exportReportToPdf, exportReportToExcel } from '../utils/exportUtils';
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
  Printer
} from 'lucide-react';

export default function ReportVersionsPage() {
  const { activePeriod, user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // Generate / New Version Modal
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [genForm, setGenForm] = useState({
    academic_period_id: activePeriod?.id || 1,
    unit: 'Fakultas FKI',
    report_type: 'Monev Pembelajaran',
    version_tag: 'v1.0-Draft',
    title: '',
    summary: '',
    status: 'draft',
  });

  // Preview Modal
  const [previewData, setPreviewData] = useState(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);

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
    const periodName = activePeriod?.name || 'Semester Gasal 2024/2025';
    setGenForm({
      academic_period_id: activePeriod?.id || 1,
      unit: 'Fakultas FKI',
      report_type: 'Monev Pembelajaran',
      version_tag: `v${reports.length + 1}.0`,
      title: `Laporan Hasil Monitoring & Evaluasi Mutu FKI - ${periodName}`,
      summary: `Dokumen resmi rekapitulasi capaian standar pembelajaran, EDOM dosen, dan tindak lanjut perbaikan mutu akademik.`,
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
      alert('Gagal membuat versi laporan baru.');
    }
  };

  const handleOpenPreview = async (reportId) => {
    setPreviewLoading(true);
    setIsPreviewModalOpen(true);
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
        exportReportToPdf(res.data.report, res.data.evaluations, res.data.follow_ups);
      }
    } catch (err) {
      alert('Gagal mengekspor PDF.');
    }
  };

  const handleExportExcel = async (report) => {
    try {
      const res = await reportService.getDetail(report.id);
      if (res.success) {
        exportReportToExcel(res.data.report, res.data.evaluations, res.data.follow_ups);
      }
    } catch (err) {
      alert('Gagal mengekspor Excel.');
    }
  };

  const handleApproveByDekan = async (reportId) => {
    if (window.confirm('Sahkan laporan periode ini atas nama Dekan FKI UMS?')) {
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
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#045cb4]" />
            <h1 className="text-lg font-bold text-[#002b66]">
              Arsip & Publikasi Laporan Mutu FKI
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Arsip versi laporan resmi, snapshot capaian per semester, pengesahan Dekan, dan ekspor dokumen PDF/Excel.
          </p>
        </div>

        <button
          onClick={handleOpenGenerate}
          className="px-4 py-2.5 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Generate Laporan Baru</span>
        </button>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reports.map((item) => {
          const stats = item.statistics_data || {};
          return (
            <div 
              key={item.id}
              className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 flex flex-col justify-between hover:border-blue-400 transition-all"
            >
              <div>
                {/* Badge Row */}
                <div className="flex items-center justify-between mb-3 gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-blue-50 text-[#045cb4] border border-blue-200 whitespace-nowrap">
                      {item.version_tag}
                    </span>
                    <span className="text-xs text-slate-500 font-semibold whitespace-nowrap">
                      {item.report_type}
                    </span>
                  </div>

                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border whitespace-nowrap ${
                    item.status === 'disahkan_dekan'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      : item.status === 'diajukan_ke_gjm'
                      ? 'bg-blue-100 text-blue-800 border-blue-200'
                      : 'bg-amber-100 text-amber-800 border-amber-200'
                  }`}>
                    {item.status === 'disahkan_dekan' ? 'DISAHKAN DEKAN' : item.status.replace(/_/g, ' ').toUpperCase()}
                  </span>
                </div>

                <h2 className="font-bold text-slate-800 text-sm mb-1.5 line-clamp-1">
                  {item.title}
                </h2>
                <p className="text-xs text-slate-500 mb-4 line-clamp-2">
                  {item.summary || 'Snapshot hasil evaluasi capaian mutu dan rekapitulasi rencana tindak lanjut per periode.'}
                </p>

                {/* Snapshot Stats Bar */}
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 grid grid-cols-3 gap-2 text-center text-xs mb-4">
                  <div>
                    <div className="text-slate-400 text-[10px] uppercase font-semibold">Indikator</div>
                    <div className="font-bold text-[#002b66] text-sm mt-0.5">
                      {stats.indikator_tercapai ?? 5}/{stats.total_indikator ?? 6}
                    </div>
                  </div>
                  <div className="border-x border-slate-200">
                    <div className="text-slate-400 text-[10px] uppercase font-semibold">Ketercapaian</div>
                    <div className="font-bold text-emerald-600 text-sm mt-0.5">
                      {stats.persentase_ketercapaian ?? '83.3%'}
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

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => handleOpenPreview(item.id)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-slate-500" />
                  <span>Preview Laporan</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleExportExcel(item)}
                    className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-semibold rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer"
                    title="Export Data ke Excel (.xlsx)"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Excel</span>
                  </button>

                  <button
                    onClick={() => handleExportPdf(item)}
                    className="px-3 py-1.5 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg text-xs transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                    title="Download Dokumen PDF Resmi"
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

      {/* Modal Generate Laporan Baru */}
      {isGenerateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-[#002b66] text-white p-4 flex items-center justify-between border-b-2 border-amber-400">
              <div className="font-bold text-sm">Generate Versi Laporan Baru Per Periode</div>
              <button onClick={() => setIsGenerateModalOpen(false)} className="text-slate-300 hover:text-white p-1">
                ✕
              </button>
            </div>

            <form onSubmit={handleGenerateSubmit} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Versi Dokumen (Tag)</label>
                  <input
                    type="text"
                    required
                    value={genForm.version_tag}
                    onChange={(e) => setGenForm({ ...genForm, version_tag: e.target.value })}
                    placeholder="v1.0 / v2.0-Final"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-mono font-bold focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                  />
                </div>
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
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Judul Dokumen Resmi Laporan</label>
                <input
                  type="text"
                  required
                  value={genForm.title}
                  onChange={(e) => setGenForm({ ...genForm, title: e.target.value })}
                  placeholder="Laporan Monev Mutu..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Unit Pelapor</label>
                <select
                  value={genForm.unit}
                  onChange={(e) => setGenForm({ ...genForm, unit: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
                >
                  <option value="Fakultas FKI">Fakultas FKI (Seluruh Program Studi)</option>
                  <option value="S1 Teknik Informatika">S1 Teknik Informatika</option>
                  <option value="S1 Ilmu Komunikasi">S1 Ilmu Komunikasi</option>
                  <option value="S1 Sistem Informasi">S1 Sistem Informasi</option>
                  <option value="S1 Kecerdasan Buatan (AI)">S1 Kecerdasan Buatan (AI)</option>
                  <option value="S2 Magister Informatika">S2 Magister Informatika</option>
                  <option value="S3 Doktor Informatika">S3 Doktor Informatika</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Ringkasan Eksekutif</label>
                <textarea
                  rows="3"
                  value={genForm.summary}
                  onChange={(e) => setGenForm({ ...genForm, summary: e.target.value })}
                  placeholder="Ringkasan evaluasi hasil capaian mutu..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                ></textarea>
              </div>

              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-slate-600 text-[11px]">
                ℹ️ Sistem otomatis mengalkulasi dan menyimpan snapshot metrik ketercapaian indikator dan RTL yang aktif saat tombol generate ditekan.
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsGenerateModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg shadow-xs transition-colors"
                >
                  Generate Versi Sekarang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Preview Laporan Resmi */}
      {isPreviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="bg-[#002b66] text-white p-4 flex items-center justify-between border-b-2 border-amber-400">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-300" />
                <span className="font-bold text-sm">
                  Preview Dokumen Laporan Mutu ({previewData?.report.version_tag})
                </span>
              </div>
              <button 
                onClick={() => setIsPreviewModalOpen(false)}
                className="text-slate-300 hover:text-white p-1"
              >
                ✕
              </button>
            </div>

            {/* Modal Body: Render formatted letterhead and report tables */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-800">
              {previewLoading ? (
                <div className="py-12 text-center text-slate-400">Memuat data dokumen...</div>
              ) : previewData ? (
                <div>
                  {/* KOP SURAT RESMI FKI UMS */}
                  <div className="border-b-2 border-slate-900 pb-3 flex items-center justify-between gap-4">
                    <img src={logoUms} alt="Logo UMS" className="h-14 w-auto object-contain shrink-0" />
                    <div className="text-center space-y-0.5 flex-1">
                      <div className="text-xs font-bold tracking-wider text-[#002b66]">
                        UNIVERSITAS MUHAMMADIYAH SURAKARTA
                      </div>
                      <div className="text-base font-extrabold text-[#045cb4] tracking-tight">
                        FAKULTAS KOMUNIKASI DAN INFORMATIKA
                      </div>
                      <div className="text-[10px] text-slate-700 font-semibold">
                        Gugus Jaminan Mutu (GJM) • Audit Mutu Internal (AMI) FKI UMS
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Jl. A. Yani, Tromol Pos 1 Pabelan, Kartasura, Sukoharjo • Web: https://fki.ums.ac.id
                      </div>
                    </div>
                    <img src={logoFki} alt="Logo FKI" className="h-12 w-auto object-contain shrink-0" />
                  </div>

                  {/* Title */}
                  <div className="mt-4 text-center">
                    <div className="font-bold text-sm text-slate-900 uppercase">
                      {previewData.report.title}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Periode: {previewData.report.academic_period?.name} | Unit: {previewData.report.unit} | Versi: {previewData.report.version_tag}
                    </div>
                  </div>

                  {/* Section 1: Ringkasan Metrik */}
                  <div className="mt-5">
                    <div className="font-bold text-xs text-[#002b66] uppercase mb-2">
                      I. Ringkasan Ketercapaian Mutu
                    </div>
                    <div className="grid grid-cols-3 gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200 text-center">
                      <div>
                        <span className="text-[10px] text-slate-400">Total Indikator</span>
                        <div className="font-bold text-slate-800 text-sm mt-0.5">
                          {previewData.evaluations.length}
                        </div>
                      </div>
                      <div className="border-x border-slate-200">
                        <span className="text-[10px] text-slate-400">Tercapai (Memenuhi/Melampaui)</span>
                        <div className="font-bold text-emerald-600 text-sm mt-0.5">
                          {previewData.evaluations.filter(e => e.status !== 'belum_memenuhi').length}
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400">Persentase Capaian</span>
                        <div className="font-bold text-[#045cb4] text-sm mt-0.5">
                          {previewData.report.statistics_data?.persentase_ketercapaian ?? '83.3%'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Tabel Indikator */}
                  <div className="mt-5">
                    <div className="font-bold text-xs text-[#002b66] uppercase mb-2">
                      II. Hasil Capaian Indikator Mutu
                    </div>
                    <div className="border border-slate-200 rounded-lg overflow-hidden">
                      <table className="w-full text-left text-[11px]">
                        <thead className="bg-[#002b66] text-white">
                          <tr>
                            <th className="py-2 px-2.5">Kode</th>
                            <th className="py-2 px-3">Nama Indikator</th>
                            <th className="py-2 px-2.5 text-center">Target</th>
                            <th className="py-2 px-2.5 text-center">Capaian</th>
                            <th className="py-2 px-2.5 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {previewData.evaluations.map((e) => (
                            <tr key={e.id}>
                              <td className="py-2 px-2.5 font-mono font-bold text-[#045cb4]">{e.indicator_code}</td>
                              <td className="py-2 px-3">{e.indicator_name}</td>
                              <td className="py-2 px-2.5 text-center">{e.target_value} {e.unit_measurement}</td>
                              <td className="py-2 px-2.5 text-center font-bold text-slate-900">{e.realization_value} {e.unit_measurement}</td>
                              <td className="py-2 px-2.5 text-center">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  e.status === 'melampaui' ? 'text-emerald-700 bg-emerald-50' : e.status === 'memenuhi' ? 'text-blue-700 bg-blue-50' : 'text-red-700 bg-red-50'
                                }`}>
                                  {e.status.toUpperCase()}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Section 3: Rencana Tindak Lanjut */}
                  <div className="mt-5">
                    <div className="font-bold text-xs text-[#002b66] uppercase mb-2">
                      III. Rencana Tindak Lanjut (RTL) & Arahan Dekanat
                    </div>
                    <div className="space-y-2">
                      {previewData.follow_ups.map((rtl) => (
                        <div key={rtl.id} className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-bold text-slate-800">{rtl.title}</span>
                            <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-semibold uppercase">
                              {rtl.status}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 mb-1">
                            <strong>Akar Masalah:</strong> {rtl.findings_root_cause}
                          </div>
                          <div className="text-[11px] text-slate-600 mb-1">
                            <strong>Tindak Lanjut:</strong> {rtl.action_plan} (PIC: {rtl.pic})
                          </div>
                          {rtl.verification_feedback && (
                            <div className="text-[10px] text-amber-800 bg-amber-50 p-1.5 rounded border border-amber-200 mt-1 italic">
                              Feedback Dekanat: "{rtl.verification_feedback}"
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Signature block */}
                  <div className="mt-8 pt-4 border-t border-slate-200 flex justify-end">
                    <div className="text-right text-xs space-y-1">
                      <div>Surakarta, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                      <div className="text-slate-500">Disahkan oleh:</div>
                      <div className="font-bold text-[#002b66]">Dekan Fakultas Komunikasi dan Informatika UMS</div>
                      
                      {previewData.report.status === 'disahkan_dekan' ? (
                        <div className="my-2 inline-flex items-center gap-1.5 p-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-[11px] font-bold">
                          <CheckCircle className="w-4 h-4 text-emerald-600" />
                          <span>TERESAHKAN SECARA ELEKTRONIK</span>
                        </div>
                      ) : (
                        <div className="h-12 flex items-center justify-end text-amber-600 italic text-[11px]">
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

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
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

              <div className="flex items-center gap-2">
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
                  <span>Download PDF Resmi</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
