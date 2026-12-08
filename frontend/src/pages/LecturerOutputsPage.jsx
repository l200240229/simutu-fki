import React, { useState, useEffect } from 'react';
import { lecturerOutputService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Award,
  BookOpen,
  FileCheck2,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  ExternalLink,
  Download,
  Upload,
  ShieldCheck,
  Edit3,
  Trash2,
  X,
  BookMarked,
  FileBadge2,
} from 'lucide-react';

const CATEGORY_META = {
  jurnal_sinta: {
    label: 'Jurnal SINTA',
    badge: 'bg-blue-50 text-[#002b66] border-blue-200',
    icon: BookOpen,
  },
  prosiding: {
    label: 'Prosiding Ilmiah',
    badge: 'bg-violet-50 text-violet-800 border-violet-200',
    icon: FileBadge2,
  },
  buku_isbn: {
    label: 'Buku ber-ISBN',
    badge: 'bg-amber-50 text-amber-900 border-amber-200',
    icon: BookMarked,
  },
  haki: {
    label: 'Sertifikat HaKI',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: Award,
  },
};

const PRODI_OPTIONS = [
  'S1 Teknik Informatika',
  'S1 Ilmu Komunikasi',
  'S1 Sistem Informasi',
  'S1 Kecerdasan Buatan (AI)',
  'S2 Magister Informatika',
  'S3 Doktor Informatika',
];

