import * as XLSX from 'xlsx';

const METRIC_MATCHERS = [
  { key: 'prodi', patterns: ['program studi', 'prodi', 'nama unit', 'unit kerja', 'jurusan'] },
  { key: 'akreditasi', patterns: ['akreditasi', 'peringkat akreditasi', 'status akreditasi'] },
  { key: 'mahasiswa_aktif', patterns: ['mahasiswa aktif', 'jumlah mahasiswa', 'mhs aktif', 'total mahasiswa'] },
  { key: 'jumlah_dosen', patterns: ['dosen tetap', 'jumlah dosen', 'total dosen', 'sdm dosen'] },
  { key: 'rasio_dosen_mhs', patterns: ['rasio dosen', 'rasio pembimbing', 'dosen:mahasiswa', 'dosen : mahasiswa'] },
  { key: 'lulusan_5_tahun', patterns: ['lulusan 5 tahun', 'jumlah lulusan', 'total lulusan'] },
  { key: 'rerata_ipk', patterns: ['rata-rata ipk', 'rerata ipk', 'ipk lulusan', 'rata ipk', 'ipk'] },
  { key: 'rerata_masa_studi', patterns: ['masa studi', 'lama studi', 'rerata masa studi'] },
  { key: 'skor_edom', patterns: ['skor edom', 'nilai edom', 'edom', 'epbm', 'evaluasi dosen'] },
  { key: 'total_penelitian', patterns: ['total penelitian', 'jumlah penelitian', 'judul penelitian', 'penelitian'] },
  { key: 'total_publikasi', patterns: ['total publikasi', 'jumlah publikasi', 'publikasi ilmiah', 'publikasi'] },
  { key: 'total_pengabdian', patterns: ['total pengabdian', 'jumlah pengabdian', 'pengabdian', 'pkm'] },
  { key: 'audit_spmi_auditor', patterns: ['audit spmi', 'skor audit spmi', 'nilai auditor', 'skor ami'] },
  { key: 'audit_aktivitas_rpps', patterns: ['rpps', 'kesesuaian rps', 'keterlaksanaan rps', 'kehadiran rps'] },
];

function cleanCell(val) {
  if (val === null || val === undefined) return '';
  return String(val).replace(/\s+/g, ' ').trim();
}

function toNumberMaybe(val) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  const s = cleanCell(val).replace(/%/g, '').replace(/,/g, '.');
  if (!s) return null;
  const m = s.match(/^-?\d+(?:\.\d+)?$/);
  return m ? Number(s) : null;
}

function matchMetricKey(labelText) {
  const low = cleanCell(labelText).toLowerCase();
  if (!low) return null;
  for (const item of METRIC_MATCHERS) {
    if (item.patterns.some((p) => low.includes(p))) {
      return item.key;
    }
  }
  return null;
}

function pickValueAfterLabel(row, labelIdx, key) {
  const textKeys = new Set(['prodi', 'akreditasi', 'rasio_dosen_mhs']);
  for (let i = labelIdx + 1; i < row.length; i += 1) {
    const c = cleanCell(row[i]);
    if (!c || c === ':' || c === '-') continue;
    if (!textKeys.has(key) && !/\d/.test(c)) continue;
    if (textKeys.has(key) && matchMetricKey(c)) continue;
    return c;
  }
  return '';
}

function findTabularHeaderRowIdx(rows) {
  for (let i = 0; i < Math.min(rows.length, 6); i += 1) {
    const nonEmpty = rows[i].filter((c) => cleanCell(c) !== '');
    if (nonEmpty.length >= 3) {
      const matchedKeys = new Set(nonEmpty.map((c) => matchMetricKey(c)).filter(Boolean));
      if (matchedKeys.size >= 2) {
        return i;
      }
    }
  }
  return -1;
}

