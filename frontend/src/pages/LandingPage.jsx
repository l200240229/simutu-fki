import React, { useState, useEffect } from 'react';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';
import logoUms from '../assets/logo/logo-ums.png';
import logoFki from '../assets/logo/logo-fki.png';
import logoFkiWhiteBanner from '../assets/logo/logo-fki-white-banner.png';
import gedungFki from '../assets/gedung-fki.png';
import heroStudent3d from '../assets/hero-student-3d.jpg';
import dekanEndahSudarmilah from '../assets/dekan-endah-sudarmilah.webp';
import bannerFkiWall from '../assets/banner-fki-wall.png';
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
  ShieldAlert, 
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
  Clock,
  Building2,
  UserCheck,
  Compass,
  Lock,
  Eye,
  EyeOff,
  KeyRound
} from 'lucide-react';

// Daftar halaman publik (multi-halaman berbasis hash agar aman di semua hosting)
const PUBLIC_PAGES = [
  { key: 'beranda', label: 'Beranda', hash: '' },
  { key: 'prodi', label: '6 Program Studi', hash: '#/program-studi' },
  { key: 'ppepp', label: 'Siklus PPEPP', hash: '#/siklus-ppepp' },
  { key: 'standar', label: 'Standar Mutu', hash: '#/standar-mutu' },
  { key: 'dekanat', label: 'Komitmen Dekanat', hash: '#/komitmen-dekanat' },
  { key: 'login', label: 'Login Portal', hash: '#/login', hideInNav: true },
];

// Kompatibilitas tautan lama (#prodi, #spmi, dst.)
const LEGACY_HASHES = {
  '#prodi': 'prodi',
  '#spmi': 'ppepp',
  '#indikator': 'standar',
  '#tentang': 'dekanat',
  '#/login': 'login',
  '#login': 'login',
};

