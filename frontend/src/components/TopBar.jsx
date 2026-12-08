import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Menu, 
  Calendar, 
  ChevronDown, 
  Plus, 
  Building2, 
  ShieldCheck, 
  CheckCircle2, 
  Bell, 
  Sparkles,
  ExternalLink,
  Layers,
  Award,
  Home,
  LogOut,
  KeyRound,
  UserCheck
} from 'lucide-react';

export default function TopBar({ activeTab, setActiveTab, setSidebarOpen, onOpenAddPeriod, onOpenPasswordModal }) {
  const { user, setUser, logout, activePeriod, periods, setActivePeriod } = useAuth();
  const [showPeriodMenu, setShowPeriodMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const getPageInfo = () => {
    switch (activeTab) {
      case 'dashboard':
        return {
          title: 'Dashboard Capaian Mutu FKI',
          subtitle: 'Pemantauan Standar Pendidikan, EDOM & 6 Program Studi',
        };
      case 'lectures':
        return {
          title: 'Data Perkuliahan & Evaluasi Dosen (STAR UMS)',
          subtitle: 'Rekapitulasi 45 Kelas Perkuliahan, 16 Sesi RPS & Kuesioner Mahasiswa',
        };
      case 'evaluations':
        return {
          title: 'Pengolahan Data & Indikator Mutu',
          subtitle: 'Hasil Monev Pembelajaran, EDOM Dosen, Publikasi & Lab',
        };
      case 'follow-ups':
        return {
          title: 'Formulir Evaluasi & Rencana Tindak Lanjut (RTL)',
          subtitle: 'Bukti Kemajuan 70%/100%, Rubrik Penilaian Auditor GPM & Pengesahan',
        };
      case 'outputs':
        return {
          title: 'Validasi Luaran Dosen & Portofolio Akreditasi',
          subtitle: 'Pelacakan Jurnal SINTA, Prosiding, Buku ber-ISBN & Sertifikat HaKI',
        };
      case 'reports':
        return {
          title: 'Laporan Monev Mutu Pembelajaran FKI',
          subtitle: 'Dokumen Resmi Hasil Evaluasi Pembelajaran, Pengesahan Dekan & Cetak PDF/Excel',
        };
      case 'ai-generator':
        return {
          title: 'Penyusunan Laporan Mutu Otomatis',
          subtitle: 'Impor Berkas Laporan Universitas (SIMKINTT), Susun Draf Analisis & Ekspor Word (.docx) Resmi FKI UMS',
        };
      case 'integrations':
        return {
          title: 'Integrasi Data API Kampus',
          subtitle: 'Koneksi Endpoint STAR UMS, EDOM & Sinkronisasi Dosen Website',
        };
      case 'users':
        return {
          title: 'Manajemen Pengguna & Peran Pimpinan',
          subtitle: 'Struktur Akun Dekanat, 6 Kaprodi FKI, Auditor Mutu & Dosen Pengampu',
        };
      default:
        return {
          title: 'Sistem MONEV Mutu FKI',
          subtitle: 'Penjaminan Mutu & Audit Mutu Internal',
        };
    }
  };

  const pageInfo = getPageInfo();

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30">
      {/* Unified Executive Header */}
      <div className="px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* Left: Hamburger Button (mobile) + Page Title & Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5 text-[#002b66]" />
          </button>

          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight truncate">
              {pageInfo.title}
            </h1>
            <p className="text-xs text-slate-500 truncate hidden sm:block">
              {pageInfo.subtitle}
            </p>
          </div>
        </div>

        {/* Right: Period Switcher & User Profile Pill */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Academic Period Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowPeriodMenu(!showPeriodMenu);
                setShowUserMenu(false);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-[#045cb4]" />
              <span className="hidden md:inline text-slate-500">Periode:</span>
              <span className="font-bold text-[#002b66] max-w-[130px] truncate">{activePeriod?.name || 'Periode Aktif'}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showPeriodMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 z-50 flex flex-col max-h-[75vh] overflow-hidden animate-in fade-in">
                <div className="px-3.5 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center justify-between border-b border-slate-100 bg-slate-50 shrink-0">
                  <span>Pilih Periode Semester</span>
                  <button
                    onClick={() => {
                      onOpenAddPeriod();
                      setShowPeriodMenu(false);
                    }}
                    className="text-[#045cb4] hover:underline flex items-center gap-1 normal-case font-bold cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Tambah
                  </button>
                </div>
                <div className="py-1 overflow-y-auto">
                  {periods.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setActivePeriod(p);
                        setShowPeriodMenu(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between hover:bg-blue-50 transition-colors cursor-pointer ${
                        activePeriod?.id === p.id ? 'bg-blue-50 font-bold text-[#045cb4]' : 'text-slate-700'
                      }`}
                    >
                      <div>
                        <div>{p.name}</div>
                        <span className="text-[10px] text-slate-400">{p.code}</span>
                      </div>
                      {p.status === 'aktif' && (
                        <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-medium">
                          Aktif
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Tombol Portal Beranda */}
          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            title="Kembali ke Halaman Beranda Portal FKI UMS"
          >
            <Home className="w-3.5 h-3.5 text-[#045cb4]" />
            <span className="hidden sm:inline">Portal Beranda</span>
          </button>

          {/* User Badge: Hanya Menampilkan Profil Pribadi Dosen yang Login */}
          <div className="relative">
            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowPeriodMenu(false);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50/70 to-amber-50/70 hover:border-blue-400 transition-all text-xs cursor-pointer shadow-2xs"
            >
              <div className="w-6 h-6 rounded-full bg-[#045cb4] text-white flex items-center justify-center font-black text-[11px] shadow-2xs shrink-0">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="text-left hidden md:block max-w-[140px]">
                <div className="font-bold text-slate-800 truncate text-xs">{user?.name}</div>
                <div className="text-[10px] text-[#045cb4] font-medium truncate flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-[#f5890e] shrink-0" />
                  <span>{user?.unit}</span>
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {/* Profil Pengguna Pribadi (Tanpa Beralih Peran) */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden animate-in fade-in">
                <div className="p-4 bg-gradient-to-r from-[#001738] to-[#002b66] text-white">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#f5890e] to-amber-300 text-slate-950 flex items-center justify-center font-black text-sm shadow-sm shrink-0">
                      {user?.name?.charAt(0) || 'U'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-xs truncate">{user?.name}</div>
                      <div className="text-[10px] text-sky-200 truncate">{user?.email}</div>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between py-1 border-b border-slate-100 text-[11px]">
                    <span className="text-slate-500">Unit / Prodi:</span>
                    <span className="font-semibold text-slate-800 truncate max-w-[150px]">{user?.unit}</span>
                  </div>
                  {user?.nip_nidn && (
                    <div className="flex items-center justify-between py-1 border-b border-slate-100 text-[11px]">
                      <span className="text-slate-500">NIDN / NIP:</span>
                      <span className="font-mono text-slate-700">{user?.nip_nidn}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between py-1 text-[11px]">
                    <span className="text-slate-500">Status Akun:</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      Aktif Terverifikasi
                    </span>
                  </div>
                </div>

                <div className="p-2 border-t border-slate-100 bg-slate-50 flex flex-col gap-1.5">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      if (onOpenPasswordModal) {
                        onOpenPasswordModal();
                      } else {
                        setUser({ ...user, must_change_password: true });
                      }
                    }}
                    className="w-full py-2 px-3 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#045cb4]" />
                    <span>Ganti Kata Sandi</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      logout();
                    }}
                    className="w-full py-2 px-3 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar (Logout)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
