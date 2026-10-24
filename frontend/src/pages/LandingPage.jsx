import React, { useState } from 'react';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';
import logoUms from '../assets/logo/logo-ums.png';
import logoFki from '../assets/logo/logo-fki.png';
import heroStudent3d from '../assets/hero-student-3d.jpg';
import ctaLaptopMockup from '../assets/cta-laptop-mockup.jpg';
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
  Info
} from 'lucide-react';

export default function LandingPage() {
  const { loginWithDemo } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('quick'); // 'quick' | 'form'
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedProdi, setSelectedProdi] = useState(null);
  const [activeSpmiSection, setActiveSpmiSection] = useState('struktur'); // 'struktur' | 'ppepp' | 'indikator'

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
      kaprodi: 'Dedi Gunawan, S.T., M.Sc., Ph.D.',
      nidn: '0614058201',
      emailKaprodi: 'dedi.gunawan@ums.ac.id',
      desc: 'Pendidikan komputasi bereputasi internasional dengan keunggulan rekayasa perangkat lunak, sistem cerdas, dan keamanan siber.',
      capaianMutu: '94.2%',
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
      kaprodi: 'Sidiq Setyawan, S.I.Kom., M.I.Kom.',
      nidn: '0628048402',
      emailKaprodi: 'sidiq.setyawan@ums.ac.id',
      desc: 'Mencetak komunikator profesional berdaya saing global di bidang public relations, penyiaran digital, dan media strategis.',
      capaianMutu: '92.8%',
      totalDosen: '22 Dosen NIDN',
      totalKelas: '16 Kelas PBM',
      fokus: ['Public Relations', 'Digital Broadcasting', 'Strategic Communication', 'Creative Media']
    },
    {
      code: 'SI',
      name: 'S1 Sistem Informasi',
      jenjang: 'Sarjana (S1)',
      akreditasi: 'Baik Sekali',
      badgeColor: 'bg-violet-50 text-violet-700 border-violet-200',
      iconBg: 'bg-violet-500',
      icon: Layers,
      kaprodi: 'Dr. Eng. Yusuf Sulistyo Nugroho, S.T., M.Eng.',
      nidn: '0614078701',
      emailKaprodi: 'yusuf.sulistyo@ums.ac.id',
      desc: 'Integrasi teknologi informasi dengan proses bisnis cerdas, tata kelola IT korporasi, dan analitika data enterprise.',
      capaianMutu: '90.5%',
      totalDosen: '8 Dosen NIDN',
      totalKelas: '5 Kelas PBM',
      fokus: ['Enterprise Systems', 'Business Intelligence', 'IT Governance', 'Big Data Analytics']
    },
    {
      code: 'AI',
      name: 'S1 Kecerdasan Buatan (AI)',
      jenjang: 'Sarjana (S1)',
      akreditasi: 'Program Baru FKI',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
      iconBg: 'bg-amber-500',
      icon: Cpu,
      kaprodi: 'Widi Widayat, S.Kom., M.Eng.',
      nidn: '0612089201',
      emailKaprodi: 'widi.widayat@ums.ac.id',
      desc: 'Program studi pionir AI di lingkungan PTMA, berfokus pada deep learning, computer vision, NLP, dan robotika cerdas.',
      capaianMutu: '91.0%',
      totalDosen: '4 Dosen NIDN',
      totalKelas: '2 Kelas PBM',
      fokus: ['Machine Learning', 'Computer Vision', 'Natural Language Processing', 'Autonomous Systems']
    },
    {
      code: 'MKom',
      name: 'S2 Magister Informatika',
      jenjang: 'Magister (S2)',
      akreditasi: 'Pascasarjana',
      badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
      iconBg: 'bg-rose-500',
      icon: Settings2,
      kaprodi: 'Dr. Fajar Suryawan, S.T., M.Eng.Sc.',
      nidn: '0612067701',
      emailKaprodi: 'fajar.suryawan@ums.ac.id',
      desc: 'Pendidikan magister riset komputasi terapan, publikasi ilmiah internasional bereputasi, dan solusi sains data.',
      capaianMutu: '89.5%',
      totalDosen: '6 Dosen NIDN',
      totalKelas: '3 Kelas PBM',
      fokus: ['Applied Computing Research', 'Data Science', 'Scopus Indexed Publication', 'Advanced Algorithms']
    },
    {
      code: 'DrKom',
      name: 'S3 Doktor Informatika',
      jenjang: 'Doktor (S3)',
      akreditasi: 'Program Doktoral',
      badgeColor: 'bg-sky-50 text-sky-700 border-sky-200',
      iconBg: 'bg-sky-600',
      icon: GraduationCap,
      kaprodi: 'Prof. Heru Supriyono, M.Sc., Ph.D.',
      nidn: '0603097101',
      emailKaprodi: 'heru.supriyono@ums.ac.id',
      desc: 'Jenjang doktoral tertinggi untuk menghasilkan peneliti, ilmuwan, dan akademisi unggul dengan karya ilmiah bereputasi global (Q1).',
      capaianMutu: '93.1%',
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
    <div className="min-h-screen bg-white font-sans text-slate-800 selection:bg-[#0284c7]/20 selection:text-[#002b66]">
      {/* ========================================================= */}
      {/* 1. CLEAN WHITE HEADER & NAVBAR (Sesuai Referensi)         */}
      {/* ========================================================= */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          {/* Logo Brand: UMS & FKI */}
          <div className="flex items-center gap-3">
            <img src={logoUms} alt="Logo UMS" className="h-10 w-auto object-contain shrink-0" />
            <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>
            <img src={logoFki} alt="Logo FKI" className="h-9 w-auto object-contain shrink-0" />
            <div>
              <div className="font-extrabold text-xs sm:text-sm text-[#0b1b3d] tracking-tight leading-tight">
                FAKULTAS KOMUNIKASI & INFORMATIKA
              </div>
              <div className="text-[10px] text-[#0284c7] font-semibold tracking-wide">
                UNIVERSITAS MUHAMMADIYAH SURAKARTA
              </div>
            </div>
          </div>

          {/* Navigation Links (Center) */}
          <nav className="hidden lg:flex items-center gap-7 text-xs font-semibold text-slate-600">
            <a href="#beranda" className="text-[#0284c7] hover:text-[#0369a1] transition-colors">
              Beranda
            </a>
            <a href="#layanan" className="hover:text-[#0284c7] transition-colors">
              Program Studi
            </a>
            <a href="#spmi" className="hover:text-[#0284c7] transition-colors">
              Tata Kelola SPMI
            </a>
            <a href="#indikator" className="hover:text-[#0284c7] transition-colors">
              Indikator Mutu
            </a>
            <a href="#tentang" className="hover:text-[#0284c7] transition-colors">
              Komitmen Dekanat
            </a>
          </nav>

          {/* Right Area: Phone badge & CTA Pill Button */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-600">
              <div className="w-7 h-7 rounded-full bg-sky-50 text-[#0284c7] flex items-center justify-center">
                <Phone className="w-3.5 h-3.5" />
              </div>
              <span className="text-[11.5px]">+62 271 717417</span>
            </div>

            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="px-5 py-2.5 bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold text-xs rounded-full shadow-xs hover:shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>Masuk Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* 2. HERO SECTION (Layout 2 Kolom Sesuai Referensi Gambar)   */}
      {/* ========================================================= */}
      <section id="beranda" className="relative pt-12 pb-24 sm:pt-16 sm:pb-32 bg-gradient-to-b from-[#f8fbfe] via-[#f0f7fc]/70 to-white overflow-hidden">
        {/* Soft background ambient shapes */}
        <div className="absolute top-10 right-10 w-96 h-96 bg-sky-200/30 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-10 left-10 w-80 h-80 bg-blue-100/40 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            
            {/* Left Column: Heading, Subtitle, CTA Button, Stack of Books */}
            <div className="lg:col-span-7 space-y-6">
              {/* Micro-tag */}
              <div className="flex items-center gap-2 text-xs font-bold text-[#0284c7] tracking-[0.25em] uppercase">
                <span>MUTU</span>
                <span>→</span>
                <span>OBE</span>
                <span>→</span>
                <span>REPUTASI</span>
              </div>

              {/* Main Headline: Two-tone Bold */}
              <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-black text-[#0b1b3d] tracking-tight leading-[1.12]">
                Keunggulan Akademik
                <span className="block text-[#0284c7] mt-1.5">Budaya Mutu FKI</span>
              </h1>

              {/* Sub-paragraph */}
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-xl">
                Kami mengawal proses belajar mengajar 6 program studi, keterpenuhan 16 sesi RPS, dan evaluasi EDOM mahasiswa berlandaskan Outcome-Based Education (OBE) di Universitas Muhammadiyah Surakarta.
              </p>

              {/* Primary CTA Button */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setIsLoginModalOpen(true)}
                  className="px-8 py-3.5 bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold rounded-full text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2.5 cursor-pointer group"
                >
                  <span>Akses Portal SPMI</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <a
                  href="#layanan"
                  className="px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-full text-xs sm:text-sm border border-slate-200 shadow-2xs hover:shadow-xs transition-all flex items-center gap-2"
                >
                  <span>Jelajahi 6 Program Studi</span>
                </a>
              </div>

              {/* Stack of 3 Books (Sesuai tumpukan buku di gambar referensi) */}
              <div className="pt-4">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <BookMarked className="w-3.5 h-3.5 text-[#0284c7]" />
                  <span>Landasan Baku Penjaminan Mutu FKI UMS:</span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 max-w-lg">
                  <div className="px-3.5 py-2 bg-[#0284c7] text-white rounded-xl text-[11px] font-bold shadow-xs flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-white"></span>
                    <span>Kurikulum OBE & 16 Sesi RPS</span>
                  </div>
                  <div className="px-3.5 py-2 bg-[#002b66] text-white rounded-xl text-[11px] font-bold shadow-xs flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-300"></span>
                    <span>Evaluasi EDOM Mahasiswa</span>
                  </div>
                  <div className="px-3.5 py-2 bg-slate-800 text-white rounded-xl text-[11px] font-bold shadow-xs flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    <span>Siklus PPEPP & AMI UMS</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: 3D Illustration & Floating Badges */}
            <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
              <div className="relative w-full max-w-md">
                {/* 3D Illustration Main Render */}
                <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-sky-900/10 border-4 border-white bg-white">
                  <img 
                    src={heroStudent3d} 
                    alt="Mahasiswa dan Penjaminan Mutu FKI UMS 3D" 
                    className="w-full h-auto object-cover transform hover:scale-102 transition-transform duration-500"
                  />
                </div>

                {/* Floating Badge 1: Akreditasi Unggul (Top Right) */}
                <div className="absolute -top-4 -right-4 sm:-right-6 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-lg border border-sky-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0284c7] to-cyan-400 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Rocket className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-extrabold text-xs text-[#0b1b3d]">Akreditasi Unggul</div>
                    <div className="text-[10px] text-slate-500 font-semibold">LAM-INFOKOM & BAN-PT</div>
                  </div>
                </div>

                {/* Floating Badge 2: Presensi STAR & 16 Sesi (Bottom Left) */}
                <div className="absolute -bottom-4 -left-4 sm:-left-6 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-lg border border-emerald-100 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-extrabold text-xs text-[#0b1b3d]">Siklus PBM Terpenuhi</div>
                    <div className="text-[10px] text-emerald-600 font-semibold">16 Sesi RPS & STAR UMS</div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. FLOATING METRICS BAR (4 Item Kartu Sesuai Referensi)   */}
      {/* ========================================================= */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-14 relative z-20">
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/60 border border-slate-100 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          
          {/* Stat 1: 6 Program Studi */}
          <div className="flex items-center gap-4">
            <div className="w-13 h-13 rounded-full bg-cyan-50 text-[#0284c7] flex items-center justify-center shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-[#0b1b3d]">6</div>
              <div className="text-xs font-bold text-slate-700">Program Studi</div>
              <div className="text-[10.5px] text-slate-400">Jenjang S1, S2, & S3</div>
            </div>
          </div>

          {/* Stat 2: 64+ Dosen Ber-NIDN */}
          <div className="flex items-center gap-4">
            <div className="w-13 h-13 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-[#0b1b3d]">64+</div>
              <div className="text-xs font-bold text-slate-700">Dosen Ber-NIDN</div>
              <div className="text-[10.5px] text-slate-400">Tervalidasi PDDikti & UMS</div>
            </div>
          </div>

          {/* Stat 3: 45+ Kelas STAR UMS */}
          <div className="flex items-center gap-4">
            <div className="w-13 h-13 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-[#0b1b3d]">45+</div>
              <div className="text-xs font-bold text-slate-700">Kelas Perkuliahan</div>
              <div className="text-[10.5px] text-slate-400">16 Sesi RPS Terpenuhi</div>
            </div>
          </div>

          {/* Stat 4: 90.9% Capaian Mutu PPEPP */}
          <div className="flex items-center gap-4">
            <div className="w-13 h-13 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Star className="w-6 h-6 fill-amber-500 text-amber-500" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-[#0b1b3d]">90.9%</div>
              <div className="text-xs font-bold text-slate-700">Capaian Mutu</div>
              <div className="text-[10.5px] text-slate-400">Siklus PPEPP Berkelanjutan</div>
            </div>
          </div>

        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. SECTION: WHY CHOOSE / 6 PROGRAM STUDI CARDS GRID       */}
      {/* ========================================================= */}
      <section id="layanan" className="py-20 sm:py-28 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header (Centered Sesuai Referensi) */}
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

          {/* 6 Cards Grid (2 baris x 3 kolom persis seperti referensi Gyanastra) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {prodiList.map((prodi, idx) => {
              const IconComponent = prodi.icon;
              return (
                <div
                  key={idx}
                  onClick={() => setSelectedProdi(prodi)}
                  className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-150 shadow-sm hover:shadow-xl hover:border-sky-300 transition-all duration-300 flex flex-col justify-between group cursor-pointer relative"
                >
                  <div>
                    {/* Top Row: Colored Square Icon + Title */}
                    <div className="flex items-start gap-4 mb-4">
                      <div className={`w-14 h-14 rounded-2xl ${prodi.iconBg} text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform`}>
                        <IconComponent className="w-7 h-7" />
                      </div>
                      <div className="min-w-0">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border mb-1 ${prodi.badgeColor}`}>
                          {prodi.akreditasi}
                        </span>
                        <h3 className="font-extrabold text-base sm:text-lg text-[#0b1b3d] group-hover:text-[#0284c7] transition-colors leading-snug">
                          {prodi.name}
                        </h3>
                      </div>
                    </div>

                    {/* Short Description */}
                    <p className="text-xs text-slate-500 leading-relaxed mb-4">
                      {prodi.desc}
                    </p>
                  </div>

                  {/* Bottom Row: Kaprodi Info & Circular Arrow Button */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="min-w-0 pr-2">
                      <div className="text-[10px] text-slate-400 font-medium">Ketua Program Studi:</div>
                      <div className="font-bold text-xs text-slate-700 truncate">
                        {prodi.kaprodi}
                      </div>
                    </div>

                    {/* Circular Chevron Button (Persis di sudut kanan bawah kartu referensi) */}
                    <div className="w-9 h-9 rounded-full bg-sky-50 text-[#0284c7] group-hover:bg-[#0284c7] group-hover:text-white transition-all flex items-center justify-center shrink-0 shadow-2xs">
                      <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. TATA KELOLA SPMI, PPEPP, & 5 INDIKATOR (Eksplorasi)    */}
      {/* ========================================================= */}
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
            <div className="inline-flex p-1 bg-white rounded-2xl border border-slate-200 shadow-2xs text-xs font-bold">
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-300">
              <div className="bg-white p-6 rounded-2xl border border-sky-100 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#002b66] text-white flex items-center justify-center font-black text-base mb-4 shadow-xs">
                    1
                  </div>
                  <h3 className="font-extrabold text-base text-[#0b1b3d] mb-1">BPM UMS (Universitas)</h3>
                  <div className="text-xs text-[#0284c7] font-bold mb-3">Badan Penjaminan Mutu</div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Memimpin koordinasi kebijakan mutu seluruh universitas, Audit Mutu Internal (AMI), standarisasi kuesioner evaluasi mahasiswa tingkat rektorat, dan pelaporan akreditasi institusi.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-400">
                  Tingkat Rektorat UMS
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border-2 border-[#0284c7]/40 shadow-md flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-[#0284c7] text-white text-[9.5px] font-black px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                  Fakultas
                </div>
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#0284c7] text-white flex items-center justify-center font-black text-base mb-4 shadow-xs">
                    2
                  </div>
                  <h3 className="font-extrabold text-base text-[#0b1b3d] mb-1">GPM FKI (Fakultas)</h3>
                  <div className="text-xs text-[#0284c7] font-bold mb-3">Gugus Penjaminan Mutu</div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Unit pelaksana penjaminan mutu di tingkat Fakultas Komunikasi dan Informatika yang mengawal monev pembelajaran, verifikasi berkas RPS, sinkronisasi STAR UMS, dan Rapat Tinjauan Manajemen (RTM).
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-bold text-[#0284c7]">
                  Pengendali Sistem Ini
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-base mb-4 shadow-xs">
                    3
                  </div>
                  <h3 className="font-extrabold text-base text-[#0b1b3d] mb-1">UPM Prodi (Program Studi)</h3>
                  <div className="text-xs text-emerald-700 font-bold mb-3">Unit Penjaminan Mutu</div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Unit pelaksana teknis pada masing-masing 6 Program Studi FKI untuk mengawal proses belajar mengajar mingguan, bimbingan akademik, dan tindak lanjut rekomendasi kuesioner mahasiswa.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-400">
                  Tingkat 6 Program Studi
                </div>
              </div>
            </div>
          )}

          {/* Tab Content 2: Siklus PPEPP */}
          {activeSpmiSection === 'ppepp' && (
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
          {activeSpmiSection === 'indikator' && (
            <div id="indikator" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 animate-in fade-in duration-300">
              {[
                { no: '01', title: 'Kehadiran Dosen & Mahasiswa', target: '≥ 95% Sesi', desc: 'Presensi digital tervalidasi melalui sistem STAR UMS setiap sesi tatap muka.' },
                { no: '02', title: 'Ketepatan Waktu PBM', target: '≥ 95% Sesi', desc: 'Kesesuaian jadwal mulai, durasi kuliah, dan tata tertib akademik fakultas.' },
                { no: '03', title: 'Kesesuaian Materi RPS', target: '100% Sesuai', desc: 'Ketercapaian silabus berbasis Outcome-Based Education (OBE).' },
                { no: '04', title: 'Kompetensi Pedagogi', target: 'EDOM ≥ 3.50', desc: 'Evaluasi berkala kepuasan mahasiswa per kelas setiap akhir semester.' },
                { no: '05', title: 'Fasilitas Lab & Web', target: 'Layanan ≥ 90%', desc: 'Kesiapan laboratorium komputer, jaringan internet, dan learning management system.' },
              ].map((ind, i) => (
                <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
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
          )}

        </div>
      </section>

      {/* ========================================================= */}
      {/* 5B. KOMITMEN DEKANAT & KEPEMIMPINAN FKI UMS               */}
      {/* ========================================================= */}
      <section id="tentang" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Column: Dekan Profile Quote Card */}
            <div className="lg:col-span-5 bg-gradient-to-tr from-[#0b1b3d] to-[#0284c7] rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
              <div className="w-20 h-20 rounded-full bg-white/20 border-2 border-white/60 mx-auto mb-4 flex items-center justify-center font-black text-2xl text-white shadow-inner">
                ES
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
              </div>
            </div>

          </div>
        </div>
      </section>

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
              <span>Kartasura, Sukoharjo, Jawa Tengah</span>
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
      {/* 8. MODAL DETAIL PROGRAM STUDI (Interaktif saat Card diklik)*/}
      {/* ========================================================= */}
      {selectedProdi && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            {/* Header Modal */}
            <div className={`p-6 ${selectedProdi.iconBg} text-white flex items-center justify-between`}>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs text-white flex items-center justify-center font-black">
                  <selectedProdi.icon className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider bg-white/25 px-2 py-0.5 rounded-full">
                    {selectedProdi.jenjang}
                  </span>
                  <h3 className="font-extrabold text-lg mt-0.5">{selectedProdi.name}</h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedProdi(null)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Modal */}
            <div className="p-6 space-y-4 text-xs">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <div>
                  <div className="text-[10px] text-slate-400 font-semibold">Status Akreditasi</div>
                  <div className="font-extrabold text-slate-800 text-xs mt-0.5">{selectedProdi.akreditasi}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-slate-400 font-semibold">Capaian Mutu PBM</div>
                  <div className="font-extrabold text-[#0284c7] text-sm mt-0.5">{selectedProdi.capaianMutu}</div>
                </div>
              </div>

              <div>
                <div className="text-slate-400 text-[10px] font-bold uppercase mb-1">Profil & Visi Keilmuan</div>
                <p className="text-slate-600 leading-relaxed text-xs">
                  {selectedProdi.desc}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-sky-50/60 border border-sky-100">
                  <div className="text-[10px] text-sky-700 font-semibold">Dosen Terdata</div>
                  <div className="font-black text-slate-800 text-xs mt-0.5">{selectedProdi.totalDosen}</div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                  <div className="text-[10px] text-emerald-700 font-semibold">Kelas Semester Ini</div>
                  <div className="font-black text-slate-800 text-xs mt-0.5">{selectedProdi.totalKelas}</div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <div className="text-[10.5px] text-slate-400 font-semibold">Ketua Program Studi:</div>
                <div className="font-bold text-slate-800 text-xs mt-0.5">{selectedProdi.kaprodi}</div>
                <div className="text-[10px] text-slate-400">NIDN: {selectedProdi.nidn}</div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedProdi(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLoginProdi(selectedProdi.emailKaprodi)}
                  className="flex-1 py-2.5 rounded-xl bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Login Kaprodi Ini</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 9. MODAL LOGIN (Demo Peran & Manual Email UMS)             */}
      {/* ========================================================= */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col">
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
            <div className="p-6 overflow-y-auto space-y-4 text-xs">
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
