import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { evaluationService, integrationService, followUpService, classLectureService } from '../services/api';
import { 
  TrendingUp, 
  CheckCircle, 
  AlertTriangle, 
  FileCheck, 
  Network, 
  ArrowUpRight, 
  RefreshCw, 
  Award,
  Layers,
  GraduationCap,
  BookOpen,
  Users,
  ShieldCheck,
  Calendar,
  Clock,
  CheckCircle2,
  FileText,
  Building2,
  ExternalLink
} from 'lucide-react';

export default function DashboardPage({ setActiveTab }) {
  const { activePeriod, user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [evaluations, setEvaluations] = useState([]);
  const [integrations, setIntegrations] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [lectureSummary, setLectureSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncingId, setSyncingId] = useState(null);

  // Akses fitur API Integrasi khusus untuk Admin IT & Sistem FKI saja
  const canAccessApi = user?.role === 'admin';

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const periodId = activePeriod?.id;
      const [sumRes, evalRes, intRes, rtlRes, lecRes] = await Promise.all([
        evaluationService.getSummary(periodId),
        evaluationService.getAll({ academic_period_id: periodId }),
        integrationService.getAll(),
        followUpService.getAll({ academic_period_id: periodId }),
        classLectureService.getSummary(periodId),
      ]);

      if (sumRes.success) setSummary(sumRes.data);
      if (evalRes.success) setEvaluations(evalRes.data);
      if (intRes.success) setIntegrations(intRes.data);
      if (rtlRes.success) setFollowUps(rtlRes.data);
      if (lecRes?.success) setLectureSummary(lecRes.data);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [activePeriod]);

  const handleQuickSync = async (id) => {
    setSyncingId(id);
    try {
      await integrationService.sync(id);
      await loadDashboardData();
    } catch (err) {
      console.error('Sync failed:', err);
    } finally {
      setSyncingId(null);
    }
  };

  const prodiConfig = [
    {
      name: 'S1 Teknik Informatika',
      kaprodi: 'Dedi Gunawan, S.T., M.Sc., Ph.D.',
      akreditasi: 'Unggul (LAM INFOKOM)',
      akreditasiBadge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      defaultClasses: 14,
      defaultCompliance: 94.2,
      defaultEdom: 3.82,
    },
    {
      name: 'S1 Ilmu Komunikasi',
      kaprodi: 'Sidiq Setyawan, S.I.Kom., M.I.Kom.',
      akreditasi: 'Unggul (BAN-PT)',
      akreditasiBadge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      defaultClasses: 12,
      defaultCompliance: 92.5,
      defaultEdom: 3.85,
    },
    {
      name: 'S1 Sistem Informasi',
      kaprodi: 'Dr. Eng. Yusuf Sulistyo Nugroho, S.T., M.Eng.',
      akreditasi: 'Baik Sekali',
      akreditasiBadge: 'bg-blue-50 text-blue-800 border-blue-200',
      defaultClasses: 8,
      defaultCompliance: 90.0,
      defaultEdom: 3.79,
    },
    {
      name: 'S1 Kecerdasan Buatan (AI)',
      kaprodi: 'Widi Widayat, S.Kom., M.Eng.',
      akreditasi: 'Prodi Baru FKI',
      akreditasiBadge: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      defaultClasses: 5,
      defaultCompliance: 96.0,
      defaultEdom: 3.84,
    },
    {
      name: 'S2 Magister Informatika',
      kaprodi: 'Dr. Fajar Suryawan, M.Eng.Sc.',
      akreditasi: 'Pascasarjana',
      akreditasiBadge: 'bg-purple-50 text-purple-800 border-purple-200',
      defaultClasses: 4,
      defaultCompliance: 97.5,
      defaultEdom: 3.88,
    },
    {
      name: 'S3 Doktor Informatika',
      kaprodi: 'Prof. Heru Supriyono, M.Sc., Ph.D.',
      akreditasi: 'Program Doktoral',
      akreditasiBadge: 'bg-rose-50 text-rose-800 border-rose-200',
      defaultClasses: 2,
      defaultCompliance: 98.0,
      defaultEdom: 3.92,
    },
  ];

  // Matriks dinamis berbasis data riil tersinkron / terimpor
  const prodiComparison = prodiConfig.map((p) => {
    const liveStats = lectureSummary?.prodi_stats?.[p.name];
    const evalEdom = evaluations.find(e => e.unit === p.name && e.indicator_code.startsWith('EDOM'))?.realization_value;
    const prodiEvals = evaluations.filter(e => e.unit === p.name);
    const achievedEvals = prodiEvals.filter(e => e.status === 'melampaui' || e.status === 'memenuhi').length;
    const dynamicCompliance = prodiEvals.length > 0 
      ? Math.round((achievedEvals / prodiEvals.length) * 1000) / 10 
      : (liveStats?.avg_compliance || p.defaultCompliance);

    return {
      name: p.name,
      kaprodi: p.kaprodi,
      akreditasi: p.akreditasi,
      akreditasiBadge: p.akreditasiBadge,
      totalClasses: liveStats?.total_classes ?? p.defaultClasses,
      compliance: dynamicCompliance,
      edom: liveStats?.avg_edom || evalEdom || p.defaultEdom,
      rtlCount: followUps.filter(f => f.unit === p.name).length,
    };
  });

  const averageEdom = (prodiComparison.reduce((acc, p) => acc + Number(p.edom), 0) / prodiComparison.length).toFixed(2);

  const qaAgenda = [
    {
      title: 'Verifikasi RPS & Kontrak Perkuliahan 16 Sesi (STAR UMS)',
      unit: '6 Program Studi FKI',
      date: '01 - 15 Sept 2026',
      statusLabel: 'Selesai & Terverifikasi',
      statusClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      pic: 'GPM FKI & UPM Prodi',
    },
    {
      title: 'Monev Perkuliahan Tengah Semester & Keterisian STAR',
      unit: 'S1 TI, Ilkom, SI, AI',
      date: '20 Okt - 05 Nov 2026',
      statusLabel: 'Sedang Berjalan',
      statusClass: 'bg-amber-50 text-amber-800 border-amber-200',
      pic: 'Gugus Penjaminan Mutu (GPM)',
    },
    {
      title: 'Pelaksanaan Kuesioner Evaluasi Dosen Mahasiswa (EDOM)',
      unit: 'Semua Mahasiswa FKI',
      date: '10 - 24 Des 2026',
      statusLabel: 'Terjadwal',
      statusClass: 'bg-blue-50 text-blue-800 border-blue-200',
      pic: 'BPM UMS & Dekanat',
    },
    {
      title: 'Audit Mutu Internal (AMI) & Rapat Tinjauan Manajemen',
      unit: 'Dekanat & Pimpinan Prodi',
      date: '12 - 20 Jan 2027',
      statusLabel: 'Terjadwal',
      statusClass: 'bg-purple-50 text-purple-800 border-purple-200',
      pic: 'Auditor AMI UMS',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Action Toolbar (Single Clean Row - No Stacked Duplicate Titles) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white px-4 py-3 rounded-xl border border-slate-200/80 shadow-2xs">
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#002b66]">
            <ShieldCheck className="w-4 h-4 text-[#f5890e]" />
            Gugus Penjaminan Mutu (GPM) FKI
          </span>
          <span className="text-slate-300">•</span>
          <span className="font-semibold text-slate-700">{activePeriod?.name || 'Semester Gasal 2026/2027'}</span>
          <span className="text-slate-300 hidden md:inline">•</span>
          <span className="hidden md:inline-flex px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            Siklus PPEPP Aktif
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('reports')}
            className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-lg text-xs shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-[#045cb4]" />
            <span>Laporan Resmi AMI</span>
          </button>
          <button
            onClick={() => setActiveTab('lectures')}
            className="px-3.5 py-1.5 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Monitoring 45 Kelas STAR</span>
          </button>
        </div>
      </div>

      {/* 4 Professional Executive KPI Metrics (Clean & Non-wrapping) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white p-4.5 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
            <span className="truncate">Capaian Standar Mutu</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap shrink-0">
              Melampaui
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight tabular-nums">
              {summary?.achieve_percentage ?? 90.9}%
            </span>
            <span className="text-xs text-slate-500 font-medium whitespace-nowrap">
              ({summary?.achieved_count ?? 10}/{summary?.total_indicators ?? 11} Standar)
            </span>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 whitespace-nowrap">
            <span>Target: <strong>85.0%</strong></span>
            <span className="text-emerald-600 font-semibold">+5.9% Tercapai</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-4.5 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
            <span className="truncate">Rerata EDOM Fakultas</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap shrink-0">
              Skala 4.00
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight tabular-nums">
              {averageEdom}
            </span>
            <span className="text-xs text-slate-400 font-normal">/ 4.00</span>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 whitespace-nowrap">
            <span>Standar: <strong>3.50</strong></span>
            <span className="text-emerald-600 font-semibold">Tercapai di 6 Prodi</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-4.5 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
            <span className="truncate">Tindak Lanjut (RTL)</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-[#045cb4] border border-blue-200 whitespace-nowrap shrink-0">
              Siklus PPEPP
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight tabular-nums">
              {followUps.length}
            </span>
            <span className="text-xs text-slate-500 font-medium">Agenda Temuan</span>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 whitespace-nowrap">
            <span><strong>{followUps.filter(f => f.status === 'selesai' || f.status === 'terverifikasi').length}</strong> Terverifikasi</span>
            <span className="text-slate-500">2 Dalam Pengerjaan</span>
          </div>
        </div>

        {/* Metric 4: Tampil Koneksi Sistem API untuk Sistem FKI & Admin FKI, atau Keterpenuhan RPS untuk Kaprodi/Dosen */}
        {canAccessApi ? (
          <div className="bg-white p-4.5 rounded-xl border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
              <span className="truncate">Koneksi Sistem API</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap shrink-0 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Live
              </span>
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight tabular-nums">
                {integrations.length} / 3
              </span>
              <span className="text-xs text-slate-500 font-medium">Endpoint Aktif</span>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 whitespace-nowrap">
              <span>STAR UMS & EDOM</span>
              <span className="text-emerald-600 font-semibold">100% Sinkron</span>
            </div>
          </div>
        ) : (
          <div className="bg-white p-4.5 rounded-xl border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
              <span className="truncate">Keterpenuhan Sesi RPS</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap shrink-0">
                Standar OBE
              </span>
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight tabular-nums">
                99.1%
              </span>
              <span className="text-xs text-slate-500 font-medium">16 Sesi RPS</span>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 whitespace-nowrap">
              <span>Perkuliahan STAR</span>
              <span className="text-emerald-600 font-semibold">Tercapai di {user?.unit || 'Prodi'}</span>
            </div>
          </div>
        )}
      </div>

      {/* Primary Section: Matriks Capaian Mutu 6 Program Studi FKI UMS */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-900">
            Matriks Ketercapaian Mutu 6 Program Studi FKI
          </h2>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 whitespace-nowrap">
              6 Program Studi
            </span>
            <button
              onClick={() => setActiveTab('evaluations')}
              className="text-xs text-[#045cb4] hover:underline font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Detail Butir Indikator</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 whitespace-nowrap">Program Studi</th>
                <th className="py-3 px-4 whitespace-nowrap">Ketua Program Studi (Kaprodi)</th>
                <th className="py-3 px-3 whitespace-nowrap">Akreditasi Resmi</th>
                <th className="py-3 px-4 text-center whitespace-nowrap">Capaian Standar (%)</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Rerata EDOM</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Beban STAR</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Agenda RTL</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {prodiComparison.map((prodi, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900 text-xs whitespace-nowrap">
                    {prodi.name}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800 text-xs whitespace-nowrap">
                    {prodi.kaprodi}
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span className={`px-2.5 py-1 rounded-md font-semibold text-[11px] border whitespace-nowrap ${prodi.akreditasiBadge}`}>
                      {prodi.akreditasi}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-center">
                    <div className="inline-flex items-center gap-2">
                      <div className="w-20 bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className="h-full rounded-full bg-[#045cb4]"
                          style={{ width: `${prodi.compliance}%` }}
                        ></div>
                      </div>
                      <span className="font-bold text-slate-800 text-xs tabular-nums">
                        {prodi.compliance}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-center whitespace-nowrap">
                    <span className="font-bold text-slate-800 bg-amber-50 text-amber-900 px-2 py-0.5 rounded border border-amber-200 text-xs">
                      ⭐ {prodi.edom}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-center font-medium text-slate-700 text-xs whitespace-nowrap">
                    {prodi.totalClasses} Kelas
                  </td>
                  <td className="py-3.5 px-3 text-center whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[11px]">
                      {prodi.rtlCount} RTL
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => setActiveTab('lectures')}
                      className="text-[#045cb4] hover:text-[#002b66] font-semibold text-xs inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <span>Buka Kelas</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Secondary Split: QA Schedule & API Connections (API hanya untuk Sistem FKI & Admin FKI) */}
      <div className={`grid grid-cols-1 ${canAccessApi ? 'lg:grid-cols-3' : 'lg:grid-cols-1'} gap-5`}>
        {/* Left Cols: QA Schedule & Milestones */}
        <div className={`${canAccessApi ? 'lg:col-span-2' : 'lg:col-span-1'} bg-white rounded-xl border border-slate-200/80 shadow-2xs p-5`}>
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 gap-2">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#045cb4]" />
              Agenda Siklus Penjaminan Mutu (PPEPP / AMI)
            </h2>
            <button
              onClick={() => setActiveTab('evaluations')}
              className="text-xs text-[#045cb4] hover:underline font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Semua Agenda</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3 whitespace-nowrap">Agenda Monev</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Sasaran Program</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Jadwal</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Penanggung Jawab</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {qaAgenda.map((ag, i) => (
                  <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-semibold text-slate-800 whitespace-nowrap">
                      {ag.title}
                    </td>
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-[#045cb4] font-medium text-[11px] border border-blue-100">
                        {ag.unit}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                      {ag.date}
                    </td>
                    <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                      {ag.pic}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${ag.statusClass}`}>
                        {ag.statusLabel}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Col: Status Integrasi API (Khusus level Sistem FKI & Admin FKI) */}
        {canAccessApi && (
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900">Integrasi API Kampus</h2>
                <button 
                  onClick={() => setActiveTab('integrations')}
                  className="text-xs text-[#045cb4] hover:underline font-semibold cursor-pointer whitespace-nowrap"
                >
                  Kelola API
                </button>
              </div>

              <div className="mt-3.5 space-y-2.5">
                {integrations.map((item) => (
                  <div key={item.id} className="p-3 rounded-lg border border-slate-200/80 bg-slate-50/60 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="font-semibold text-xs text-slate-800 truncate">
                        {item.system_name}
                      </div>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 whitespace-nowrap">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        Aktif
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono mt-1 truncate">
                      {item.endpoint_url}
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200/50 text-[11px]">
                      <span className="text-slate-500 whitespace-nowrap">
                        {item.total_records_synced} Data tersinkron
                      </span>
                      <button
                        onClick={() => handleQuickSync(item.id)}
                        disabled={syncingId === item.id}
                        className="text-[#045cb4] font-semibold hover:text-[#002b66] flex items-center gap-1 text-[11px] cursor-pointer whitespace-nowrap"
                      >
                        <RefreshCw className={`w-3 h-3 ${syncingId === item.id ? 'animate-spin text-[#f5890e]' : ''}`} />
                        {syncingId === item.id ? 'Sinkron...' : 'Sync'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100">
              <button
                onClick={() => setActiveTab('follow-ups')}
                className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold rounded-lg text-xs border border-slate-200 transition-colors text-center cursor-pointer whitespace-nowrap"
              >
                Buka Agenda Tindak Lanjut (RTL) →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