export default function LecturerOutputsPage() {
  const { activePeriod, user } = useAuth();
  const [outputs, setOutputs] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    tervalidasi: 0,
    diajukan: 0,
    perlu_revisi: 0,
    by_category: { jurnal_sinta: 0, prosiding: 0, buku_isbn: 0, haki: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [unitFilter, setUnitFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Form Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOutput, setEditingOutput] = useState(null);
  const [certificateFile, setCertificateFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    academic_period_id: activePeriod?.id || 1,
    lecturer_name: user?.name || '',
    lecturer_email: user?.email || '',
    unit: 'S1 Teknik Informatika',
    category: 'jurnal_sinta',
    title: '',
    publisher_or_venue: '',
    identifier: '',
    year: new Date().getFullYear(),
    url_link: '',
  });

  // Validation Modal (Auditor / GPM / Dekanat / Kaprodi)
  const [isValidateModalOpen, setIsValidateModalOpen] = useState(false);
  const [validatingOutput, setValidatingOutput] = useState(null);
  const [valStatus, setValStatus] = useState('tervalidasi');
  const [valNotes, setValNotes] = useState('');

  const isDosen = user?.role === 'dosen';
  const canValidate =
    user?.role === 'admin' ||
    user?.role === 'fki_leader' ||
    user?.role === 'auditor' ||
    user?.role === 'prodi_leader';

  const normalizeProdi = (unitName) => {
    if (!unitName) return 'S1 Teknik Informatika';
    if (unitName === 'Teknik Informatika') return 'S1 Teknik Informatika';
    if (unitName === 'Ilmu Komunikasi') return 'S1 Ilmu Komunikasi';
    if (PRODI_OPTIONS.includes(unitName)) return unitName;
    return 'S1 Teknik Informatika';
  };

  const loadOutputs = async () => {
    setLoading(true);
    try {
      const params = { academic_period_id: activePeriod?.id };
      if (isDosen && user?.email) {
        params.lecturer_email = user.email;
      }
      const res = await lecturerOutputService.getAll(params);
      if (res.success) {
        setOutputs(res.data || []);
        if (res.summary) setSummary(res.summary);
      }
    } catch (err) {
      console.error('Failed to load lecturer outputs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOutputs();
  }, [activePeriod, user?.email, isDosen]);

  const handleOpenAdd = () => {
    setEditingOutput(null);
    setCertificateFile(null);
    setFormData({
      academic_period_id: activePeriod?.id || 1,
      lecturer_name: user?.name || '',
      lecturer_email: user?.email || '',
      unit: normalizeProdi(user?.unit),
      category: 'jurnal_sinta',
      title: '',
      publisher_or_venue: '',
      identifier: '',
      year: new Date().getFullYear(),
      url_link: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingOutput(item);
    setCertificateFile(null);
    setFormData({
      academic_period_id: item.academic_period_id,
      lecturer_name: item.lecturer_name,
      lecturer_email: item.lecturer_email || '',
      unit: item.unit,
      category: item.category,
      title: item.title,
      publisher_or_venue: item.publisher_or_venue,
      identifier: item.identifier || '',
      year: item.year || new Date().getFullYear(),
      url_link: item.url_link || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(formData).forEach(([k, v]) => {
        if (v !== null && v !== undefined) fd.append(k, v);
      });
      if (certificateFile) {
        fd.append('certificate_file', certificateFile);
      }

      if (editingOutput) {
        await lecturerOutputService.update(editingOutput.id, fd);
      } else {
        await lecturerOutputService.create(fd);
      }
      setIsModalOpen(false);
      await loadOutputs();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan data luaran dosen.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenValidate = (item) => {
    setValidatingOutput(item);
    setValStatus(item.status === 'perlu_revisi' ? 'tervalidasi' : 'tervalidasi');
    setValNotes(
      item.validator_notes ||
        'Luaran dosen terverifikasi valid dan memenuhi standar bukti dukung akreditasi prodi FKI UMS.'
    );
    setIsValidateModalOpen(true);
  };

  const handleSaveValidation = async (e) => {
    e.preventDefault();
    try {
      await lecturerOutputService.validateOutput(validatingOutput.id, {
        status: valStatus,
        validator_notes: valNotes,
      });
      setIsValidateModalOpen(false);
      await loadOutputs();
    } catch (err) {
      alert('Gagal menyimpan status validasi luaran.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Hapus catatan luaran dosen ini?')) {
      try {
        await lecturerOutputService.delete(id);
        await loadOutputs();
      } catch (err) {
        alert('Gagal menghapus luaran.');
      }
    }
  };

  const filtered = outputs.filter((item) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.lecturer_name.toLowerCase().includes(q) ||
      item.publisher_or_venue.toLowerCase().includes(q) ||
      (item.identifier && item.identifier.toLowerCase().includes(q));
    const matchesUnit = unitFilter === 'all' || item.unit === unitFilter;
    const matchesCat = categoryFilter === 'all' || item.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesUnit && matchesCat && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#045cb4]" />
            <h1 className="text-lg font-bold text-[#002b66]">
              Validasi Luaran Dosen &amp; Portofolio Akreditasi FKI
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Pelacakan dan validasi GPM terhadap luaran kinerja dosen (Jurnal SINTA, Prosiding, Buku ber-ISBN, &amp; Sertifikat HaKI) untuk borang akreditasi 6 Program Studi.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4 text-amber-300" />
          <span>Ajukan Luaran Baru</span>
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">Total Luaran Tercatat</div>
          <div className="text-2xl font-black text-[#002b66] mt-1">{summary.total}</div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-1">
            {summary.tervalidasi} Tervalidasi GPM
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">Jurnal Terakreditasi SINTA</div>
          <div className="text-2xl font-black text-blue-700 mt-1">
            {summary.by_category?.jurnal_sinta ?? 0}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">SINTA 1 – SINTA 6</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">Prosiding &amp; Buku ber-ISBN</div>
          <div className="text-2xl font-black text-amber-600 mt-1">
            {(summary.by_category?.prosiding ?? 0) + (summary.by_category?.buku_isbn ?? 0)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {summary.by_category?.prosiding ?? 0} Prosiding • {summary.by_category?.buku_isbn ?? 0} Buku
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">Sertifikat HaKI / Paten</div>
          <div className="text-2xl font-black text-emerald-600 mt-1">
            {summary.by_category?.haki ?? 0}
          </div>
          <div className="text-[11px] text-amber-600 font-semibold mt-1">
            {summary.diajukan} Menunggu Validasi
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Cari judul, nama dosen, penerbit, ISSN/ISBN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-white focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
        >
          <option value="all">Semua Kategori Luaran</option>
          <option value="jurnal_sinta">Jurnal Terakreditasi SINTA</option>
          <option value="prosiding">Prosiding Konferensi</option>
          <option value="buku_isbn">Buku ber-ISBN</option>
          <option value="haki">Sertifikat HaKI</option>
        </select>

        {!isDosen && (
          <select
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-white focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
          >
            <option value="all">Semua Program Studi</option>
            {PRODI_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        )}

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-white focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
        >
          <option value="all">Semua Status Validasi</option>
          <option value="tervalidasi">Tervalidasi GPM</option>
          <option value="diajukan">Menunggu Validasi</option>
          <option value="perlu_revisi">Perlu Revisi Berkas</option>
        </select>
      </div>

      {/* Outputs List */}
      <div className="space-y-3.5">
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-xs text-slate-400">
            Memuat portofolio luaran dosen...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-xs text-slate-400">
            Belum ada data luaran dosen yang sesuai filter.
          </div>
        ) : (
          filtered.map((item) => {
            const cat = CATEGORY_META[item.category] || CATEGORY_META.jurnal_sinta;
            const CatIcon = cat.icon;
            return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 hover:border-blue-300 transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border inline-flex items-center gap-1 ${cat.badge}`}>
                      <CatIcon className="w-3 h-3" />
                      {cat.label}
                    </span>
                    <span className="text-xs font-semibold text-slate-600">{item.unit}</span>
                    {item.identifier && (
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-bold">
                        {item.identifier}
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400 font-semibold">• Tahun {item.year}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold border inline-flex items-center gap-1 ${
                        item.status === 'tervalidasi'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : item.status === 'perlu_revisi'
                          ? 'bg-red-100 text-red-800 border-red-200'
                          : 'bg-amber-100 text-amber-800 border-amber-200'
                      }`}
                    >
                      {item.status === 'tervalidasi' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : item.status === 'perlu_revisi' ? (
                        <AlertCircle className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {item.status === 'tervalidasi'
                        ? 'TERVALIDASI GPM'
                        : item.status === 'perlu_revisi'
                        ? 'PERLU REVISI'
                        : 'MENUNGGU VALIDASI'}
                    </span>

                    {canValidate && (
                      <button
                        onClick={() => handleOpenValidate(item)}
                        className="px-2.5 py-1 rounded bg-[#002b66] hover:bg-[#045cb4] text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                        <span>Validasi Luaran</span>
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <h2 className="font-bold text-slate-900 text-sm leading-snug">{item.title}</h2>
                  <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span>
                      Pengusul: <strong className="text-slate-800">{item.lecturer_name}</strong>
                    </span>
                    <span>
                      Penerbit / Venue: <strong className="text-[#045cb4]">{item.publisher_or_venue}</strong>
                    </span>
                  </div>
                </div>

                {item.validator_notes && (
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                    <span className="font-bold text-[#002b66]">Catatan Validator GPM: </span>
                    {item.validator_notes}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3 flex-wrap">
                    {item.url_link && (
                      <a
                        href={item.url_link}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#0284c7] hover:underline font-semibold inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Tautan Publikasi / PDKI</span>
                      </a>
                    )}
                    {item.certificate_name && (
                      <a
                        href={lecturerOutputService.getCertificateUrl(item.id)}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-semibold inline-flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Bukti: {item.certificate_name}</span>
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                      title="Edit Luaran"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      title="Hapus Luaran"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Tambah / Edit Luaran */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95">
            <div className="bg-[#002b66] text-white p-4 flex items-center justify-between border-b-2 border-amber-400">
              <div className="font-bold text-sm flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-300" />
                <span>{editingOutput ? 'Perbarui Data Luaran Dosen' : 'Ajukan Luaran Kinerja Dosen Baru'}</span>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-300 hover:text-white p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Kategori Luaran</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-white"
                  >
                    <option value="jurnal_sinta">Jurnal Terakreditasi SINTA</option>
                    <option value="prosiding">Prosiding Konferensi</option>
                    <option value="buku_isbn">Buku ber-ISBN</option>
                    <option value="haki">Sertifikat HaKI</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Program Studi</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-white"
                  >
                    {PRODI_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Nama Dosen Pengusul</label>
                  <input
                    type="text"
                    required
                    value={formData.lecturer_name}
                    onChange={(e) => setFormData({ ...formData, lecturer_name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Email Resmi UMS</label>
                  <input
                    type="email"
                    value={formData.lecturer_email}
                    onChange={(e) => setFormData({ ...formData, lecturer_email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Judul Artikel / Buku / Karya HaKI</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Tuliskan judul lengkap luaran..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-slate-700 font-semibold mb-1">Nama Jurnal / Penerbit / Lembaga</label>
                  <input
                    type="text"
                    required
                    value={formData.publisher_or_venue}
                    onChange={(e) => setFormData({ ...formData, publisher_or_venue: e.target.value })}
                    placeholder="Contoh: Khazanah Informatika / MUP / DJKI"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Tahun</label>
                  <input
                    type="number"
                    min="2015"
                    max="2035"
                    required
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">SINTA / ISBN / No. HaKI</label>
                  <input
                    type="text"
                    value={formData.identifier}
                    onChange={(e) => setFormData({ ...formData, identifier: e.target.value })}
                    placeholder="SINTA 2 / ISBN / EC002026..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Tautan URL / DOI (Opsional)</label>
                  <input
                    type="url"
                    value={formData.url_link}
                    onChange={(e) => setFormData({ ...formData, url_link: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Unggah Sertifikat / LoA / Bukti Luaran (PDF, JPG/PNG, DOCX)
                </label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  onChange={(e) => setCertificateFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 border border-dashed border-sky-300 rounded-xl bg-sky-50/40 text-xs file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#002b66] file:text-white cursor-pointer"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Menyimpan...' : editingOutput ? 'Simpan Perubahan' : 'Ajukan untuk Validasi GPM'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Validasi GPM */}
      {isValidateModalOpen && validatingOutput && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-[#002b66] text-white p-4 flex items-center justify-between border-b-2 border-amber-400">
              <div className="font-bold text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-300" />
                <span>Validasi Luaran Dosen (GPM FKI)</span>
              </div>
              <button onClick={() => setIsValidateModalOpen(false)} className="text-slate-300 hover:text-white p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveValidation} className="p-5 space-y-3.5 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800">{validatingOutput.title}</div>
                <div className="text-[11px] text-slate-500 mt-1">
                  {validatingOutput.lecturer_name} • {validatingOutput.unit}
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Keputusan Validasi</label>
                <select
                  value={valStatus}
                  onChange={(e) => setValStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold bg-white"
                >
                  <option value="tervalidasi">Sah &amp; Tervalidasi GPM (Masuk Borang Prodi)</option>
                  <option value="perlu_revisi">Kembalikan / Perlu Revisi Berkas</option>
                  <option value="diajukan">Tetap Menunggu Verifikasi</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Catatan Validator GPM</label>
                <textarea
                  rows="3"
                  required
                  value={valNotes}
                  onChange={(e) => setValNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
                ></textarea>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsValidateModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#002b66] hover:bg-[#045cb4] text-white font-semibold rounded-lg shadow-xs cursor-pointer"
                >
                  Simpan Validasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
