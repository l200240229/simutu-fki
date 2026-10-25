import React, { useState, useEffect } from 'react';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';
import logoUms from '../assets/logo/logo-ums.png';
import logoFki from '../assets/logo/logo-fki.png';
import logoFkiWhiteBanner from '../assets/logo/logo-fki-white-banner.png';
import gedungFki from '../assets/gedung-fki.png';
import heroStudent3d from '../assets/hero-student-3d.jpg';
import ctaLaptopMockup from '../assets/cta-laptop-mockup.jpg';
import dekanEndahSudarmilah from '../assets/dekan-endah-sudarmilah.webp';
import logoProdiInformatika from '../assets/logo/prodi/logo-informatika.png';
import logoProdiIlkom from '../assets/logo/prodi/logo-ilkom.png';
import logoProdiSI from '../assets/logo/prodi/logo-si.png';
import logoProdiMkom from '../assets/logo/prodi/logo-mkom.png';
import { 
  Code2, 
  Smartphone, 
  Layers, 
  Cpu, 
  Settings2, 
  GraduationCap, 
  Phone, 
  Mail, 
  MapPin, 
  Globe, 
  ArrowRight, 
  ChevronRight, 
  Sparkles, 
  CheckCircle2, 
  Award, 
  BookOpen, 
  Users, 
  BarChart3, 
  ShieldCheck, 
  FileCheck2, 
  LogIn, 
  X, 
  ExternalLink, 
  School, 
  Calendar,
  Rocket,
  Check,
  Star,
  BookMarked,
  Info,
  Activity,
  TrendingUp,
  CheckCircle,
  FileText,
  Target,
  Landmark,
  ArrowLeft,
  Clock
} from 'lucide-react';

// Daftar halaman publik (multi-halaman berbasis hash agar aman di semua hosting)
const PUBLIC_PAGES = [
  { key: 'beranda', label: 'Beranda', hash: '' },
  { key: 'prodi', label: '6 Program Studi', hash: '#/program-studi' },
  { key: 'ppepp', label: 'Siklus PPEPP', hash: '#/siklus-ppepp' },
  { key: 'standar', label: 'Standar Mutu', hash: '#/standar-mutu' },
  { key: 'dekanat', label: 'Komitmen Dekanat', hash: '#/komitmen-dekanat' },
];

// Kompatibilitas tautan lama (#prodi, #spmi, dst.)
const LEGACY_HASHES = {
  '#prodi': 'prodi',
  '#spmi': 'ppepp',
  '#indikator': 'standar',
  '#tentang': 'dekanat',
};

// Judul banner untuk setiap halaman selain Beranda
const PAGE_HEADERS = {
  prodi: {
    eyebrow: 'Direktori Program Studi',
    title: '6 Program Studi FKI UMS',
    desc: 'Profil mutu akademik setiap program studi: status akreditasi, pimpinan prodi, sumber daya dosen, kelas perkuliahan, dan fokus keilmuan.',
  },
  ppepp: {
    eyebrow: 'Sistem Penjaminan Mutu Internal (SPMI)',
    title: 'Struktur Penjaminan Mutu & Siklus PPEPP',
    desc: 'Penyelenggaraan sistem penjaminan mutu internal berjenjang dari universitas hingga program studi sesuai pedoman baku UMS.',
  },
  standar: {
    eyebrow: 'Standar Sasaran Mutu PBM',
    title: 'Standar Mutu Proses Belajar Mengajar',
    desc: 'Lima indikator sasaran mutu yang menjadi tolok ukur evaluasi perkuliahan di seluruh program studi FKI UMS.',
  },
  dekanat: {
    eyebrow: 'Kepemimpinan & Integritas Akademik',
    title: 'Komitmen Dekanat FKI UMS',
    desc: 'Fakultas Komunikasi dan Informatika terus menjaga kepercayaan publik melalui penyelenggaraan perkuliahan yang terpantau secara transparan dan akuntabel.',
  },
};

const getPageFromHash = () => {
  const hash = window.location.hash;
  if (!hash) return 'beranda';
  const found = PUBLIC_PAGES.find((p) => p.hash && p.hash === hash);
  if (found) return found.key;
  return LEGACY_HASHES[hash] || 'beranda';
};

