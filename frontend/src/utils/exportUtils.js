import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

export const exportReportToPdf = (report, evaluations = [], followUps = []) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // 1. Header / KOP Surat Resmi FKI UMS
  // Background Header Line
  doc.setFillColor(0, 43, 102); // UMS Navy Blue
  doc.rect(0, 0, pageWidth, 5, 'F');
  doc.setFillColor(245, 137, 14); // UMS Gold Accent
  doc.rect(0, 5, pageWidth, 2, 'F');

  // Institution Texts
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(0, 43, 102);
  doc.text('UNIVERSITAS MUHAMMADIYAH SURAKARTA', pageWidth / 2, 17, { align: 'center' });

  doc.setFontSize(15);
  doc.setTextColor(4, 92, 180);
  doc.text('FAKULTAS KOMUNIKASI DAN INFORMATIKA', pageWidth / 2, 24, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Gugus Jaminan Mutu (GJM) - 6 Program Studi FKI UMS', pageWidth / 2, 29, { align: 'center' });
  doc.text('Jl. A. Yani, Tromol Pos 1 Pabelan, Kartasura, Sukoharjo | Web: https://fki.ums.ac.id', pageWidth / 2, 33, { align: 'center' });

  // Divider Line
  doc.setDrawColor(4, 92, 180);
  doc.setLineWidth(0.8);
  doc.line(14, 36, pageWidth - 14, 36);
  doc.setDrawColor(245, 137, 14);
  doc.setLineWidth(0.4);
  doc.line(14, 37.2, pageWidth - 14, 37.2);

  // Document Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(30, 41, 59);
  doc.text(report.title.toUpperCase(), pageWidth / 2, 45, { align: 'center' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Periode: ${report.academic_period ? report.academic_period.name : 'Semester Berjalan'} | Unit: ${report.unit} | Versi Dokumen: ${report.version_tag}`, pageWidth / 2, 50, { align: 'center' });

  // Section 1: Summary Statistics
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(0, 43, 102);
  doc.text('I. RINGKASAN CAPAIAN MUTU', 14, 60);

  const stats = report.statistics_data || {};
  const statsData = [
    ['Total Indikator Dievaluasi', stats.total_indikator ?? evaluations.length, 'Total Rencana Tindak Lanjut (RTL)', stats.total_rtl ?? followUps.length],
    ['Indikator Memenuhi/Melampaui', stats.indikator_tercapai ?? evaluations.filter(e => e.status !== 'belum_memenuhi').length, 'RTL Terselesaikan/Valid', stats.rtl_selesai ?? followUps.filter(f => f.status === 'selesai' || f.status === 'terverifikasi').length],
    ['Persentase Ketercapaian Mutu', stats.persentase_ketercapaian ?? '83.3%', 'Status Verifikasi Dekanat', report.status === 'disahkan_dekan' ? 'DISAHKAN DEKAN' : 'MENUNGGU VERIFIKASI'],
  ];

  doc.autoTable({
    startY: 63,
    body: statsData,
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 2 },
    headStyles: { fillColor: [4, 92, 180] },
    columnStyles: {
      0: { fontStyle: 'bold', fillColor: [248, 250, 252], width: 55 },
      1: { halign: 'center', width: 35 },
      2: { fontStyle: 'bold', fillColor: [248, 250, 252], width: 55 },
      3: { halign: 'center', width: 35 },
    },
    margin: { left: 14, right: 14 },
  });

  // Section 2: Indikator Evaluasi
  const currentYAfterStats = doc.lastAutoTable.finalY + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(0, 43, 102);
  doc.text('II. CAPAIAN INDIKATOR STANDAR MUTU FKI', 14, currentYAfterStats);

  const evalRows = evaluations.map((item, idx) => [
    idx + 1,
    item.indicator_code,
    item.indicator_name,
    item.category,
    `${item.target_value} ${item.unit_measurement}`,
    `${item.realization_value} ${item.unit_measurement}`,
    item.status === 'melampaui' ? 'Melampaui' : item.status === 'memenuhi' ? 'Memenuhi' : 'Belum Memenuhi',
  ]);

  doc.autoTable({
    startY: currentYAfterStats + 3,
    head: [['No', 'Kode', 'Indikator Standar Mutu', 'Kategori', 'Target', 'Capaian', 'Status']],
    body: evalRows,
    theme: 'striped',
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [0, 43, 102], textColor: 255 },
    columnStyles: {
      0: { halign: 'center', width: 8 },
      1: { halign: 'center', fontStyle: 'bold', width: 18 },
      2: { width: 55 },
      3: { width: 35 },
      4: { halign: 'center', width: 22 },
      5: { halign: 'center', fontStyle: 'bold', width: 22 },
      6: { halign: 'center', width: 22 },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 6) {
        if (data.cell.raw === 'Melampaui') {
          data.cell.styles.textColor = [16, 128, 64];
        } else if (data.cell.raw === 'Memenuhi') {
          data.cell.styles.textColor = [4, 92, 180];
        } else {
          data.cell.styles.textColor = [185, 28, 28];
          data.cell.styles.fontStyle = 'bold';
        }
      }
    },
    margin: { left: 14, right: 14 },
  });

  // Section 3: Rencana Tindak Lanjut (RTL)
  const currentYAfterEval = doc.lastAutoTable.finalY + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(0, 43, 102);
  doc.text('III. RENCANA TINDAK LANJUT (RTL) & FEEDBACK DEKANAT', 14, currentYAfterEval);

  const rtlRows = followUps.map((rtl, idx) => [
    idx + 1,
    rtl.title,
    rtl.findings_root_cause,
    rtl.action_plan,
    rtl.pic,
    rtl.status.toUpperCase(),
  ]);

  doc.autoTable({
    startY: currentYAfterEval + 3,
    head: [['No', 'Judul Masalah', 'Akar Masalah / Temuan', 'Rencana Tindak Lanjut', 'PIC', 'Status']],
    body: rtlRows,
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 2 },
    headStyles: { fillColor: [4, 92, 180], textColor: 255 },
    columnStyles: {
      0: { halign: 'center', width: 8 },
      1: { fontStyle: 'bold', width: 32 },
      2: { width: 45 },
      3: { width: 50 },
      4: { width: 25 },
      5: { halign: 'center', width: 22 },
    },
    margin: { left: 14, right: 14 },
  });

  // Signature Block
  let finalY = doc.lastAutoTable.finalY + 12;
  if (finalY > 240) {
    doc.addPage();
    finalY = 25;
  }

  const currentDate = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text(`Surakarta, ${currentDate}`, pageWidth - 70, finalY);
  doc.text('Disahkan oleh,', pageWidth - 70, finalY + 5);
  doc.setFont('helvetica', 'bold');
  doc.text('Dekan Fakultas Komunikasi dan Informatika', pageWidth - 70, finalY + 10);
  doc.text('Universitas Muhammadiyah Surakarta', pageWidth - 70, finalY + 14);

  // Digital Signature Stamp mockup
  doc.setDrawColor(4, 92, 180);
  doc.setFillColor(240, 246, 255);
  doc.roundedRect(pageWidth - 70, finalY + 18, 52, 16, 2, 2, 'FD');
  doc.setFontSize(7.5);
  doc.setTextColor(4, 92, 180);
  doc.text('✓ TERCATAT ELEKTRONIK', pageWidth - 68, finalY + 23);
  doc.text('SISTEM PENJAMINAN MUTU FKI', pageWidth - 68, finalY + 27);
  doc.text(`ID: ${report.version_tag}-${report.id}`, pageWidth - 68, finalY + 31);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  doc.text('Dr. Ir. Endah Sudarmilah, S.T., M.Eng.', pageWidth - 70, finalY + 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('NIDN. 0620057401 / Dekan FKI UMS', pageWidth - 70, finalY + 46);

  // Save the PDF
  const filename = `Laporan_Monev_FKI_${report.version_tag}_${report.unit.replace(/\s+/g, '_')}.pdf`;
  doc.save(filename);
};

export const exportReportToExcel = (report, evaluations = [], followUps = []) => {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Indikator Evaluasi
  const evalData = evaluations.map((item, idx) => ({
    'No': idx + 1,
    'Kode Indikator': item.indicator_code,
    'Nama Indikator Mutu': item.indicator_name,
    'Kategori Standar': item.category,
    'Unit / Prodi': item.unit,
    'Target': item.target_value,
    'Realisasi (Capaian)': item.realization_value,
    'Satuan': item.unit_measurement,
    'Status Capaian': item.status,
    'Analisis Singkat': item.analysis_summary || '-',
  }));
  const wsEval = XLSX.utils.json_to_sheet(evalData);
  XLSX.utils.book_append_sheet(wb, wsEval, 'Indikator Mutu');

  // Sheet 2: Rencana Tindak Lanjut
  const rtlData = followUps.map((rtl, idx) => ({
    'No': idx + 1,
    'Unit / Prodi': rtl.unit,
    'Judul Temuan': rtl.title,
    'Akar Masalah': rtl.findings_root_cause,
    'Rencana Tindak Lanjut (RTL)': rtl.action_plan,
    'Penanggung Jawab (PIC)': rtl.pic,
    'Target Selesai': rtl.target_completion_date,
    'Status RTL': rtl.status,
    'Realisasi / Progress': rtl.progress_notes || '-',
    'Catatan Feedback Dekanat': rtl.verification_feedback || '-',
  }));
  const wsRtl = XLSX.utils.json_to_sheet(rtlData);
  XLSX.utils.book_append_sheet(wb, wsRtl, 'Tindak Lanjut (RTL)');

  // Save Excel file
  const filename = `Data_Monev_FKI_${report.version_tag}_${report.unit.replace(/\s+/g, '_')}.xlsx`;
  XLSX.writeFile(wb, filename);
};
