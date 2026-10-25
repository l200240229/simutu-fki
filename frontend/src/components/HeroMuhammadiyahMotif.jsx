import React from 'react';

/**
 * HeroMuhammadiyahMotif
 * Artefak visual resmi bernuansa Pendidikan Muhammadiyah & Teknologi Informatika:
 * 1. Surya 12 Sinar Muhammadiyah (Lambang Pencerahan & Ilmu Pengetahuan Berkelanjutan)
 * 2. Cincin Konsentris Siklus Mutu PPEPP & Orbit Akademik
 * 3. Motif Geometri Islami Arabesque (Rub el Hizb 8-Pointed Star Lattice)
 * 4. Titik Konstelasi Jaringan Data & Komunikasi (Fakultas Komunikasi & Informatika)
 */
export default function HeroMuhammadiyahMotif() {
  // Koordinat & dimensi Surya Utama (di belakang area teks/judul di sebelah kiri)
  const cx = 360;
  const cy = 290;
  const rOuter = 260;
  const rMid = 180;
  const rInner = 125;
  const rCore = 85;

  // 12 Sinar Utama Surya Muhammadiyah (setiap 30 derajat)
  const majorRays = Array.from({ length: 12 }).map((_, i) => {
    const angle = i * 30;
    const radTip = (angle * Math.PI) / 180;
    const radBL = ((angle - 8.5) * Math.PI) / 180;
    const radBR = ((angle + 8.5) * Math.PI) / 180;

    const tx = cx + rOuter * Math.sin(radTip);
    const ty = cy - rOuter * Math.cos(radTip);

    const blX = cx + rInner * Math.sin(radBL);
    const blY = cy - rInner * Math.cos(radBL);

    const brX = cx + rInner * Math.sin(radBR);
    const brY = cy - rInner * Math.cos(radBR);

    const midR = rInner + 35;
    const rx = cx + midR * Math.sin(radTip);
    const ry = cy - midR * Math.cos(radTip);

    return {
      id: `major-ray-${i}`,
      leftFacet: `${blX.toFixed(1)},${blY.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)} ${rx.toFixed(1)},${ry.toFixed(1)}`,
      rightFacet: `${brX.toFixed(1)},${brY.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)} ${rx.toFixed(1)},${ry.toFixed(1)}`,
      tx: tx.toFixed(1),
      ty: ty.toFixed(1),
    };
  });

  // 12 Sinar Sekunder (di antara sinar utama)
  const minorRays = Array.from({ length: 12 }).map((_, i) => {
    const angle = i * 30 + 15;
    const radTip = (angle * Math.PI) / 180;
    const radBL = ((angle - 5) * Math.PI) / 180;
    const radBR = ((angle + 5) * Math.PI) / 180;

    const tx = cx + rMid * Math.sin(radTip);
    const ty = cy - rMid * Math.cos(radTip);

    const blX = cx + rInner * Math.sin(radBL);
    const blY = cy - rInner * Math.cos(radBL);

    const brX = cx + rInner * Math.sin(radBR);
    const brY = cy - rInner * Math.cos(radBR);

    return {
      id: `minor-ray-${i}`,
      points: `${blX.toFixed(1)},${blY.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)} ${brX.toFixed(1)},${brY.toFixed(1)}`,
    };
  });

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden z-0">
      <svg
        className="w-full h-full"
        viewBox="0 0 1440 680"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Mask gradasi lembut agar pattern memudar ke bawah & samping */}
          <linearGradient id="bgFadeMask" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.65" />
            <stop offset="85%" stopColor="#ffffff" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.05" />
          </linearGradient>
          <mask id="patternMask">
            <rect width="100%" height="100%" fill="url(#bgFadeMask)" />
          </mask>

          {/* Pattern Geometris Arabesque Islami (Rub el Hizb 8-pointed Star Lattice) */}
          <pattern
            id="muhammadiyah-arabesque"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            {/* 8-pointed Islamic geometric star */}
            <path
              d="M32 6 L38 20 L52 20 L41 29 L45 43 L32 34 L19 43 L23 29 L12 20 L26 20 Z"
              fill="none"
              stroke="rgba(56, 189, 248, 0.11)"
              strokeWidth="0.85"
            />
            {/* Lingkaran Pusat Star */}
            <circle
              cx="32"
              cy="32"
              r="7.5"
              fill="none"
              stroke="rgba(245, 137, 14, 0.12)"
              strokeWidth="0.75"
            />
            {/* Titik Konstelasi Jaringan Data */}
            <circle cx="32" cy="32" r="1.5" fill="rgba(56, 189, 248, 0.25)" />
            {/* Garis Arabesque Interkoneksi */}
            <path
              d="M0 0 L16 16 M64 0 L48 16 M64 64 L48 48 M0 64 L16 48"
              stroke="rgba(56, 189, 248, 0.06)"
              strokeWidth="0.75"
            />
            <circle cx="0" cy="0" r="1.5" fill="rgba(245, 137, 14, 0.15)" />
            <circle cx="64" cy="0" r="1.5" fill="rgba(245, 137, 14, 0.15)" />
            <circle cx="64" cy="64" r="1.5" fill="rgba(245, 137, 14, 0.15)" />
            <circle cx="0" cy="64" r="1.5" fill="rgba(245, 137, 14, 0.15)" />
          </pattern>

          {/* Radial Glow Surya Muhammadiyah */}
          <radialGradient id="suryaAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f5890e" stopOpacity="0.22" />
            <stop offset="40%" stopColor="#0284c7" stopOpacity="0.12" />
            <stop offset="70%" stopColor="#002b66" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#001f4d" stopOpacity="0" />
          </radialGradient>

          {/* Gradasi emas halus untuk lingkaran orbit */}
          <linearGradient id="goldOrbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5890e" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#f5890e" stopOpacity="0.15" />
          </linearGradient>
        </defs>

        {/* 1. LAYER 1: Full-width Islamic Arabesque Pattern Texture */}
        <rect
          width="100%"
          height="100%"
          fill="url(#muhammadiyah-arabesque)"
          mask="url(#patternMask)"
          opacity="0.9"
        />

        {/* 2. LAYER 2: Grand Surya 12 Sinar Muhammadiyah (Pusat Kiri - Belakang Judul & Deskripsi) */}
        <g id="surya-muhammadiyah-watermark" className="opacity-80">
          {/* Cahaya Pendar Inti Surya */}
          <circle cx={cx} cy={cy} r="340" fill="url(#suryaAura)" />

          {/* Cincin Konsentris: Siklus Mutu PPEPP & Cakrawala Pengetahuan */}
          <circle
            cx={cx}
            cy={cy}
            r="320"
            fill="none"
            stroke="rgba(56, 189, 248, 0.12)"
            strokeWidth="1"
            strokeDasharray="4 8"
          />
          <circle
            cx={cx}
            cy={cy}
            r="295"
            fill="none"
            stroke="url(#goldOrbitGrad)"
            strokeWidth="1.25"
            strokeDasharray="10 5"
          />
          <circle
            cx={cx}
            cy={cy}
            r="275"
            fill="none"
            stroke="rgba(56, 189, 248, 0.15)"
            strokeWidth="0.8"
          />

          {/* 12 Sinar Utama Surya Muhammadiyah */}
          {majorRays.map((ray) => (
            <g key={ray.id}>
              {/* Sisi Kiri (Aksen Gold Amber) */}
              <polygon
                points={ray.leftFacet}
                fill="rgba(245, 137, 14, 0.14)"
                stroke="rgba(245, 137, 14, 0.28)"
                strokeWidth="0.85"
              />
              {/* Sisi Kanan (Aksen Sky Blue) */}
              <polygon
                points={ray.rightFacet}
                fill="rgba(56, 189, 248, 0.12)"
                stroke="rgba(56, 189, 248, 0.24)"
                strokeWidth="0.85"
              />
              {/* Titik Konstelasi di Ujung Sinar (Simbol Informatika & Komunikasi) */}
              <circle
                cx={ray.tx}
                cy={ray.ty}
                r="3"
                fill="#f5890e"
                opacity="0.55"
              />
              <circle
                cx={ray.tx}
                cy={ray.ty}
                r="6"
                fill="none"
                stroke="rgba(245, 137, 14, 0.25)"
                strokeWidth="0.75"
              />
            </g>
          ))}

          {/* 12 Sinar Sekunder (Interkalasi) */}
          {minorRays.map((ray) => (
            <polygon
              key={ray.id}
              points={ray.points}
              fill="rgba(56, 189, 248, 0.08)"
              stroke="rgba(56, 189, 248, 0.18)"
              strokeWidth="0.75"
            />
          ))}

          {/* Cincin Lingkar Dalam (Batas Cakram Surya) */}
          <circle
            cx={cx}
            cy={cy}
            r={rInner}
            fill="none"
            stroke="rgba(245, 137, 14, 0.3)"
            strokeWidth="1.8"
          />
          <circle
            cx={cx}
            cy={cy}
            r={rInner - 9}
            fill="none"
            stroke="rgba(56, 189, 248, 0.2)"
            strokeWidth="1"
            strokeDasharray="4 3"
          />
          <circle
            cx={cx}
            cy={cy}
            r={rCore}
            fill="rgba(0, 31, 77, 0.55)"
            stroke="rgba(245, 137, 14, 0.35)"
            strokeWidth="1.5"
          />

          {/* Bintang Geometri Islami 8 Sudut (Rub el Hizb) di Pusat Surya */}
          <g transform={`translate(${cx}, ${cy})`}>
            {/* Bujursangkar 1 */}
            <rect
              x="-30"
              y="-30"
              width="60"
              height="60"
              fill="none"
              stroke="rgba(245, 137, 14, 0.4)"
              strokeWidth="1.25"
            />
            {/* Bujursangkar 2 (Rotasi 45 Derajat) */}
            <rect
              x="-30"
              y="-30"
              width="60"
              height="60"
              transform="rotate(45)"
              fill="none"
              stroke="rgba(56, 189, 248, 0.4)"
              strokeWidth="1.25"
            />
            {/* Titik Inti Pencerahan (Nur Ilahi & Kebijaksanaan) */}
            <circle
              cx="0"
              cy="0"
              r="12"
              fill="rgba(245, 137, 14, 0.25)"
              stroke="rgba(245, 137, 14, 0.6)"
              strokeWidth="1.25"
            />
            <circle cx="0" cy="0" r="4.5" fill="#f5890e" opacity="0.85" />
          </g>
        </g>

        {/* 3. LAYER 3: Aksen Garis Gelombang Digital & Cakrawala Pengetahuan (di tengah banner) */}
        <g className="opacity-40">
          <path
            d="M-50 420 C300 360, 600 480, 950 410 C1200 360, 1350 400, 1500 380"
            fill="none"
            stroke="rgba(56, 189, 248, 0.12)"
            strokeWidth="1.2"
            strokeDasharray="6 8"
          />
          <path
            d="M-50 445 C280 390, 580 505, 930 435 C1180 385, 1380 420, 1500 405"
            fill="none"
            stroke="rgba(245, 137, 14, 0.1)"
            strokeWidth="1"
          />
        </g>

        {/* 4. LAYER 4: Surya Ambient Halus di Belakang Gedung (Kanan Atas) */}
        <g id="surya-kanan-belakang-gedung" className="opacity-45" transform="translate(1120, 180)">
          <circle cx="0" cy="0" r="180" fill="url(#suryaAura)" opacity="0.6" />
          <circle
            cx="0"
            cy="0"
            r="160"
            fill="none"
            stroke="rgba(56, 189, 248, 0.15)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <circle
            cx="0"
            cy="0"
            r="135"
            fill="none"
            stroke="rgba(245, 137, 14, 0.2)"
            strokeWidth="1"
            strokeDasharray="8 4"
          />
          {/* Sinar Surya Mini */}
          {Array.from({ length: 12 }).map((_, i) => {
            const rad = (i * 30 * Math.PI) / 180;
            const x1 = 90 * Math.sin(rad);
            const y1 = -90 * Math.cos(rad);
            const x2 = 145 * Math.sin(rad);
            const y2 = -145 * Math.cos(rad);
            return (
              <line
                key={`mini-ray-${i}`}
                x1={x1.toFixed(1)}
                y1={y1.toFixed(1)}
                x2={x2.toFixed(1)}
                y2={y2.toFixed(1)}
                stroke={i % 2 === 0 ? 'rgba(245, 137, 14, 0.3)' : 'rgba(56, 189, 248, 0.25)'}
                strokeWidth="1.5"
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
}
