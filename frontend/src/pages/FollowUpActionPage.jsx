import React, { useState, useEffect } from 'react';
import { followUpService, evaluationService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  FileCheck2, 
  Plus, 
  Search, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  ShieldCheck, 
  MessageSquare, 
  Calendar, 
  User, 
  Edit3, 
  Trash2,
  X,
  FileText,
  Upload,
  Download,
  ClipboardCheck,
  Award,
  Paperclip
} from 'lucide-react';

export default function FollowUpActionPage({ selectedEvalForRtl }) {
  const { activePeriod, user } = useAuth();
  const [followUps, setFollowUps] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [search, setSearch] = useState('');
  const [unitFilter, setUnitFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  // Form & Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRtl, setEditingRtl] = useState(null);
  const [formData, setFormData] = useState({
    academic_period_id: activePeriod?.id || 1,
    evaluation_record_id: '',
    unit: 'Teknik Informatika',
    title: '',
    findings_root_cause: '',
    action_plan: '',
    pic: 'Kaprodi Teknik Informatika',
    target_completion_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'diajukan',
    progress_notes: '',
  });

  // Verification & Rubric Modal State (Dekanat / Auditor GPM)
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [verifyingRtl, setVerifyingRtl] = useState(null);
  const [verifyFeedback, setVerifyFeedback] = useState('');
  const [verifyStatus, setVerifyStatus] = useState('terverifikasi');
  const [auditRecommendation, setAuditRecommendation] = useState('disetujui_tanpa_syarat');
  const [rubricScores, setRubricScores] = useState({
    ketepatan_analisis: 85,
    kelengkapan_bukti: 85,
    efektivitas_tindakan: 85,
    ketepatan_waktu: 85,
  });

  // Upload Evidence Modal State (Laporan Kemajuan & Akhir)
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadingRtl, setUploadingRtl] = useState(null);
  const [uploadType, setUploadType] = useState('midterm'); // 'midterm' | 'final'
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadNotes, setUploadNotes] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [rtlRes, evalRes] = await Promise.all([
        followUpService.getAll({ academic_period_id: activePeriod?.id }),
        evaluationService.getAll({ academic_period_id: activePeriod?.id }),
      ]);
      if (rtlRes.success) setFollowUps(rtlRes.data);
      if (evalRes.success) setEvaluations(evalRes.data);
    } catch (err) {
      console.error('Error fetching RTL data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activePeriod]);

  // Pre-fill form if opened directly from an indicator
  useEffect(() => {
    if (selectedEvalForRtl) {
      setFormData({
        academic_period_id: activePeriod?.id || 1,
        evaluation_record_id: selectedEvalForRtl.id,
        unit: selectedEvalForRtl.unit,
        title: `Tindak Lanjut: ${selectedEvalForRtl.indicator_name}`,
        findings_root_cause: selectedEvalForRtl.analysis_summary || `Capaian (${selectedEvalForRtl.realization_value}) pada indikator ${selectedEvalForRtl.indicator_code} perlu tindakan peningkatan mutu.`,
        action_plan: '',
        pic: selectedEvalForRtl.unit === 'Teknik Informatika' ? 'Kaprodi Teknik Informatika' : 'Kaprodi Ilmu Komunikasi',
        target_completion_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'diajukan',
        progress_notes: '',
      });
      setIsModalOpen(true);
    }
  }, [selectedEvalForRtl]);

  const handleOpenAdd = () => {
    setEditingRtl(null);
    setFormData({
      academic_period_id: activePeriod?.id || 1,
      evaluation_record_id: '',
      unit: user?.unit && user?.unit !== 'Fakultas FKI' && user?.unit !== 'FKI' ? user?.unit : 'S1 Teknik Informatika',
      title: '',
      findings_root_cause: '',
      action_plan: '',
      pic: user?.name || 'Kaprodi Teknik Informatika',
      target_completion_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'diajukan',
      progress_notes: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (rtl) => {
    setEditingRtl(rtl);
    setFormData({
      academic_period_id: rtl.academic_period_id,
      evaluation_record_id: rtl.evaluation_record_id || '',
      unit: rtl.unit,
      title: rtl.title,
      findings_root_cause: rtl.findings_root_cause,
      action_plan: rtl.action_plan,
      pic: rtl.pic,
      target_completion_date: rtl.target_completion_date ? rtl.target_completion_date.split('T')[0] : '',
      status: rtl.status,
      progress_notes: rtl.progress_notes || '',
    });
    setIsModalOpen(true);
  };

  const getUnitBadge = (unit) => {
    switch (unit) {
      case 'Fakultas FKI':
      case 'FKI':
        return 'bg-amber-50 text-amber-900 border-amber-200';
      case 'S1 Teknik Informatika':
      case 'Teknik Informatika':
        return 'bg-blue-50 text-blue-900 border-blue-200';
      case 'S1 Ilmu Komunikasi':
      case 'Ilmu Komunikasi':
        return 'bg-emerald-50 text-emerald-900 border-emerald-200';
      case 'S1 Sistem Informasi':
        return 'bg-cyan-50 text-cyan-900 border-cyan-200';
      case 'S1 Kecerdasan Buatan (AI)':
        return 'bg-indigo-50 text-indigo-900 border-indigo-200';
      case 'S2 Magister Informatika':
        return 'bg-violet-50 text-violet-900 border-violet-200';
      case 'S3 Doktor Informatika':
        return 'bg-rose-50 text-rose-900 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingRtl) {
        await followUpService.update(editingRtl.id, formData);
      } else {
        await followUpService.create(formData);
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      alert('Gagal menyimpan formulir Rencana Tindak Lanjut.');
    }
  };

  const calcRubricTotal = (scores) => {
    const vals = Object.values(scores).map((n) => Number(n) || 0);
    if (vals.length === 0) return 0;
    return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2));
  };

  const getRecommendationLabel = (rec) => {
    switch (rec) {
      case 'disetujui_tanpa_syarat':
        return 'Disetujui Tanpa Syarat';
      case 'disetujui_dengan_catatan':
        return 'Disetujui Dengan Catatan';
      case 'perlu_revisi_dokumen':
        return 'Perlu Revisi Dokumen';
      default:
        return rec;
    }
  };

  const handleOpenVerify = (rtl) => {
    setVerifyingRtl(rtl);
    setVerifyFeedback(rtl.verification_feedback || 'Rencana tindak lanjut telah ditinjau melalui rubrik audit GPM dan disetujui.');
    setVerifyStatus(rtl.status === 'diajukan' ? 'sedang_berjalan' : 'terverifikasi');
    setAuditRecommendation(rtl.audit_recommendation || 'disetujui_tanpa_syarat');
    setRubricScores(
      rtl.rubric_scores || {
        ketepatan_analisis: 88,
        kelengkapan_bukti: rtl.final_report_name ? 92 : rtl.midterm_report_name ? 82 : 75,
        efektivitas_tindakan: 88,
        ketepatan_waktu: 85,
      }
    );
    setIsVerifyModalOpen(true);
  };

  const handleSaveVerification = async (e) => {
    e.preventDefault();
    try {
      const totalScore = calcRubricTotal(rubricScores);
      await followUpService.verify(verifyingRtl.id, {
        status: verifyStatus,
        verification_feedback: verifyFeedback,
        rubric_scores: rubricScores,
        rubric_total_score: totalScore,
        audit_recommendation: auditRecommendation,
      });
      setIsVerifyModalOpen(false);
      await loadData();
    } catch (err) {
      alert('Gagal memproses verifikasi rubrik tindak lanjut.');
    }
  };

  const handleOpenUpload = (rtl, type) => {
    setUploadingRtl(rtl);
    setUploadType(type);
    setUploadFile(null);
    setUploadNotes(rtl.progress_notes || '');
    setIsUploadModalOpen(true);
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      alert('Silakan pilih berkas laporan terlebih dahulu.');
      return;
    }
    setIsUploading(true);
    try {
      const fd = new FormData();
      fd.append('type', uploadType);
      fd.append('file', uploadFile);
      if (uploadNotes.trim()) {
        fd.append('progress_notes', uploadNotes.trim());
      }
      await followUpService.uploadEvidence(uploadingRtl.id, fd);
      setIsUploadModalOpen(false);
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengunggah dokumen laporan.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Hapus Rencana Tindak Lanjut ini?')) {
      try {
        await followUpService.delete(id);
        await loadData();
      } catch (err) {
        console.error('Delete failed:', err);
      }
    }
  };

  const filteredRtls = followUps.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.findings_root_cause.toLowerCase().includes(search.toLowerCase()) ||
      item.action_plan.toLowerCase().includes(search.toLowerCase()) ||
      item.pic.toLowerCase().includes(search.toLowerCase());
    const matchesUnit = unitFilter === 'all' || item.unit === unitFilter;
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesUnit && matchesStatus;
  });

  const isDekanatOrAdmin = user?.role === 'admin' || user?.role === 'fki_leader' || user?.role === 'auditor';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-[#045cb4]" />
            <h1 className="text-lg font-bold text-[#002b66]">
              Rencana Tindak Lanjut (RTL) & Pengendalian Mutu
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Agenda perbaikan mutu berkelanjutan berbasis evaluasi pembelajaran, EDOM, sarana prasarana, dan audit internal FKI UMS.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Tambah RTL Baru</span>
        </button>
      </div>

      {/* Filter Row */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Cari judul RTL, temuan, PIC..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
          />
        </div>

        <select
          value={unitFilter}
          onChange={(e) => setUnitFilter(e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
        >
          <option value="all">Semua Program Studi / Unit</option>
          <option value="Fakultas FKI">Fakultas FKI (Dekanat/GPM)</option>
          <option value="S1 Teknik Informatika">S1 Teknik Informatika</option>
          <option value="S1 Ilmu Komunikasi">S1 Ilmu Komunikasi</option>
          <option value="S1 Sistem Informasi">S1 Sistem Informasi</option>
          <option value="S1 Kecerdasan Buatan (AI)">S1 Kecerdasan Buatan (AI)</option>
          <option value="S2 Magister Informatika">S2 Magister Informatika</option>
          <option value="S3 Doktor Informatika">S3 Doktor Informatika</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
        >
          <option value="all">Semua Status RTL</option>
          <option value="diajukan">Diajukan</option>
          <option value="sedang_berjalan">Sedang Berjalan</option>
          <option value="selesai">Selesai</option>
          <option value="terverifikasi">Terverifikasi Dekanat</option>
        </select>
      </div>

      {/* RTL Cards List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredRtls.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
            Tidak ada data Rencana Tindak Lanjut (RTL) yang sesuai dengan filter.
          </div>
        ) : (
          filteredRtls.map((rtl) => (
            <div 
              key={rtl.id}
              className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 hover:border-blue-300 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2.5 py-0.5 rounded-full font-bold text-xs border whitespace-nowrap ${getUnitBadge(rtl.unit)}`}>
                    {rtl.unit}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs text-slate-500 font-medium flex items-center gap-1 whitespace-nowrap">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    Target Selesai:{' '}
                    <strong className="text-slate-700">
                      {rtl.target_completion_date
                        ? new Date(rtl.target_completion_date).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '-'}
                    </strong>
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border whitespace-nowrap ${
                    rtl.status === 'terverifikasi'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      : rtl.status === 'selesai'
                      ? 'bg-blue-100 text-blue-800 border-blue-200'
                      : rtl.status === 'sedang_berjalan'
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}>
                    {rtl.status.replace('_', ' ').toUpperCase()}
                  </span>

                  {/* Verification button for Dekanat */}
                  {isDekanatOrAdmin && (
                    <button
                      onClick={() => handleOpenVerify(rtl)}
                      className="px-2.5 py-1 bg-gradient-to-r from-[#002b66] to-[#045cb4] hover:opacity-90 text-white rounded text-[11px] font-semibold flex items-center gap-1 shadow-2xs transition-all cursor-pointer whitespace-nowrap"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      <span>Verifikasi Dekanat</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Title & Body */}
              <div className="mt-3">
                <h2 className="font-bold text-slate-800 text-sm mb-2">
                  {rtl.title}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs mt-2">
                  <div className="p-3 bg-red-50/50 rounded-lg border border-red-100">
                    <div className="font-semibold text-red-900 mb-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 text-red-600" />
                      Temuan Evaluasi & Akar Masalah
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      {rtl.findings_root_cause}
                    </p>
                  </div>

                  <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-100">
                    <div className="font-semibold text-[#002b66] mb-1 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5 text-[#045cb4]" />
                      Rencana Tindak Lanjut (RTL) Konkret
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      {rtl.action_plan}
                    </p>
                  </div>
                </div>

                {/* Progress / Realization & PIC */}
                <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-slate-700">Realisasi / Catatan Progress: </span>
                    <span className="text-slate-600">{rtl.progress_notes || 'Menunggu implementasi pelaksanaan.'}</span>
                  </div>
                  <div className="shrink-0 text-slate-500 font-medium">
                    PIC: <strong className="text-slate-800">{rtl.pic}</strong>
                  </div>
                </div>

                {/* Unggah Laporan Kemajuan & Akhir (Bukti Mutu 70% & 100%) */}
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg border border-slate-200 bg-white flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-slate-700 flex items-center gap-1.5">
                        <Paperclip className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                        <span>Laporan Kemajuan (Tengah Semester / 70%)</span>
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {rtl.midterm_report_name || 'Belum ada berkas bukti diunggah'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {rtl.midterm_report_name && (
                        <a
                          href={followUpService.getEvidenceUrl(rtl.id, 'midterm')}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-semibold flex items-center gap-1"
                          title="Unduh Laporan Kemajuan"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Unduh</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenUpload(rtl, 'midterm')}
                        className="px-2.5 py-1.5 rounded-lg bg-sky-50 text-[#0284c7] border border-sky-200 hover:bg-sky-100 font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{rtl.midterm_report_name ? 'Ganti' : 'Unggah'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg border border-slate-200 bg-white flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-slate-700 flex items-center gap-1.5">
                        <FileCheck2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span>Laporan Akhir Realisasi (100%)</span>
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {rtl.final_report_name || 'Belum ada berkas akhir diunggah'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {rtl.final_report_name && (
                        <a
                          href={followUpService.getEvidenceUrl(rtl.id, 'final')}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-semibold flex items-center gap-1"
                          title="Unduh Laporan Akhir"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Unduh</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenUpload(rtl, 'final')}
                        className="px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{rtl.final_report_name ? 'Ganti' : 'Unggah'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Dekanat / Auditor GPM Rubric & Verification Stamp */}
                {(rtl.verification_feedback || rtl.rubric_total_score != null) && (
                  <div className="mt-3 p-3.5 bg-amber-50/70 rounded-xl border border-amber-200 text-xs space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-amber-900 flex items-center gap-1.5">
                        <ClipboardCheck className="w-4 h-4 text-[#f5890e]" />
                        Hasil Penilaian Rubrik Auditor GPM &amp; Feedback Dekanat:
                      </span>
                      <div className="flex items-center gap-2 flex-wrap">
                        {rtl.rubric_total_score != null && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#002b66] text-white font-bold text-[11px] flex items-center gap-1">
                            <Award className="w-3 h-3 text-amber-300" />
                            <span>Skor Kelayakan: {Number(rtl.rubric_total_score).toFixed(1)} / 100</span>
                          </span>
                        )}
                        {rtl.audit_recommendation && (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            rtl.audit_recommendation === 'disetujui_tanpa_syarat'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : rtl.audit_recommendation === 'perlu_revisi_dokumen'
                              ? 'bg-red-100 text-red-800 border-red-300'
                              : 'bg-sky-100 text-sky-800 border-sky-300'
                          }`}>
                            {getRecommendationLabel(rtl.audit_recommendation)}
                          </span>
                        )}
                        {rtl.verified_at && (
                          <span className="text-[10px] text-amber-700 font-medium">
                            {new Date(rtl.verified_at).toLocaleDateString('id-ID')}
                          </span>
                        )}
                      </div>
                    </div>

                    {rtl.rubric_scores && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                        <div className="bg-white/90 rounded-lg px-2.5 py-1.5 border border-amber-200/70">
                          <div className="text-[10px] text-slate-500">Analisis Akar Masalah</div>
                          <div className="font-black text-[#002b66]">{rtl.rubric_scores.ketepatan_analisis ?? '-'}/100</div>
                        </div>
                        <div className="bg-white/90 rounded-lg px-2.5 py-1.5 border border-amber-200/70">
                          <div className="text-[10px] text-slate-500">Kelengkapan Bukti</div>
                          <div className="font-black text-[#002b66]">{rtl.rubric_scores.kelengkapan_bukti ?? '-'}/100</div>
                        </div>
                        <div className="bg-white/90 rounded-lg px-2.5 py-1.5 border border-amber-200/70">
                          <div className="text-[10px] text-slate-500">Efektivitas Tindakan</div>
                          <div className="font-black text-[#002b66]">{rtl.rubric_scores.efektivitas_tindakan ?? '-'}/100</div>
                        </div>
                        <div className="bg-white/90 rounded-lg px-2.5 py-1.5 border border-amber-200/70">
                          <div className="text-[10px] text-slate-500">Ketepatan Waktu</div>
                          <div className="font-black text-[#002b66]">{rtl.rubric_scores.ketepatan_waktu ?? '-'}/100</div>
                        </div>
                      </div>
                    )}

                    {rtl.verification_feedback && (
                      <p className="text-slate-800 italic">
                        &ldquo;{rtl.verification_feedback}&rdquo;
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Actions */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px]">
                  ID RTL: #{rtl.id} • Dibuat oleh: {rtl.creator?.name || rtl.pic}
                </span>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleOpenEdit(rtl)}
                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    title="Edit RTL"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(rtl.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                    title="Hapus RTL"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Form Pengisian RTL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-[#002b66] text-white p-4 flex items-center justify-between border-b-2 border-amber-400">
              <div className="font-bold text-sm">
                {editingRtl ? 'Edit Formulir Rencana Tindak Lanjut' : 'Form Pengisian Evaluasi dan Rencana Tindak Lanjut (RTL)'}
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-300 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Unit / Program Studi</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
                  >
                    <option value="Fakultas FKI">Fakultas FKI (Dekanat/GPM)</option>
                    <option value="S1 Teknik Informatika">S1 Teknik Informatika</option>
                    <option value="S1 Ilmu Komunikasi">S1 Ilmu Komunikasi</option>
                    <option value="S1 Sistem Informasi">S1 Sistem Informasi</option>
                    <option value="S1 Kecerdasan Buatan (AI)">S1 Kecerdasan Buatan (AI)</option>
                    <option value="S2 Magister Informatika">S2 Magister Informatika</option>
                    <option value="S3 Doktor Informatika">S3 Doktor Informatika</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Target Batas Waktu</label>
                  <input
                    type="date"
                    required
                    value={formData.target_completion_date}
                    onChange={(e) => setFormData({ ...formData, target_completion_date: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Judul Agenda Tindak Lanjut</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Contoh: Pengadaan Upgrade Workstation GPU Lab Informatika"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Temuan Evaluasi & Akar Masalah (Root Cause)</label>
                <textarea
                  rows="3"
                  required
                  value={formData.findings_root_cause}
                  onChange={(e) => setFormData({ ...formData, findings_root_cause: e.target.value })}
                  placeholder="Uraikan temuan monev, ketidaksesuaian standar, atau saran perbaikan..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                ></textarea>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Rencana Tindak Lanjut (RTL)</label>
                <textarea
                  rows="3"
                  required
                  value={formData.action_plan}
                  onChange={(e) => setFormData({ ...formData, action_plan: e.target.value })}
                  placeholder="Langkah konkret tindakan perbaikan yang akan dikerjakan..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Penanggung Jawab (PIC)</label>
                  <input
                    type="text"
                    required
                    value={formData.pic}
                    onChange={(e) => setFormData({ ...formData, pic: e.target.value })}
                    placeholder="Contoh: Kaprodi Informatika / Ka Lab"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Status Pengerjaan</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
                  >
                    <option value="diajukan">Diajukan</option>
                    <option value="sedang_berjalan">Sedang Berjalan</option>
                    <option value="selesai">Selesai</option>
                    <option value="terverifikasi">Terverifikasi Dekanat</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Realisasi / Catatan Progress</label>
                <textarea
                  rows="2"
                  value={formData.progress_notes}
                  onChange={(e) => setFormData({ ...formData, progress_notes: e.target.value })}
                  placeholder="Catatan perkembangan langkah perbaikan..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                ></textarea>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg shadow-xs transition-colors"
                >
                  {editingRtl ? 'Simpan Perubahan' : 'Ajukan RTL'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Verifikasi & Rubrik Penilaian Auditor GPM */}
      {isVerifyModalOpen && verifyingRtl && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95">
            <div className="bg-[#002b66] text-white p-4 flex items-center justify-between border-b-2 border-amber-400">
              <div className="font-bold text-sm flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-amber-300" />
                Rubrik Penilaian Auditor GPM &amp; Pengesahan RTL
              </div>
              <button onClick={() => setIsVerifyModalOpen(false)} className="text-slate-300 hover:text-white p-1 cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveVerification} className="p-5 space-y-3.5 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-slate-800 text-xs mb-0.5 truncate">{verifyingRtl.title}</div>
                  <div className="text-[11px] text-slate-500">Unit: {verifyingRtl.unit} | PIC: {verifyingRtl.pic}</div>
                </div>
                <div className="text-right shrink-0 bg-[#002b66] text-white px-3 py-1.5 rounded-xl">
                  <div className="text-[9px] uppercase tracking-wider text-sky-200">Total Skor</div>
                  <div className="font-black text-sm text-amber-300">{calcRubricTotal(rubricScores)}</div>
                </div>
              </div>

              {/* 4 Kriteria Rubrik */}
              <div className="p-3.5 rounded-xl bg-sky-50/60 border border-sky-200/80 space-y-2.5">
                <div className="font-bold text-[#002b66] text-[11px] uppercase tracking-wider">
                  Rubrik Penilaian Kelayakan Mutu (Skala 0 – 100)
                </div>
                {[
                  { key: 'ketepatan_analisis', label: '1. Ketepatan Analisis Akar Masalah' },
                  { key: 'kelengkapan_bukti', label: '2. Kelengkapan Bukti Dukung (70% / 100%)' },
                  { key: 'efektivitas_tindakan', label: '3. Efektivitas Rencana Tindak Lanjut' },
                  { key: 'ketepatan_waktu', label: '4. Ketepatan Target & Realisasi Waktu' },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-3">
                    <label className="text-slate-700 font-semibold flex-1">{item.label}</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      required
                      value={rubricScores[item.key]}
                      onChange={(e) =>
                        setRubricScores({
                          ...rubricScores,
                          [item.key]: Math.max(0, Math.min(100, Number(e.target.value))),
                        })
                      }
                      className="w-20 px-2.5 py-1.5 border border-slate-300 rounded-lg text-center font-bold text-[#002b66] bg-white focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Keputusan Status</label>
                  <select
                    value={verifyStatus}
                    onChange={(e) => setVerifyStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
                  >
                    <option value="terverifikasi">Disetujui &amp; Terverifikasi</option>
                    <option value="sedang_berjalan">Disetujui (Sedang Berjalan)</option>
                    <option value="diajukan">Perlu Revisi Prodi / Dosen</option>
                    <option value="selesai">Selesai (Sudah Dijalankan)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Rekomendasi Auditor GPM</label>
                  <select
                    value={auditRecommendation}
                    onChange={(e) => setAuditRecommendation(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
                  >
                    <option value="disetujui_tanpa_syarat">Disetujui Tanpa Syarat</option>
                    <option value="disetujui_dengan_catatan">Disetujui Dengan Catatan</option>
                    <option value="perlu_revisi_dokumen">Perlu Revisi Dokumen</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Catatan Revisi / Arahan Auditor &amp; Dekanat</label>
                <textarea
                  rows="3"
                  required
                  value={verifyFeedback}
                  onChange={(e) => setVerifyFeedback(e.target.value)}
                  placeholder="Tuliskan catatan revisi, apresiasi kelengkapan bukti, atau arahan tindak lanjut..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                ></textarea>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsVerifyModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-[#002b66] to-[#045cb4] hover:opacity-90 text-white font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  Simpan Nilai Rubrik &amp; Pengesahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Unggah Laporan Kemajuan / Akhir RTL */}
      {isUploadModalOpen && uploadingRtl && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-[#002b66] text-white p-4 flex items-center justify-between border-b-2 border-amber-400">
              <div className="font-bold text-sm flex items-center gap-2">
                <Upload className="w-4 h-4 text-amber-300" />
                <span>
                  {uploadType === 'midterm'
                    ? 'Unggah Laporan Kemajuan (Tengah Semester / 70%)'
                    : 'Unggah Laporan Akhir Realisasi (100%)'}
                </span>
              </div>
              <button onClick={() => setIsUploadModalOpen(false)} className="text-slate-300 hover:text-white p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="p-5 space-y-3.5 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800">{uploadingRtl.title}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Unit: {uploadingRtl.unit} • PIC: {uploadingRtl.pic}</div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Pilih Berkas Dokumen Bukti (PDF, DOCX, JPG/PNG, ZIP maks. 10 MB)
                </label>
                <input
                  type="file"
                  required
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.zip"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 border border-dashed border-sky-300 rounded-xl bg-sky-50/40 text-xs file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#002b66] file:text-white hover:file:bg-[#045cb4] cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Catatan Realisasi Pelaksanaan</label>
                <textarea
                  rows="3"
                  value={uploadNotes}
                  onChange={(e) => setUploadNotes(e.target.value)}
                  placeholder="Tuliskan ringkasan capaian realisasi atau kendala lapangan..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                ></textarea>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="px-4 py-2 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isUploading ? 'Mengunggah...' : 'Unggah & Simpan Bukti'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
