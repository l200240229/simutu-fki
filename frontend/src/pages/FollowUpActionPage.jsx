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
  FileText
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

  // Verification Modal State (Dekanat / GJM)
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [verifyingRtl, setVerifyingRtl] = useState(null);
  const [verifyFeedback, setVerifyFeedback] = useState('');
  const [verifyStatus, setVerifyStatus] = useState('terverifikasi');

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

  const handleOpenVerify = (rtl) => {
    setVerifyingRtl(rtl);
    setVerifyFeedback(rtl.verification_feedback || 'Rencana tindak lanjut telah ditinjau dan disetujui untuk dilaksanakan.');
    setVerifyStatus(rtl.status === 'diajukan' ? 'sedang_berjalan' : 'terverifikasi');
    setIsVerifyModalOpen(true);
  };

  const handleSaveVerification = async (e) => {
    e.preventDefault();
    try {
      await followUpService.verify(verifyingRtl.id, {
        status: verifyStatus,
        verification_feedback: verifyFeedback,
      });
      setIsVerifyModalOpen(false);
      await loadData();
    } catch (err) {
      alert('Gagal memproses verifikasi tindak lanjut.');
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
          <option value="Fakultas FKI">Fakultas FKI (Dekanat/GJM)</option>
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
                    Target Selesai: <strong className="text-slate-700">{rtl.target_completion_date}</strong>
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

                {/* Dekanat Feedback & Verification stamp */}
                {rtl.verification_feedback && (
                  <div className="mt-3 p-3 bg-amber-50/70 rounded-lg border border-amber-200 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-amber-900 flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5 text-[#f5890e]" />
                        Catatan Feedback / Arahan Dekanat FKI UMS:
                      </span>
                      {rtl.verified_at && (
                        <span className="text-[10px] text-amber-700">
                          Diverifikasi: {new Date(rtl.verified_at).toLocaleDateString('id-ID')}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-800 italic">
                      "{rtl.verification_feedback}"
                    </p>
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
                    <option value="Fakultas FKI">Fakultas FKI (Dekanat/GJM)</option>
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

      {/* Modal Verifikasi Dekanat / GJM */}
      {isVerifyModalOpen && verifyingRtl && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-[#002b66] text-white p-4 flex items-center justify-between border-b-2 border-amber-400">
              <div className="font-bold text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-300" />
                Verifikasi RTL & Feedback Dekanat FKI
              </div>
              <button onClick={() => setIsVerifyModalOpen(false)} className="text-slate-300 hover:text-white p-1">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveVerification} className="p-5 space-y-3.5 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 text-xs mb-1">{verifyingRtl.title}</div>
                <div className="text-[11px] text-slate-500">Unit: {verifyingRtl.unit} | PIC: {verifyingRtl.pic}</div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Keputusan Status Verifikasi</label>
                <select
                  value={verifyStatus}
                  onChange={(e) => setVerifyStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
                >
                  <option value="terverifikasi">Disetujui & Terverifikasi Dekanat</option>
                  <option value="sedang_berjalan">Disetujui (Sedang Berjalan)</option>
                  <option value="diajukan">Perlu Revisi Prodi</option>
                  <option value="selesai">Selesai (Sudah Dijalankan)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Catatan Arahan & Feedback Dekanat</label>
                <textarea
                  rows="4"
                  required
                  value={verifyFeedback}
                  onChange={(e) => setVerifyFeedback(e.target.value)}
                  placeholder="Tuliskan arahan tindak lanjut, instruksi koordinasi dengan biro universitas, atau catatan persetujuan..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                ></textarea>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsVerifyModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-[#002b66] to-[#045cb4] hover:opacity-90 text-white font-semibold rounded-lg shadow-xs transition-colors"
                >
                  Simpan Pengesahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
