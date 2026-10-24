import React, { useState } from 'react';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';
import logoFkiWhiteBanner from '../assets/logo/logo-fki-white-banner.png';
import logoUms from '../assets/logo/logo-ums.png';
import logoFki from '../assets/logo/logo-fki.png';
import { 
  LayoutDashboard, 
  BookOpen, 
  BarChart3, 
  FileCheck2, 
  FileText, 
  Network, 
  Users, 
  Calendar, 
  ShieldCheck, 
  ChevronDown, 
  ChevronRight,
  Plus,
  ExternalLink,
  Award,
  Sparkles,
  CheckCircle2,
  Home,
  LogOut,
  X
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, sidebarOpen, setSidebarOpen, onOpenAddPeriod }) {
  const { user, loginWithDemo, logout, activePeriod, periods, setActivePeriod } = useAuth();
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showPeriodDropdown, setShowPeriodDropdown] = useState(false);

  // Akses menu Integrasi Data API khusus untuk Admin IT & Sistem FKI saja
  const canAccessApi = user?.role === 'admin';

  const allNavItems = [
    {
      id: 'dashboard',
      label: 'Dashboard Monev',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'lectures',
      label: 'Perkuliahan & STAR',
      icon: BookOpen,
      badge: '45 Kelas',
      badgeColor: 'bg-emerald-400/20 text-emerald-300 border-emerald-400/30',
    },
    {
      id: 'evaluations',
      label: 'Pengolahan Data Mutu',
      icon: BarChart3,
      badge: '11 Indikator',
      badgeColor: 'bg-blue-400/20 text-blue-200 border-blue-400/30',
    },
    {
      id: 'follow-ups',
      label: 'Form Evaluasi & RTL',
      icon: FileCheck2,
      badge: '6 Agenda',
      badgeColor: 'bg-amber-400/20 text-amber-300 border-amber-400/30',
    },
    {
      id: 'reports',
      label: 'Laporan Monev Mutu',
      icon: FileText,
      badge: 'GPM FKI',
      badgeColor: 'bg-blue-400/20 text-blue-200 border-blue-400/30',
    },
    {
      id: 'integrations',
      label: 'Integrasi Data API',
      icon: Network,
      badge: 'Live',
      badgeColor: 'bg-emerald-400 text-slate-950 font-bold',
      systemOnly: true, // Khusus Sistem FKI & Admin FKI
    },
    {
      id: 'users',
      label: 'Manajemen Pengguna',
      icon: Users,
      badge: '6 Prodi',
      badgeColor: 'bg-blue-400/20 text-blue-200 border-blue-400/30',
    },
  ];

  const navItems = allNavItems.filter(item => !item.systemOnly || canAccessApi);

  return (
    <>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* Main Sidebar Shell (Inspired by Mindskills Layout, UMS Signature Styling) */}
      <aside className={`
        fixed top-0 bottom-0 left-0 z-50 w-72 bg-gradient-to-b from-[#001f4d] via-[#002b66] to-[#001f4d] text-white flex flex-col border-r border-[#045cb4]/30 shadow-2xl transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Top Header & Brand Identity (Sesuai Gambar 2: Logo Resmi Putih FKI UMS) */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex-1 cursor-pointer py-1" onClick={() => setActiveTab('dashboard')}>
            <img 
              src={logoFkiWhiteBanner} 
              alt="Fakultas Komunikasi dan Informatika UMS" 
              className="w-full h-auto max-h-12 object-contain filter drop-shadow-xs" 
            />
          </div>

          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-300 hover:text-white p-1 rounded-lg shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Academic Period Indicator Box (Segmented like reference card) */}
        <div className="px-3.5 pt-3 pb-1">
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs">
            <div className="flex items-center justify-between text-[10px] text-blue-200 font-medium mb-1">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#f5890e]" />
                Tahun Ajaran Aktif
              </span>
              <button 
                onClick={onOpenAddPeriod}
                className="text-amber-300 hover:text-white font-bold flex items-center gap-0.5 cursor-pointer text-[10px]"
                title="Buka atau tambah periode baru"
              >
                <Plus className="w-2.5 h-2.5" /> Periode
              </button>
            </div>
            <div className="font-bold text-xs text-white truncate">
              {activePeriod?.name || 'Semester Gasal 2026/2027'}
            </div>
            <div className="flex items-center justify-between mt-1 text-[10px]">
              <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Status: Aktif Berjalan
              </span>
              <span className="text-slate-400 font-mono text-[9px]">FKI UMS</span>
            </div>
          </div>
        </div>

        {/* Navigation Menu (Vertical list with high-contrast active pill like reference) */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1.5">
          <div className="px-2 pt-1 pb-1 text-[10px] font-bold text-blue-200/60 uppercase tracking-wider">
            Menu Utama
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#002b66] shadow-md font-bold scale-[1.01]'
                    : 'text-blue-100/90 hover:text-white hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#045cb4]' : 'text-blue-300'}`} />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border shrink-0 ${
                    isActive 
                      ? 'bg-blue-50 text-[#045cb4] border-blue-200' 
                      : item.badgeColor
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-3 px-2 text-[10px] font-bold text-blue-200/60 uppercase tracking-wider">
            Tautan Cepat
          </div>

          <a 
            href="https://fki.ums.ac.id" 
            target="_blank" 
            rel="noreferrer"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-blue-200/80 hover:text-white hover:bg-white/5 transition-colors"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
              <span>Portal fki.ums.ac.id</span>
            </span>
            <ChevronRight className="w-3 h-3 text-slate-400" />
          </a>
          <button
            onClick={logout}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-amber-200/90 hover:text-white hover:bg-white/10 transition-colors cursor-pointer mt-1"
          >
            <span className="flex items-center gap-2">
              <Home className="w-3.5 h-3.5 text-amber-400" />
              <span>Portal Beranda Utama</span>
            </span>
            <ChevronRight className="w-3 h-3 text-slate-400" />
          </button>
        </div>

        {/* User Profile Card at Bottom of Sidebar (Inspired by Mindskills Teacher Cabinet) */}
        <div className="p-3 border-t border-white/10 bg-[#00173a]/70 relative">
          <button
            onClick={() => setShowRoleDropdown(!showRoleDropdown)}
            className="w-full flex items-center justify-between p-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 transition-all text-left cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#f5890e] to-amber-300 text-slate-950 flex items-center justify-center font-black text-xs shadow-sm shrink-0">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="min-w-0">
                <div className="font-bold text-xs text-white truncate">{user?.name || 'Pejabat FKI'}</div>
                <div className="text-[10px] text-amber-300 flex items-center gap-1 truncate">
                  <ShieldCheck className="w-3 h-3 text-[#f5890e] shrink-0" />
                  <span>{user?.unit}</span>
                </div>
              </div>
            </div>
            <ChevronDown className={`w-4 h-4 text-slate-300 shrink-0 transition-transform ${showRoleDropdown ? 'rotate-180' : ''}`} />
          </button>

          {/* Role Switcher Popup (Scrollable 10 authentic accounts) */}
          {showRoleDropdown && (
            <div className="absolute bottom-16 left-3 right-3 bg-white text-slate-800 rounded-xl shadow-2xl border border-slate-200 p-2 z-50 flex flex-col max-h-[75vh] overflow-hidden animate-in fade-in">
              <div className="px-3 py-2 border-b border-slate-100 bg-slate-50 shrink-0">
                <div className="text-xs font-bold text-[#002b66]">Beralih Peran (Role Switcher)</div>
                <p className="text-[10px] text-slate-500">Pilih akun pimpinan FKI untuk uji hak akses</p>
              </div>

              <div className="p-1 overflow-y-auto space-y-1">
                {DEMO_ACCOUNTS.map((acc, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      loginWithDemo(acc);
                      setShowRoleDropdown(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer gap-2 ${
                      user?.email === acc.email ? 'bg-amber-50 border border-amber-300 font-semibold' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-slate-800 truncate text-[11px]">{acc.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">{acc.email}</div>
                    </div>
                    <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full border shrink-0 ${acc.badge}`}>
                      {acc.label}
                    </span>
                  </button>
                ))}
              </div>

              <div className="p-2 border-t border-slate-100 bg-slate-50 shrink-0">
                <button
                  onClick={() => {
                    setShowRoleDropdown(false);
                    logout();
                  }}
                  className="w-full py-1.5 px-3 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar ke Portal Beranda</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
