import React, { useState } from 'react';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';
import logoUms from '../assets/logo/logo-ums.png';
import logoFki from '../assets/logo/logo-fki.png';
import logoFkiWhiteBanner from '../assets/logo/logo-fki-white-banner.png';
import { 
  ShieldCheck, 
  BookOpen, 
  Award, 
  Users, 
  ExternalLink, 
  ChevronRight, 
  LogIn, 
  ArrowRight, 
  CheckCircle2, 
  GraduationCap, 
  FileCheck2, 
  BarChart3, 
  Globe, 
  Layers,
  Sparkles,
  School,
  Lock,
  Mail,
  Key,
  X
} from 'lucide-react';

export default function LandingPage() {
  const { loginWithDemo, activePeriod } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('quick'); // 'quick' | 'form'
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const prodiList = [
    {
      code: 'TI',
      name: 'S1 Teknik Informatika',
      akreditasi: 'Unggul (LAM INFOKOM)',
      badgeColor: 'bg-blue-50 text-blue-900 border-blue-200',
      kaprodi: 'Dedi Gunawan, S.T., M.Sc., Ph.D.',
      nidn: '0614058201',
      desc: 'Pendidikan komputasi bereputasi internasional dengan keunggulan rekayasa perangkat lunak, sistem cerdas, dan keamanan siber.',
      iconColor: 'bg-[#045cb4]',
    },
    {
      code: 'IK',
      name: 'S1 Ilmu Komunikasi',
      akreditasi: 'Unggul (BAN-PT)',
      badgeColor: 'bg-emerald-50 text-emerald-900 border-emerald-200',
      kaprodi: 'Sidiq Setyawan, S.I.Kom., M.I.Kom.',
      nidn: '0628048402',
      desc: 'Mencetak komunikator profesional berdaya saing global di bidang public relations, penyiaran digital, dan media strategis.',
      iconColor: 'bg-emerald-600',
    },
    {
      code: 'SI',
      name: 'S1 Sistem Informasi',
      akreditasi: 'Baik Sekali',
      badgeColor: 'bg-cyan-50 text-cyan-900 border-cyan-200',
      kaprodi: 'Dr. Eng. Yusuf Sulistyo Nugroho, S.T., M.Eng.',
      nidn: '0614078701',
      desc: 'Integrasi teknologi informasi dengan proses bisnis cerdas, tata kelola IT korporasi, dan analitika data enterprise.',
      iconColor: 'bg-cyan-600',
    },
    {
      code: 'AI',
      name: 'S1 Kecerdasan Buatan (AI)',
      akreditasi: 'Program Baru FKI',
      badgeColor: 'bg-indigo-50 text-indigo-900 border-indigo-200',
      kaprodi: 'Widi Widayat, S.Kom., M.Eng.',
      nidn: '0612089201',
      desc: 'Program studi pionir AI di lingkungan PTMA, berfokus pada deep learning, computer vision, NLP, dan robotika cerdas.',
      iconColor: 'bg-indigo-600',
    },
    {
      code: 'MKom',
      name: 'S2 Magister Informatika',
      akreditasi: 'Pascasarjana',
      badgeColor: 'bg-violet-50 text-violet-900 border-violet-200',
      kaprodi: 'Dr. Fajar Suryawan, S.T., M.Eng.Sc.',
      nidn: '0612067701',
      desc: 'Pendidikan magister riset komputasi terapan, publikasi ilmiah internasional bereputasi, dan solusi sains data.',
      iconColor: 'bg-violet-600',
    },
    {
      code: 'DrKom',
      name: 'S3 Doktor Informatika',
      akreditasi: 'Program Doktoral',
      badgeColor: 'bg-rose-50 text-rose-900 border-rose-200',
      kaprodi: 'Prof. Heru Supriyono, M.Sc., Ph.D.',
      nidn: '0603097101',
      desc: 'Jenjang doktoral tertinggi untuk menghasilkan peneliti, ilmuwan, dan akademisi unggul dengan karya ilmiah bereputasi global (Q1).',
      iconColor: 'bg-rose-600',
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

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-[#045cb4]/20 selection:text-[#002b66]">
      {/* 1. TOP ANNOUNCEMENT BAR */}
      <div className="bg-[#00173a] text-slate-300 text-[11px] py-1.5 px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-bold text-amber-400">UNIVERSITAS MUHAMMADIYAH SURAKARTA</span>
            <span className="text-slate-500">•</span>
            <span>FAKULTAS KOMUNIKASI DAN INFORMATIKA</span>
          </div>
          <div className="flex items-center gap-4 text-[10.5px]">
            <a 
              href="https://fki.ums.ac.id" 
              target="_blank" 
              rel="noreferrer" 
              className="hover:text-amber-300 transition-colors flex items-center gap-1"
            >
              <span>Portal fki.ums.ac.id</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
            <span className="text-slate-600">|</span>
            <a 
              href="https://star.ums.ac.id" 
              target="_blank" 
              rel="noreferrer" 
              className="hover:text-amber-300 transition-colors flex items-center gap-1"
            >
              <span>STAR UMS</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
          </div>
        </div>
      </div>

      {/* 2. STICKY NAVBAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <img src={logoUms} alt="Logo UMS" className="h-10 w-auto object-contain shrink-0" />
            <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>
            <img src={logoFki} alt="Logo FKI" className="h-9 w-auto object-contain shrink-0" />
            <div className="hidden md:block">
              <div className="font-black text-xs text-[#002b66] tracking-wide leading-tight">
                FAKULTAS KOMUNIKASI & INFORMATIKA
              </div>
              <div className="text-[10px] text-[#045cb4] font-bold tracking-tight">
                Sistem Penjaminan Mutu & Monev Pembelajaran (SPMI)
              </div>
            </div>
          </div>

          {/* Navigation Links & Login CTA */}
          <div className="flex items-center gap-4">
            <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-600">
              <a href="#beranda" className="hover:text-[#045cb4] transition-colors">Beranda</a>
              <a href="#prodi" className="hover:text-[#045cb4] transition-colors">6 Program Studi</a>
              <a href="#spmi" className="hover:text-[#045cb4] transition-colors">Siklus PPEPP</a>
              <a href="#indikator" className="hover:text-[#045cb4] transition-colors">Standar Mutu</a>
            </nav>

            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="px-4 py-2 bg-gradient-to-r from-[#002b66] to-[#045cb4] hover:from-[#001f4d] hover:to-[#002b66] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer border border-[#045cb4]/30"
            >
              <LogIn className="w-3.5 h-3.5 text-amber-300" />
              <span>Masuk ke Portal / Login</span>
            </button>
          </div>
        </div>
      </header>

      {/* 3. HERO SECTION */}
      <section id="beranda" className="relative overflow-hidden bg-gradient-to-b from-[#001f4d] via-[#002b66] to-[#001a40] text-white py-16 sm:py-24">
        {/* Subtle Background Glows */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#045cb4]/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-xs border border-white/20 text-amber-300 text-[11px] font-bold mb-5 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>GUGUS PENJAMINAN MUTU (GPM) FKI UMS</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-white mb-5">
              Mengawal Keunggulan Pembelajaran & Budaya Mutu Berkelanjutan
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-8 max-w-2xl">
              Portal terpadu evaluasi proses belajar mengajar (PBM), kuesioner EDOM mahasiswa, keterpenuhan 16 sesi RPS, dan rencana tindak lanjut (RTL) pada 6 program studi Fakultas Komunikasi dan Informatika UMS.
            </p>

            {/* Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="px-6 py-3 bg-[#f5890e] hover:bg-amber-500 text-slate-950 font-black rounded-xl text-xs sm:text-sm shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Masuk ke Sistem Aplikasi</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#prodi"
                className="px-5 py-3 rounded-xl text-xs sm:text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/20 text-white transition-colors flex items-center gap-2"
              >
                <span>Jelajahi 6 Program Studi</span>
              </a>
            </div>
          </div>

          {/* Quick Metrics Banner */}
          <div className="mt-14 pt-8 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white/5 backdrop-blur-xs p-4 rounded-xl border border-white/10">
              <div className="text-2xl sm:text-3xl font-black text-amber-400">6</div>
              <div className="text-xs text-slate-300 mt-1 font-semibold">Program Studi</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Jenjang S1, S2, dan S3</div>
            </div>

            <div className="bg-white/5 backdrop-blur-xs p-4 rounded-xl border border-white/10">
              <div className="text-2xl sm:text-3xl font-black text-emerald-400">64</div>
              <div className="text-xs text-slate-300 mt-1 font-semibold">Dosen Pengampu</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Tervalidasi NIDN Resmi</div>
            </div>

            <div className="bg-white/5 backdrop-blur-xs p-4 rounded-xl border border-white/10">
              <div className="text-2xl sm:text-3xl font-black text-blue-300">45+</div>
              <div className="text-xs text-slate-300 mt-1 font-semibold">Kelas Perkuliahan</div>
              <div className="text-[10px] text-slate-400 mt-0.5">16 Sesi RPS Terpenuhi</div>
            </div>

            <div className="bg-white/5 backdrop-blur-xs p-4 rounded-xl border border-white/10">
              <div className="text-2xl sm:text-3xl font-black text-amber-300">90.9%</div>
              <div className="text-xs text-slate-300 mt-1 font-semibold">Capaian Mutu FKI</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Siklus PPEPP Aktif</div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SAMBUTAN DEKANAT & FILOSOFI PENJAMINAN MUTU */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-1 bg-gradient-to-tr from-[#002b66] to-[#045cb4] rounded-2xl p-6 text-white text-center shadow-md relative overflow-hidden">
              <div className="w-20 h-20 rounded-full bg-white/20 border-2 border-amber-300 mx-auto mb-4 flex items-center justify-center font-black text-2xl">
                ES
              </div>
              <div className="font-bold text-base">Dr. Ir. Endah Sudarmilah, S.T., M.Eng.</div>
              <div className="text-xs text-amber-300 mt-0.5 font-medium">Dekan FKI UMS</div>
              <div className="text-[11px] text-slate-300 mt-1">Periode Kepemimpinan 2025 - 2029</div>
              <div className="mt-4 pt-3 border-t border-white/20 text-[11px] text-slate-200 italic">
                "Penjaminan mutu bukan sekadar kepatuhan administrasi, melainkan cerminan amanah profesional dalam melayani mahasiswa dengan standar tertinggi."
              </div>
            </div>

            <div className="lg:col-span-2 space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <span className="text-[11px] font-bold text-[#045cb4] uppercase tracking-wider">
                KOMITMEN MUTU FKI UMS
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#002b66] leading-tight">
                Integrasi Kurikulum OBE & Akuntabilitas Evaluasi Pembelajaran
              </h2>
              <p>
                Fakultas Komunikasi dan Informatika Universitas Muhammadiyah Surakarta terus bertransformasi menuju keunggulan internasional. Setiap mata kuliah diselenggarakan berbasis <strong>Outcome-Based Education (OBE)</strong> dengan komitmen keterpenuhan 16 sesi tatap muka RPS, pemanfaatan sistem digital STAR UMS, dan evaluasi objektif melalui instrumen kuesioner mahasiswa (EDOM).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-slate-800 text-xs">Akreditasi Unggul Nasional</strong>
                    <span className="text-[11px] text-slate-500">LAM-INFOKOM & BAN-PT dengan capaian standar melampaui SN-Dikti.</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#045cb4] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-slate-800 text-xs">Evaluasi Berkesinambungan</strong>
                    <span className="text-[11px] text-slate-500">Rapat Tinjauan Manajemen (RTM) dan Rencana Tindak Lanjut (RTL) terukur.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. ENAM PROGRAM STUDI FKI UMS */}
      <section id="prodi" className="py-16 bg-slate-50/70 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-bold text-[#045cb4] uppercase tracking-wider">
              STRUKTUR AKADEMIK
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#002b66] mt-1.5">
              6 Program Studi di Bawah Naungan FKI UMS
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Setiap program studi didukung oleh Unit Penjaminan Mutu (UPM) prodi untuk mengawal kualitas perkuliahan dan kepuasan mahasiswa.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {prodiList.map((p, idx) => (
              <div 
                key={idx} 
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs hover:shadow-md hover:border-[#045cb4]/50 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] border ${p.badgeColor}`}>
                      {p.akreditasi}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-400">#{p.code}</span>
                  </div>

                  <h3 className="font-bold text-sm text-[#002b66] mb-2">{p.name}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">{p.desc}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <div className="text-[10px] text-slate-400">Ketua Program Studi:</div>
                    <div className="font-semibold text-slate-800 text-[11px] truncate max-w-[190px]">
                      {p.kaprodi}
                    </div>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-blue-50 text-[#045cb4] flex items-center justify-center font-bold text-xs shrink-0">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. HIERARKI PENJAMINAN MUTU UMS & SIKLUS PPEPP */}
      <section id="spmi" className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-bold text-[#045cb4] uppercase tracking-wider">
              TATA KELOLA SPMI
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#002b66] mt-1.5">
              Struktur Penjaminan Mutu & Siklus PPEPP UMS
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Penyelenggaraan sistem penjaminan mutu internal berjenjang dari universitas hingga program studi sesuai pedoman resmi UMS.
            </p>
          </div>

          {/* 3 Tingkat Struktur */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="p-5 rounded-2xl bg-blue-50/50 border border-blue-200/80">
              <div className="w-10 h-10 rounded-xl bg-[#002b66] text-white flex items-center justify-center font-bold text-sm mb-3 shadow-xs">
                1
              </div>
              <h3 className="font-bold text-sm text-[#002b66] mb-1">BPM UMS (Universitas)</h3>
              <div className="text-xs text-[#045cb4] font-semibold mb-2">Badan Penjaminan Mutu</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Memimpin koordinasi kebijakan mutu seluruh universitas, audit mutu internal (AMI), dan standarisasi kuesioner evaluasi mahasiswa tingkat rektorat.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-amber-50/50 border border-amber-200/80 relative">
              <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center font-bold text-sm mb-3 shadow-xs">
                2
              </div>
              <h3 className="font-bold text-sm text-[#002b66] mb-1">GPM FKI (Fakultas)</h3>
              <div className="text-xs text-amber-700 font-semibold mb-2">Gugus Penjaminan Mutu</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Unit pelaksana penjaminan mutu di tingkat Fakultas Komunikasi dan Informatika yang mengawal monev pembelajaran, verifikasi berkas RPS, dan Rapat Tinjauan Manajemen.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-200/80">
              <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-bold text-sm mb-3 shadow-xs">
                3
              </div>
              <h3 className="font-bold text-sm text-[#002b66] mb-1">UPM Prodi (Program Studi)</h3>
              <div className="text-xs text-emerald-700 font-semibold mb-2">Unit Penjaminan Mutu</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Unit pelaksana teknis pada masing-masing 6 Program Studi FKI untuk mengawal proses belajar mengajar mingguan dan bimbingan akademik mahasiswa.
              </p>
            </div>
          </div>

          {/* 5 Tahap Siklus PPEPP */}
          <div className="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200">
            <div className="font-bold text-xs text-[#002b66] uppercase tracking-wider mb-4 text-center">
              Lima Tahap Siklus Penjaminan Mutu PPEPP UMS
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <div className="font-black text-lg text-[#045cb4]">P</div>
                <div className="font-bold text-xs text-slate-800 mt-1">Penetapan</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Standar mutu & RPS OBE</div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <div className="font-black text-lg text-emerald-600">P</div>
                <div className="font-bold text-xs text-slate-800 mt-1">Pelaksanaan</div>
                <div className="text-[10px] text-slate-500 mt-0.5">16 sesi tatap muka STAR</div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <div className="font-black text-lg text-amber-600">E</div>
                <div className="font-bold text-xs text-slate-800 mt-1">Evaluasi</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Kuesioner EDOM & Audit</div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <div className="font-black text-lg text-purple-600">P</div>
                <div className="font-bold text-xs text-slate-800 mt-1">Pengendalian</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Rapat Tinjauan Manajemen</div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 col-span-2 sm:col-span-1">
                <div className="font-black text-lg text-blue-600">P</div>
                <div className="font-bold text-xs text-slate-800 mt-1">Peningkatan</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Rencana Tindak Lanjut (RTL)</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. LIMA INDIKATOR MUTU UTAMA */}
      <section id="indikator" className="py-16 bg-slate-50/70 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-bold text-[#045cb4] uppercase tracking-wider">
              INDIKATOR PENILAIAN
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#002b66] mt-1.5">
              Standar Sasaran Mutu Monev Pembelajaran
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Parameter evaluasi berkala yang dipantau secara transparan melalui sistem penjaminan mutu FKI UMS.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { no: '01', title: 'Kehadiran Dosen & Mahasiswa', target: '≥ 95% Sesi', desc: 'Presensi digital terintegrasi STAR UMS per kelas.' },
              { no: '02', title: 'Ketepatan Waktu Perkuliahan', target: '≥ 95% Sesi', desc: 'Kesesuaian jadwal mulai, durasi kuliah, dan tata tertib.' },
              { no: '03', title: 'Kesesuaian Materi & RPS', target: '100% RPS', desc: 'Silabus kurikulum Outcome-Based Education (OBE).' },
              { no: '04', title: 'Kompetensi Pedagogi Dosen', target: 'EDOM ≥ 3.50', desc: 'Kuesioner evaluasi kepuasan mahasiswa per semester.' },
              { no: '05', title: 'Fasilitas Lab & Jaringan', target: 'Layanan ≥ 90%', desc: 'Kesiapan Lab Komputer, Wi-Fi kampus, & LMS UMS.' },
            ].map((ind, i) => (
              <div key={i} className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
                <div>
                  <span className="font-mono font-bold text-xs text-[#045cb4]">{ind.no}</span>
                  <h4 className="font-bold text-xs text-slate-800 mt-1 mb-1">{ind.title}</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed mb-3">{ind.desc}</p>
                </div>
                <div className="pt-2 border-t border-slate-100 font-bold text-xs text-emerald-700 bg-emerald-50 px-2 py-1 rounded text-center">
                  Sasaran: {ind.target}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FOOTER RESMI UMS */}
      <footer className="bg-[#00173a] text-slate-400 py-12 border-t-4 border-amber-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 text-xs">
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center gap-2">
                <img src={logoUms} alt="Logo UMS" className="h-8 w-auto brightness-200" />
                <div className="font-bold text-white text-sm">FAKULTAS KOMUNIKASI & INFORMATIKA</div>
              </div>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                Gedung FKI Kampus II Universitas Muhammadiyah Surakarta<br />
                Jl. A. Yani Tromol Pos 1 Pabelan, Kartasura, Sukoharjo, Jawa Tengah 57162<br />
                Telepon: (0271) 717417 Ext. 2307 | Fax: (0271) 715448 | Email: fki@ums.ac.id
              </p>
            </div>

            <div>
              <div className="font-bold text-white text-xs uppercase mb-3">Tautan Resmi Kampus</div>
              <ul className="space-y-1.5 text-[11px]">
                <li><a href="https://ums.ac.id" target="_blank" rel="noreferrer" className="hover:text-amber-300">Portal Utama UMS</a></li>
                <li><a href="https://fki.ums.ac.id" target="_blank" rel="noreferrer" className="hover:text-amber-300">Website Resmi FKI</a></li>
                <li><a href="https://star.ums.ac.id" target="_blank" rel="noreferrer" className="hover:text-amber-300">STAR UMS (Sistem Akademik)</a></li>
                <li><a href="https://edom.ums.ac.id" target="_blank" rel="noreferrer" className="hover:text-amber-300">Portal EDOM Mahasiswa</a></li>
              </ul>
            </div>

            <div>
              <div className="font-bold text-white text-xs uppercase mb-3">Akses Sistem SPMI</div>
              <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                Khusus Dekanat, Pimpinan Program Studi, Gugus Penjaminan Mutu (GPM), dan Dosen Pengampu FKI UMS.
              </p>
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="w-full py-2 bg-[#045cb4] hover:bg-[#002b66] text-white font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-amber-300" />
                <span>Buka Form Login</span>
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500">
            <div>© 2026 Fakultas Komunikasi dan Informatika - Universitas Muhammadiyah Surakarta.</div>
            <div className="mt-2 sm:mt-0">Gugus Penjaminan Mutu (GPM) FKI • Siklus PPEPP SPMI</div>
          </div>
        </div>
      </footer>

      {/* 9. MODAL LOGIN / MASUK PERAN CEPAT */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col">
            {/* Header Modal */}
            <div className="bg-[#002b66] text-white p-4 flex items-center justify-between border-b-2 border-amber-400 shrink-0">
              <div className="flex items-center gap-2">
                <LogIn className="w-4 h-4 text-amber-300" />
                <span className="font-bold text-sm">Masuk ke Portal SPMI FKI UMS</span>
              </div>
              <button 
                onClick={() => setIsLoginModalOpen(false)}
                className="text-slate-300 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* Tab Selector */}
              <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl text-center font-semibold text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab('quick')}
                  className={`py-1.5 rounded-lg transition-colors cursor-pointer ${
                    activeTab === 'quick' ? 'bg-[#045cb4] text-white shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Pilih Akun Masuk Cepat
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('form')}
                  className={`py-1.5 rounded-lg transition-colors cursor-pointer ${
                    activeTab === 'form' ? 'bg-[#045cb4] text-white shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Login Email & Sandi
                </button>
              </div>

              {activeTab === 'quick' ? (
                <div className="space-y-3">
                  <p className="text-slate-500 text-[11.5px]">
                    Silakan klik salah satu akun pejabat/pimpinan di bawah ini untuk langsung masuk dan menguji sistem sesuai hak akses:
                  </p>

                  <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                    {DEMO_ACCOUNTS.map((acc, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          loginWithDemo(acc);
                          setIsLoginModalOpen(false);
                        }}
                        className="w-full text-left p-2.5 rounded-xl border border-slate-200 hover:border-[#045cb4] hover:bg-blue-50/50 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#002b66] to-[#045cb4] text-white flex items-center justify-center font-bold text-xs shrink-0 group-hover:scale-105 transition-transform">
                            {acc.name.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-800 text-xs truncate group-hover:text-[#002b66]">
                              {acc.name}
                            </div>
                            <div className="text-[10.5px] text-slate-400 truncate">{acc.email}</div>
                          </div>
                        </div>

                        <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${acc.badge}`}>
                          {acc.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleManualLogin} className="space-y-3.5 pt-1">
                  {errorMsg && (
                    <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                      {errorMsg}
                    </div>
                  )}

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Email Resmi UMS (@ums.ac.id)</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        required
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="contoh: dedi.gunawan@ums.ac.id"
                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Kata Sandi</label>
                    <div className="relative">
                      <Key className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="password"
                        required
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                      />
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      Catatan: Untuk pengujian, semua akun demo menggunakan kata sandi <code className="bg-slate-100 px-1 py-0.5 rounded font-bold">password</code>.
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#045cb4] hover:bg-[#002b66] text-white font-bold rounded-lg text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer mt-2"
                  >
                    <LogIn className="w-3.5 h-3.5 text-amber-300" />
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
