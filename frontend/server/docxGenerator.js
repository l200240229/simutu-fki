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