function computeTabularAggregates(rows, metrics, headerRowIdx) {
  if (headerRowIdx === -1 || rows.length - headerRowIdx - 1 < 1) return;

  const headers = rows[headerRowIdx].map((h) => cleanCell(h).toLowerCase());
  const dataRows = rows.slice(headerRowIdx + 1).filter((r) => r.some((c) => cleanCell(c) !== ''));
  if (!dataRows.length) return;

  const findCol = (keywords) => headers.findIndex((h) => keywords.some((k) => h.includes(k)));
  const colEdom = findCol(['edom', 'epbm']);
  const colIpk = findCol(['ipk', 'nilai akhir', 'final grade']);
  const colRps = findCol(['rps', 'rpps', 'keterlaksanaan', 'kesesuaian']);
  const colMhs = findCol(['mahasiswa', 'mhs', 'peserta', 'students']);
  const colProdi = findCol(['program studi', 'prodi', 'unit']);

  const avgCol = (colIdx, decimals = 2) => {
    if (colIdx < 0) return null;
    const nums = dataRows.map((r) => toNumberMaybe(r[colIdx])).filter((n) => n !== null);
    if (!nums.length) return null;
    return (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(decimals);
  };

  if (colEdom >= 0 && metrics.skor_edom === '-') {
    const val = avgCol(colEdom, 2);
    if (val) metrics.skor_edom = val;
  }
  if (colIpk >= 0 && metrics.rerata_ipk === '-') {
    const val = avgCol(colIpk, 2);
    if (val) metrics.rerata_ipk = val;
  }
  if (colRps >= 0 && metrics.audit_aktivitas_rpps === '-') {
    const val = avgCol(colRps, 1);
    if (val) metrics.audit_aktivitas_rpps = val;
  }
  if (colMhs >= 0 && metrics.mahasiswa_aktif === '-') {
    const nums = dataRows.map((r) => toNumberMaybe(r[colMhs])).filter((n) => n !== null);
    if (nums.length) metrics.mahasiswa_aktif = String(Math.round(nums.reduce((a, b) => a + b, 0)));
  }
  if (colProdi >= 0 && (!metrics.prodi || metrics.prodi === 'Program Studi FKI')) {
    const firstUnit = cleanCell(dataRows[0]?.[colProdi]);
    if (firstUnit) metrics.prodi = firstUnit;
  }
}

/**
 * Ekstrak data dari file Excel (.xlsx / .xls / .csv) menjadi struktur metrics & sections
 * yang kompatibel penuh dengan generator narasi & template Word (.docx).
 */
export async function extractExcelReportInBrowser(file) {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });

  const metrics = {
    prodi: 'Program Studi FKI',
    fakultas: 'Fakultas Komunikasi dan Informatika',
    published_date: '',
    akreditasi: '-',
    kode_prodi: '-',
    mahasiswa_aktif: '-',
    jumlah_dosen: '-',
    rasio_dosen_mhs: '-',
    lulusan_5_tahun: '-',
    rerata_ipk: '-',
    rerata_masa_studi: '-',
    skor_edom: '-',
    audit_spmi_auditor: '-',
    audit_spmi_eval_diri: '-',
    audit_aktivitas_rpps: '-',
    total_penelitian: '-',
    total_publikasi: '-',
    total_pengabdian: '-',
  };

  const sections = {};
  let totalRows = 0;

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
    const cleanRows = rows.filter((r) => Array.isArray(r) && r.some((c) => cleanCell(c) !== ''));
    totalRows += cleanRows.length;

    const keyValCount = cleanRows.filter((r) => matchMetricKey(r[0]) !== null).length;
    const isKeyValueSheet = keyValCount >= 2;
    const headerRowIdx = isKeyValueSheet ? -1 : findTabularHeaderRowIdx(cleanRows);

    // 1. Key-value row scanning (lewati baris header tabel multi-kolom agar tidak menangkap nama kolom)
    for (let rIdx = 0; rIdx < cleanRows.length; rIdx += 1) {
      if (rIdx === headerRowIdx) continue;
      const row = cleanRows[rIdx];
      for (let cIdx = 0; cIdx < Math.min(row.length, 4); cIdx += 1) {
        const key = matchMetricKey(row[cIdx]);
        if (!key) continue;
        const candidateVal = pickValueAfterLabel(row, cIdx, key);
        if (candidateVal && (metrics[key] === '-' || metrics[key] === 'Program Studi FKI')) {
          metrics[key] = candidateVal;
        }
      }
    }

    // 2. Tabular column aggregation fallback (mis. rekap per kelas / indikator)
    if (!isKeyValueSheet) {
      computeTabularAggregates(cleanRows, metrics, headerRowIdx);
    }

    // 3. Serialize structured sheet snippet for AI narrative context
    const secKey = `excel_${sheetName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'data'}`;
    const textLines = cleanRows
      .slice(0, 60)
      .map((r) => r.map(cleanCell).filter(Boolean).join(' | '))
      .filter(Boolean);
    if (textLines.length) {
      sections[secKey] = textLines.join('\n');
    }
  }

  return {
    success: true,
    source_file: file.name,
    source_type: 'excel',
    total_sheets: workbook.SheetNames.length,
    total_pages: workbook.SheetNames.length,
    total_rows: totalRows,
    ocr_pages_processed: 0,
    metrics,
    sections,
  };
}

