import React, { useState } from 'react';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';
import { periodService } from '../services/api';
import logoUms from '../assets/logo/logo-ums.png';
import logoFki from '../assets/logo/logo-fki.png';
import { 
  Building2, 
  Calendar, 
  ChevronDown, 
  UserCircle, 
  LogOut, 
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Plus,
  X,
  Award
} from 'lucide-react';

export default function Header({ activeTab, setActiveTab }) {
  const { user, loginWithDemo, activePeriod, periods, setActivePeriod, setPeriods } = useAuth();
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showPeriodDropdown, setShowPeriodDropdown] = useState(false);

  // Modal Tambah Periode
  const [isAddPeriodOpen, setIsAddPeriodOpen] = useState(false);
  const [newPeriodForm, setNewPeriodForm] = useState({
    code: '2026/2027-GASAL',
    name: 'Semester Gasal 2026/2027',
    academic_year: '2026/2027',
    semester: 'Gasal',
    status: 'aktif',
    description: 'Periode perkuliahan & monev mutu berjalan',
  });

  const handleCreatePeriod = async (e) => {
    e.preventDefault();
    try {
      const res = await periodService.create(newPeriodForm);
      if (res.success) {
        const updated = await periodService.getAll();
        if (updated.success) {
          setPeriods(updated.data);
          setActivePeriod(res.data);
        }
        setIsAddPeriodOpen(false);
        setShowPeriodDropdown(false);
      }
    } catch (err) {
      alert('Gagal menambahkan periode akademik baru.');
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      {/* Top Identity Bar with UMS Signature Gradient */}
      <div className="bg-[#002b66] text-white text-xs px-4 py-1.5 flex justify-between items-center border-b-2 border-[#f5890e]">
        <div className="flex items-center space-x-3">
          <span className="font-semibold tracking-wide flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#f5890e] animate-pulse"></span>
            PORTAL PENJAMINAN MUTU & MONEV
          </span>
          <span className="text-slate-300 hidden md:inline">|</span>
          <span className="text-slate-200 hidden md:inline">Fakultas Komunikasi dan Informatika</span>
          <span className="text-amber-400 font-medium hidden lg:inline">• Universitas Muhammadiyah Surakarta</span>
        </div>

        <div className="flex items-center space-x-4">
          <a 
            href="https://fki.ums.ac.id" 
            target="_blank" 
            rel="noreferrer" 
            className="text-slate-200 hover:text-amber-400 transition-colors flex items-center gap-1"
          >
            <Building2 className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs hidden sm:inline">fki.ums.ac.id</span>
          </a>
          <span className="text-slate-400">|</span>
          <div className="text-slate-200 text-xs">
            TA: <strong className="text-amber-300">{activePeriod?.name || 'Semester Gasal 2026/2027'}</strong>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          {/* Logo & Brand */}
          <div 
            className="flex items-center space-x-3.5 cursor-pointer group select-none" 
            onClick={() => setActiveTab('dashboard')}
            title="Kembali ke Dashboard Utama MONEV FKI"
          >
            <div className="flex items-center gap-2.5 bg-slate-50/80 p-1.5 rounded-xl border border-slate-200/80 shadow-2xs group-hover:border-blue-300 transition-all">
              <img 
                src={logoUms} 
                alt="Logo Universitas Muhammadiyah Surakarta" 
                className="h-10 w-auto object-contain transition-transform group-hover:scale-105" 
              />
              <div className="h-8 w-[1.5px] bg-slate-200"></div>
              <img 
                src={logoFki} 
                alt="Logo Resmi Fakultas Komunikasi dan Informatika" 
                className="h-9 w-auto object-contain transition-transform group-hover:scale-105" 
              />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-extrabold text-[#002b66] tracking-tight group-hover:text-[#045cb4] transition-colors">
                  Sistem MONEV Mutu FKI
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-50 text-amber-900 px-2 py-0.5 rounded-full border border-amber-200/90 shadow-2xs">
                  <Award className="w-3 h-3 text-[#f5890e]" />
                  AMI & Penjaminan Mutu
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Fakultas Komunikasi dan Informatika • Universitas Muhammadiyah Surakarta
              </p>
            </div>
          </div>

          {/* Right Controls: Period Picker & Role Switcher */}
          <div className="flex items-center space-x-3">
            {/* Period Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowPeriodDropdown(!showPeriodDropdown);
                  setShowRoleDropdown(false);
                }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-[#045cb4]" />
                <span className="hidden sm:inline text-slate-500">Periode:</span>
                <span className="font-semibold text-[#002b66]">{activePeriod?.name || 'Pilih Periode'}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {showPeriodDropdown && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 z-50 flex flex-col max-h-[75vh] overflow-hidden animate-in fade-in">
                  <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between border-b border-slate-100 bg-slate-50/80 shrink-0">
                    <span>Pilih Periode Evaluasi</span>
                    <button
                      onClick={() => setIsAddPeriodOpen(true)}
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
                          setShowPeriodDropdown(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-blue-50 transition-colors cursor-pointer ${
                          activePeriod?.id === p.id ? 'bg-blue-50 font-bold text-[#045cb4]' : 'text-slate-700'
                        }`}
                      >
                        <div>
                          <div>{p.name}</div>
                          <span className="text-[10px] text-slate-400">{p.code}</span>
                        </div>
                        {p.status === 'aktif' && (
                          <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-medium">
                            Aktif Saat Ini
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Switch Role / Current User Button */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowRoleDropdown(!showRoleDropdown);
                  setShowPeriodDropdown(false);
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-gradient-to-r from-blue-50/50 to-amber-50/50 hover:bg-blue-50 transition-all text-xs cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-[#045cb4] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div className="text-left hidden md:block">
                  <div className="font-semibold text-slate-800 line-clamp-1">{user?.name || 'Tamu'}</div>
                  <div className="text-[10px] text-[#045cb4] font-medium flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-[#f5890e]" />
                    {user?.unit} ({user?.role})
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Demo Role Switcher Modal / Dropdown */}
              {showRoleDropdown && (
                <div className="absolute right-0 mt-2 w-80 sm:w-88 bg-white rounded-xl shadow-2xl border border-slate-200 z-50 flex flex-col max-h-[75vh] overflow-hidden animate-in fade-in">
                  <div className="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50/80 shrink-0">
                    <div className="text-xs font-bold text-[#002b66]">Beralih Peran (Role Switcher)</div>
                    <p className="text-[11px] text-slate-500">Pilih akun pejabat FKI untuk simulasi hak akses</p>
                  </div>
                  <div className="p-1.5 overflow-y-auto space-y-1">
                    {DEMO_ACCOUNTS.map((acc, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          loginWithDemo(acc);
                          setShowRoleDropdown(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer gap-2 ${
                          user?.email === acc.email ? 'bg-amber-50/80 border border-amber-300 shadow-2xs font-semibold' : ''
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-slate-800 truncate">{acc.name}</div>
                          <div className="text-[10px] text-slate-500 truncate">{acc.email}</div>
                        </div>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 text-right ${acc.badge}`}>
                          {acc.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Tambah Periode Akademik Baru */}
      {isAddPeriodOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-[#002b66] text-white p-4 flex items-center justify-between border-b-2 border-amber-400">
              <div className="font-bold text-sm">Tambah / Buka Periode Akademik Baru</div>
              <button onClick={() => setIsAddPeriodOpen(false)} className="text-slate-300 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePeriod} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Tahun Akademik</label>
                <input
                  type="text"
                  required
                  value={newPeriodForm.academic_year}
                  onChange={(e) => {
                    const yr = e.target.value;
                    setNewPeriodForm({
                      ...newPeriodForm,
                      academic_year: yr,
                      code: `${yr}-${newPeriodForm.semester.toUpperCase()}`,
                      name: `Semester ${newPeriodForm.semester} ${yr}`,
                    });
                  }}
                  placeholder="Contoh: 2026/2027 atau 2027/2028"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Semester</label>
                  <select
                    value={newPeriodForm.semester}
                    onChange={(e) => {
                      const sem = e.target.value;
                      setNewPeriodForm({
                        ...newPeriodForm,
                        semester: sem,
                        code: `${newPeriodForm.academic_year}-${sem.toUpperCase()}`,
                        name: `Semester ${sem} ${newPeriodForm.academic_year}`,
                      });
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white font-medium"
                  >
                    <option value="Gasal">Gasal (Ganjil)</option>
                    <option value="Genap">Genap</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Status Periode</label>
                  <select
                    value={newPeriodForm.status}
                    onChange={(e) => setNewPeriodForm({ ...newPeriodForm, status: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white font-medium"
                  >
                    <option value="aktif">Jadikan Aktif Berjalan</option>
                    <option value="selesai">Selesai</option>
                    <option value="arsip">Arsip</option>
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-slate-600 text-[11px]">
                Kode: <strong>{newPeriodForm.code}</strong><br />
                Label: <strong>{newPeriodForm.name}</strong>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsAddPeriodOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg shadow-xs transition-colors"
                >
                  Simpan Periode Baru
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
