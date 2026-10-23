import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Network, 
  BarChart3, 
  BookOpen,
  FileCheck2, 
  FileText,
  CalendarDays
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NavigationTabs({ activeTab, setActiveTab }) {
  const { user } = useAuth();

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard Monev',
      icon: LayoutDashboard,
      desc: 'Ringkasan Capaian & Metrik',
    },
    {
      id: 'users',
      label: 'Manajemen Pengguna',
      icon: Users,
      desc: 'Role FKI & 6 Program Studi',
    },
    {
      id: 'integrations',
      label: 'Integrasi Data API',
      icon: Network,
      desc: 'Koneksi STAR UMS & EDOM',
    },
    {
      id: 'lectures',
      label: 'Perkuliahan & EDOM',
      icon: BookOpen,
      desc: 'Data STAR UMS & Kuesioner',
    },
    {
      id: 'evaluations',
      label: 'Pengolahan Data',
      icon: BarChart3,
      desc: 'Rekap Indikator Standar Mutu',
    },
    {
      id: 'follow-ups',
      label: 'Form Evaluasi & RTL',
      icon: FileCheck2,
      desc: 'Rencana Tindak Lanjut & Validasi',
    },
    {
      id: 'reports',
      label: 'Laporan Monev Mutu',
      icon: FileText,
      desc: 'Dokumen Cetak PDF/Excel',
    },
  ];

  return (
    <div className="bg-white border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#045cb4] text-white shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-[#002b66] hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#f5890e]' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
