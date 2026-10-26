import React, { useState, useEffect } from 'react';
import { classLectureService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import * as XLSX from 'xlsx';
import { 
  BookOpen, 
  RefreshCw, 
  Upload, 
  Download, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  GraduationCap, 
  Calendar, 
  Users, 
  Layers, 
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  X
} from 'lucide-react';

export default function ClassLecturesPage() {
  const { activePeriod, user } = useAuth();
  const [lectures, setLectures] = useState([]);
  const [summary, setSummary] = useState(null);
  const [search, setSearch] = useState('');
  const [unitFilter, setUnitFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [alertMsg, setAlertMsg] = useState(null);

  // Import Modal State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const [parsedRows, setParsedRows] = useState([]);

  // Create / Edit Modal State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    course_code: '',
    course_name: '',
    unit: 'S1 Teknik Informatika',
    class_name: 'Kelas A',
    lecturer_name: '',
    sks: 3,
    total_students: 40,
    sessions_held: 16,
    rps_compliance_pct: 100,
    edom_score: 3.80,
    average_final_grade: 3.50,
    passing_rate_pct: 95,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const periodId = activePeriod?.id;
      const [listRes, sumRes] = await Promise.all([
        classLectureService.getAll({ academic_period_id: periodId }),
        classLectureService.getSummary(periodId),
      ]);
      if (listRes.success) setLectures(listRes.data);
      if (sumRes.success) setSummary(sumRes.data);
    } catch (err) {
      console.error('Error fetching lectures:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activePeriod]);

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setFormData({
      course_code: '',
      course_name: '',
      unit: user?.unit && user?.unit !== 'Fakultas Komunikasi dan Informatika' ? user.unit : 'S1 Teknik Informatika',
      class_name: 'Kelas A',
      lecturer_name: user?.name || '',
      sks: 3,
      total_students: 40,
      sessions_held: 16,
      rps_compliance_pct: 100,
      edom_score: 3.80,
      average_final_grade: 3.50,
      passing_rate_pct: 95,
    });
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (lecture) => {
    setEditingId(lecture.id);
    setFormData({
      course_code: lecture.course_code || '',
      course_name: lecture.course_name || '',
      unit: lecture.unit || 'S1 Teknik Informatika',
      class_name: lecture.class_name || 'Kelas A',
      lecturer_name: lecture.lecturer_name || '',
      sks: lecture.sks || 3,
      total_students: lecture.total_students || 40,
      sessions_held: lecture.sessions_held || 16,
      rps_compliance_pct: lecture.rps_compliance_pct || 100,
      edom_score: lecture.edom_score || 3.80,
      average_final_grade: lecture.average_final_grade || 3.50,
      passing_rate_pct: lecture.passing_rate_pct || 95,
    });
    setIsFormModalOpen(true);
  };

  const handleSaveLecture = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingId) {
        const res = await classLectureService.update(editingId, {
          ...formData,
          academic_period_id: activePeriod?.id || 1,
        });
        if (res.success) {
          setAlertMsg({
            type: 'success',
            text: `Kelas ${formData.course_code} - ${formData.course_name} (${formData.class_name}) berhasil diperbarui!`,
          });
          setIsFormModalOpen(false);
          await loadData();
        }
      } else {
        const res = await classLectureService.create({
          ...formData,
          academic_period_id: activePeriod?.id || 1,
        });
        if (res.success) {
          setAlertMsg({
            type: 'success',
            text: `Kelas ${formData.course_code} - ${formData.course_name} (${formData.class_name}) berhasil ditambahkan!`,
          });
          setIsFormModalOpen(false);
          await loadData();
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan data perkuliahan. Mohon periksa kembali kolom input.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteLecture = async (lecture) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus kelas "${lecture.course_name} (${lecture.class_name})"?`)) {
      return;
    }
    try {
      const res = await classLectureService.delete(lecture.id);
      if (res.success) {
        setAlertMsg({
          type: 'success',
          text: `Kelas ${lecture.course_code} (${lecture.class_name}) berhasil dihapus.`,
        });
        await loadData();
      }
    } catch (err) {
      alert('Gagal menghapus kelas perkuliahan.');
    }
  };

  const handleSyncStar = async () => {
    setSyncing(true);
    setAlertMsg(null);
    try {
      const res = await classLectureService.syncStar();
      if (res.success) {
        setAlertMsg({
          type: 'success',
          text: `Berhasil menyinkronkan ${res.total_classes} kelas perkuliahan resmi dari STAR UMS & EDOM beserta dosen pengampu FKI!`,
        });
        await loadData();
      }
    } catch (err) {
      setAlertMsg({ type: 'error', text: 'Gagal menyinkronkan data perkuliahan.' });
    } finally {
      setSyncing(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        const mapped = data.map((r, i) => ({
          course_code: r['Kode MK'] || r.course_code || `MK-${i + 1}`,
          course_name: r['Nama Mata Kuliah'] || r.course_name || 'Mata Kuliah',
          unit: r['Program Studi'] || r.unit || 'Teknik Informatika',
          class_name: r['Kelas'] || r.class_name || 'Kelas A',
          lecturer_name: r['Nama Dosen'] || r.lecturer_name || 'Dosen FKI',
          sks: Number(r['SKS'] || r.sks || 3),
          total_students: Number(r['Total Mahasiswa'] || r.total_students || 40),
          sessions_held: Number(r['Pertemuan'] || r.sessions_held || 16),
          rps_compliance_pct: Number(r['Kesesuaian RPS (%)'] || r.rps_compliance_pct || 100),
          edom_score: Number(r['Skor EDOM'] || r.edom_score || 3.75),
          average_final_grade: Number(r['Rerata Nilai'] || r.average_final_grade || 3.4),
          passing_rate_pct: Number(r['Kelulusan (%)'] || r.passing_rate_pct || 95),
        }));

        setParsedRows(mapped);
      } catch (error) {
        alert('Gagal membaca file Excel/CSV. Pastikan format kolom sesuai.');
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleConfirmImport = async () => {
    if (parsedRows.length === 0) return;
    setImporting(true);
    try {
      const res = await classLectureService.importExcel({
        academic_period_id: activePeriod?.id || 1,
        rows: parsedRows,
      });
      if (res.success) {
        setIsImportModalOpen(false);
        setParsedRows([]);
        setAlertMsg({
          type: 'success',
          text: `Sukses mengimpor ${res.imported_count} kelas perkuliahan dari file Excel.`,
        });
        await loadData();
      }
    } catch (err) {
      alert('Gagal menyimpan data import ke server.');
    } finally {
      setImporting(false);
    }
  };

  const handleDownloadTemplate = () => {
    const templateData = [
      {
        'Kode MK': 'INF10101',
        'Nama Mata Kuliah': 'Algoritma & Pemrograman Dasar',
        'Program Studi': 'S1 Teknik Informatika',
        'Kelas': 'Kelas A',
        'Nama Dosen': 'Dedi Gunawan, S.T., M.Sc., Ph.D.',
        'SKS': 3,
        'Total Mahasiswa': 45,
        'Pertemuan': 16,
        'Kesesuaian RPS (%)': 100,
        'Skor EDOM': 3.82,
        'Rerata Nilai': 3.45,
        'Kelulusan (%)': 96,
      },
      {
        'Kode MK': 'KOM10202',
        'Nama Mata Kuliah': 'Teori Komunikasi Kontemporer',
        'Program Studi': 'S1 Ilmu Komunikasi',
        'Kelas': 'Kelas A',
        'Nama Dosen': 'Sidiq Setyawan, S.I.Kom., M.I.Kom.',
        'SKS': 3,
        'Total Mahasiswa': 42,
        'Pertemuan': 16,
        'Kesesuaian RPS (%)': 100,
        'Skor EDOM': 3.85,
        'Rerata Nilai': 3.50,
        'Kelulusan (%)': 98,
      },
      {
        'Kode MK': 'SI10301',
        'Nama Mata Kuliah': 'Analisis & Perancangan Sistem Informasi',
        'Program Studi': 'S1 Sistem Informasi',
        'Kelas': 'Kelas A',
        'Nama Dosen': 'Dr. Eng. Yusuf Sulistyo Nugroho, S.T., M.Eng.',
        'SKS': 3,
        'Total Mahasiswa': 38,
        'Pertemuan': 16,
        'Kesesuaian RPS (%)': 100,
        'Skor EDOM': 3.79,
        'Rerata Nilai': 3.40,
        'Kelulusan (%)': 95,
      },
      {
        'Kode MK': 'AI10401',
        'Nama Mata Kuliah': 'Machine Learning & Pembelajaran Mesin',
        'Program Studi': 'S1 Kecerdasan Buatan (AI)',
        'Kelas': 'Kelas A',
        'Nama Dosen': 'Widi Widayat, S.Kom., M.Eng.',
        'SKS': 3,
        'Total Mahasiswa': 35,
        'Pertemuan': 16,
        'Kesesuaian RPS (%)': 100,
        'Skor EDOM': 3.84,
        'Rerata Nilai': 3.52,
        'Kelulusan (%)': 97,
      },
      {
        'Kode MK': 'TIS201',
        'Nama Mata Kuliah': 'Metodologi Penelitian Lanjut Informatika',
        'Program Studi': 'S2 Magister Informatika',
        'Kelas': 'Kelas A',
        'Nama Dosen': 'Dr. Fajar Suryawan, M.Eng.Sc.',
        'SKS': 3,
        'Total Mahasiswa': 18,
        'Pertemuan': 16,
        'Kesesuaian RPS (%)': 100,
        'Skor EDOM': 3.88,
        'Rerata Nilai': 3.65,
        'Kelulusan (%)': 100,
      },
      {
        'Kode MK': 'DIS301',
        'Nama Mata Kuliah': 'Filsafat Ilmu & Isu Kontemporer Komputasi',
        'Program Studi': 'S3 Doktor Informatika',
        'Kelas': 'Kelas A',
        'Nama Dosen': 'Prof. Heru Supriyono, M.Sc., Ph.D.',
        'SKS': 3,
        'Total Mahasiswa': 8,
        'Pertemuan': 16,
        'Kesesuaian RPS (%)': 100,
        'Skor EDOM': 3.92,
        'Rerata Nilai': 3.80,
        'Kelulusan (%)': 100,
      },
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template Perkuliahan STAR');
    XLSX.writeFile(wb, 'Template_STAR_UMS_Perkuliahan.xlsx');
  };

  const handleExportTableToExcel = () => {
    if (filteredLectures.length === 0) return;
    const data = filteredLectures.map((l, idx) => ({
      'No': idx + 1,
      'Kode MK': l.course_code,
      'Mata Kuliah': l.course_name,
      'Kelas': l.class_name,
      'Program Studi': l.unit,
      'Dosen Pengampu': l.lecturer_name,
      'SKS': l.sks,
      'Peserta': l.total_students,
      'Sesi RPS': `${l.sessions_held}/16`,
      'Kesesuaian RPS (%)': l.rps_compliance_pct,
      'Skor EDOM': l.edom_score,
      'Rerata Nilai': l.average_final_grade,
      'Kelulusan (%)': l.passing_rate_pct,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Rekap Perkuliahan FKI');
    XLSX.writeFile(wb, `Rekap_Perkuliahan_STAR_EDOM_${activePeriod?.code || 'Aktif'}.xlsx`);
  };

  const getProdiBadge = (unit) => {
    switch (unit) {
      case 'S1 Teknik Informatika':
        return 'bg-blue-50 text-blue-900 border-blue-200';
      case 'S1 Ilmu Komunikasi':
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

  const isDosen = user?.role === 'dosen';
  const isProdiLeader = user?.role === 'prodi_leader';

  const filteredLectures = lectures.filter((l) => {
    // Jika dosen pengampu, hanya melihat kelas yang diampu dirinya sendiri
    if (isDosen && user?.name) {
      const cleanLecturer = (l.lecturer_name || '').toLowerCase();
      const cleanUserName = (user.name || '').toLowerCase();
      const userFirstName = cleanUserName.split(/[\s,]+/)[0];
      const matchesLecturer = cleanLecturer.includes(cleanUserName) || 
                              cleanUserName.includes(cleanLecturer) || 
                              (userFirstName.length > 3 && cleanLecturer.includes(userFirstName));
      if (!matchesLecturer) return false;
    }

    // Jika pimpinan prodi (kaprodi), prioritaskan unit prodinya
    if (isProdiLeader && user?.unit && user.unit !== 'Fakultas FKI' && unitFilter === 'all') {
      if (l.unit !== user.unit) return false;
    }

    const matchesSearch =
      l.course_name.toLowerCase().includes(search.toLowerCase()) ||
      l.course_code.toLowerCase().includes(search.toLowerCase()) ||
      l.lecturer_name.toLowerCase().includes(search.toLowerCase());
    const matchesUnit = unitFilter === 'all' || l.unit === unitFilter;
    return matchesSearch && matchesUnit;
  });

  const totalPages = Math.max(1, Math.ceil(filteredLectures.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const paginatedLectures = filteredLectures.slice(startIndex, startIndex + pageSize);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#045cb4]" />
            <h1 className="text-lg font-bold text-[#002b66]">
              Data Perkuliahan & Evaluasi Dosen (STAR UMS & EDOM)
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Rekapitulasi kelas perkuliahan, keterpenuhan 16 sesi RPS, dosen pengampu, dan hasil evaluasi EDOM FKI UMS.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleOpenCreateModal}
            className="px-3.5 py-2 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg text-xs shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-amber-300 shrink-0" />
            <span>Tambah Kelas</span>
          </button>

          <button
            onClick={handleExportTableToExcel}
            className="px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-lg text-xs shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            title="Export data tabel yang sedang tampil ke file Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Download Rekap Excel</span>
          </button>

          <button
            onClick={() => setIsImportModalOpen(true)}
            className="px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-lg text-xs shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-4 h-4 text-[#045cb4] shrink-0" />
            <span>Import Excel STAR/EDOM</span>
          </button>

          <button
            onClick={handleSyncStar}
            disabled={syncing}
            className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-lg text-xs shadow-xs transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`w-4 h-4 text-[#045cb4] shrink-0 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Menyinkronkan...' : 'Sinkronkan Data STAR UMS'}</span>
          </button>
        </div>
      </div>

      {/* Alert Notification */}
      {alertMsg && (
        <div className={`p-4 rounded-xl text-xs flex items-center justify-between border ${
          alertMsg.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
            : 'bg-red-50 text-red-800 border-red-200'
        }`}>
          <div className="flex items-center gap-2">
            {alertMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{alertMsg.text}</span>
          </div>
          <button onClick={() => setAlertMsg(null)} className="font-bold hover:underline cursor-pointer">
            Tutup
          </button>
        </div>
      )}

      {/* KPI Cards Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Kelas Perkuliahan</span>
          <div className="text-2xl font-bold text-[#002b66] mt-2 whitespace-nowrap">
            {summary?.total_classes || lectures.length} <span className="text-xs text-slate-400 font-normal">Kelas</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1 truncate">
            6 Program Studi FKI UMS
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Mahasiswa Terlayani</span>
          <div className="text-2xl font-bold text-slate-800 mt-2 whitespace-nowrap">
            {summary?.total_students_enrolled || 1440} <span className="text-xs text-slate-400 font-normal">Peserta</span>
          </div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1 truncate">
            Rerata kelulusan: {summary?.faculty_avg_passing_rate || 95.4}%
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Rerata Skor EDOM FKI</span>
          <div className="text-2xl font-bold text-amber-600 mt-2 whitespace-nowrap">
            {summary?.faculty_avg_edom || 3.77} <span className="text-xs text-slate-400 font-normal">/ 4.00</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1 truncate">
            Standar mutu fakultas ≥ 3.50
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Kesesuaian 16 Sesi RPS</span>
          <div className="text-2xl font-bold text-emerald-600 mt-2 whitespace-nowrap">
            {summary?.faculty_avg_rps_compliance || 99.1}%
          </div>
          <div className="text-[11px] text-slate-500 mt-1 truncate">
            Standar OBE & RPS Terpenuhi
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Cari mata kuliah, kode, atau dosen..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
          />
        </div>

        <div className="w-full md:w-auto flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'Semua Prodi', count: lectures.length },
            { id: 'S1 Teknik Informatika', label: 'S1 Informatika', count: lectures.filter(l => l.unit === 'S1 Teknik Informatika').length },
            { id: 'S1 Ilmu Komunikasi', label: 'S1 Ilkom', count: lectures.filter(l => l.unit === 'S1 Ilmu Komunikasi').length },
            { id: 'S1 Sistem Informasi', label: 'S1 SI', count: lectures.filter(l => l.unit === 'S1 Sistem Informasi').length },
            { id: 'S1 Kecerdasan Buatan (AI)', label: 'S1 AI', count: lectures.filter(l => l.unit === 'S1 Kecerdasan Buatan (AI)').length },
            { id: 'S2 Magister Informatika', label: 'S2 Magister', count: lectures.filter(l => l.unit === 'S2 Magister Informatika').length },
            { id: 'S3 Doktor Informatika', label: 'S3 Doktor', count: lectures.filter(l => l.unit === 'S3 Doktor Informatika').length },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setUnitFilter(item.id);
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                unitFilter === item.id ? 'bg-[#045cb4] text-white shadow-2xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {item.label} ({item.count})
            </button>
          ))}
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-[#002b66] text-white font-semibold">
              <tr>
                <th className="py-3 px-3 whitespace-nowrap">Kode</th>
                <th className="py-3 px-4 whitespace-nowrap">Mata Kuliah & Kelas</th>
                <th className="py-3 px-3 whitespace-nowrap">Program Studi</th>
                <th className="py-3 px-4 whitespace-nowrap">Dosen Pengampu</th>
                <th className="py-3 px-2.5 text-center whitespace-nowrap">SKS</th>
                <th className="py-3 px-2.5 text-center whitespace-nowrap">Peserta</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Pertemuan (RPS)</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Skor EDOM</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Rerata Nilai</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedLectures.length === 0 ? (
                <tr>
                  <td colSpan="10" className="py-8 text-center text-slate-400">
                    {loading ? 'Memuat data perkuliahan...' : 'Belum ada data kelas perkuliahan yang sesuai.'}
                  </td>
                </tr>
              ) : (
                paginatedLectures.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-[#045cb4] whitespace-nowrap">
                      {l.course_code}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800 text-sm">{l.course_name}</div>
                      <span className="inline-block mt-0.5 text-[11px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 whitespace-nowrap">
                        {l.class_name}
                      </span>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full font-semibold text-[11px] border whitespace-nowrap ${getProdiBadge(l.unit)}`}>
                        {l.unit}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800 whitespace-nowrap">
                      {l.lecturer_name}
                    </td>
                    <td className="py-3 px-2.5 text-center font-bold text-slate-700 whitespace-nowrap">
                      {l.sks} SKS
                    </td>
                    <td className="py-3 px-2.5 text-center text-slate-700 whitespace-nowrap">
                      {l.total_students} Mhs
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 whitespace-nowrap">
                        {l.sessions_held}/16 Sesi
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 whitespace-nowrap">
                        ⭐ {l.edom_score}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-slate-900 whitespace-nowrap">
                      {l.average_final_grade}
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleOpenEditModal(l)}
                          className="p-1.5 text-slate-500 hover:text-[#045cb4] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit Kelas"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteLecture(l)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Kelas"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar (Matching Panel 1 from Reference) */}
        <div className="bg-slate-50/80 px-4 py-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>
              Menampilkan <strong className="text-slate-800">{filteredLectures.length > 0 ? startIndex + 1 : 0}</strong> - <strong className="text-slate-800">{Math.min(startIndex + pageSize, filteredLectures.length)}</strong> dari <strong className="text-slate-800">{filteredLectures.length}</strong> kelas perkuliahan
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={safeCurrentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 cursor-pointer transition-colors"
              title="Halaman Sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
              if (totalPages > 7) {
                if (pageNum !== 1 && pageNum !== totalPages && Math.abs(pageNum - safeCurrentPage) > 1) {
                  if (pageNum === 2 || pageNum === totalPages - 1) {
                    return <span key={pageNum} className="px-1 text-slate-400">...</span>;
                  }
                  return null;
                }
              }
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-7 h-7 rounded-lg font-bold text-xs cursor-pointer transition-colors ${
                    safeCurrentPage === pageNum
                      ? 'bg-[#045cb4] text-white shadow-2xs'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={safeCurrentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 cursor-pointer transition-colors"
              title="Halaman Selanjutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500">Tampilkan:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2 py-1 border border-slate-200 rounded-lg bg-white text-xs text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-[#045cb4]"
            >
              <option value={10}>10 kelas</option>
              <option value={20}>20 kelas</option>
              <option value={45}>Semua (45)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Modal Import Excel STAR / EDOM */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-[#002b66] text-white p-4 flex items-center justify-between border-b-2 border-amber-400">
              <div className="font-bold text-sm flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-amber-300" />
                <span>Import File Rekap Perkuliahan STAR UMS / EDOM</span>
              </div>
              <button onClick={() => setIsImportModalOpen(false)} className="text-slate-300 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <p className="text-slate-600 leading-relaxed">
                Unggah berkas spreadsheet (.xlsx atau .csv) hasil ekspor STAR UMS atau portal kuesioner EDOM. Data akan otomatis diintegrasikan ke sistem penjaminan mutu FKI.
              </p>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-800">Unduh Format Template Excel Resmi:</div>
                  <div className="text-[11px] text-slate-500">Gunakan format kolom yang sudah disesuaikan.</div>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-semibold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Template</span>
                </button>
              </div>

              {/* Upload Box */}
              <div className="border-2 border-dashed border-slate-300 hover:border-[#045cb4] rounded-xl p-6 text-center cursor-pointer transition-colors bg-slate-50/50">
                <input
                  type="file"
                  accept=".xlsx, .xls, .csv"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="excelFileInput"
                />
                <label htmlFor="excelFileInput" className="cursor-pointer">
                  <Upload className="w-8 h-8 text-[#045cb4] mx-auto mb-2" />
                  <span className="font-bold text-slate-700 block">Klik untuk memilih file Excel/CSV</span>
                  <span className="text-[11px] text-slate-400">Mendukung format .xlsx, .xls, atau .csv</span>
                </label>
              </div>

              {parsedRows.length > 0 && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px]">
                  ✓ <strong>{parsedRows.length} baris data kelas</strong> siap diimpor ke sistem.
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmImport}
                  disabled={parsedRows.length === 0 || importing}
                  className="px-4 py-2 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {importing ? 'Mengimpor...' : `Simpan ${parsedRows.length} Data Kelas`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Kelas Perkuliahan */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col">
            <div className="bg-[#002b66] text-white p-4 flex items-center justify-between border-b-2 border-amber-400 shrink-0">
              <div className="font-bold text-sm flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-300" />
                <span>{editingId ? 'Edit Data Kelas Perkuliahan' : 'Tambah Kelas Perkuliahan Baru'}</span>
              </div>
              <button 
                onClick={() => setIsFormModalOpen(false)} 
                className="text-slate-300 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLecture} className="p-6 overflow-y-auto space-y-4 text-xs">
              <p className="text-slate-500">
                {editingId 
                  ? 'Perbarui detail informasi kelas, dosen pengampu, atau capaian evaluasi EDOM.' 
                  : 'Tambahkan data mata kuliah dan kelas baru secara manual ke basis data FKI UMS.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Kode Mata Kuliah <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: INF10101"
                    value={formData.course_code}
                    onChange={(e) => setFormData({ ...formData, course_code: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nama Mata Kuliah <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Algoritma & Pemrograman Dasar"
                    value={formData.course_name}
                    onChange={(e) => setFormData({ ...formData, course_name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Program Studi <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
                  >
                    <option value="S1 Teknik Informatika">S1 Teknik Informatika</option>
                    <option value="S1 Ilmu Komunikasi">S1 Ilmu Komunikasi</option>
                    <option value="S1 Sistem Informasi">S1 Sistem Informasi</option>
                    <option value="S1 Kecerdasan Buatan (AI)">S1 Kecerdasan Buatan (AI)</option>
                    <option value="S2 Magister Informatika">S2 Magister Informatika</option>
                    <option value="S3 Doktor Informatika">S3 Doktor Informatika</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nama Kelas <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Kelas A / Kelas Internasional"
                    value={formData.class_name}
                    onChange={(e) => setFormData({ ...formData, class_name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">
                    Dosen Pengampu <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Nama lengkap beserta gelar akademik"
                    value={formData.lecturer_name}
                    onChange={(e) => setFormData({ ...formData, lecturer_name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Bobot SKS <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    required
                    value={formData.sks}
                    onChange={(e) => setFormData({ ...formData, sks: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Jumlah Mahasiswa Terdaftar
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.total_students}
                    onChange={(e) => setFormData({ ...formData, total_students: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Realisasi Sesi RPS (Maks. 16)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="16"
                    value={formData.sessions_held}
                    onChange={(e) => {
                      const sess = Number(e.target.value);
                      setFormData({ 
                        ...formData, 
                        sessions_held: sess,
                        rps_compliance_pct: Math.round((sess / 16) * 100 * 10) / 10
                      });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Skor Rerata EDOM (0 - 4.00)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4"
                    value={formData.edom_score}
                    onChange={(e) => setFormData({ ...formData, edom_score: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Rerata Nilai Akhir (0 - 4.00)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4"
                    value={formData.average_final_grade}
                    onChange={(e) => setFormData({ ...formData, average_final_grade: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Tingkat Kelulusan (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={formData.passing_rate_pct}
                    onChange={(e) => setFormData({ ...formData, passing_rate_pct: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end space-x-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg shadow-xs transition-colors disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <span>{editingId ? 'Simpan Perubahan' : 'Tambahkan Kelas'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
