import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import PizZip from 'pizzip';
import { DOMParser, XMLSerializer } from '@xmldom/xmldom';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

const TEMPLATE_MAP = {
  spmi_prodi: 'spmi_prodi.docx',
  spmi_fakultas: 'spmi_fakultas.docx',
  monev_pembelajaran: 'monev_pembelajaran.docx',
  monev_penelitian: 'monev_penelitian.docx',
  monev_pkm: 'monev_pkm.docx',
  kinerja_tridharma_upps: 'spmi_fakultas.docx',
  tata_kelola_fakultas: 'spmi_fakultas.docx',
};

const REPORT_TITLES = {
  spmi_prodi: 'LAPORAN PELAKSANAAN SISTEM PENJAMINAN MUTU INTERNAL (SPMI) PROGRAM STUDI',
  spmi_fakultas: 'LAPORAN PELAKSANAAN SISTEM PENJAMINAN MUTU INTERNAL (SPMI) FAKULTAS',
  monev_pembelajaran: 'LAPORAN MONITORING DAN EVALUASI PEMBELAJARAN',
  monev_penelitian: 'LAPORAN MONITORING DAN EVALUASI PENELITIAN',
  monev_pkm: 'LAPORAN MONITORING DAN EVALUASI PENGABDIAN KEPADA MASYARAKAT',
  kinerja_tridharma_upps: 'LAPORAN KINERJA DAN MONEV TRIDHARMA TAHUNAN UPPS',
  tata_kelola_fakultas: 'LAPORAN EVALUASI EFEKTIVITAS TATA KELOLA FAKULTAS',
};