/**
 * Unduh file template Excel (.xlsx) siap isi bagi dosen/UPM jika ingin mengunggah data dalam format rapi.
 */
export function downloadExcelReportTemplate() {
  const wb = XLSX.utils.book_new();

  const summarySheetData = [
    ['TEMPLATE DATA LAPORAN MUTU & KINERJA UNIT (SIMUTU FKI UMS)'],
    ['Petunjuk: Isi nilai pada kolom Nilai Capaian sesuai data unit/prodi Anda, lalu unggah file ini di menu Penyusunan Laporan.'],
    [],
    ['Indikator / Parameter Laporan', 'Nilai Capaian', 'Keterangan / Satuan'],
    ['Program Studi / Unit', 'S1 Teknik Informatika', 'Nama Prodi atau Fakultas'],
    ['Status Akreditasi', 'Unggul', 'Unggul / Baik Sekali / Baik'],
    ['Mahasiswa Aktif', '1032', 'Jumlah mahasiswa aktif'],
    ['Jumlah Dosen Tetap', '24', 'Orang'],
    ['Rasio Dosen : Mahasiswa', '1 : 43', 'Perbandingan dosen tetap dan mahasiswa'],
    ['Lulusan 5 Tahun Terakhir', '845', 'Orang'],
    ['Rata-rata IPK Lulusan', '3.62', 'Skala 4.00'],
    ['Rata-rata Masa Studi', '3.9', 'Tahun'],
    ['Skor EDOM / EPBM', '3.78', 'Skala 4.00'],
    ['Keterlaksanaan RPPS / RPS (%)', '98.5', 'Persentase (%)'],
    ['Skor Audit Standar SPMI (Auditor)', '3.72', 'Skala 4.00'],
    ['Total Penelitian', '38', 'Judul penelitian periode berjalan'],
    ['Total Publikasi Ilmiah', '74', 'Artikel jurnal / prosiding'],
    ['Total Pengabdian (PkM)', '29', 'Kegiatan pengabdian kepada masyarakat'],
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summarySheetData);
  wsSummary['!cols'] = [{ wch: 36 }, { wch: 28 }, { wch: 42 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Rekap_Capaian_Mutu');

  const classSheetData = [
    ['Kode MK', 'Nama Mata Kuliah', 'Program Studi', 'Jumlah Mahasiswa', 'Kesesuaian RPS (%)', 'Skor EDOM', 'Rata-rata Nilai/IPK'],
    ['INF10101', 'Algoritma & Pemrograman Dasar', 'S1 Teknik Informatika', 44, 100, 3.82, 3.45],
    ['INF20202', 'Pemrograman Berorientasi Objek', 'S1 Teknik Informatika', 42, 100, 3.76, 3.38],
  ];
  const wsClass = XLSX.utils.aoa_to_sheet(classSheetData);
  wsClass['!cols'] = [{ wch: 14 }, { wch: 34 }, { wch: 24 }, { wch: 18 }, { wch: 20 }, { wch: 12 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsClass, 'Rekap_Perkuliahan');

  XLSX.writeFile(wb, 'Template_Data_Laporan_SIMUTU_FKI.xlsx');
}