// Judul banner untuk setiap halaman selain Beranda
const PAGE_HEADERS = {
  login: {
    eyebrow: 'PORTAL AUTENTIKASI RESMI',
    title: 'Masuk ke Portal Penjaminan Mutu FKI',
    desc: 'Silakan gunakan email resmi UMS dan kata sandi Anda untuk mengakses dashboard evaluasi perkuliahan.',
  },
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
  const { login } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('quick'); // 'quick' | 'form'
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedProdi, setSelectedProdi] = useState(null);
  const [activePage, setActivePage] = useState(getPageFromHash); // 'beranda' | 'prodi' | 'ppepp' | 'standar' | 'dekanat'
  const [prodiFilter, setProdiFilter] = useState('semua'); // 'semua' | 'sarjana' | 'pascasarjana'
  const [activeSpmiSection, setActiveSpmiSection] = useState('struktur'); // 'struktur' | 'ppepp' | 'indikator'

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
    if (selectedProdi) {
      const originalBodyOverflow = document.body.style.overflow;
      const originalHtmlOverflow = document.documentElement.style.overflow;
      
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';

      return () => {
        document.body.style.overflow = originalBodyOverflow;
        document.documentElement.style.overflow = originalHtmlOverflow;
      };
    }
  }, [selectedProdi]);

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

  const handleDedicatedLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoggingIn(true);
    try {
      const res = await login(emailInput, passwordInput);
      if (!res.success) {
        setErrorMsg(res.message || 'Email atau kata sandi tidak sesuai.');
      }
    } catch (err) {
      setErrorMsg('Terjadi kesalahan jaringan. Silakan coba beberapa saat lagi.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleQuickLoginProdi = (email) => {
    setEmailInput(email || '');
    setSelectedProdi(null);
    navigateTo('login');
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
              {PUBLIC_PAGES.filter(p => !p.hideInNav).map((page) => (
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
              onClick={() => navigateTo('login')}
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
            {PUBLIC_PAGES.filter(p => !p.hideInNav).map((page) => (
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
      {/* BANNER JUDUL HALAMAN (untuk prodi, ppepp, standar, dekanat)*/}
      {/* ========================================================= */}
      {activePage !== 'beranda' && activePage !== 'login' && PAGE_HEADERS[activePage] && (
        <section className="relative overflow-hidden bg-slate-900 text-white pt-10 sm:pt-14 pb-12 sm:pb-16 border-b border-white/10 shadow-md">
          {/* Background Image: Dinding Lobi Resmi FKI UMS di belakang warna biru (Diterangkan & Tajam) */}
          <img
            src={bannerFkiWall}
            alt="Lobi Utama Fakultas Komunikasi dan Informatika UMS"
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none filter brightness-110 contrast-105"
          />

          {/* Lapisan Warna Biru Khas UMS yang lebih terang & jernih */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#001433]/80 via-[#001f4d]/55 to-[#002e6b]/35 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#001433]/35 via-transparent to-transparent pointer-events-none" />

          {/* Konten Hero Banner */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="max-w-3xl space-y-3">
              <div className="flex items-center gap-1.5 text-[11px] text-sky-200 font-medium drop-shadow-sm">
                <button
                  type="button"
                  onClick={() => navigateTo('beranda')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Beranda
                </button>
                <ChevronRight className="w-3 h-3 text-sky-300" />
                <span className="text-white font-semibold">
                  {PUBLIC_PAGES.find((p) => p.key === activePage)?.label}
                </span>
              </div>

              <div className="text-[11px] font-bold text-sky-300 tracking-[0.2em] uppercase drop-shadow-sm">
                {PAGE_HEADERS[activePage].eyebrow}
              </div>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
                {PAGE_HEADERS[activePage].title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-100 font-medium leading-relaxed max-w-2xl drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]">
                {PAGE_HEADERS[activePage].desc}
              </p>
            </div>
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
                onClick={() => navigateTo('login')}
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

      {/* 4. SECTION: 6 PROGRAM STUDI CARDS GRID (Lengkap di Beranda) */}
      <section id="prodi" className="pt-16 pb-20 sm:pt-20 sm:pb-28 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto mb-16">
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

          {/* 6 Cards Grid (Executive Academic Intelligence Style) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {prodiList.map((prodi, idx) => {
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
                      <div className={`${prodi.logo ? 'w-24 h-14 bg-white border border-slate-200/80 px-2 py-1' : `w-14 h-14 ${prodi.iconBg} text-white`} rounded-xl flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform duration-300`}>
                        {prodi.logo ? (
                          <img src={prodi.logo} alt={prodi.name} className="w-full h-full object-contain" />
                        ) : (
                          <IconComponent className="w-7 h-7" />
                        )}
                      </div>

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

                    <div className="mb-2">
                      <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-0.5">
                        {prodi.jenjang}
                      </div>
                      <h3 className="font-black text-base sm:text-lg text-slate-900 group-hover:text-[#0284c7] transition-colors leading-snug">
                        {prodi.name}
                      </h3>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 mb-3.5">
                      {prodi.desc}
                    </p>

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

          {/* Link ke Halaman Khusus 6 Program Studi */}
          <div className="text-center mt-12">
            <button
              type="button"
              onClick={() => navigateTo('prodi')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-50 hover:bg-[#0284c7] text-[#0284c7] hover:text-white font-bold text-xs transition-all border border-sky-200 hover:border-transparent shadow-xs cursor-pointer group"
            >
              <span>Buka Direktori Lengkap & Matriks Akreditasi 6 Prodi</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

        </div>
      </section>

      {/* 5. TATA KELOLA SPMI, PPEPP, & 5 INDIKATOR (Lengkap di Beranda dengan 3 Tabs) */}
      <section id="spmi" className="py-20 bg-slate-50/70 border-t border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase mb-2">
              SISTEM PENJAMINAN MUTU INTERNAL (SPMI)
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0b1b3d] tracking-tight">
              Struktur Penjaminan Mutu & Siklus PPEPP UMS
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Penyelenggaraan sistem penjaminan mutu internal berjenjang dari universitas hingga program studi sesuai pedoman baku UMS.
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex p-1 bg-white rounded-2xl border border-slate-200 shadow-2xs text-xs font-bold flex-wrap justify-center">
              <button
                onClick={() => setActiveSpmiSection('struktur')}
                className={`px-5 py-2.5 rounded-xl transition-all cursor-pointer ${
                  activeSpmiSection === 'struktur' 
                    ? 'bg-[#0284c7] text-white shadow-xs' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                3 Tingkat Struktur (BPM - GPM - UPM)
              </button>
              <button
                onClick={() => setActiveSpmiSection('ppepp')}
                className={`px-5 py-2.5 rounded-xl transition-all cursor-pointer ${
                  activeSpmiSection === 'ppepp' 
                    ? 'bg-[#0284c7] text-white shadow-xs' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                5 Tahap Siklus PPEPP
              </button>
              <button
                onClick={() => setActiveSpmiSection('indikator')}
                className={`px-5 py-2.5 rounded-xl transition-all cursor-pointer ${
                  activeSpmiSection === 'indikator' 
                    ? 'bg-[#0284c7] text-white shadow-xs' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                5 Standar Sasaran Mutu PBM
              </button>
            </div>
          </div>

          {/* Tab Content 1: Struktur BPM, GPM, UPM */}
          {activeSpmiSection === 'struktur' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => navigateTo('ppepp')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284c7] hover:text-[#0369a1] cursor-pointer"
                >
                  Buka Halaman Khusus Siklus PPEPP & Kalender Mutu
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Tab Content 2: Siklus PPEPP */}
          {activeSpmiSection === 'ppepp' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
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

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => navigateTo('ppepp')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284c7] hover:text-[#0369a1] cursor-pointer"
                >
                  Pelajari Rincian Pelaksanaan 5 Tahap PPEPP
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Tab Content 3: 5 Indikator Sasaran Mutu */}
          {activeSpmiSection === 'indikator' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div id="indikator" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { no: '01', title: 'Kehadiran Dosen & Mahasiswa', target: '≥ 95% Sesi', desc: 'Presensi digital tervalidasi melalui sistem STAR UMS setiap sesi tatap muka.' },
                  { no: '02', title: 'Ketepatan Waktu PBM', target: '≥ 95% Sesi', desc: 'Kesesuaian jadwal mulai, durasi kuliah, dan tata tertib akademik fakultas.' },
                  { no: '03', title: 'Kesesuaian Materi RPS', target: '100% Sesuai', desc: 'Ketercapaian silabus berbasis Outcome-Based Education (OBE).' },
                  { no: '04', title: 'Kompetensi Pedagogi', target: 'EDOM ≥ 3.50', desc: 'Evaluasi berkala kepuasan mahasiswa per kelas setiap akhir semester.' },
                  { no: '05', title: 'Fasilitas Lab & Web', target: 'Layanan ≥ 90%', desc: 'Kesiapan laboratorium komputer, jaringan internet, dan learning management system.' },
                ].map((ind, i) => (
                  <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div>
                      <span className="font-mono font-black text-sm text-[#0284c7]">{ind.no}</span>
                      <h4 className="font-extrabold text-xs text-[#0b1b3d] mt-1.5 mb-1.5">{ind.title}</h4>
                      <p className="text-[11px] text-slate-500 leading-relaxed mb-4">{ind.desc}</p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 font-extrabold text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg text-center">
                      Sasaran: {ind.target}
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => navigateTo('standar')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284c7] hover:text-[#0369a1] cursor-pointer"
                >
                  Buka Halaman Khusus Standar Mutu & 4 Aspek EDOM
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

        </div>
      </section>

      {/* 5B. KOMITMEN DEKANAT & KEPEMIMPINAN FKI UMS (Lengkap di Beranda) */}
      <section id="tentang" className="py-20 bg-white">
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

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigateTo('dekanat')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284c7] hover:text-[#0369a1] cursor-pointer"
                >
                  Pelajari Struktur Pimpinan Dekanat & Visi Misi Selengkapnya
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

            </div>

          </div>
        </div>
      </section>
      </>
      )}

      {/* ========================================================= */}
      {/* HALAMAN KHUSUS: 6 PROGRAM STUDI (Lebih Lengkap)           */}
      {/* ========================================================= */}
      {activePage === 'prodi' && (
      <section id="prodi-page" className="pt-8 pb-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          {/* 1. Ringkasan Eksekutif 4 Metrik */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-2xl font-black text-[#002b66]">6</div>
              <div className="text-xs font-bold text-slate-800 mt-1">Program Studi Aktif</div>
              <div className="text-[10px] text-slate-500">S1, S2, dan S3</div>
            </div>
            <div className="p-5 rounded-2xl bg-sky-50 border border-sky-100 text-center">
              <div className="text-2xl font-black text-[#0284c7]">4</div>
              <div className="text-xs font-bold text-slate-800 mt-1">Jenjang Sarjana (S1)</div>
              <div className="text-[10px] text-slate-500">Informatika, Ilkom, SI, AI</div>
            </div>
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-100 text-center">
              <div className="text-2xl font-black text-emerald-700">2</div>
              <div className="text-xs font-bold text-slate-800 mt-1">Pascasarjana (S2/S3)</div>
              <div className="text-[10px] text-slate-500">Magister & Doktor</div>
            </div>
            <div className="p-5 rounded-2xl bg-amber-50 border border-amber-100 text-center">
              <div className="text-2xl font-black text-amber-700">100%</div>
              <div className="text-xs font-bold text-slate-800 mt-1">Terakreditasi Resmi</div>
              <div className="text-[10px] text-slate-500">LAM-INFOKOM & BAN-PT</div>
            </div>
          </div>

          {/* 2. Filter Jenjang */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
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
                <span>Klik kartu untuk melihat dossier mutu lengkap program studi.</span>
              </div>
            </div>

            {/* Grid Kartu Prodi */}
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
                      <div className={`h-1.5 w-full ${prodi.iconBg}`} />

                      <div className="p-5 sm:p-6 pb-4 flex flex-col flex-grow">
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <div className={`${prodi.logo ? 'w-24 h-14 bg-white border border-slate-200/80 px-2 py-1' : `w-14 h-14 ${prodi.iconBg} text-white`} rounded-xl flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform duration-300`}>
                            {prodi.logo ? (
                              <img src={prodi.logo} alt={prodi.name} className="w-full h-full object-contain" />
                            ) : (
                              <IconComponent className="w-7 h-7" />
                            )}
                          </div>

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

                        <div className="mb-2">
                          <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-0.5">
                            {prodi.jenjang}
                          </div>
                          <h3 className="font-black text-base sm:text-lg text-slate-900 group-hover:text-[#0284c7] transition-colors leading-snug">
                            {prodi.name}
                          </h3>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 mb-3.5">
                          {prodi.desc}
                        </p>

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

          {/* 3. Tabel Matriks Direktori & Akreditasi Program Studi (Faktual & Lengkap) */}
          <div className="bg-slate-50/90 rounded-3xl p-6 sm:p-8 border border-slate-200">
            <div className="mb-6">
              <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase mb-1">
                MATRIKS AKREDITASI & TATA KELOLA AKADEMIK
              </div>
              <h3 className="text-xl font-black text-[#0b1b3d]">
                Daftar Lengkap 6 Program Studi FKI UMS
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Data resmi pimpinan, peringkat akreditasi nasional, dan capaian mutu pembelajaran terintegrasi.
              </p>
            </div>

            <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200 shadow-2xs">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-100 text-slate-700 font-extrabold text-[11px] uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-4">Program Studi</th>
                    <th className="py-3.5 px-4">Jenjang</th>
                    <th className="py-3.5 px-4">Akreditasi & Lembaga</th>
                    <th className="py-3.5 px-4">Ketua Prodi (Kaprodi)</th>
                    <th className="py-3.5 px-4">NIDN & Email</th>
                    <th className="py-3.5 px-4 text-center">Mutu OBE</th>
                    <th className="py-3.5 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150">
                  {prodiList.map((p, i) => (
                    <tr key={i} className="hover:bg-sky-50/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 text-xs">{p.name}</div>
                        <div className="text-[10px] text-slate-400">Kode: {p.code}</div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700">
                        {p.jenjang}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${p.badgeColor}`}>
                          {p.akreditasi}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {p.kaprodi}
                      </td>
                      <td className="py-3.5 px-4 text-[11px]">
                        <div>NIDN: <strong className="text-slate-700">{p.nidn}</strong></div>
                        <div className="text-[#0284c7]">{p.emailKaprodi}</div>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="font-black text-[#002b66] text-xs">{p.capaianMutu}</div>
                        <div className="text-[10px] text-emerald-600 font-semibold">EDOM: {p.edomScore.split(' ')[0]}</div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedProdi(p)}
                          className="px-3 py-1.5 rounded-xl bg-sky-50 text-[#0284c7] hover:bg-[#0284c7] hover:text-white font-bold text-[11px] transition-colors cursor-pointer"
                        >
                          Dossier
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. Section Transformasi Kurikulum OBE */}
          <div className="bg-gradient-to-r from-sky-50 to-blue-50/80 rounded-3xl p-6 sm:p-8 border border-sky-100">
            <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase mb-1">
              KURIKULUM BERBASIS CAPAIAN
            </div>
            <h3 className="text-xl font-black text-[#0b1b3d] mb-4">
              Penerapan Outcome-Based Education (OBE) di FKI UMS
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed max-w-3xl mb-6">
              Seluruh program studi di lingkungan FKI UMS menyusun RPS dan instrumen asesmen yang berorientasi pada ketercapaian profil lulusan dan Capaian Pembelajaran Lulusan (CPL).
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-white border border-sky-100 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-3">
                  <Target className="w-5 h-5" />
                </div>
                <div className="font-extrabold text-xs text-slate-900">Constructive Alignment</div>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  Penyelarasan penuh antara CPL, Capaian Pembelajaran Mata Kuliah (CPMK), materi perkuliahan mingguan, serta rubrik ujian tugas.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-sky-100 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div className="font-extrabold text-xs text-slate-900">RPS STAR UMS Terstandar</div>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  Penyusunan 16 sesi tatap muka tervalidasi oleh Gugus Penjaminan Mutu (GPM) sebelum semester perkuliahan dimulai.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-sky-100 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mb-3">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div className="font-extrabold text-xs text-slate-900">Continuous Assessment</div>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  Evaluasi bertahap meliputi tugas proyek, ujian tengah semester, ujian akhir, serta indeks kepuasan mahasiswa (EDOM).
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>
      )}

      {/* ========================================================= */}
      {/* HALAMAN KHUSUS: SIKLUS PPEPP (Lebih Lengkap)              */}
      {/* ========================================================= */}
      {activePage === 'ppepp' && (
      <section id="ppepp-page" className="pt-8 pb-20 bg-slate-50/70 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

          {/* 1. 3 Tingkat Struktur Organisasi Mutu */}
          <div>
            <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase mb-1.5">
              STRUKTUR TATA KELOLA MUTU
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#0b1b3d] tracking-tight mb-6">
              3 Tingkat Penjaminan Mutu Berjenjang UMS
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-sky-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#002b66] text-white flex items-center justify-center font-black text-base mb-4 shadow-xs">
                    <Landmark className="w-6 h-6" />
                  </div>
                  <h3 className="font-extrabold text-base text-[#0b1b3d] mb-1">BPM UMS (Universitas)</h3>
                  <div className="text-xs text-[#0284c7] font-bold mb-3">Badan Penjaminan Mutu</div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Merumuskan kebijakan mutu di tingkat universitas, mengkoordinasikan Audit Mutu Internal (AMI) secara institusional, menstandarisasi instrumen evaluasi pembelajaran tingkat rektorat, dan memfasilitasi akreditasi internasional.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                  <Landmark className="w-3.5 h-3.5 text-slate-400" />
                  <span>Tingkat Rektorat Universitas</span>
                </div>
              </div>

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
                    Unit pelaksana penjaminan mutu di Fakultas Komunikasi dan Informatika yang mengawal monev proses belajar mengajar mingguan, verifikasi berkas RPS sebelum kuliah dimulai, sinkronisasi STAR UMS, dan memimpin Rapat Tinjauan Manajemen (RTM) fakultas.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-bold text-[#0284c7] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0284c7]" />
                  <span>Pengendali Sistem Penjaminan Mutu FKI</span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-base mb-4 shadow-xs">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <h3 className="font-extrabold text-base text-[#0b1b3d] mb-1">UPM Prodi (Program Studi)</h3>
                  <div className="text-xs text-emerald-700 font-bold mb-3">Unit Penjaminan Mutu</div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Unit pelaksana teknis pada masing-masing 6 Program Studi FKI untuk mengawal 16 sesi PBM, bimbingan akademik dosen wali, koordinasi laboratorium, dan tindak lanjut rekomendasi kuesioner mahasiswa di tingkat program studi.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                  <span>Tingkat 6 Program Studi FKI</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Detail 5 Tahap Siklus PPEPP (SN-Dikti) */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
            <div className="max-w-xl mb-6">
              <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase mb-1">
                SIKLUS BERKELANJUTAN SPMI
              </div>
              <h3 className="font-extrabold text-lg sm:text-xl text-[#0b1b3d]">
                Penjelasan 5 Tahap Siklus PPEPP FKI UMS
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Mengacu pada Standar Nasional Pendidikan Tinggi (SN-Dikti) dan Pedoman Mutu UMS.
              </p>
            </div>

            <div className="space-y-4">
              {[
                {
                  code: 'P',
                  stage: '1. Penetapan Standar Mutu (P)',
                  color: 'bg-[#0284c7] text-white',
                  desc: 'Pimpinan fakultas dan prodi menetapkan Standar Kompetensi Lulusan (SKL), Standar Isi, Standar Proses, dan Standar Penilaian. Dosen menyusun RPS 16 sesi berbasis OBE dan rubrik penilaian sebelum semester dimulai.',
                  outputs: ['Dokumen RPS 16 Sesi Terverifikasi GPM', 'Matriks Pemetaan CPL - CPMK', 'Rubrik Penilaian Tugas & Ujian']
                },
                {
                  code: 'P',
                  stage: '2. Pelaksanaan Standar Mutu (P)',
                  color: 'bg-emerald-600 text-white',
                  desc: 'Pelaksanaan 16 sesi perkuliahan sesuai jadwal akademik. Presensi digital tervalidasi melalui sistem STAR UMS setiap sesi, penyelenggaraan praktikum di laboratorium komputer, dan pelaksanaan UTS/UAS.',
                  outputs: ['Presensi Digital STAR UMS ≥ 95%', 'Keterlaksanaan Modul Praktikum Lab', 'Monitoring PBM Mingguan GPM']
                },
                {
                  code: 'E',
                  stage: '3. Evaluasi Pelaksanaan Standar (E)',
                  color: 'bg-amber-600 text-white',
                  desc: 'Pengisian instrumen kuesioner Evaluasi Dosen oleh Mahasiswa (EDOM) di akhir semester, evaluasi ketercapaian nilai CPMK, serta pelaksanaan Audit Mutu Internal (AMI) oleh tim auditor independen BPM UMS.',
                  outputs: ['Laporan Rekapitulasi Skor EDOM', 'Audit Mutu Internal (AMI) Tahunan', 'Data Ketercapaian CPMK Mahasiswa']
                },
                {
                  code: 'P',
                  stage: '4. Pengendalian Standar Mutu (P)',
                  color: 'bg-violet-600 text-white',
                  desc: 'Penyelenggaraan Rapat Tinjauan Manajemen (RTM) Fakultas dan Program Studi untuk membedah temuan ketidaksesuaian (deviasi), menelaah masukan mahasiswa, dan menentukan tindakan korektif.',
                  outputs: ['Berita Acara Rapat Tinjauan Manajemen (RTM)', 'Daftar Temuan Deviasi PBM', 'Rekomendasi Perbaikan Akademik']
                },
                {
                  code: 'P',
                  stage: '5. Peningkatan Standar Mutu (P)',
                  color: 'bg-[#002b66] text-white',
                  desc: 'Perumusan Rencana Tindak Lanjut (RTL) yang terukur, pemutakhiran berkala kurikulum dan bahan ajar, serta peningkatan standar sasaran mutu untuk semester berikutnya menuju keunggulan internasional.',
                  outputs: ['Dokumen Rencana Tindak Lanjut (RTL)', 'Pemutakhiran Kurikulum Berkelanjutan', 'Benchmarking Mutu Bertaraf Global']
                },
              ].map((item, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col md:flex-row gap-4 items-start">
                  <div className={`w-11 h-11 rounded-xl ${item.color} flex items-center justify-center font-black text-lg shrink-0 shadow-xs`}>
                    {item.code}
                  </div>
                  <div className="flex-grow">
                    <h4 className="font-extrabold text-sm text-slate-900 mb-1">{item.stage}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed mb-3">{item.desc}</p>
                    <div className="flex flex-wrap gap-2">
                      {item.outputs.map((out, outIdx) => (
                        <span key={outIdx} className="text-[10.5px] font-semibold bg-white px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700">
                          ✓ {out}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Kalender Siklus Mutu Akademik Tahunan */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
            <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase mb-1">
              TIMELINE OPERASIONAL PENJAMINAN MUTU
            </div>
            <h3 className="text-lg sm:text-xl font-black text-[#0b1b3d] mb-6">
              Kalender Siklus Penjaminan Mutu Tahunan FKI UMS
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-sky-50/60 border border-sky-100">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-5 h-5 text-[#0284c7]" />
                  <h4 className="font-black text-sm text-slate-900">Semester Gasal (September - Januari)</h4>
                </div>
                <ul className="space-y-2 text-xs text-slate-600">
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-[#0284c7]">Sep:</span>
                    <span>Verifikasi berkas RPS 16 sesi dan kesiapan silabus STAR UMS.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-[#0284c7]">Nov:</span>
                    <span>Monitoring proses belajar mengajar tengah semester dan evaluasi presensi UTS.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-[#0284c7]">Des - Jan:</span>
                    <span>Pelaksanaan kuesioner EDOM mahasiswa dan pengawasan Ujian Akhir Semester (UAS).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-[#0284c7]">Jan:</span>
                    <span>Rapat Tinjauan Manajemen (RTM) Semester Gasal dan rumusan rekomendasi.</span>
                  </li>
                </ul>
              </div>

              <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-5 h-5 text-emerald-700" />
                  <h4 className="font-black text-sm text-slate-900">Semester Genap (Februari - Juli)</h4>
                </div>
                <ul className="space-y-2 text-xs text-slate-600">
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-emerald-700">Feb:</span>
                    <span>Penyusunan dan pemutakhiran RPS Genap serta persiapan praktikum laboratorium.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-emerald-700">Apr:</span>
                    <span>Monev ketercapaian pembelajaran tengah semester Genap dan kepatuhan jam kuliah.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-emerald-700">Jun - Jul:</span>
                    <span>Audit Mutu Internal (AMI) oleh BPM UMS dan pengisian kuesioner EDOM akhir tahun.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-emerald-700">Jul:</span>
                    <span>RTM Tahunan Fakultas dan pengesahan Rencana Tindak Lanjut (RTL) tahunan.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

        </div>
      </section>
      )}

      {/* ========================================================= */}
      {/* HALAMAN KHUSUS: STANDAR MUTU PBM (Lebih Lengkap)          */}
      {/* ========================================================= */}
      {activePage === 'standar' && (
      <section id="standar-page" className="pt-8 pb-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

          {/* 1. 5 Indikator Sasaran Mutu Utama */}
          <div>
            <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase mb-1.5">
              TOLOK UKUR KINERJA PEMBELAJARAN
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#0b1b3d] tracking-tight mb-6">
              5 Standar Sasaran Mutu PBM FKI UMS
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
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

          {/* 2. 4 Aspek Evaluasi Dosen oleh Mahasiswa (EDOM) */}
          <div className="bg-slate-50/80 rounded-3xl p-6 sm:p-8 border border-slate-200">
            <div className="mb-6">
              <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase mb-1">
                INSTRUMEN PENILAIAN MAHASISWA
              </div>
              <h3 className="text-xl font-black text-[#0b1b3d]">
                4 Aspek Evaluasi Dosen oleh Mahasiswa (EDOM)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Setiap akhir semester, seluruh mahasiswa aktif menilai kinerja dosen pengampu secara anonim dan obyektif melalui instrumen baku.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-black text-xs mb-3">
                  01
                </div>
                <h4 className="font-extrabold text-xs text-slate-900 mb-1">Kompetensi Pedagogik</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Kejelasan penyampaian materi perkuliahan, ketepatan metode ajar, pemanfaatan media e-learning, serta kejelasan pemberian tugas dan ujian.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-xs mb-3">
                  02
                </div>
                <h4 className="font-extrabold text-xs text-slate-900 mb-1">Kompetensi Profesional</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Penguasaan materi bidang ilmu komunikasi dan informatika mutakhir, penyisipan hasil riset dalam kuliah, serta wawasan penerapan industri.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-black text-xs mb-3">
                  03
                </div>
                <h4 className="font-extrabold text-xs text-slate-900 mb-1">Kompetensi Kepribadian</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Kedisiplinan waktu kehadiran di kelas, keteladanan akhlak dan etika akademik, serta objektivitas dan transparansi pemberian nilai akhir.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-black text-xs mb-3">
                  04
                </div>
                <h4 className="font-extrabold text-xs text-slate-900 mb-1">Kompetensi Sosial & AIK</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Komunikasi santun kepada mahasiswa, kesediaan membimbing di luar jam kelas, serta penanaman nilai-nilai Al-Islam dan Kemuhammadiyahan.
                </p>
              </div>
            </div>
          </div>

          {/* 3. Alur Pengendalian & Tindak Lanjut SOP */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
            <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase mb-1.5">
              STANDAR OPERASIONAL PROSEDUR
            </div>
            <h3 className="text-lg sm:text-xl font-black text-[#0b1b3d] tracking-tight mb-6">
              Mekanisme Pemantauan & Tindak Lanjut Mutu
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#002b66] text-white flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900">1. Perekaman Data Digital</div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                    Pelaksanaan 16 sesi tatap muka dan presensi dosen-mahasiswa terekam secara otomatis melalui sistem STAR UMS setiap minggu.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#0284c7] text-white flex items-center justify-center shrink-0">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900">2. Evaluasi Mahasiswa & AMI</div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                    Kuesioner EDOM diisi mahasiswa pada masa minggu tenang, lalu direkapitulasi bersama temuan Audit Mutu Internal (AMI) tahunan.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <FileCheck2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900">3. RTM & Tindak Lanjut (RTL)</div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                    Temuan dibahas dalam Rapat Tinjauan Manajemen (RTM) Fakultas dan dirumuskan menjadi Rencana Tindak Lanjut (RTL) yang dapat diakses di portal.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>
      )}

      {/* ========================================================= */}
      {/* HALAMAN KHUSUS: KOMITMEN DEKANAT (Lebih Lengkap & Faktual)*/}
      {/* ========================================================= */}
      {activePage === 'dekanat' && (
      <section id="dekanat-page" className="pt-8 pb-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">

          {/* 1. Sambutan & Profil Dekan */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 bg-gradient-to-tr from-[#0b1b3d] to-[#0284c7] rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
              <div className="relative w-32 h-32 mx-auto mb-4">
                <img 
                  src={dekanEndahSudarmilah} 
                  alt="Dr. Ir. Endah Sudarmilah, S.T., M.Eng. - Dekan FKI UMS" 
                  className="w-32 h-32 rounded-full object-cover object-top border-4 border-white/50 shadow-xl ring-4 ring-sky-300/30"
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
                  ✓ Kurikulum OBE
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase">
                KOMITMEN MUTU FAKULTAS
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0b1b3d] tracking-tight leading-tight">
                Membangun Budaya Mutu Berkelanjutan di Seluruh Program Studi
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                Fakultas Komunikasi dan Informatika terus menjaga kepercayaan publik, mitra industri, dan orang tua mahasiswa melalui penyelenggaraan perkuliahan yang terpantau secara transparan, profesional, dan akuntabel.
              </p>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                Melalui penguatan Gugus Penjaminan Mutu (GPM) dan sinkronisasi sistem informasi akademik, seluruh proses evaluasi pembelajaran (EDOM, 16 sesi RPS, dan RTL) dapat dipantau langsung secara real-time.
              </p>
            </div>
          </div>

          {/* 2. Struktur Pimpinan Dekanat Resmi FKI UMS (Faktual dari UMS) */}
          <div className="bg-slate-50/90 rounded-3xl p-6 sm:p-8 border border-slate-200">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase mb-1">
                STRUKTUR PIMPINAN FAKULTAS
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-[#0b1b3d]">
                Pimpinan Dekanat & Penjaminan Mutu FKI UMS
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Susunan resmi pimpinan Fakultas Komunikasi dan Informatika Universitas Muhammadiyah Surakarta.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                { role: 'Dekan Fakultas', name: 'Dr. Ir. Endah Sudarmilah, S.T., M.Eng.', bidang: 'Pemimpin Eksekutif & Penanggung Jawab Kebijakan Strategis', icon: Award, color: 'bg-[#002b66]' },
                { role: 'Wakil Dekan I', name: 'Endang Wahyu Pamungkas, S.Kom., M.Kom., Ph.D.', bidang: 'Bidang Akademik, Riset, Publikasi, & Kurikulum OBE', icon: BookOpen, color: 'bg-[#0284c7]' },
                { role: 'Wakil Dekan II', name: 'Devi Afriyantari Puspa Putri, S.Kom., M.Sc.', bidang: 'Bidang Keuangan, Administrasi Umum, SDM, & Pengelolaan Aset', icon: Building2, color: 'bg-emerald-600' },
                { role: 'Wakil Dekan III', name: 'Ahmada Auliya Rahman, S.I.Kom., M.Pd.', bidang: 'Bidang Kemahasiswaan, Alumni, & Nilai Al-Islam Kemuhammadiyahan', icon: UserCheck, color: 'bg-amber-600' },
                { role: 'Ketua Gugus Penjaminan Mutu', name: 'Maryam, S.Kom., M.Eng.', bidang: 'Audit Mutu Internal, Pengawalan Siklus PPEPP, & Monev PBM FKI', icon: ShieldCheck, color: 'bg-violet-600' },
              ].map((leader, lIdx) => {
                const LeaderIcon = leader.icon;
                return (
                  <div key={lIdx} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-10 h-10 rounded-xl ${leader.color} text-white flex items-center justify-center font-black shrink-0`}>
                        <LeaderIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[10px] font-black uppercase tracking-wider text-[#0284c7]">{leader.role}</div>
                        <h4 className="font-extrabold text-xs text-slate-900 leading-snug">{leader.name}</h4>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed border-t border-slate-100 pt-2.5">
                      {leader.bidang}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Visi & Misi Resmi FKI UMS (Tahun 2029) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 p-6 sm:p-7 rounded-3xl bg-[#001f4d] text-white shadow-lg">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider mb-2">
                <Compass className="w-4 h-4" />
                <span>Visi Resmi FKI UMS (2029)</span>
              </div>
              <p className="text-sm font-semibold leading-relaxed text-sky-100 italic mt-2">
                "Pada tahun 2029, Fakultas Komunikasi dan Informatika menjadi pusat pendidikan dan pengembangan IPTEKS di bidang komunikasi dan informatika yang Islami dan memberi arah perubahan."
              </p>
            </div>

            <div className="md:col-span-7 space-y-3">
              <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase">
                MISI PENYELENGGARAAN FAKULTAS
              </div>
              <h3 className="text-xl font-black text-[#0b1b3d]">
                Misi Strategis FKI UMS
              </h3>
              <div className="space-y-2.5 pt-1 text-xs text-slate-600">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-blue-100 text-[#0284c7] font-bold text-xs flex items-center justify-center shrink-0">1</span>
                  <p className="leading-relaxed">Mendidik mahasiswa agar menguasai iptek di bidang komunikasi dan informatika berdasarkan nilai-nilai keislaman.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-blue-100 text-[#0284c7] font-bold text-xs flex items-center justify-center shrink-0">2</span>
                  <p className="leading-relaxed">Menyelenggarakan kegiatan penelitian dalam bidang komunikasi dan informatika, baik teoritis maupun terapan.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-blue-100 text-[#0284c7] font-bold text-xs flex items-center justify-center shrink-0">3</span>
                  <p className="leading-relaxed">Menyelenggarakan pelayanan kepada masyarakat sebagai bentuk pengabdian.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-blue-100 text-[#0284c7] font-bold text-xs flex items-center justify-center shrink-0">4</span>
                  <p className="leading-relaxed">Menjalin dan meningkatkan kerjasama yang berkelanjutan dengan pihak terkait di tingkat regional, nasional maupun internasional.</p>
                </div>
                <div className="pt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                  <span className="font-medium text-slate-700">Sumber Data Resmi:</span>
                  <span>Dokumen Renstra & Portal Resmi FKI UMS (</span>
                  <a
                    href="https://fki.ums.ac.id/visi-misi-dan-tujuan/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#0284c7] hover:underline font-semibold"
                  >
                    fki.ums.ac.id/visi-misi-dan-tujuan
                  </a>
                  <span>)</span>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Sarana & Fasilitas Penunjang Kampus 2 UMS */}
          <div className="bg-slate-50/90 rounded-3xl p-6 sm:p-8 border border-slate-200">
            <div className="text-xs font-bold text-[#0284c7] tracking-[0.2em] uppercase mb-1">
              INFRASTRUKTUR PENJAMINAN MUTU
            </div>
            <h3 className="text-xl font-black text-[#0b1b3d] mb-6">
              Fasilitas Akademik & Laboratorium di Kampus 2 UMS
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <div className="font-bold text-xs text-slate-900 mb-1">Gedung FKI UMS (Gedung J)</div>
                <p className="text-[11px] text-slate-500">Pusat perkantoran Dekanat, ruang kuliah ber-AC, dan ruang Gugus Penjaminan Mutu (GPM).</p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <div className="font-bold text-xs text-slate-900 mb-1">Lab Rekayasa Perangkat Lunak & AI</div>
                <p className="text-[11px] text-slate-500">Komputasi performa tinggi untuk praktikum coding, deep learning, dan rekayasa software.</p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <div className="font-bold text-xs text-slate-900 mb-1">Lab Jaringan & Keamanan Siber</div>
                <p className="text-[11px] text-slate-500">Perangkat simulator jaringan router, switch, server cloud, dan lab forensik digital.</p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <div className="font-bold text-xs text-slate-900 mb-1">Lab Sistem Informasi Enterprise</div>
                <p className="text-[11px] text-slate-500">Simulasi enterprise resource planning (ERP), business intelligence, dan data analytics.</p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <div className="font-bold text-xs text-slate-900 mb-1">Studio TV & Penyiaran Digital</div>
                <p className="text-[11px] text-slate-500">Fasilitas produksi siaran audiovisual, podcast, dan laboratorium komunikasi strategis.</p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <div className="font-bold text-xs text-slate-900 mb-1">Ruang RTM & Penjaminan Mutu</div>
                <p className="text-[11px] text-slate-500">Ruang rapat representatif untuk Rapat Tinjauan Manajemen dan sidang monev fakultas.</p>
              </div>
            </div>
          </div>

        </div>
      </section>
      )}

      {/* ========================================================= */}
      {/* HALAMAN: LOGIN PORTAL FKI (HALAMAN RESMI KHUSUS)          */}
      {/* ========================================================= */}
      {activePage === 'login' && (
        <section className="relative min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#001433] via-[#001f4d] to-[#002b66] overflow-hidden">
          {/* Ambient Glows */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#045cb4]/25 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

          {/* Background Wall Photography (Very Soft Ambient) */}
          <img
            src={bannerFkiWall}
            alt="Lobi FKI UMS"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-15 filter blur-[1px] pointer-events-none"
          />

          <div className="max-w-md w-full relative z-10 animate-in fade-in zoom-in-95 duration-300">
            {/* Card Login */}
            <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-white/30 overflow-hidden">
              {/* Header Card */}
              <div className="bg-gradient-to-r from-[#001738] via-[#00224f] to-[#013575] text-white p-6 text-center border-b-2 border-[#0284c7] relative">
                <div className="flex items-center justify-center mb-3.5">
                  <img
                    src={logoFkiWhiteBanner}
                    alt="UMS - Fakultas Komunikasi dan Informatika"
                    className="h-10 w-auto object-contain drop-shadow-xs"
                  />
                </div>
                <h2 className="text-lg font-black tracking-tight text-white">
                  Login Portal Penjaminan Mutu
                </h2>
                <p className="text-[11px] text-sky-200 mt-1">
                  Fakultas Komunikasi dan Informatika UMS
                </p>
              </div>

              {/* Form Body */}
              <div className="p-6 sm:p-7">
                {/* Notice Info Box */}
                <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200/80 mb-5 text-[11.5px] text-sky-900 leading-relaxed flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-[#0284c7] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#002b66]">Informasi Akun Dosen:</span> Gunakan email resmi UMS (<code className="font-semibold text-[#0284c7]">@ums.ac.id</code>) dan kata sandi awal <code className="bg-white px-1.5 py-0.5 rounded font-mono font-bold text-slate-800 border border-sky-200">1234578</code>.
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs mb-4 flex items-start gap-2 animate-in fade-in">
                    <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleDedicatedLogin} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1.5">
                      Email Resmi UMS (@ums.ac.id)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        type="email"
                        required
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="contoh: maryam@ums.ac.id"
                        autoComplete="username"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0284c7] focus:border-transparent outline-none transition-all font-medium text-slate-800 bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1.5">
                      Kata Sandi
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="Masukkan kata sandi"
                        autoComplete="current-password"
                        className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0284c7] focus:border-transparent outline-none transition-all font-medium text-slate-800 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                        title={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isLoggingIn}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#002b66] to-[#0284c7] hover:from-[#001f4d] hover:to-[#0369a1] text-white font-extrabold text-xs shadow-lg shadow-sky-950/20 hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isLoggingIn ? (
                        <span>Memverifikasi Akun...</span>
                      ) : (
                        <>
                          <LogIn className="w-4 h-4" />
                          <span>Masuk ke Dashboard Sistem</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* Back to Portal Link */}
                <div className="mt-6 pt-4 border-t border-slate-100 text-center">
                  <button
                    type="button"
                    onClick={() => navigateTo('beranda')}
                    className="text-xs text-slate-500 hover:text-[#0284c7] font-semibold transition-colors cursor-pointer"
                  >
                    &larr; Kembali ke Halaman Beranda Utama
                  </button>
                </div>
              </div>
            </div>

            {/* Official Support Info */}
            <div className="mt-4 text-center text-[11px] text-sky-200/80">
              Kendala autentikasi? Hubungi Tim IT GPM FKI Kampus 2 UMS
            </div>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* 6. PORTAL ACCESS & LIVE UI DASHBOARD PREVIEW              */}
      {/* ========================================================= */}
      {activePage !== 'login' && (
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="bg-gradient-to-br from-slate-50 via-sky-50/75 to-blue-100/45 rounded-3xl p-6 sm:p-10 lg:p-12 border border-sky-200/80 shadow-sm relative overflow-hidden">
            {/* Ambient subtle background decoration */}
            <div className="absolute -top-20 -right-20 w-72 h-72 bg-sky-300/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-[#002b66]/5 rounded-full blur-3xl pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-10">

              {/* Left Column: Authentic Mini UI Preview of Dashboard Monev FKI */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl overflow-hidden shadow-2xl border border-slate-200/90 bg-white transform hover:-translate-y-0.5 transition-transform duration-300">
                  {/* Browser / Window Top Bar */}
                  <div className="bg-[#0b1b3d] px-3.5 py-2.5 flex items-center justify-between border-b border-white/10">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400/90" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400/90" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/90" />
                    </div>
                    <div className="bg-white/10 px-3 py-0.5 rounded-md text-[10px] text-sky-100 font-medium tracking-tight flex items-center gap-1.5">
                      <Lock className="w-2.5 h-2.5 text-emerald-300" />
                      <span>monev.fki.ums.ac.id/dashboard</span>
                    </div>
                    <div className="text-[9px] font-bold text-amber-300 uppercase tracking-wider hidden sm:block">
                      Gasal 2026/2027
                    </div>
                  </div>

                  {/* Mini Shell: Left Navy Sidebar + Main Dashboard Content */}
                  <div className="grid grid-cols-12 bg-[#f8fafc]">
                    {/* Mini Sidebar */}
                    <div className="col-span-3 bg-[#081530] text-slate-300 p-2.5 space-y-1.5 hidden sm:block border-r border-slate-800/40">
                      <div className="flex items-center gap-1.5 pb-2 mb-1.5 border-b border-white/10">
                        <img src={logoUms} alt="UMS" className="w-4 h-4 object-contain brightness-125" />
                        <span className="text-[9px] font-extrabold text-white tracking-tight truncate">FKI UMS</span>
                      </div>
                      <div className="px-2 py-1 rounded-md bg-white text-[#0b1b3d] font-bold text-[9px] shadow-2xs truncate">
                        Dashboard Monev
                      </div>
                      <div className="px-2 py-1 rounded-md text-[9px] text-slate-400 truncate">
                        Perkuliahan STAR
                      </div>
                      <div className="px-2 py-1 rounded-md text-[9px] text-slate-400 truncate">
                        Pengolahan Mutu
                      </div>
                      <div className="px-2 py-1 rounded-md text-[9px] text-slate-400 truncate">
                        Evaluasi & RTL
                      </div>
                      <div className="px-2 py-1 rounded-md text-[9px] text-slate-400 truncate">
                        Laporan AMI
                      </div>
                    </div>

                    {/* Mini Dashboard Body */}
                    <div className="col-span-12 sm:col-span-9 p-3.5 space-y-3">
                      {/* Header bar */}
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                        <div>
                          <div className="text-[11px] font-black text-[#0b1b3d] leading-tight">
                            Dashboard Capaian Mutu FKI
                          </div>
                          <div className="text-[9px] text-slate-500">
                            Pemantauan Standar, EDOM &amp; 6 Program Studi
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9px] font-bold shrink-0">
                          Siklus PPEPP Aktif
                        </span>
                      </div>

                      {/* 4 KPI Mini Cards */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <div className="bg-white rounded-xl p-2 border border-slate-200/80 shadow-2xs">
                          <div className="text-[8.5px] text-slate-500 font-semibold">Standar Mutu</div>
                          <div className="text-xs font-black text-[#0b1b3d] mt-0.5">90.9%</div>
                          <div className="text-[8px] text-emerald-600 font-bold">10/11 Standar</div>
                        </div>
                        <div className="bg-white rounded-xl p-2 border border-slate-200/80 shadow-2xs">
                          <div className="text-[8.5px] text-slate-500 font-semibold">Rerata EDOM</div>
                          <div className="text-xs font-black text-[#0b1b3d] mt-0.5">3.80</div>
                          <div className="text-[8px] text-amber-600 font-bold">Skala 4.00</div>
                        </div>
                        <div className="bg-white rounded-xl p-2 border border-slate-200/80 shadow-2xs">
                          <div className="text-[8.5px] text-slate-500 font-semibold">Agenda RTL</div>
                          <div className="text-xs font-black text-[#0b1b3d] mt-0.5">6</div>
                          <div className="text-[8px] text-sky-600 font-bold">2 Terverifikasi</div>
                        </div>
                        <div className="bg-white rounded-xl p-2 border border-slate-200/80 shadow-2xs">
                          <div className="text-[8.5px] text-slate-500 font-semibold">Sesi RPS</div>
                          <div className="text-xs font-black text-[#0b1b3d] mt-0.5">99.1%</div>
                          <div className="text-[8px] text-emerald-600 font-bold">16 Sesi STAR</div>
                        </div>
                      </div>

                      {/* Mini Matriks Ketercapaian Prodi */}
                      <div className="bg-white rounded-xl p-2.5 border border-slate-200/80 shadow-2xs space-y-2">
                        <div className="flex items-center justify-between text-[9px] font-bold text-[#0b1b3d]">
                          <span>Matriks Ketercapaian 6 Prodi</span>
                          <span className="text-[#0284c7]">Real-Time</span>
                        </div>
                        <div className="space-y-1.5">
                          {[
                            { name: 'S1 Teknik Informatika', pct: '100%', w: 'w-full', edom: '3.78' },
                            { name: 'S1 Ilmu Komunikasi', pct: '100%', w: 'w-full', edom: '3.83' },
                            { name: 'S1 Sistem Informasi', pct: '100%', w: 'w-full', edom: '3.82' },
                            { name: 'S2 & S3 Informatika', pct: '100%', w: 'w-full', edom: '3.81' },
                          ].map((row) => (
                            <div key={row.name} className="grid grid-cols-12 items-center gap-2 text-[8.5px]">
                              <span className="col-span-5 font-semibold text-slate-700 truncate">{row.name}</span>
                              <div className="col-span-4 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div className={`h-full bg-[#0284c7] rounded-full ${row.w}`} />
                              </div>
                              <span className="col-span-1 font-bold text-slate-600 text-right">{row.pct}</span>
                              <span className="col-span-2 text-right font-bold text-amber-600">★ {row.edom}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Official Access & Login Info */}
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-sky-200/90 text-[#0284c7] font-bold text-[11px] shadow-2xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0284c7]" />
                  <span className="uppercase tracking-wider">PORTAL MONEV TERINTEGRASI FKI UMS</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-[#0b1b3d] tracking-tight leading-tight">
                  Akses Portal Evaluasi &amp;{' '}
                  <span className="text-[#0284c7]">Tindak Lanjut Mutu</span>
                </h2>

                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                  Dikhususkan bagi Dekanat, Ketua Program Studi, Gugus Penjaminan Mutu (GPM), dan Dosen Pengampu FKI UMS untuk memantau capaian 16 sesi RPS, skor EDOM mahasiswa, dan agenda RTL secara real-time.
                </p>

                {/* Operational Guide Pills */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <div className="flex items-start gap-2.5 bg-white/90 border border-slate-200/80 rounded-xl p-3">
                    <Mail className="w-4 h-4 text-[#0284c7] shrink-0 mt-0.5" />
                    <div className="text-[11px] leading-snug">
                      <div className="font-bold text-[#0b1b3d]">Email Resmi UMS</div>
                      <div className="text-slate-500">Login memakai akun <code className="font-semibold text-[#0284c7]">@ums.ac.id</code></div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 bg-white/90 border border-slate-200/80 rounded-xl p-3">
                    <KeyRound className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-[11px] leading-snug">
                      <div className="font-bold text-[#0b1b3d]">Keamanan Akun Dosen</div>
                      <div className="text-slate-500">Sandi awal <code className="font-mono font-bold text-slate-700">1234578</code> &amp; wajib ganti</div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigateTo('login')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#002b66] hover:bg-[#045cb4] text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all cursor-pointer group"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Masuk ke Portal Dosen &amp; GPM</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('ppepp')}
                    className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs border border-slate-200 transition-colors cursor-pointer"
                  >
                    <span>Pelajari Siklus PPEPP</span>
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>
      )}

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
                <span>Buka Form Login Kaprodi Ini</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