function formatIndoDate() {
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  const now = new Date();
  return `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
}

function resolveTemplatePath(reportType) {
  const tplFile = TEMPLATE_MAP[reportType] || 'spmi_prodi.docx';
  const candidates = [
    path.join(__dirname, 'report_templates', tplFile),
    path.join(process.cwd(), 'server', 'report_templates', tplFile),
    path.join(process.cwd(), 'frontend', 'server', 'report_templates', tplFile),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error(`Template Word (${tplFile}) tidak ditemukan di server.`);
}

function getDirectChildrenByTag(parent, tagName) {
  const out = [];
  for (let n = parent.firstChild; n; n = n.nextSibling) {
    if (n.nodeType === 1 && n.nodeName === tagName) out.push(n);
  }
  return out;
}

function getParagraphText(pNode) {
  const tNodes = pNode.getElementsByTagName('w:t');
  let txt = '';
  for (let i = 0; i < tNodes.length; i += 1) {
    txt += tNodes[i].textContent || '';
  }
  return txt;
}

function replaceParagraphTextPreserveStyle(xmlDoc, pNode, newText) {
  const rNodes = getDirectChildrenByTag(pNode, 'w:r');
  if (rNodes.length > 0) {
    // Find first run containing or capable of holding w:t
    const firstRun = rNodes[0];
    let tNodes = firstRun.getElementsByTagName('w:t');
    if (tNodes.length === 0) {
      const tEl = xmlDoc.createElementNS(W_NS, 'w:t');
      tEl.setAttribute('xml:space', 'preserve');
      firstRun.appendChild(tEl);
      tNodes = [tEl];
    }
    tNodes[0].setAttribute('xml:space', 'preserve');
    tNodes[0].textContent = String(newText || '');
    for (let i = 1; i < tNodes.length; i += 1) {
      tNodes[i].textContent = '';
    }
    for (let rIdx = 1; rIdx < rNodes.length; rIdx += 1) {
      const extraTs = rNodes[rIdx].getElementsByTagName('w:t');
      for (let j = 0; j < extraTs.length; j += 1) {
        extraTs[j].textContent = '';
      }
    }
  } else {
    const rEl = xmlDoc.createElementNS(W_NS, 'w:r');
    const tEl = xmlDoc.createElementNS(W_NS, 'w:t');
    tEl.setAttribute('xml:space', 'preserve');
    tEl.textContent = String(newText || '');
    rEl.appendChild(tEl);
    pNode.appendChild(rEl);
  }
}

function getTableText(tblNode) {
  const tNodes = tblNode.getElementsByTagName('w:t');
  let txt = '';
  for (let i = 0; i < tNodes.length; i += 1) {
    txt += tNodes[i].textContent || '';
  }
  return txt.trim();
}

function setCellContentLines(xmlDoc, tcNode, text) {
  const existingPs = getDirectChildrenByTag(tcNode, 'w:p');
  for (const ep of existingPs) {
    tcNode.removeChild(ep);
  }
  const paragraphs = String(text || '').split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);
  if (paragraphs.length === 0) {
    tcNode.appendChild(makeParagraph(xmlDoc, '-', { sizePt: 10, colorHex: '1E293B', spaceAfter: 60 }));
    return;
  }
  paragraphs.forEach((paraText, idx) => {
    tcNode.appendChild(
      makeParagraph(xmlDoc, paraText, {
        sizePt: 10,
        colorHex: '1E293B',
        spaceAfter: idx === paragraphs.length - 1 ? 60 : 100,
      })
    );
  });
}

function formatRtlText(narratives) {
  const rtlList = Array.isArray(narratives?.rencana_tindak_lanjut) ? narratives.rencana_tindak_lanjut : [];
  if (rtlList.length === 0) {
    return narratives?.pengendalian_mutu || 'Penetapan langkah tindak lanjut peningkatan mutu berkelanjutan pada periode akademik berjalan.';
  }
  return rtlList
    .map(
      (item, idx) =>
        `${idx + 1}. Temuan: ${item.temuan || '-'}\n   Tindak Lanjut: ${item.rtl || '-'}\n   PIC: ${item.pic || '-'} | Target: ${item.waktu || '-'} (${item.indikator || '-'})`
    )
    .join('\n\n');
}

function resolveSectionBoxContent(headingLower, currentBab, { unit, period, metrics, narratives }) {
  const h = String(headingLower || '').toLowerCase();
  const prodi = metrics?.prodi || unit || 'Program Studi FKI';
  const akred = metrics?.akreditasi || '-';
  const mhs = metrics?.mahasiswa_aktif || '-';
  const dosen = metrics?.jumlah_dosen || '-';
  const rasio = metrics?.rasio_dosen_mhs || '-';
  const ipk = metrics?.rerata_ipk || '-';
  const masa = metrics?.rerata_masa_studi || '-';
  const lulusan = metrics?.lulusan_5_tahun || '-';
  const edom = metrics?.skor_edom || '-';
  const rpps = metrics?.audit_aktivitas_rpps || '-';
  const spmi = metrics?.audit_spmi_auditor || '-';
  const penel = metrics?.total_penelitian || '-';
  const pub = metrics?.total_publikasi || '-';
  const pkm = metrics?.total_pengabdian || '-';

  const ringkasan = narratives?.ringkasan_eksekutif || '';
  const latar = narratives?.latar_belakang || '';
  const penetapan = narratives?.penetapan_kebijakan || '';
  const pelaksanaan = narratives?.pelaksanaan_tridharma || '';
  const evaluasi = narratives?.evaluasi_capaian || '';
  const pengendalian = narratives?.pengendalian_mutu || '';
  const peningkatan = narratives?.peningkatan_mutu || '';
  const analisis = narratives?.analisis_kinerja || '';
  const kesimpulan = narratives?.kesimpulan || '';

  if (h.includes('kurikulum')) {
    return `${prodi} (Akreditasi: ${akred}) menerapkan kurikulum berbasis Outcome-Based Education (OBE) yang selaras dengan Kerangka Kualifikasi Nasional Indonesia (KKNI) dan kebutuhan industri.\n\n${penetapan || latar}`;
  }
  if (h.includes('rencana pembelajaran semester') || h.includes('rps')) {
    return `Seluruh mata kuliah pada periode ${period} telah dilengkapi dokumen Rencana Pembelajaran Semester (RPS) berbasis OBE dengan tingkat keterlaksanaan/kesesuaian mencapai ${rpps}%.\n\n${penetapan}`;
  }
  if (h.includes('jadwal kuliah')) {
    return `Penyusunan dan distribusi jadwal perkuliahan untuk ${mhs} mahasiswa aktif dengan dukungan ${dosen} dosen tetap (rasio dosen:mahasiswa ${rasio}) dilaksanakan terpadu melalui sistem akademik STAR UMS sebelum perkuliahan dimulai.`;
  }
  if (h.includes('sarana prasarana')) {
    return `Ketersediaan ruang kuliah, laboratorium komputer/komunikasi, serta infrastruktur pembelajaran digital SPADA UMS dievaluasi memadai untuk mendukung proses belajar mengajar ${mhs} mahasiswa aktif.\n\n${latar}`;
  }
  if (h.includes('pelaksanaan perkuliahan')) {
    return `${pelaksanaan}\n\nEvaluasi proses belajar oleh mahasiswa menghasilkan rata-rata skor EDOM sebesar ${edom} (skala 4.00) dengan keterlaksanaan RPS/RPPS tercatat ${rpps}%.`;
  }
  if (h.includes('kesesuaian dengan rps')) {
    return `Berdasarkan rekap monitoring perkuliahan dan Audit Aktivitas BPM (RPPS), tingkat kesesuaian pelaksanaan pertemuan kuliah terhadap RPS tercatat sebesar ${rpps}%.\n\n${evaluasi}`;
  }
  if (h.includes('integrasi hasil penelitian')) {
    return `Hasil kegiatan tridharma dosen yang meliputi ${penel} judul penelitian, ${pub} publikasi ilmiah, serta ${pkm} kegiatan pengabdian kepada masyarakat (PkM) diintegrasikan ke dalam bahan ajar, studi kasus perkuliahan, dan topik tugas akhir mahasiswa.`;
  }
  if (h.includes('nilai keislaman')) {
    return `Nilai-nilai Al-Islam dan Kemuhammadiyahan (AIK) diinternalisasikan melalui pembukaan/penutupan perkuliahan dengan doa, penekanan etika akademik dan profesional Islami, serta integrasi perspektif keislaman pada kajian keilmuan ${prodi}.`;
  }
  if (h.includes('indek prestasi kumulatif') || h.includes('ipk')) {
    return `Capaian rata-rata Indeks Prestasi Kumulatif (IPK) lulusan ${prodi} berada pada angka ${ipk} dari total ${lulusan} lulusan dalam 5 tahun terakhir.\n\n${evaluasi}`;
  }
  if (h.includes('kelulusan tepat waktu')) {
    return `Rata-rata masa studi lulusan tercatat ${masa} tahun. Upaya pengendalian masa studi difokuskan pada pemantauan progres tugas akhir dan bimbingan akademik terstruktur.\n\n${pengendalian}`;
  }
  if (h.includes('pencapaian cpl')) {
    return `Evaluasi ketercapaian Capaian Pembelajaran Lulusan (CPL) dilakukan melalui asesmen mata kuliah berbasis OBE pada SPADA UMS serta diselaraskan dengan hasil Audit Standar SPMI (${spmi}).\n\n${evaluasi}`;
  }
  if (h.includes('roadmap')) {
    return `Pelaksanaan tridharma mengacu pada Peta Jalan (Roadmap) ${prodi} dan Renstra FKI UMS.\n\n${penetapan || latar}`;
  }
  if (h.includes('melibatkan mahasiswa') || h.includes('sesuai roadmap')) {
    return `${pelaksanaan}\n\nTercatat ${penel} penelitian, ${pub} publikasi, dan ${pkm} pengabdian kepada masyarakat melibatkan partisipasi aktif dosen dan mahasiswa.`;
  }
  if (h.includes('evaluasi kese') || h.includes('evaluasi') || h.includes('c. evaluasi')) {
    return `${evaluasi}\n\nRingkasan Metrik Evaluasi: IPK ${ipk} | Skor EDOM ${edom} | Audit Standar SPMI ${spmi} | Audit RPPS ${rpps}%.`;
  }
  if (h.includes('luaran publikasi') || h.includes('prosiding') || h.includes('media massa') || h.includes('teknologi tepat guna') || h.includes('buku') || h.includes('akses terbuka')) {
    return `Capaian luaran akademik periode berjalan mencatat ${pub} publikasi ilmiah (jurnal terakreditasi SINTA/Scopus, prosiding, buku ber-ISBN, serta HaKI/karya terapan) yang didukung oleh ${penel} kegiatan penelitian dan ${pkm} pengabdian.\n\n${pelaksanaan}`;
  }
  if (h.includes('a. penetapan') || h === 'penetapan') {
    return `${penetapan}\n\nStatus Akreditasi Unit: ${akred} | Jumlah Mahasiswa Aktif: ${mhs} | Dosen Tetap: ${dosen} (Rasio ${rasio}).`;
  }
  if (h.includes('b. pelaksanaan') || h === 'pelaksanaan') {
    return `${pelaksanaan}\n\nCapaian Terukur: Penelitian (${penel}), Publikasi (${pub}), Pengabdian (${pkm}), Rata-rata IPK (${ipk}).`;
  }
  if (h.includes('d. pengendalian') || h.includes('pengendalian') || h.includes('tindak lanjut') || h.includes('feedback')) {
    if (h.includes('rencana tindak lanjut')) {
      return formatRtlText(narratives);
    }
    return `${pengendalian}\n\n${kesimpulan}`;
  }
  if (h.includes('e. peningkatan') || h.includes('peningkatan')) {
    return peningkatan || kesimpulan;
  }
  if (h.includes('rekapitulasi capaian')) {
    return `Rekapitulasi Capaian ${prodi} (${period}):\n- Status Akreditasi: ${akred}\n- Mahasiswa Aktif: ${mhs} | Dosen Tetap: ${dosen} (Rasio ${rasio})\n- Rerata IPK: ${ipk} | Masa Studi: ${masa} tahun | Lulusan 5 Tahun: ${lulusan}\n- Skor EDOM: ${edom} | Keterlaksanaan RPPS: ${rpps}% | Audit SPMI: ${spmi}\n- Penelitian: ${penel} | Publikasi: ${pub} | Pengabdian: ${pkm}`;
  }
  if (h.includes('rencana tindak lanjut') || h.includes('b. rencana tindak lanjut')) {
    return formatRtlText(narratives);
  }
  if (h.includes('lampiran')) {
    return `1. Dokumen Laporan Kinerja / Data Sumber (${prodi} - ${period})\n2. Rekapitulasi Perkuliahan, RPS & Skor EDOM (STAR UMS)\n3. Berita Acara & Laporan Audit Mutu Internal (AMI BPM UMS)\n4. Arsip Bukti Luaran Dosen & Tindak Lanjut Digital (SIMUTU FKI UMS)`;
  }
  if (h.includes('analisis') || h.includes('ketercapaian') || currentBab.includes('IV')) {
    return `${analisis}\n\n${ringkasan}`;
  }

  return ringkasan || analisis || evaluasi || pelaksanaan || '-';
}

function applyReplacements(text, replacements) {
  let out = String(text || '');
  for (const [regex, val] of replacements) {
    out = out.replace(regex, val);
  }
  return out;
}

function makeParagraph(xmlDoc, text, { bold = false, sizePt = 11, colorHex = null, spaceAfter = 120, spaceBefore = 0 } = {}) {
  const p = xmlDoc.createElementNS(W_NS, 'w:p');
  if (spaceBefore || spaceAfter) {
    const pPr = xmlDoc.createElementNS(W_NS, 'w:pPr');
    const sp = xmlDoc.createElementNS(W_NS, 'w:spacing');
    sp.setAttribute('w:before', String(spaceBefore));
    sp.setAttribute('w:after', String(spaceAfter));
    pPr.appendChild(sp);
    p.appendChild(pPr);
  }
  const r = xmlDoc.createElementNS(W_NS, 'w:r');
  const rPr = xmlDoc.createElementNS(W_NS, 'w:rPr');
  if (bold) {
    rPr.appendChild(xmlDoc.createElementNS(W_NS, 'w:b'));
  }
  const sz = xmlDoc.createElementNS(W_NS, 'w:sz');
  sz.setAttribute('w:val', String(sizePt * 2));
  rPr.appendChild(sz);
  const szCs = xmlDoc.createElementNS(W_NS, 'w:szCs');
  szCs.setAttribute('w:val', String(sizePt * 2));
  rPr.appendChild(szCs);
  if (colorHex) {
    const clr = xmlDoc.createElementNS(W_NS, 'w:color');
    clr.setAttribute('w:val', colorHex);
    rPr.appendChild(clr);
  }
  r.appendChild(rPr);

  const lines = String(text || '').split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (idx > 0) {
      r.appendChild(xmlDoc.createElementNS(W_NS, 'w:br'));
    }
    const t = xmlDoc.createElementNS(W_NS, 'w:t');
    t.setAttribute('xml:space', 'preserve');
    t.textContent = line;
    r.appendChild(t);
  });

  p.appendChild(r);
  return p;
}

function makePageBreakParagraph(xmlDoc) {
  const p = xmlDoc.createElementNS(W_NS, 'w:p');
  const r = xmlDoc.createElementNS(W_NS, 'w:r');
  const br = xmlDoc.createElementNS(W_NS, 'w:br');
  br.setAttribute('w:type', 'page');
  r.appendChild(br);
  p.appendChild(r);
  return p;
}

function makeTable(xmlDoc, headers, rows, headerFillHex = '002B66') {
  const tbl = xmlDoc.createElementNS(W_NS, 'w:tbl');

  const tblPr = xmlDoc.createElementNS(W_NS, 'w:tblPr');
  const tblW = xmlDoc.createElementNS(W_NS, 'w:tblW');
  tblW.setAttribute('w:w', '5000');
  tblW.setAttribute('w:type', 'pct');
  tblPr.appendChild(tblW);

  const borders = xmlDoc.createElementNS(W_NS, 'w:tblBorders');
  for (const edge of ['top', 'left', 'bottom', 'right', 'insideH', 'insideV']) {
    const b = xmlDoc.createElementNS(W_NS, `w:${edge}`);
    b.setAttribute('w:val', 'single');
    b.setAttribute('w:sz', '4');
    b.setAttribute('w:space', '0');
    b.setAttribute('w:color', 'CBD5E1');
    borders.appendChild(b);
  }
  tblPr.appendChild(borders);
  tbl.appendChild(tblPr);

  const buildRow = (cellsText, isHeader) => {
    const tr = xmlDoc.createElementNS(W_NS, 'w:tr');
    for (const cellTxt of cellsText) {
      const tc = xmlDoc.createElementNS(W_NS, 'w:tc');
      const tcPr = xmlDoc.createElementNS(W_NS, 'w:tcPr');
      if (isHeader) {
        const shd = xmlDoc.createElementNS(W_NS, 'w:shd');
        shd.setAttribute('w:val', 'clear');
        shd.setAttribute('w:color', 'auto');
        shd.setAttribute('w:fill', headerFillHex);
        tcPr.appendChild(shd);
      }
      const mar = xmlDoc.createElementNS(W_NS, 'w:tcMar');
      for (const side of ['top', 'bottom']) {
        const m = xmlDoc.createElementNS(W_NS, `w:${side}`);
        m.setAttribute('w:w', '90');
        m.setAttribute('w:type', 'dxa');
        mar.appendChild(m);
      }
      for (const side of ['left', 'right']) {
        const m = xmlDoc.createElementNS(W_NS, `w:${side}`);
        m.setAttribute('w:w', '120');
        m.setAttribute('w:type', 'dxa');
        mar.appendChild(m);
      }
      tcPr.appendChild(mar);
      tc.appendChild(tcPr);

      const p = makeParagraph(xmlDoc, cellTxt, {
        bold: isHeader,
        sizePt: isHeader ? 10 : 9,
        colorHex: isHeader ? 'FFFFFF' : '1E293B',
        spaceAfter: 40,
      });
      tc.appendChild(p);
      tr.appendChild(tc);
    }
    return tr;
  };

  tbl.appendChild(buildRow(headers, true));
  for (const rowCells of rows) {
    tbl.appendChild(buildRow(rowCells, false));
  }
  return tbl;
}

export function generateDocxBuffer(payload = {}) {
  const reportType = payload.report_type || 'spmi_prodi';
  const tplPath = resolveTemplatePath(reportType);
  const tplBinary = fs.readFileSync(tplPath);
  const zip = new PizZip(tplBinary);

  const xmlFile = zip.file('word/document.xml');
  if (!xmlFile) {
    throw new Error('Struktur template .docx tidak valid (word/document.xml tidak ditemukan).');
  }

  const xmlDoc = new DOMParser().parseFromString(xmlFile.asText(), 'application/xml');
  const body = xmlDoc.getElementsByTagName('w:body')[0];
  if (!body) {
    throw new Error('Elemen w:body tidak ditemukan di template .docx.');
  }

  const unit = payload.unit || 'S1 Teknik Informatika';
  const period = payload.period || '2025/2026';
  const year = String(payload.year || new Date().getFullYear());
  const today = formatIndoDate();
  const authorName = payload.author_name || `Tim Penjaminan Mutu ${unit}`;
  const kaprodiName = payload.kaprodi_name || 'Ketua Program Studi';
  const narratives = payload.narratives || {};
  const metrics = payload.metrics || {};

  const replacements = [
    [/\[Periode\s*…\/…\]|\[Periode\s*\.\.\.\/\.\.\.\]|\[tahun akademik…\]|\[tahun akademik\.\.\.\]/gi, period],
    [/\[PROGRAM STUDI\s*…\s*\]|\[PROGRAM STUDI\s*\.\.\.\]|\[Program Studi\s*…\s*\]|\[Program Studi\s*\.\.\.\]|\[program studi\s*\.\.\.\]/gi, unit],
    [/\[NAMA FAKULTAS\s*\.\.\.\]|\[nama fakultas\s*\.\.\.\]|\[FAKULTAS\s*…\]|\[Fakultas\s*\.\.\.\]/gi, 'Fakultas Komunikasi dan Informatika'],
    [/\[Unit Penjaminan Mutu…\]/gi, `Unit Penjaminan Mutu ${unit}`],
    [/\[Gugus Penjaminan Mutu Fakultas\s*\.\.\.\]/gi, 'Gugus Penjaminan Mutu (GPM) FKI'],
    [/\[TAHUN…\]|\[TAHUN\.\.\.\]/gi, year],
    [/\[tanggal\]/gi, today],
    [/\[Nama penyusun\]/gi, authorName],
    [/\[Ketua Program Studi\]/gi, `Ketua Program Studi ${unit}`],
    [/\[Unit Penjaminan Mutu\]/gi, `Unit Penjaminan Mutu ${unit}`],
    [/\[Nama lengkap.*?\]/gi, kaprodiName],
    [/\[sebutkan standar yang dilaporkan\]/gi, 'Standar Pendidikan, Penelitian, Pengabdian kepada Masyarakat, Kemahasiswaan, dan Tata Kelola SPMI UMS'],
    [/\[jumlah\]/gi, '6'],
    [/\[Dasar lain.*?\]/gi, 'Rencana Strategis Fakultas Komunikasi dan Informatika UMS 2025–2029 serta Pedoman Audit Mutu Internal UMS.'],
    [/BAB III ANALISIS DAN RENCANA TINDAK LANJUT/gi, 'BAB IV ANALISIS DAN RENCANA TINDAK LANJUT'],
  ];

  // Top-level body paragraphs (mirrors doc.paragraphs in python-docx)
  const topParagraphs = getDirectChildrenByTag(body, 'w:p');
  for (let i = 0; i < topParagraphs.length; i += 1) {
    const p = topParagraphs[i];
    const fullText = getParagraphText(p);
    const raw = fullText.trim();
    if (!raw) continue;

    if ((reportType === 'kinerja_tridharma_upps' || reportType === 'tata_kelola_fakultas') && (i === 0 || i === 1)) {
      if (i === 0) {
        replaceParagraphTextPreserveStyle(xmlDoc, p, REPORT_TITLES[reportType]);
      } else {
        replaceParagraphTextPreserveStyle(xmlDoc, p, 'FAKULTAS KOMUNIKASI DAN INFORMATIKA (UPPS)');
      }
      continue;
    }

    const low = raw.toLowerCase();
    if (
      low.startsWith('petunjuk:') ||
      low.includes('simkintt –') ||
      low.includes('simkintt -') ||
      low.startsWith('menunggu ') ||
      low.startsWith('belum ada') ||
      low.startsWith('belum tahu')
    ) {
      let prevHeading = '';
      for (let j = i - 1; j >= Math.max(0, i - 6); j -= 1) {
        const ht = getParagraphText(topParagraphs[j]).trim().toLowerCase();
        if (ht) {
          prevHeading = ht;
          break;
        }
      }

      let replacementText = narratives.evaluasi_capaian || '';
      if (prevHeading.includes('latar belakang')) {
        replacementText = narratives.latar_belakang || replacementText;
      } else if (prevHeading.includes('dasar pelaksanaan')) {
        replacementText =
          'Pelaksanaan penjaminan mutu mengacu pada Kebijakan SPMI UMS, Statuta UMS, Renstra FKI UMS 2025–2029, serta pedoman evaluasi kinerja BPP UMS.';
      } else if (prevHeading.includes('continuous quality improvement') || prevHeading.includes('bab ii')) {
        replacementText = narratives.ringkasan_eksekutif || replacementText;
      } else if (prevHeading.includes('penetapan')) {
        replacementText = narratives.penetapan_kebijakan || replacementText;
      } else if (prevHeading.includes('pelaksanaan')) {
        replacementText = narratives.pelaksanaan_tridharma || replacementText;
      } else if (prevHeading.includes('evaluasi')) {
        replacementText = narratives.evaluasi_capaian || replacementText;
      } else if (prevHeading.includes('pengendalian')) {
        replacementText = narratives.pengendalian_mutu || replacementText;
      } else if (prevHeading.includes('peningkatan')) {
        replacementText = narratives.peningkatan_mutu || replacementText;
      } else if (
        prevHeading.includes('analisis') ||
        prevHeading.includes('keberlanjutan') ||
        prevHeading.includes('efektivitas') ||
        prevHeading.includes('ketercapaian')
      ) {
        replacementText = narratives.analisis_kinerja || replacementText;
      } else if (prevHeading.includes('rencana tindak lanjut')) {
        const rtlItems = Array.isArray(narratives.rencana_tindak_lanjut) ? narratives.rencana_tindak_lanjut : [];
        if (rtlItems.length > 0) {
          replacementText = rtlItems
            .map((r, idx) => `${idx + 1}. ${r.rtl || '-'} (PIC: ${r.pic || '-'}, Target: ${r.waktu || '-'})`)
            .join('\n');
        }
      } else if (prevHeading.includes('lampiran')) {
        replacementText =
          'Seluruh kode bukti fisik merujuk pada arsip digital Sistem Monev Mutu FKI UMS, Laporan Analisis Kinerja Prodi SIMKINTT BPP UMS, serta dokumen berita acara Audit Mutu Internal (AMI).';
      }

      if (replacementText) {
        replaceParagraphTextPreserveStyle(xmlDoc, p, replacementText);
      }
      continue;
    }

    const updated = applyReplacements(fullText, replacements);
    if (updated !== fullText) {
      replaceParagraphTextPreserveStyle(xmlDoc, p, updated);
    }
  }

  // Replace placeholders inside all tables
  const allTables = body.getElementsByTagName('w:tbl');
  for (let tIdx = 0; tIdx < allTables.length; tIdx += 1) {
    const cellParagraphs = allTables[tIdx].getElementsByTagName('w:p');
    for (let pIdx = 0; pIdx < cellParagraphs.length; pIdx += 1) {
      const p = cellParagraphs[pIdx];
      const fullText = getParagraphText(p);
      let updated = applyReplacements(fullText, replacements);
      updated = updated.replace(/NIDN…/g, 'NIDN. 0614058201');
      updated = updated.replace(/………………\.\./g, kaprodiName);
      updated = updated.replace(/……………. /g, '');
      if (updated !== fullText) {
        replaceParagraphTextPreserveStyle(xmlDoc, p, updated);
      }
    }
  }

  // Fill every empty section box (<w:tbl>) and CQI RTL table inside the template body
  let currentBab = '';
  let lastHeading = '';
  for (let child = body.firstChild; child; child = child.nextSibling) {
    if (child.nodeType !== 1) continue;
    if (child.nodeName === 'w:p') {
      const t = getParagraphText(child).trim();
      if (!t) continue;
      if (/^BAB\s+[IVX]+/i.test(t)) {
        currentBab = t;
      }
      const low = t.toLowerCase();
      const isInstructionOrFiller =
        low.startsWith('petunjuk:') ||
        low.startsWith('catatan:') ||
        /^[1-5]\)/.test(low) ||
        low.startsWith('cantumkan ') ||
        low.startsWith('laporan pelaksanaan ') ||
        low.length > 140;
      if (!isInstructionOrFiller) {
        lastHeading = t;
      }
    } else if (child.nodeName === 'w:tbl') {
      const trs = getDirectChildrenByTag(child, 'w:tr');
      if (trs.length === 1 && !getTableText(child)) {
        const tcs = getDirectChildrenByTag(trs[0], 'w:tc');
        if (tcs.length > 0) {
          const boxText = resolveSectionBoxContent(lastHeading, currentBab, {
            unit,
            period,
            metrics,
            narratives,
          });
          setCellContentLines(xmlDoc, tcs[0], boxText);
        }
      } else if (trs.length > 1) {
        const headerTxt = getTableText(trs[0]).toLowerCase();
        if (headerTxt.includes('rtl tahun sebelumnya') && headerTxt.includes('tindak lanjut')) {
          const rtlList = Array.isArray(narratives.rencana_tindak_lanjut) ? narratives.rencana_tindak_lanjut : [];
          for (let rIdx = 1; rIdx < trs.length && rIdx - 1 < rtlList.length; rIdx += 1) {
            const cells = getDirectChildrenByTag(trs[rIdx], 'w:tc');
            if (cells.length >= 3 && !getTableText(trs[rIdx])) {
              const item = rtlList[rIdx - 1];
              setCellContentLines(xmlDoc, cells[0], item.temuan || '-');
              setCellContentLines(xmlDoc, cells[1], `${item.rtl || '-'} (PIC: ${item.pic || '-'}, Target: ${item.waktu || '-'})`);
              setCellContentLines(xmlDoc, cells[2], 'Arsip Digital SIMUTU FKI UMS');
            }
          }
        }
      }
    }
  }

  // Append Appendix before <w:sectPr>
  const sectPr = getDirectChildrenByTag(body, 'w:sectPr')[0] || null;
  const insertNode = (node) => {
    if (sectPr) body.insertBefore(node, sectPr);
    else body.appendChild(node);
  };

  insertNode(makePageBreakParagraph(xmlDoc));
  insertNode(
    makeParagraph(xmlDoc, 'LAMPIRAN DATA TERINTEGRASI (CAPAIAN MUTU & RTL OTOMATIS)', {
      bold: true,
      sizePt: 13,
      colorHex: '002B66',
      spaceBefore: 120,
      spaceAfter: 120,
    })
  );
  const srcDesc = payload.source_filename
    ? `sumber data "${payload.source_filename}"`
    : 'dokumen & rekapitulasi capaian mutu unit';
  insertNode(
    makeParagraph(
      xmlDoc,
      `Data berikut dihimpun secara otomatis dari ${srcDesc} untuk ${unit} pada periode ${period}.`,
      { sizePt: 10, colorHex: '334155', spaceAfter: 140 }
    )
  );

  const metricRows = [
    ['Program Studi / Unit', String(metrics.prodi || unit || '-')],
    ['Status Akreditasi', String(metrics.akreditasi || '-')],
    ['Mahasiswa Aktif', String(metrics.mahasiswa_aktif || '-')],
    ['Jumlah Dosen Tetap (PDDIKTI)', String(metrics.jumlah_dosen || '-')],
    ['Rasio Dosen : Mahasiswa', String(metrics.rasio_dosen_mhs || '-')],
    ['Lulusan 5 Tahun Terakhir', String(metrics.lulusan_5_tahun || '-')],
    ['Rata-rata IPK Lulusan', String(metrics.rerata_ipk || '-')],
    ['Rata-rata Masa Studi', `${metrics.rerata_masa_studi || '-'} Tahun`],
    ['Skor EDOM / EPBM Terbaru', String(metrics.skor_edom || '-')],
    ['Total Penelitian Terdata', String(metrics.total_penelitian || '-')],
    ['Total Publikasi Ilmiah', String(metrics.total_publikasi || '-')],
    ['Total Pengabdian (PkM)', String(metrics.total_pengabdian || '-')],
    ['Skor Audit Standar SPMI (BPM)', String(metrics.audit_spmi_auditor || '-')],
    ['Skor Audit Aktivitas RPPS (%)', String(metrics.audit_aktivitas_rpps || '-')],
  ];

  insertNode(
    makeTable(xmlDoc, ['Indikator Kinerja Mutu (SIMKINTT / SPMI)', 'Capaian Terukur'], metricRows, '002B66')
  );

  const rtlList = Array.isArray(narratives.rencana_tindak_lanjut) ? narratives.rencana_tindak_lanjut : [];
  if (rtlList.length > 0) {
    insertNode(makeParagraph(xmlDoc, '', { spaceAfter: 80 }));
    insertNode(
      makeParagraph(xmlDoc, 'REKOMENDASI RENCANA TINDAK LANJUT (RTL) TERINTEGRASI', {
        bold: true,
        sizePt: 11,
        colorHex: '002B66',
        spaceBefore: 140,
        spaceAfter: 100,
      })
    );
    const rtlRows = rtlList.map((item, idx) => [
      String(idx + 1),
      String(item.temuan || '-'),
      String(item.rtl || '-'),
      String(item.pic || '-'),
      `${item.waktu || '-'} (${item.indikator || '-'})`,
    ]);
    insertNode(
      makeTable(
        xmlDoc,
        ['No', 'Temuan / Akar Masalah', 'Rencana Tindak Lanjut', 'PIC', 'Target Waktu & Indikator'],
        rtlRows,
        '045CB4'
      )
    );
  }

  const updatedXml = new XMLSerializer().serializeToString(xmlDoc);
  zip.file('word/document.xml', updatedXml);

  return zip.generate({ type: 'nodebuffer', compression: 'DEFLATE' });
}
