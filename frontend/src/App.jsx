import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import DashboardPage from './pages/DashboardPage';
import UserManagementPage from './pages/UserManagementPage';
import ApiIntegrationPage from './pages/ApiIntegrationPage';
import EvaluationDataPage from './pages/EvaluationDataPage';
import FollowUpActionPage from './pages/FollowUpActionPage';
import LecturerOutputsPage from './pages/LecturerOutputsPage';
import ReportVersionsPage from './pages/ReportVersionsPage';
import AiReportGeneratorPage from './pages/AiReportGeneratorPage';
import ClassLecturesPage from './pages/ClassLecturesPage';
import LandingPage from './pages/LandingPage';
import ChangePasswordModal from './components/ChangePasswordModal';
import logoUms from './assets/logo/logo-ums.png';
import logoFki from './assets/logo/logo-fki.png';
import logoFkiWhiteBanner from './assets/logo/logo-fki-white-banner.png';
import { periodService } from './services/api';
import { Building2, Globe, Heart, Shield, Award, X, AlertTriangle, KeyRound } from 'lucide-react';

function MainLayout({ onOpenPasswordModal }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedEvalForRtl, setSelectedEvalForRtl] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAddPeriodOpen, setIsAddPeriodOpen] = useState(false);

  const { activePeriod, setActivePeriod, periods, setPeriods, user } = useAuth();
  // Akses halaman Integrasi API & Manajemen Pengguna khusus Admin IT & Sistem FKI saja
  const canAccessAdmin = user?.role === 'admin';

  useEffect(() => {
    if ((activeTab === 'integrations' || activeTab === 'users') && !canAccessAdmin) {
      setActiveTab('dashboard');
    }
  }, [user, canAccessAdmin, activeTab]);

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
      }
    } catch (err) {
      alert('Gagal menambahkan periode akademik baru.');
    }
  };

  const renderActivePage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardPage setActiveTab={setActiveTab} />;
      case 'users':
        if (!canAccessAdmin) return <DashboardPage setActiveTab={setActiveTab} />;
        return <UserManagementPage />;
      case 'integrations':
        if (!canAccessAdmin) return <DashboardPage setActiveTab={setActiveTab} />;
        return <ApiIntegrationPage setActiveTab={setActiveTab} />;
      case 'lectures':
        return <ClassLecturesPage />;
      case 'evaluations':
        return (
          <EvaluationDataPage 
            setActiveTab={setActiveTab} 
            setSelectedEvalForRtl={setSelectedEvalForRtl} 
          />
        );
      case 'follow-ups':
        return (
          <FollowUpActionPage 
            selectedEvalForRtl={selectedEvalForRtl} 
          />
        );
      case 'outputs':
        return <LecturerOutputsPage />;
      case 'reports':
        return <ReportVersionsPage />;
      case 'ai-generator':
        return <AiReportGeneratorPage />;
      default:
        return <DashboardPage setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans antialiased selection:bg-blue-100 selection:text-[#002b66]">
      {/* Sidebar Navigation Shell (Inspired by Mindskills Teacher Cabinet) */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        sidebarOpen={sidebarOpen} 
        setSidebarOpen={setSidebarOpen} 
        onOpenAddPeriod={() => setIsAddPeriodOpen(true)}
      />

      {/* Main Content Area (Offset for permanent sidebar on lg screens) */}
      <div className="lg:pl-72 flex flex-col min-h-screen">
        {/* Top Bar with Breadcrumbs, Actions & Profile */}
        <TopBar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          setSidebarOpen={setSidebarOpen} 
          onOpenAddPeriod={() => setIsAddPeriodOpen(true)}
          onOpenPasswordModal={onOpenPasswordModal}
        />

        {/* Dynamic Page Content */}
        <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-7">
          {user?.must_change_password && (
            <div
              id="default-password-warning"
              className="mb-5 p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50/80 to-amber-50 border border-amber-300 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="text-xs leading-relaxed">
                  <div className="font-extrabold text-amber-950">
                    Peringatan Keamanan Akun: Kata Sandi Masih Menggunakan Default (<code className="bg-white px-1.5 py-0.5 rounded border border-amber-200 font-mono text-amber-900">1234578</code>)
                  </div>
                  <p className="text-amber-800 mt-0.5">
                    Anda tetap dapat menggunakan dashboard sementara, namun demi keamanan akun dosen disarankan segera mengganti ke kata sandi pribadi Anda.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenPasswordModal}
                className="px-4 py-2.5 rounded-xl bg-[#002b66] hover:bg-[#045cb4] text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-amber-300" />
                <span>Ganti Kata Sandi Sekarang</span>
              </button>
            </div>
          )}
          {renderActivePage()}
        </main>

        {/* Official Footer with UMS Branding */}
        <footer className="bg-[#002b66] text-white border-t-4 border-[#f5890e] mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-xs">
              {/* Col 1: Identity */}
              <div className="md:col-span-2 space-y-3">
                <div className="flex items-center gap-3">
                  <img src={logoFkiWhiteBanner} alt="Fakultas Komunikasi dan Informatika UMS" className="h-10 w-auto object-contain filter drop-shadow-xs" />
                </div>
                <p className="text-slate-300 text-xs leading-relaxed max-w-md pt-1">
                  Sistem Monitoring & Evaluasi Penjaminan Mutu Terpadu. Menghubungkan capaian standar pembelajaran, kuesioner EDOM mahasiswa, audit internal (AMI), serta rencana tindak lanjut 6 program studi secara terintegrasi.
                </p>
              </div>

              {/* Col 2: Program Studi */}
              <div className="space-y-1.5">
                <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px]">
                  6 Program Studi Resmi FKI
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-slate-300 text-xs">
                  <li>• S1 Teknik Informatika</li>
                  <li>• S1 Ilmu Komunikasi</li>
                  <li>• S1 Sistem Informasi</li>
                  <li>• S1 Kecerdasan Buatan (AI)</li>
                  <li>• S2 Magister Informatika</li>
                  <li>• S3 Doktor Informatika</li>
                </ul>
              </div>

              {/* Col 3: Kontak & Alamat */}
              <div className="space-y-1.5">
                <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px]">
                  Kontak & Tautan Resmi
                </h4>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  Gedung FKI, Kampus II UMS<br />
                  Jl. A. Yani, Pabelan, Kartasura, Sukoharjo 57162<br />
                  Telp: (0271) 717417 ext. 2307
                </p>
                <div className="pt-1">
                  <a 
                    href="https://fki.ums.ac.id" 
                    target="_blank" 
                    rel="noreferrer" 
                    className="inline-flex items-center gap-1 text-amber-300 hover:text-white transition-colors text-xs font-semibold"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Kunjungi Portal Resmi fki.ums.ac.id</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-blue-900/60 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-300 gap-2">
              <div>
                © {new Date().getFullYear()} Fakultas Komunikasi dan Informatika - Universitas Muhammadiyah Surakarta.
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <span className="text-amber-300 font-medium">Gugus Jaminan Mutu (GJM) FKI</span>
                <span>•</span>
                <span className="text-blue-200 font-medium">Siklus PPEPP & Audit Mutu Internal</span>
              </div>
            </div>
          </div>
        </footer>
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
                <label className="block text-slate-700 font-semibold mb-1">Kode Periode</label>
                <input
                  type="text"
                  required
                  value={newPeriodForm.code}
                  onChange={(e) => setNewPeriodForm({ ...newPeriodForm, code: e.target.value })}
                  placeholder="2026/2027-GASAL"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-mono uppercase focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nama Semester</label>
                <input
                  type="text"
                  required
                  value={newPeriodForm.name}
                  onChange={(e) => setNewPeriodForm({ ...newPeriodForm, name: e.target.value })}
                  placeholder="Semester Gasal 2026/2027"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Tahun Akademik</label>
                  <input
                    type="text"
                    required
                    value={newPeriodForm.academic_year}
                    onChange={(e) => setNewPeriodForm({ ...newPeriodForm, academic_year: e.target.value })}
                    placeholder="2026/2027"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Semester</label>
                  <select
                    value={newPeriodForm.semester}
                    onChange={(e) => setNewPeriodForm({ ...newPeriodForm, semester: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
                  >
                    <option value="Gasal">Gasal (Ganjil)</option>
                    <option value="Genap">Genap</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Catatan Keterangan</label>
                <textarea
                  rows="2"
                  value={newPeriodForm.description}
                  onChange={(e) => setNewPeriodForm({ ...newPeriodForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                ></textarea>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsAddPeriodOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg shadow-xs transition-colors"
                >
                  Simpan & Jadikan Aktif
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function AppContent() {
  const { user } = useAuth();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  useEffect(() => {
    if (user?.must_change_password) {
      setIsPasswordModalOpen(true);
    } else {
      setIsPasswordModalOpen(false);
    }
  }, [user?.id, user?.must_change_password]);

  if (!user) {
    return <LandingPage />;
  }

  return (
    <>
      <MainLayout onOpenPasswordModal={() => setIsPasswordModalOpen(true)} />
      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
