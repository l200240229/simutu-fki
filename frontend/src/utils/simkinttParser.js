/**
 * Parser section & metrik SIMKINTT BPP UMS (shared oleh browser & Vercel serverless).
 */
export function classifySection(headerText = '', pageNum = 1) {
  const low = String(headerText || '').toLowerCase();
  if (pageNum === 1 || low.includes('analisis kinerja program studi')) return 'cover';
  if (low.includes('profil prodi')) return 'profil_prodi';
  if (low.includes('profil sdm')) return 'sdm_dosen';
  if (low.includes('kinerja pendidikan')) return 'pendidikan';
  if (low.includes('kinerja penelitian')) return 'penelitian';
  if (low.includes('kinerja publikasi')) return 'publikasi';
  if (low.includes('kinerja pengabdian')) return 'pengabdian';
  if (low.includes('prestasi mahasiswa')) return 'prestasi_mahasiswa';
  if (low.includes('kinerja lulusan')) return 'lulusan';
  if (low.includes('kelembagaan') || low.includes('apples')) return 'kelembagaan';
  if (low.includes('tren mahasiswa')) return 'tren_mahasiswa';
  if (low.includes('kerjasama') || low.includes('mbkm')) return 'kerjasama_mbkm';
  if (low.includes('hasil audit bpm') || low.includes('audit bpm')) return 'audit_bpm';
  return `halaman_${pageNum}`;
}

export function parseStructuredMetrics(coverText = '', sections = {}) {
  let prodi = '';
  let fakultas = 'Fakultas Komunikasi dan Informatika';
  let publishedDate = '';

  const lines = String(coverText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  for (let i = 0; i < lines.length; i += 1) {
    const ln = lines[i];
    if (ln.toUpperCase().includes('ANALISIS KINERJA PROGRAM STUDI') && i + 1 < lines.length) {
      prodi = lines[i + 1];
    }
    if (ln.includes('Fakultas ')) {
      fakultas = ln;
    }
    if (ln.toLowerCase().startsWith('diterbitkan:')) {
      publishedDate = ln.split(':', 2)[1]?.trim() || '';
    }
  }

  const fullText = Object.values(sections || {}).join('\n');

  const findFirst = (regex, text = fullText) => {
    const m = String(text || '').match(regex);
    return m && m[1] ? m[1].trim().replace(/\.+$/, '') : null;
  };

  const normalizeNumOcr = (val) => {
    if (!val) return '-';
    return String(val)
      .replace(/IO/g, '10')
      .replace(/I/g, '1')
      .replace(/O/g, '0')
      .trim()
      .replace(/\.+$/, '');
  };

  const profil = sections.profil_prodi || '';
  const pend = sections.pendidikan || '';
  const penel = sections.penelitian || '';
  const pub = sections.publikasi || '';
  const pkm = sections.pengabdian || '';
  const audit = sections.audit_bpm || '';

  return {
    prodi: prodi || findFirst(/Program Studi\s+([A-Za-z0-9\s()]+?)\s*\(/i) || 'Program Studi FKI',
    fakultas,
    published_date: publishedDate,
    akreditasi: findFirst(/akreditasi\s+(Unggul|Baik Sekali|Baik|A|B)/i, profil) || '-',
    kode_prodi: findFirst(/Kode Prodi[\s\S]{0,25}?(\d{4,6})/i, profil) || '-',
    mahasiswa_aktif: findFirst(/([\d.,]+)\s+mahasiswa aktif/i, profil) || '-',
    jumlah_dosen: normalizeNumOcr(findFirst(/([0-9IO]+)\s+dosen tetap/i, profil)),
    rasio_dosen_mhs: normalizeNumOcr(findFirst(/rasio\s+dosen\s*:\s*mahasiswa\s+([0-9\s:.,IO]+)\)/i, profil)),
    lulusan_5_tahun: findFirst(/meluluskan\s+([\d.,]+)\s+mahasiswa/i, pend) || '-',
    rerata_ipk: findFirst(/rata-rata\s+IPK\s+([\d.,]+)/i, pend) || '-',
    rerata_masa_studi: findFirst(/masa studi\s+([\d.,]+)\s+tahun/i, pend) || '-',
    skor_edom: findFirst(/EDOM\/EPBM\s+terbaru\s*\(\d+\)\s*rata-rata\s+([\d]+(?:\.\d+)?)/i, pend) || '-',
    audit_spmi_auditor: findFirst(/AUDIT STANDAR SPMI\s+([\d]+(?:\.\d+)?)/i, audit) || '-',
    audit_spmi_eval_diri: findFirst(/([\d]+\.\d+)\s*EVAL\.?\s*DIRI/i, audit) || findFirst(/AUDITOR\s+([\d]+(?:\.\d+)?)/i, audit) || '-',
    audit_aktivitas_rpps: findFirst(/AUDIT AKTIVITAS \(RPPS\)\s+([\d]+(?:\.\d+)?)/i, audit) || '-',
    total_penelitian: findFirst(/([\d.,]+)\s+(?:judul\s+)?penelitian/i, penel) || '-',
    total_publikasi: findFirst(/([\d.,]+)\s+publikasi/i, pub) || '-',
    total_pengabdian: findFirst(/([\d.,]+)\s+(?:judul\s+|kegiatan\s+)?pengabdian/i, pkm) || '-',
  };
}

export function buildSectionsFromPages(pages = []) {
  const sections = {};
  const pagesData = [];
  let coverText = '';

  for (const p of pages) {
    const pnum = Number(p.page || 1);
    const hdr = String(p.header || '').trim();
    const rawText = String(p.text || '').trim();
    if (pnum === 1 && !coverText) {
      coverText = rawText || hdr;
    }
    const key = classifySection(hdr || rawText, pnum);
    const body = rawText || hdr;
    sections[key] = sections[key] ? `${sections[key]}\n${body}` : body;
    pagesData.push({
      page: pnum,
      section: key,
      header: hdr.replace(/\s+/g, ' ').trim(),
      text: body,
    });
  }

  return {
    total_pages: pages.length,
    sections,
    pages: pagesData,
    metrics: parseStructuredMetrics(coverText, sections),
  };
}