export default function LandingPage() {
  const { loginWithDemo } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('quick'); // 'quick' | 'form'
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedProdi, setSelectedProdi] = useState(null);
  const [activePage, setActivePage] = useState(getPageFromHash); // 'beranda' | 'prodi' | 'ppepp' | 'standar' | 'dekanat'
  const [prodiFilter, setProdiFilter] = useState('semua'); // 'semua' | 'sarjana' | 'pascasarjana'

  // Navigasi antar halaman publik
  const navigateTo = (pageKey) => {
    const page = PUBLIC_PAGES.find((p) => p.key === pageKey) || PUBLIC_PAGES[0];
    const url = page.hash || (window.location.pathname || '/');
    if (window.location.hash !== page.hash) {
      window.history.pushState(null, '', url);
    }
    setActivePage(page.key);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  // Sinkronkan halaman dengan tombol Back/Forward browser & normalisasi hash lama
  useEffect(() => {
    const initial = getPageFromHash();
    const page = PUBLIC_PAGES.find((p) => p.key === initial);
    if (window.location.hash && page && window.location.hash !== page.hash) {
      window.history.replaceState(null, '', page.hash || (window.location.pathname || '/'));
    }

    const handleNav = () => {
      setActivePage(getPageFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', handleNav);
    window.addEventListener('hashchange', handleNav);
    return () => {
      window.removeEventListener('popstate', handleNav);
      window.removeEventListener('hashchange', handleNav);
    };
  }, []);

  // Kunci scroll halaman belakang saat modal sedang terbuka agar background tidak ikut bergerak
  useEffect(() => {
    if (selectedProdi || isLoginModalOpen) {
      const originalBodyOverflow = document.body.style.overflow;
      const originalHtmlOverflow = document.documentElement.style.overflow;
      
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';

      return () => {
        document.body.style.overflow = originalBodyOverflow;
        document.documentElement.style.overflow = originalHtmlOverflow;
      };
    }
  }, [selectedProdi, isLoginModalOpen]);

  // 6 Program Studi FKI UMS (Layout 2 baris x 3 kolom seperti referensi)
  const prodiList = [
    {
      code: 'TI',
      name: 'S1 Teknik Informatika',
      jenjang: 'Sarjana (S1)',
      akreditasi: 'Unggul (LAM-INFOKOM)',
      badgeColor: 'bg-sky-50 text-sky-700 border-sky-200',
      iconBg: 'bg-[#0284c7]',
      icon: Code2,
      logo: logoProdiInformatika, // Logo resmi Prodi Teknik Informatika UMS
      kaprodi: 'Dedi Gunawan, S.T., M.Sc., Ph.D.',
      nidn: '0614058201',
      emailKaprodi: 'dedi.gunawan@ums.ac.id',
      desc: 'Pendidikan komputasi bereputasi internasional dengan keunggulan rekayasa perangkat lunak, sistem cerdas, dan keamanan siber.',
      capaianMutu: '94.2%',
      capaianValue: 94.2,
      edomScore: '3.86 / 4.00',
      totalDosen: '28 Dosen NIDN',
      totalKelas: '22 Kelas PBM',
      fokus: ['Software Engineering', 'Artificial Intelligence', 'Cybersecurity', 'Cloud Computing']
    },
    {
      code: 'IK',
      name: 'S1 Ilmu Komunikasi',
      jenjang: 'Sarjana (S1)',
      akreditasi: 'Unggul (BAN-PT)',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      iconBg: 'bg-emerald-500',
      icon: Smartphone,
      logo: logoProdiIlkom, // Logo resmi Prodi Ilmu Komunikasi UMS (Transparent BG)
      kaprodi: 'Sidiq Setyawan, S.I.Kom., M.I.Kom.',
      nidn: '0628048402',
      emailKaprodi: 'sidiq.setyawan@ums.ac.id',
      desc: 'Mencetak komunikator profesional berdaya saing global di bidang public relations, penyiaran digital, dan media strategis.',
      capaianMutu: '92.8%',
      capaianValue: 92.8,
      edomScore: '3.82 / 4.00',
      totalDosen: '22 Dosen NIDN',
      totalKelas: '16 Kelas PBM',
      fokus: ['Public Relations', 'Digital Broadcasting', 'Strategic Communication', 'Creative Media']
    },
    {
      code: 'SI',
      name: 'S1 Sistem Informasi',
      jenjang: 'Sarjana (S1)',
      akreditasi: 'Baik (LAM-INFOKOM)',
      badgeColor: 'bg-violet-50 text-violet-700 border-violet-200',
      iconBg: 'bg-violet-500',
      icon: Layers,
      logo: logoProdiSI, // Logo resmi Sistem Informasi UMS (Transparent BG)
      kaprodi: 'Dr. Eng. Yusuf Sulistyo Nugroho, S.T., M.Eng.',
      nidn: '0614078701',
      emailKaprodi: 'yusuf.sulistyo@ums.ac.id',
      desc: 'Integrasi teknologi informasi dengan proses bisnis cerdas, tata kelola IT korporasi, dan analitika data enterprise.',
      capaianMutu: '90.5%',
      capaianValue: 90.5,
      edomScore: '3.78 / 4.00',
      totalDosen: '8 Dosen NIDN',
      totalKelas: '5 Kelas PBM',
      fokus: ['Enterprise Systems', 'Business Intelligence', 'IT Governance', 'Big Data Analytics']
    },
    {
      code: 'AI',
      name: 'S1 Kecerdasan Buatan (AI)',
      jenjang: 'Sarjana (S1)',
      akreditasi: 'Terakreditasi Pertama',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
      iconBg: 'bg-amber-500',
      icon: Cpu,
      logo: null, // Siap diganti jika logo prodi diunggah
      kaprodi: 'Widi Widayat, S.Kom., M.Eng.',
      nidn: '0612089201',
      emailKaprodi: 'widi.widayat@ums.ac.id',
      desc: 'Program studi pionir AI di lingkungan PTMA, berfokus pada deep learning, computer vision, NLP, dan robotika cerdas.',
      capaianMutu: '91.0%',
      capaianValue: 91.0,
      edomScore: '3.80 / 4.00',
      totalDosen: '4 Dosen NIDN',
      totalKelas: '2 Kelas PBM',
      fokus: ['Machine Learning', 'Computer Vision', 'Natural Language Processing', 'Autonomous Systems']
    },
    {
      code: 'MKom',
      name: 'S2 Magister Informatika',
      jenjang: 'Magister (S2)',
      akreditasi: 'Baik Sekali (LAM-INFOKOM)',
      badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
      iconBg: 'bg-rose-500',
      icon: Settings2,
      logo: logoProdiMkom, // Logo resmi Magister Informatika UMS (Transparent BG)
      kaprodi: 'Dr. Fajar Suryawan, S.T., M.Eng.Sc.',
      nidn: '0612067701',
      emailKaprodi: 'fajar.suryawan@ums.ac.id',
      desc: 'Pendidikan magister riset komputasi terapan, publikasi ilmiah internasional bereputasi, dan solusi sains data.',
      capaianMutu: '89.5%',
      capaianValue: 89.5,
      edomScore: '3.89 / 4.00',
      totalDosen: '6 Dosen NIDN',
      totalKelas: '3 Kelas PBM',
      fokus: ['Applied Computing Research', 'Data Science', 'Scopus Indexed Publication', 'Advanced Algorithms']
    },
    {
      code: 'DrKom',
      name: 'S3 Doktor Informatika',
      jenjang: 'Doktor (S3)',
      akreditasi: 'Izin Operasional Resmi',
      badgeColor: 'bg-sky-50 text-sky-700 border-sky-200',
      iconBg: 'bg-sky-600',
      icon: GraduationCap,
      logo: null, // Siap diganti jika logo prodi diunggah
      kaprodi: 'Prof. Heru Supriyono, M.Sc., Ph.D.',
      nidn: '0603097101',
      emailKaprodi: 'heru.supriyono@ums.ac.id',
      desc: 'Jenjang doktoral tertinggi untuk menghasilkan peneliti, ilmuwan, dan akademisi unggul dengan karya ilmiah bereputasi global (Q1).',
      capaianMutu: '93.1%',
      capaianValue: 93.1,
      edomScore: '3.92 / 4.00',
      totalDosen: '5 Dosen NIDN',
      totalKelas: '2 Kelas PBM',
      fokus: ['High-Impact Research', 'Doctoral Dissertation', 'Global Academic Leadership', 'Innovation Patents']
    },
  ];

  const handleManualLogin = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const found = DEMO_ACCOUNTS.find(a => a.email.toLowerCase() === emailInput.trim().toLowerCase());
    if (found) {
      loginWithDemo(found);
      setIsLoginModalOpen(false);
    } else {
      setErrorMsg('Email tidak terdaftar pada simulasi FKI UMS. Silakan gunakan tab "Pilih Akun Masuk Cepat".');
    }
  };

  const handleQuickLoginProdi = (email) => {
    const found = DEMO_ACCOUNTS.find(a => a.email.toLowerCase() === email.toLowerCase());
    if (found) {
      loginWithDemo(found);
      setSelectedProdi(null);
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 font-sans text-slate-800 selection:bg-[#045cb4]/20 selection:text-[#002b66]">
      {/* 1. STICKY NAVBAR RESMI UMS (FKI Blue Theme & Official White Banner Logo) */}
      <header className="sticky top-0 z-40 bg-[#001f4d]/95 backdrop-blur-md border-b border-white/10 shadow-md">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          {/* Brand Logo & Name */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('beranda');
            }}
            className="flex items-center min-w-0 shrink cursor-pointer group"
            title="Beranda Utama Sistem FKI"
          >
            <img 
              src={logoFkiWhiteBanner} 
              alt="Fakultas Komunikasi & Informatika UMS" 
              className="h-8 sm:h-9 md:h-10 w-auto object-contain shrink-0 group-hover:opacity-95 transition-opacity" 
            />
          </a>

          {/* Navigation Links & Login CTA */}
          <div className="flex items-center gap-4 shrink-0">
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2 text-xs font-semibold text-slate-200">
              {PUBLIC_PAGES.map((page) => (
                <a
                  key={page.key}
                  href={page.hash || '/'}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(page.key);
                  }}
                  aria-current={activePage === page.key ? 'page' : undefined}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    activePage === page.key
                      ? 'text-white bg-white/15'
                      : 'hover:text-white hover:bg-white/10'
                  }`}
                >
                  {page.label}
                </a>
              ))}
            </nav>

            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="px-3 py-1.5 sm:px-4 sm:py-2 bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold text-xs rounded-xl shadow-md shadow-sky-950/30 hover:shadow-lg transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer border border-sky-400/30 shrink-0 group"
            >
              <LogIn className="w-3.5 h-3.5 text-white group-hover:scale-110 transition-transform shrink-0" />
              <span className="hidden sm:inline">Login Portal FKI</span>
              <span className="sm:hidden font-bold">Login</span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation (scroll horizontal) */}
        <nav className="lg:hidden border-t border-white/10 overflow-x-auto">
          <div className="flex items-center gap-1 px-4 py-2 text-xs font-semibold text-slate-200 w-max">
            {PUBLIC_PAGES.map((page) => (
              <a
                key={page.key}
                href={page.hash || '/'}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(page.key);
                }}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                  activePage === page.key ? 'text-white bg-white/15' : 'hover:text-white hover:bg-white/10'
                }`}
              >
                {page.label}
              </a>
            ))}
          </div>
        </nav>
      </header>

      {/* ========================================================= */}
      {/* BANNER JUDUL HALAMAN (untuk semua halaman selain Beranda) */}
      {/* ========================================================= */}
      {activePage !== 'beranda' && PAGE_HEADERS[activePage] && (
        <section className="relative overflow-hidden bg-gradient-to-r from-[#001738] via-[#002b66] to-[#045cb4] text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.10),transparent_60%)] pointer-events-none" />
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 text-[11px] text-sky-200 font-medium mb-4">
              <button
                type="button"
                onClick={() => navigateTo('beranda')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Beranda
              </button>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white font-semibold">
                {PUBLIC_PAGES.find((p) => p.key === activePage)?.label}
              </span>
            </div>

            <div className="text-[11px] font-bold text-sky-300 tracking-[0.2em] uppercase mb-2">
              {PAGE_HEADERS[activePage].eyebrow}
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight max-w-3xl">
              {PAGE_HEADERS[activePage].title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-3 max-w-2xl leading-relaxed">
              {PAGE_HEADERS[activePage].desc}
            </p>

            <button
              type="button"
              onClick={() => navigateTo('beranda')}
              className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Beranda</span>
            </button>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* HALAMAN: BERANDA                                          */}
      {/* ========================================================= */}
      {activePage === 'beranda' && (
      <>
      {/* 2. HERO SECTION RESMI UMS DENGAN GEDUNG SITI WALIDAH & GEDUNG FKI */}
      <section id="beranda" className="relative overflow-hidden bg-gradient-to-b from-[#001f4d] via-[#002b66] to-[#001a40] text-white pt-8 sm:pt-10 lg:pt-12 pb-0 min-h-[480px] sm:min-h-[520px] lg:min-h-[470px] xl:min-h-[530px] 2xl:min-h-[600px] flex flex-col justify-between">
        {/* Subtle Background Glows */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#045cb4]/25 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Ambient Backlight Glow Radiating Behind Building */}
        <div className="absolute bottom-0 right-0 w-[500px] sm:w-[650px] lg:w-[850px] xl:w-[1000px] h-[380px] sm:h-[480px] lg:h-[550px] xl:h-[650px] bg-gradient-to-tr from-[#045cb4]/40 via-sky-400/25 to-transparent rounded-full blur-3xl pointer-events-none z-0"></div>

        {/* Left Content Container: Aligned with max-w-7xl & Header Navbar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 w-full pt-2 sm:pt-4">
          <div className="lg:max-w-[460px] xl:max-w-xl 2xl:max-w-2xl space-y-4 pt-2 pb-8 sm:pb-12 lg:pb-16">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-xs border border-white/20 text-amber-300 text-[11px] font-bold shadow-2xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>GUGUS PENJAMINAN MUTU (GPM) FKI UMS</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[36px] xl:text-[44px] font-black tracking-tight leading-tight text-white drop-shadow-sm">
              Mengawal Keunggulan Pembelajaran & Budaya Mutu Berkelanjutan
            </h1>

            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-lg drop-shadow-xs">
              Portal terpadu evaluasi proses belajar mengajar (PBM), kuesioner EDOM mahasiswa, keterpenuhan 16 sesi RPS, dan rencana tindak lanjut (RTL) pada 6 program studi Fakultas Komunikasi dan Informatika UMS.
            </p>

            {/* Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="px-5 py-2.5 sm:px-6 sm:py-3.5 bg-[#0284c7] hover:bg-[#0369a1] text-white font-extrabold rounded-xl text-xs sm:text-sm shadow-lg shadow-sky-950/40 hover:shadow-xl transition-all flex items-center gap-2 cursor-pointer border border-sky-400/30 group"
              >
                <span>Login Portal FKI</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <a
                href="#/program-studi"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('prodi');
                }}
                className="px-5 py-2.5 sm:px-5 sm:py-3.5 rounded-xl text-xs sm:text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/20 text-white transition-colors flex items-center gap-2"
              >
                <span>Jelajahi 6 Program Studi</span>
              </a>
            </div>
          </div>
        </div>

        {/* Building Graphic: Mepet Pojok Kanan Bawah & Samping Kanan, Menyentuh Garis Bawah */}
        <div className="relative mt-2 sm:mt-4 md:mt-0 md:absolute md:-bottom-7 lg:-bottom-8 xl:-bottom-8 2xl:-bottom-9 md:right-0 z-10 flex items-end justify-end pointer-events-none select-none">
          <img 
            src={gedungFki} 
            alt="Gedung Induk Siti Walidah dan Gedung Fakultas Komunikasi dan Informatika UMS" 
            className="h-[220px] sm:h-[320px] md:h-[380px] lg:h-[450px] xl:h-[520px] 2xl:h-[600px] w-auto max-w-full md:max-w-[48vw] lg:max-w-[50vw] xl:max-w-[54vw] 2xl:max-w-[58vw] object-contain object-bottom object-right block filter drop-shadow-[-22px_22px_36px_rgba(0,10,25,0.85)] drop-shadow-[0_0_35px_rgba(4,92,180,0.35)] translate-y-6 sm:translate-y-7 md:translate-y-0"
          />
        </div>
      </section>

      {/* 3. METRICS INDIKATOR RESMI (Clean, Floating & Profesional Tanpa Unsur AI) */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-12 relative z-20">
        <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-xl shadow-slate-900/10 border border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
          
          {/* Stat 1: 6 Program Studi */}
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#0284c7] flex items-center justify-center shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-[#0b1b3d]">6</div>
              <div className="text-xs font-bold text-slate-700">Program Studi</div>
              <div className="text-[10.5px] text-slate-400">Jenjang S1, S2, & S3</div>
            </div>
          </div>

          {/* Stat 2: 64 Dosen Pengampu */}
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-[#0b1b3d]">64</div>
              <div className="text-xs font-bold text-slate-700">Dosen Pengampu</div>
              <div className="text-[10.5px] text-slate-400">Tervalidasi NIDN Resmi</div>
            </div>
          </div>

          {/* Stat 3: 45+ Kelas Perkuliahan */}
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#045cb4] flex items-center justify-center shrink-0">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-[#0b1b3d]">45+</div>
              <div className="text-xs font-bold text-slate-700">Kelas Perkuliahan</div>
              <div className="text-[10.5px] text-slate-400">16 Sesi RPS Terpenuhi</div>
            </div>
          </div>

          {/* Stat 4: 90.9% Capaian Mutu */}
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-[#0b1b3d]">90.9%</div>
              <div className="text-xs font-bold text-slate-700">Capaian Mutu FKI</div>
              <div className="text-[10.5px] text-slate-400">Siklus PPEPP Aktif</div>
            </div>
          </div>

        </div>
      </div>

      {/* Jelajahi Halaman Portal (Quick Access ke halaman lain) */}
      <section className="pt-16 pb-6 sm:pt-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase mb-2">
              MENGAPA PENJAMINAN MUTU FKI UMS?
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-[#0b1b3d] tracking-tight leading-tight">
              Bukan Sekadar Sistem Informasi
              <span className="block text-[#0284c7] mt-1">Kami Menjamin Mutu Masa Depan</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-3 leading-relaxed">
              Dari monitoring kurikulum OBE hingga tindak lanjut evaluasi kuesioner mahasiswa, FKI UMS menghadirkan akuntabilitas nyata pada 6 program studi unggulan.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { key: 'prodi', icon: GraduationCap, color: 'bg-[#0284c7]', title: '6 Program Studi', desc: 'Profil akreditasi, pimpinan prodi, dosen, dan fokus keilmuan jenjang S1, S2, dan S3.' },
              { key: 'ppepp', icon: ShieldCheck, color: 'bg-[#002b66]', title: 'Siklus PPEPP', desc: 'Struktur BPM - GPM - UPM dan lima tahap Penetapan hingga Peningkatan mutu.' },
              { key: 'standar', icon: Target, color: 'bg-emerald-600', title: 'Standar Mutu', desc: 'Lima indikator sasaran mutu proses belajar mengajar beserta target capaiannya.' },
              { key: 'dekanat', icon: Award, color: 'bg-amber-500', title: 'Komitmen Dekanat', desc: 'Arah kepemimpinan dan pilar komitmen akademik pimpinan fakultas.' },
            ].map((item) => {
              const ItemIcon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigateTo(item.key)}
                  className="group text-left bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:shadow-lg hover:-translate-y-1 hover:border-[#0284c7]/50 transition-all duration-300 cursor-pointer flex flex-col"
                >
                  <div className={`w-11 h-11 rounded-xl ${item.color} text-white flex items-center justify-center mb-4 shadow-xs`}>
                    <ItemIcon className="w-5 h-5" />
                  </div>
                  <h3 className="font-extrabold text-sm text-[#0b1b3d] group-hover:text-[#0284c7] transition-colors">{item.title}</h3>
                  <p className="text-[11.5px] text-slate-500 leading-relaxed mt-1.5 flex-grow">{item.desc}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-[#0284c7]">
                    Buka Halaman
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
      </>
      )}

      {/* ========================================================= */}
      {/* HALAMAN: 6 PROGRAM STUDI                                  */}
      {/* ========================================================= */}
      {activePage === 'prodi' && (
      <section id="prodi" className="pt-10 pb-20 sm:pt-12 sm:pb-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Filter Jenjang */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div className="inline-flex p-1 bg-slate-100 rounded-2xl border border-slate-200 text-xs font-bold w-fit">
              {[
                { key: 'semua', label: 'Semua Jenjang' },
                { key: 'sarjana', label: 'Sarjana (S1)' },
                { key: 'pascasarjana', label: 'Pascasarjana (S2 & S3)' },
              ].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setProdiFilter(f.key)}
                  className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
                    prodiFilter === f.key ? 'bg-[#0284c7] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-slate-400" />
              <span>Klik kartu untuk melihat profil mutu lengkap program studi.</span>
            </div>
          </div>

          {/* 6 Cards Grid (Executive Academic Intelligence Style) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {prodiList
              .filter((prodi) => {
                if (prodiFilter === 'sarjana') return prodi.jenjang.startsWith('Sarjana');
                if (prodiFilter === 'pascasarjana') return !prodi.jenjang.startsWith('Sarjana');
                return true;
              })
              .map((prodi, idx) => {
              const IconComponent = prodi.icon;
              return (
                <div
                  key={idx}
                  onClick={() => setSelectedProdi(prodi)}
                  className="group bg-white rounded-2xl border border-slate-200/90 hover:border-[#0284c7]/60 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-pointer relative overflow-hidden"
                >
                  {/* Top Color Accent Line */}
                  <div className={`h-1.5 w-full ${prodi.iconBg}`} />

                  <div className="p-5 sm:p-6 pb-4 flex flex-col flex-grow">
                    {/* Top Row: Logo / Crest + Badges */}
                    <div className="flex items-start justify-between gap-3 mb-4">
                      {/* Logo container */}
                      <div className={`${prodi.logo ? 'w-24 h-14 bg-white border border-slate-200/80 px-2 py-1' : `w-14 h-14 ${prodi.iconBg} text-white`} rounded-xl flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform duration-300`}>
                        {prodi.logo ? (
                          <img src={prodi.logo} alt={prodi.name} className="w-full h-full object-contain" />
                        ) : (
                          <IconComponent className="w-7 h-7" />
                        )}
                      </div>

                      {/* Right-aligned Badges: Akreditasi & Capaian Mutu OBE */}
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${prodi.badgeColor}`}>
                          <Award className="w-3 h-3 shrink-0" />
                          <span>{prodi.akreditasi}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                          <span>OBE: {prodi.capaianMutu}</span>
                        </span>
                      </div>
                    </div>

                    {/* Title & Jenjang */}
                    <div className="mb-2">
                      <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-0.5">
                        {prodi.jenjang}
                      </div>
                      <h3 className="font-black text-base sm:text-lg text-slate-900 group-hover:text-[#0284c7] transition-colors leading-snug">
                        {prodi.name}
                      </h3>
                    </div>

                    {/* Description (2 lines clamp) */}
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 mb-3.5">
                      {prodi.desc}
                    </p>

                    {/* Research Focus Tags */}
                    {prodi.fokus && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {prodi.fokus.slice(0, 3).map((f, fIdx) => (
                          <span 
                            key={fIdx}
                            className="inline-block text-[10px] font-medium bg-slate-100/90 text-slate-600 px-2 py-0.5 rounded-md border border-slate-200/60 truncate max-w-[170px]"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Academic KPI Strip (Faculty Dashboard Style) */}
                    <div className="mt-auto bg-slate-50/90 rounded-xl p-2.5 border border-slate-200/70 grid grid-cols-3 gap-2 text-center">
                      <div className="border-r border-slate-200/70 pr-1">
                        <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-tight">Dosen</div>
                        <div className="text-xs font-black text-slate-800 mt-0.5">
                          {prodi.totalDosen.split(' ')[0]} <span className="text-[10px] font-normal text-slate-500">NIDN</span>
                        </div>
                      </div>
                      <div className="border-r border-slate-200/70 pr-1">
                        <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-tight">Kelas</div>
                        <div className="text-xs font-black text-slate-800 mt-0.5">
                          {prodi.totalKelas.split(' ')[0]} <span className="text-[10px] font-normal text-slate-500">PBM</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-tight">EDOM</div>
                        <div className="text-xs font-black text-emerald-700 mt-0.5">
                          {prodi.edomScore.split(' ')[0]} <span className="text-[10px] font-normal text-slate-400">/4</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Row: Kaprodi Profile & Interactive Chevron Indicator */}
                  <div className="px-5 sm:px-6 py-3.5 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[9.5px] text-slate-400 font-semibold uppercase tracking-wider">Ketua Prodi:</div>
                      <div className="font-bold text-xs text-slate-800 truncate group-hover:text-[#0284c7] transition-colors">
                        {prodi.kaprodi}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] font-bold text-[#0284c7] opacity-0 group-hover:opacity-100 group-hover:translate-x-0 -translate-x-1 transition-all duration-200 hidden sm:inline">
                        Dossier
                      </span>
                      <div className="w-8 h-8 rounded-full bg-blue-50 text-[#0284c7] group-hover:bg-[#0284c7] group-hover:text-white transition-all duration-300 flex items-center justify-center shadow-2xs group-hover:scale-105">
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>
      )}

      {/* ========================================================= */}
      {/* HALAMAN: SIKLUS PPEPP (Struktur + 5 Tahap) & STANDAR MUTU  */}
      {/* ========================================================= */}
      {(activePage === 'ppepp' || activePage === 'standar') && (
      <section id="spmi" className="py-14 sm:py-16 bg-slate-50/70 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

          {/* Sub-judul: Struktur Organisasi Mutu */}
          {activePage === 'ppepp' && (
            <div>
              <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase mb-1.5">Struktur Organisasi Mutu</div>
              <h2 className="text-xl sm:text-2xl font-black text-[#0b1b3d] tracking-tight">3 Tingkat Penjaminan Mutu (BPM - GPM - UPM)</h2>
            </div>
          )}

          {/* Tab Content 1: Struktur BPM, GPM, UPM */}
          {activePage === 'ppepp' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-300">
              {/* Card 1: BPM UMS (Universitas) */}
              <div className="bg-white p-6 rounded-2xl border border-sky-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#002b66] text-white flex items-center justify-center font-black text-base mb-4 shadow-xs">
                    <Landmark className="w-6 h-6" />
                  </div>
                  <h3 className="font-extrabold text-base text-[#0b1b3d] mb-1">BPM UMS (Universitas)</h3>
                  <div className="text-xs text-[#0284c7] font-bold mb-3">Badan Penjaminan Mutu</div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Memimpin koordinasi kebijakan mutu seluruh universitas, Audit Mutu Internal (AMI), standarisasi kuesioner evaluasi mahasiswa tingkat rektorat, dan pelaporan akreditasi institusi.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                  <Landmark className="w-3.5 h-3.5 text-slate-400" />
                  <span>Tingkat Rektorat UMS</span>
                </div>
              </div>

              {/* Card 2: GPM FKI (Fakultas) */}
              <div className="bg-white p-6 rounded-2xl border-2 border-[#0284c7]/40 shadow-md flex flex-col justify-between relative overflow-hidden hover:shadow-lg transition-shadow">
                <div className="absolute top-0 right-0 bg-[#0284c7] text-white text-[9.5px] font-black px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                  Fakultas
                </div>
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#0284c7] text-white flex items-center justify-center font-black text-base mb-4 shadow-xs">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <h3 className="font-extrabold text-base text-[#0b1b3d] mb-1">GPM FKI (Fakultas)</h3>
                  <div className="text-xs text-[#0284c7] font-bold mb-3">Gugus Penjaminan Mutu</div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Unit pelaksana penjaminan mutu di tingkat Fakultas Komunikasi dan Informatika yang mengawal monev pembelajaran, verifikasi berkas RPS, sinkronisasi STAR UMS, dan Rapat Tinjauan Manajemen (RTM).
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-bold text-[#0284c7] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0284c7]" />
                  <span>Pengendali Sistem Ini</span>
                </div>
              </div>

              {/* Card 3: UPM Prodi (Program Studi) */}
              <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-base mb-4 shadow-xs">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <h3 className="font-extrabold text-base text-[#0b1b3d] mb-1">UPM Prodi (Program Studi)</h3>
                  <div className="text-xs text-emerald-700 font-bold mb-3">Unit Penjaminan Mutu</div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Unit pelaksana teknis pada masing-masing 6 Program Studi FKI untuk mengawal proses belajar mengajar mingguan, bimbingan akademik, dan tindak lanjut rekomendasi kuesioner mahasiswa.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                  <span>Tingkat 6 Program Studi</span>
                </div>
              </div>
            </div>
          )}

          {/* Tab Content 2: Siklus PPEPP */}
          {activePage === 'ppepp' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm animate-in fade-in duration-300">
              <div className="text-center max-w-xl mx-auto mb-6">
                <h3 className="font-extrabold text-base text-[#0b1b3d]">Siklus Berkesinambungan PPEPP FKI UMS</h3>
                <p className="text-xs text-slate-500 mt-1">Standar Nasional Pendidikan Tinggi (SN-Dikti) & Pedoman SPMI UMS</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3.5">
                <div className="p-4 rounded-2xl bg-sky-50/60 border border-sky-100 text-center">
                  <div className="w-10 h-10 mx-auto rounded-full bg-[#0284c7] text-white flex items-center justify-center font-black text-base mb-2">
                    P
                  </div>
                  <div className="font-extrabold text-xs text-slate-800">1. Penetapan</div>
                  <div className="text-[11px] text-slate-500 mt-1">Standar sasaran mutu & penyusunan RPS OBE sebelum perkuliahan dimulai.</div>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-center">
                  <div className="w-10 h-10 mx-auto rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-base mb-2">
                    P
                  </div>
                  <div className="font-extrabold text-xs text-slate-800">2. Pelaksanaan</div>
                  <div className="text-[11px] text-slate-500 mt-1">16 sesi tatap muka PBM, presensi terintegrasi STAR UMS, dan praktikum.</div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-100 text-center">
                  <div className="w-10 h-10 mx-auto rounded-full bg-amber-600 text-white flex items-center justify-center font-black text-base mb-2">
                    E
                  </div>
                  <div className="font-extrabold text-xs text-slate-800">3. Evaluasi</div>
                  <div className="text-[11px] text-slate-500 mt-1">Instrumen kuesioner EDOM mahasiswa dan Audit Mutu Internal (AMI).</div>
                </div>

                <div className="p-4 rounded-2xl bg-violet-50/60 border border-violet-100 text-center">
                  <div className="w-10 h-10 mx-auto rounded-full bg-violet-600 text-white flex items-center justify-center font-black text-base mb-2">
                    P
                  </div>
                  <div className="font-extrabold text-xs text-slate-800">4. Pengendalian</div>
                  <div className="text-[11px] text-slate-500 mt-1">Rapat Tinjauan Manajemen (RTM) fakultas membahas temuan deviasi.</div>
                </div>

                <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-center">
                  <div className="w-10 h-10 mx-auto rounded-full bg-[#002b66] text-white flex items-center justify-center font-black text-base mb-2">
                    P
                  </div>
                  <div className="font-extrabold text-xs text-slate-800">5. Peningkatan</div>
                  <div className="text-[11px] text-slate-500 mt-1">Rencana Tindak Lanjut (RTL) terukur dan pembaharuan standar mutu.</div>
                </div>
              </div>
            </div>
          )}

          {/* Tab Content 3: 5 Indikator Sasaran Mutu */}
          {activePage === 'standar' && (
            <div className="space-y-12">
              <div>
                <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase mb-1.5">Indikator Kinerja</div>
                <h2 className="text-xl sm:text-2xl font-black text-[#0b1b3d] tracking-tight mb-6">5 Standar Sasaran Mutu PBM</h2>

                <div id="indikator" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 animate-in fade-in duration-300">
                  {[
                    { icon: Users, color: 'bg-sky-50 text-[#0284c7]', title: 'Kehadiran Dosen & Mahasiswa', target: '≥ 95% Sesi', desc: 'Presensi digital tervalidasi melalui sistem STAR UMS setiap sesi tatap muka.' },
                    { icon: Clock, color: 'bg-indigo-50 text-indigo-600', title: 'Ketepatan Waktu PBM', target: '≥ 95% Sesi', desc: 'Kesesuaian jadwal mulai, durasi kuliah, dan tata tertib akademik fakultas.' },
                    { icon: BookOpen, color: 'bg-emerald-50 text-emerald-600', title: 'Kesesuaian Materi RPS', target: '100% Sesuai', desc: 'Ketercapaian silabus berbasis Outcome-Based Education (OBE).' },
                    { icon: Star, color: 'bg-amber-50 text-amber-600', title: 'Kompetensi Pedagogi', target: 'EDOM ≥ 3.50', desc: 'Evaluasi berkala kepuasan mahasiswa per kelas setiap akhir semester.' },
                    { icon: Cpu, color: 'bg-violet-50 text-violet-600', title: 'Fasilitas Lab & Web', target: 'Layanan ≥ 90%', desc: 'Kesiapan laboratorium komputer, jaringan internet, dan learning management system.' },
                  ].map((ind, i) => {
                    const IndIcon = ind.icon;
                    return (
                      <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between hover:shadow-md transition-shadow">
                        <div>
                          <div className={`w-10 h-10 rounded-xl ${ind.color} flex items-center justify-center`}>
                            <IndIcon className="w-5 h-5" />
                          </div>
                          <h4 className="font-extrabold text-xs text-[#0b1b3d] mt-3 mb-1.5">{ind.title}</h4>
                          <p className="text-[11px] text-slate-500 leading-relaxed mb-4">{ind.desc}</p>
                        </div>
                        <div className="pt-2 border-t border-slate-100 font-extrabold text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg text-center">
                          Sasaran: {ind.target}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Alur Pemantauan Standar */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
                <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase mb-1.5">Mekanisme Pemantauan</div>
                <h3 className="text-lg sm:text-xl font-black text-[#0b1b3d] tracking-tight mb-6">Bagaimana Standar Ini Dipantau?</h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { icon: Calendar, title: 'Pemantauan PBM', desc: 'Pelaksanaan 16 sesi tatap muka dan presensi dosen-mahasiswa terekam melalui STAR UMS.' },
                    { icon: BarChart3, title: 'Evaluasi Mahasiswa', desc: 'Kuesioner EDOM diisi mahasiswa setiap akhir semester sebagai umpan balik kinerja pengajaran.' },
                    { icon: FileCheck2, title: 'Tindak Lanjut', desc: 'Temuan dibahas dalam Rapat Tinjauan Manajemen (RTM) dan dirumuskan menjadi Rencana Tindak Lanjut (RTL).' },
                  ].map((step, i) => {
                    const StepIcon = step.icon;
                    return (
                      <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#002b66] text-white flex items-center justify-center shrink-0">
                          <StepIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-xs text-slate-900">{step.title}</div>
                          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{step.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => navigateTo('ppepp')}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#0284c7] hover:text-[#0369a1] cursor-pointer"
                >
                  Lihat Siklus PPEPP selengkapnya
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

        </div>
      </section>
      )}

      {/* ========================================================= */}
      {/* HALAMAN: KOMITMEN DEKANAT & KEPEMIMPINAN FKI UMS           */}
      {/* ========================================================= */}
      {activePage === 'dekanat' && (
      <section id="tentang" className="py-14 sm:py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Column: Dekan Profile Quote Card */}
            <div className="lg:col-span-5 bg-gradient-to-tr from-[#0b1b3d] to-[#0284c7] rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
              <div className="relative w-28 h-28 mx-auto mb-4">
                <img 
                  src={dekanEndahSudarmilah} 
                  alt="Dr. Ir. Endah Sudarmilah, S.T., M.Eng. - Dekan FKI UMS" 
                  className="w-28 h-28 rounded-full object-cover object-top border-4 border-white/50 shadow-xl ring-4 ring-sky-300/30"
                />
                <div className="absolute -bottom-1 -right-1 bg-amber-400 text-slate-950 p-1.5 rounded-full shadow-md border-2 border-[#0b1b3d]" title="Dekan FKI UMS">
                  <Award className="w-4 h-4" />
                </div>
              </div>
              <div className="text-center">
                <h3 className="font-extrabold text-lg text-white">Dr. Ir. Endah Sudarmilah, S.T., M.Eng.</h3>
                <div className="text-xs text-sky-200 font-bold mt-0.5">Dekan FKI UMS</div>
                <div className="text-[11px] text-slate-300 mt-1">Periode Kepemimpinan 2025 - 2029</div>
              </div>

              <div className="mt-6 pt-5 border-t border-white/20 text-xs text-sky-50 leading-relaxed italic text-center">
                "Penjaminan mutu bukan sekadar kepatuhan administrasi, melainkan cerminan amanah profesional dalam melayani mahasiswa dengan standar tertinggi di lingkungan Universitas Muhammadiyah Surakarta."
              </div>

              <div className="mt-6 flex items-center justify-center gap-2">
                <span className="px-3 py-1 rounded-full bg-white/20 text-[10px] font-bold text-white">
                  ✓ Akreditasi Unggul
                </span>
                <span className="px-3 py-1 rounded-full bg-white/20 text-[10px] font-bold text-white">
                  ✓ Berbasis OBE
                </span>
              </div>
            </div>

            {/* Right Column: 3 Pilar Komitmen Akademik */}
            <div className="lg:col-span-7 space-y-5">
              <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase">
                KEPEMIMPINAN & INTEGRITAS AKADEMIK
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0b1b3d] tracking-tight leading-tight">
                Membangun Budaya Mutu Berkelanjutan di Seluruh Program Studi
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                Fakultas Komunikasi dan Informatika terus menjaga kepercayaan publik dan orang tua mahasiswa melalui penyelenggaraan perkuliahan yang terpantau secara transparan dan akuntabel.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <div className="w-8 h-8 rounded-xl bg-sky-50 text-[#0284c7] flex items-center justify-center font-bold mb-2">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-xs text-slate-800">16 Sesi RPS Terjamin</h4>
                  <p className="text-[11px] text-slate-500 mt-1">Setiap mata kuliah dipantau ketat agar seluruh capaian pembelajaran (CPL) tercapai maksimal.</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold mb-2">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-xs text-slate-800">Evaluasi Obyektif EDOM</h4>
                  <p className="text-[11px] text-slate-500 mt-1">Umpan balik mahasiswa dijadikan dasar perbaikan metode pengajaran melalui Rapat Tinjauan Manajemen.</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 sm:col-span-2">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-800">Audit AMI & Rencana Tindak Lanjut (RTL)</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">Seluruh temuan monev dirumuskan dalam Rapat Tinjauan Manajemen (RTM) Fakultas untuk perbaikan mutu kurikulum berkelanjutan.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
      )}

      {/* ========================================================= */}
      {/* 6. CALL TO ACTION BANNER (Bottom Card Sesuai Referensi)   */}
      {/* ========================================================= */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Cyan/Blue Rounded Card with Laptop Mockup & Sparkles */}
          <div className="bg-gradient-to-r from-sky-100/90 via-sky-50 to-blue-50/90 rounded-3xl p-8 sm:p-12 border border-sky-200/70 shadow-sm relative overflow-hidden">
            
            {/* Subtle doodle sparkles */}
            <div className="absolute top-6 right-1/3 text-sky-400 font-mono text-xl pointer-events-none select-none">
              ✦
            </div>
            <div className="absolute bottom-8 left-1/3 text-sky-300 font-mono text-sm pointer-events-none select-none">
              ✦
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
              
              {/* Left Column: Sleek Laptop Mockup with succulent plant */}
              <div className="lg:col-span-6 relative flex justify-center">
                <div className="relative rounded-2xl overflow-hidden shadow-xl border-2 border-white/80 bg-white max-w-md w-full">
                  <img 
                    src={ctaLaptopMockup} 
                    alt="Sistem Monev SPMI FKI UMS Laptop Mockup" 
                    className="w-full h-auto object-cover transform hover:scale-102 transition-transform duration-500"
                  />
                </div>
              </div>

              {/* Right Column: CTA Content */}
              <div className="lg:col-span-6 space-y-4">
                {/* Micro Sparkles icon */}
                <div className="inline-flex items-center gap-1.5 text-sky-600 font-bold text-xs">
                  <Sparkles className="w-4 h-4 text-sky-500" />
                  <span className="uppercase tracking-wider">PORTAL MUTU TERINTEGRASI</span>
                </div>

                {/* Bold Headline */}
                <h2 className="text-2xl sm:text-4xl font-black text-[#0b1b3d] tracking-tight leading-tight">
                  Mari Wujudkan Pembelajaran Unggul{' '}
                  <span className="text-[#0284c7]">Bersama!</span>
                </h2>

                {/* Subtext */}
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                  Khusus Dekanat, Pimpinan Program Studi, Gugus Penjaminan Mutu (GPM), dan Dosen Pengampu FKI UMS. Akses evaluasi PBM dan rencana tindak lanjut secara real-time.
                </p>

                {/* Website / Login Pill Button */}
                <div className="pt-2">
                  <button
                    onClick={() => setIsLoginModalOpen(true)}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white hover:bg-[#0284c7] text-[#0284c7] hover:text-white font-bold text-xs sm:text-sm border border-sky-300 shadow-xs hover:shadow-md transition-all cursor-pointer group"
                  >
                    <Globe className="w-4 h-4 text-[#0284c7] group-hover:text-white transition-colors" />
                    <span>Masuk ke Dashboard Sistem</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ========================================================= */}
      {/* 7. DARK FOOTER BAR (Sesuai Layout Baris Bawah Referensi)   */}
      {/* ========================================================= */}
      <footer className="bg-[#0b1b3d] text-slate-300 py-6 px-4 border-t-2 border-[#0284c7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          
          {/* Top Line: Contact, Location, Mail, Web with Pipe Dividers */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-300 font-medium">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span>Kampus 2 UMS, Jl. A. Yani, Pabelan, Kartasura</span>
            </div>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <div className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span>+62 271 717417 Ext. 2307</span>
            </div>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <div className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span>fki@ums.ac.id</span>
            </div>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <div className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <a href="https://fki.ums.ac.id" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
                fki.ums.ac.id
              </a>
            </div>
          </div>

          {/* Bottom Line: Copyright & Motto */}
          <div className="pt-3 border-t border-white/10 text-center text-[11px] text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div>
              <span className="font-bold text-white">Fakultas Komunikasi dan Informatika UMS</span> — Unggul, Mencerahkan, & Berkelanjutan.
            </div>
            <div>
              Gugus Penjaminan Mutu (GPM) FKI • Siklus PPEPP SPMI © 2026
            </div>
          </div>

        </div>
      </footer>

      {/* ========================================================= */}
      {/* 8. MODAL DOSSIER PROGRAM STUDI (Executive Academic Dossier)*/}
      {/* ========================================================= */}
      {selectedProdi && (
        <div 
          className="fixed inset-0 z-50 bg-[#001428]/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto overscroll-contain animate-in fade-in duration-200"
          onClick={() => setSelectedProdi(null)}
        >
          <div 
            className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full border border-slate-200/90 overflow-hidden my-auto animate-in zoom-in-95 duration-200 flex flex-col max-h-[92vh] overscroll-contain"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal: Deep UMS Navy & Official Affiliation */}
            <div className="relative bg-gradient-to-r from-[#001738] via-[#002b66] to-[#045cb4] text-white p-5 sm:p-6 overflow-hidden shrink-0">
              {/* Subtle decorative grid/glow pattern */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_70%)] pointer-events-none" />
              
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`h-14 sm:h-16 ${selectedProdi.logo ? 'w-24 sm:w-28 bg-white p-2 border border-white/80 shadow-md' : 'w-14 sm:w-16 bg-white/15 backdrop-blur-md border border-white/30 text-white'} rounded-2xl flex items-center justify-center shrink-0`}>
                    {selectedProdi.logo ? (
                      <img src={selectedProdi.logo} alt={selectedProdi.name} className="w-full h-full object-contain" />
                    ) : (
                      <selectedProdi.icon className="w-8 h-8" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 text-white px-2.5 py-0.5 rounded-full border border-white/20">
                        {selectedProdi.jenjang}
                      </span>
                      <span className="text-[10px] font-bold text-sky-200 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-sky-300" />
                        GPM FKI UMS Terakreditasi
                      </span>
                    </div>
                    <h3 className="font-black text-lg sm:text-xl text-white leading-tight truncate">
                      {selectedProdi.name}
                    </h3>
                    <p className="text-[11px] text-slate-300 mt-0.5 truncate">
                      Fakultas Komunikasi dan Informatika • Universitas Muhammadiyah Surakarta
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedProdi(null)}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer transition-all shrink-0 border border-white/20"
                  aria-label="Tutup Modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Dossier Content */}
            <div className="p-5 sm:p-6 space-y-5 overflow-y-auto overscroll-contain text-slate-700">
              
              {/* Section 1: OBE & Akreditasi Intelligence Meter */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/50 border border-blue-100/80 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div>
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      Capaian Mutu Kurikulum OBE
                    </div>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="text-2xl sm:text-3xl font-black text-[#002b66]">
                        {selectedProdi.capaianMutu}
                      </span>
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                        Melampaui Standar (+{(selectedProdi.capaianValue - 85).toFixed(1)}%)
                      </span>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      Peringkat Akreditasi
                    </div>
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black border mt-0.5 shadow-2xs ${selectedProdi.badgeColor}`}>
                      <Award className="w-3.5 h-3.5 text-amber-500" />
                      <span>{selectedProdi.akreditasi}</span>
                    </div>
                  </div>
                </div>

                {/* OBE Progress Bar */}
                <div className="space-y-1.5">
                  <div className="w-full bg-slate-200/90 rounded-full h-2.5 overflow-hidden p-0.5">
                    <div 
                      className="bg-gradient-to-r from-blue-600 via-sky-500 to-emerald-500 h-full rounded-full transition-all duration-700"
                      style={{ width: `${selectedProdi.capaianValue}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                    <span>Threshold Minimum SN-Dikti: 85.0%</span>
                    <span className="font-bold text-slate-700">Skor FKI: {selectedProdi.capaianValue}%</span>
                  </div>
                </div>
              </div>

              {/* Section 2: 4 Smart Compliance Checkpoints */}
              <div>
                <div className="text-[10.5px] font-black uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>Kepatuhan Standar Mutu Akademik (SPMI FKI)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                      <FileCheck2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">RPS Berbasis STAR UMS</div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                        16 sesi pembelajaran terverifikasi lengkap dengan rubrik penilaian OBE.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Target className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Constructive Alignment</div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                        Sinkronisasi penuh CPL, CPMK, materi ajar, dan instrumen asesmen.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center shrink-0 mt-0.5">
                      <BarChart3 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Evaluasi Dosen (EDOM)</div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                        Indeks kepuasan mahasiswa rerata <strong className="text-slate-800">{selectedProdi.edomScore}</strong> per semester.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Activity className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Siklus PPEPP SPMI</div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                        Audit mutu internal, RTM berkala, dan continuous improvement berkelanjutan.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3: 3 Academic Statistics Strip */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 text-center">
                  <div className="text-[10px] text-blue-700 font-bold uppercase tracking-wider">Tenaga Pendidik</div>
                  <div className="font-black text-slate-900 text-base sm:text-lg mt-0.5">{selectedProdi.totalDosen}</div>
                  <div className="text-[10px] text-slate-500">Berkualifikasi S2/S3</div>
                </div>
                <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-100 text-center">
                  <div className="text-[10px] text-indigo-700 font-bold uppercase tracking-wider">Beban Mengajar</div>
                  <div className="font-black text-slate-900 text-base sm:text-lg mt-0.5">{selectedProdi.totalKelas}</div>
                  <div className="text-[10px] text-slate-500">Semester Berjalan</div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100 text-center">
                  <div className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider">Kepuasan EDOM</div>
                  <div className="font-black text-emerald-700 text-base sm:text-lg mt-0.5">{selectedProdi.edomScore}</div>
                  <div className="text-[10px] text-slate-500">Skala Penilaian 4.00</div>
                </div>
              </div>

              {/* Section 4: Focus & Scientific Domains */}
              <div>
                <div className="text-[10.5px] font-black uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Domain Riset & Fokus Keilmuan</span>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {selectedProdi.fokus && selectedProdi.fokus.map((f, i) => (
                    <span 
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200/80"
                    >
                      {f}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-150">
                  {selectedProdi.desc}
                </p>
              </div>

              {/* Section 5: Kaprodi Executive Identity Card */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-50 to-blue-50/40 border border-slate-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#002b66] text-white flex items-center justify-center font-black text-sm shrink-0 shadow-xs">
                    {selectedProdi.code}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      Ketua Program Studi (Kaprodi):
                    </div>
                    <div className="font-black text-xs sm:text-sm text-slate-900 truncate">
                      {selectedProdi.kaprodi}
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-3 mt-0.5 flex-wrap">
                      <span>NIDN: <strong className="text-slate-700">{selectedProdi.nidn}</strong></span>
                      <span className="text-slate-300">•</span>
                      <span className="text-blue-700 font-medium">{selectedProdi.emailKaprodi}</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Actions Footer */}
            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200/80 flex flex-col sm:flex-row gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedProdi(null)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-bold text-xs hover:bg-slate-100 transition-colors cursor-pointer text-center"
              >
                Tutup Dossier
              </button>
              <button
                type="button"
                onClick={() => handleQuickLoginProdi(selectedProdi.emailKaprodi)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#002b66] hover:bg-[#045cb4] text-white font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm hover:shadow"
              >
                <LogIn className="w-4 h-4" />
                <span>Masuk Portal Monev Sebagai Kaprodi Ini</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 9. MODAL LOGIN (Demo Peran & Manual Email UMS)             */}
      {/* ========================================================= */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overscroll-contain">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col overscroll-contain">
            {/* Header Modal */}
            <div className="bg-[#0b1b3d] text-white p-5 flex items-center justify-between border-b-2 border-[#0284c7] shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#0284c7] flex items-center justify-center">
                  <LogIn className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="font-extrabold text-sm">Masuk ke Portal SPMI FKI UMS</div>
                  <div className="text-[10px] text-sky-300">Simulasi & Akses Pejabat Kampus</div>
                </div>
              </div>
              <button 
                onClick={() => setIsLoginModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto overscroll-contain space-y-4 text-xs">
              {/* Tab Selector */}
              <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl text-center font-bold text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab('quick')}
                  className={`py-2 rounded-lg transition-all cursor-pointer ${
                    activeTab === 'quick' ? 'bg-[#0284c7] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Pilih Akun Masuk Cepat
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('form')}
                  className={`py-2 rounded-lg transition-all cursor-pointer ${
                    activeTab === 'form' ? 'bg-[#0284c7] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Login Email & Sandi
                </button>
              </div>

              {activeTab === 'quick' ? (
                <div className="space-y-3">
                  <p className="text-slate-500 text-[11.5px] leading-relaxed">
                    Silakan klik salah satu akun pejabat di bawah ini untuk langsung menguji sistem sesuai hak akses peran:
                  </p>

                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {DEMO_ACCOUNTS.map((acc, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          loginWithDemo(acc);
                          setIsLoginModalOpen(false);
                        }}
                        className="w-full text-left p-3 rounded-2xl border border-slate-200 hover:border-[#0284c7] hover:bg-sky-50/40 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#0b1b3d] to-[#0284c7] text-white flex items-center justify-center font-bold text-xs shrink-0 group-hover:scale-105 transition-transform">
                            {acc.name.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-extrabold text-slate-800 text-xs truncate group-hover:text-[#0284c7]">
                              {acc.name}
                            </div>
                            <div className="text-[10.5px] text-slate-400 truncate">{acc.email}</div>
                          </div>
                        </div>

                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${acc.badge}`}>
                          {acc.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleManualLogin} className="space-y-3.5 pt-1">
                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                      {errorMsg}
                    </div>
                  )}

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Email Resmi UMS (@ums.ac.id)</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        required
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="contoh: dedi.gunawan@ums.ac.id"
                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#0284c7]/30 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Kata Sandi</label>
                    <input
                      type="password"
                      required
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#0284c7]/30 focus:outline-hidden"
                    />
                    <div className="text-[10px] text-slate-400 mt-1">
                      Catatan: Semua akun demo dapat menggunakan kata sandi <code className="bg-slate-100 px-1 py-0.5 rounded font-bold">password</code>.
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold rounded-xl text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer mt-2"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Masuk ke Dashboard</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
