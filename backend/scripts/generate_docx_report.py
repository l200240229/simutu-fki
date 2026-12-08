import sys
import os
import json
import re
from datetime import datetime
import docx
from docx.shared import Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn


TEMPLATE_MAP = {
    "spmi_prodi": "spmi_prodi.docx",
    "spmi_fakultas": "spmi_fakultas.docx",
    "monev_pembelajaran": "monev_pembelajaran.docx",
    "monev_penelitian": "monev_penelitian.docx",
    "monev_pkm": "monev_pkm.docx",
    "kinerja_tridharma_upps": "spmi_fakultas.docx",
    "tata_kelola_fakultas": "spmi_fakultas.docx",
}

REPORT_TITLES = {
    "spmi_prodi": "LAPORAN PELAKSANAAN SISTEM PENJAMINAN MUTU INTERNAL (SPMI) PROGRAM STUDI",
    "spmi_fakultas": "LAPORAN PELAKSANAAN SISTEM PENJAMINAN MUTU INTERNAL (SPMI) FAKULTAS",
    "monev_pembelajaran": "LAPORAN MONITORING DAN EVALUASI PEMBELAJARAN",
    "monev_penelitian": "LAPORAN MONITORING DAN EVALUASI PENELITIAN",
    "monev_pkm": "LAPORAN MONITORING DAN EVALUASI PENGABDIAN KEPADA MASYARAKAT",
    "kinerja_tridharma_upps": "LAPORAN KINERJA DAN MONEV TRIDHARMA TAHUNAN UPPS",
    "tata_kelola_fakultas": "LAPORAN EVALUASI EFEKTIVITAS TATA KELOLA FAKULTAS",
}


def format_indo_date() -> str:
    months = [
        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ]
    now = datetime.now()
    return f"{now.day} {months[now.month - 1]} {now.year}"


def replace_paragraph_text_preserve_style(paragraph, new_text: str):
    if paragraph.runs:
        first = paragraph.runs[0]
        first.text = new_text
        for r in paragraph.runs[1:]:
            r.text = ""
    else:
        paragraph.text = new_text


def apply_replacements(text: str, replacements: list) -> str:
    out = text
    for pat, val in replacements:
        out = re.sub(pat, val, out, flags=re.IGNORECASE)
    return out


def set_cell_shading(cell, hex_color: str):
    shading = OxmlElement("w:shd")
    shading.set(qn("w:fill"), hex_color)
    cell._tc.get_or_add_tcPr().append(shading)


def append_summary_metrics_and_rtl(doc: docx.Document, payload: dict):
    metrics = payload.get("metrics") or {}
    narratives = payload.get("narratives") or {}
    rtl_list = narratives.get("rencana_tindak_lanjut") or []

    doc.add_page_break()
    h = doc.add_heading("LAMPIRAN DATA TERINTEGRASI (SIMKINTT BPP UMS & RTL OTOMATIS)", level=1)
    for run in h.runs:
        run.font.color.rgb = RGBColor(0, 43, 102)

    intro = doc.add_paragraph(
        f"Data berikut diekstrak secara otomatis dari dokumen laporan sistem universitas (SIMKINTT BPP UMS) "
        f"untuk {payload.get('unit', 'Fakultas Komunikasi dan Informatika')} pada periode {payload.get('period', '2025/2026')}."
    )
    if intro.runs:
        intro.runs[0].font.size = Pt(10)

    metric_rows = [
        ("Program Studi / Unit", metrics.get("prodi") or payload.get("unit", "-")),
        ("Status Akreditasi", metrics.get("akreditasi", "-")),
        ("Mahasiswa Aktif", metrics.get("mahasiswa_aktif", "-")),
        ("Jumlah Dosen Tetap (PDDIKTI)", metrics.get("jumlah_dosen", "-")),
        ("Rasio Dosen : Mahasiswa", metrics.get("rasio_dosen_mhs", "-")),
        ("Lulusan 5 Tahun Terakhir", metrics.get("lulusan_5_tahun", "-")),
        ("Rata-rata IPK Lulusan", metrics.get("rerata_ipk", "-")),
        ("Rata-rata Masa Studi", f"{metrics.get('rerata_masa_studi', '-')} Tahun"),
        ("Skor EDOM / EPBM Terbaru", metrics.get("skor_edom", "-")),
        ("Total Penelitian Terdata", metrics.get("total_penelitian", "-")),
        ("Total Publikasi Ilmiah", metrics.get("total_publikasi", "-")),
        ("Total Pengabdian (PkM)", metrics.get("total_pengabdian", "-")),
        ("Skor Audit Standar SPMI (BPM)", metrics.get("audit_spmi_auditor", "-")),
        ("Skor Audit Aktivitas RPPS (%)", metrics.get("audit_aktivitas_rpps", "-")),
    ]

    table = doc.add_table(rows=1, cols=2)
    table.style = "Table Grid"
    hdr = table.rows[0].cells
    hdr[0].text = "Indikator Kinerja Mutu (SIMKINTT / SPMI)"
    hdr[1].text = "Capaian Terukur"
    for cell in hdr:
        set_cell_shading(cell, "002B66")
        for p in cell.paragraphs:
            for r in p.runs:
                r.font.bold = True
                r.font.color.rgb = RGBColor(255, 255, 255)
                r.font.size = Pt(10)

    for label, val in metric_rows:
        row = table.add_row().cells
        row[0].text = str(label)
        row[1].text = str(val if val else "-")

    if rtl_list:
        doc.add_paragraph("")
        h2 = doc.add_heading("REKOMENDASI RENCANA TINDAK LANJUT (RTL) HASIL ANALISIS AI", level=2)
        for run in h2.runs:
            run.font.color.rgb = RGBColor(0, 43, 102)

        t_rtl = doc.add_table(rows=1, cols=5)
        t_rtl.style = "Table Grid"
        rh = t_rtl.rows[0].cells
        headers = ["No", "Temuan / Akar Masalah", "Rencana Tindak Lanjut", "PIC", "Target Waktu & Indikator"]
        for idx, title in enumerate(headers):
            rh[idx].text = title
            set_cell_shading(rh[idx], "045CB4")
            for p in rh[idx].paragraphs:
                for r in p.runs:
                    r.font.bold = True
                    r.font.color.rgb = RGBColor(255, 255, 255)
                    r.font.size = Pt(9)

        for idx, item in enumerate(rtl_list, 1):
            rc = t_rtl.add_row().cells
            rc[0].text = str(idx)
            rc[1].text = str(item.get("temuan", "-"))
            rc[2].text = str(item.get("rtl", "-"))
            rc[3].text = str(item.get("pic", "-"))
            rc[4].text = f"{item.get('waktu', '-')} ({item.get('indikator', '-')})"


def generate_docx(payload: dict, output_path: str):
    report_type = payload.get("report_type", "spmi_prodi")
    tpl_file = TEMPLATE_MAP.get(report_type, "spmi_prodi.docx")
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    tpl_path = os.path.join(base_dir, "resources", "report_templates", tpl_file)
    if not os.path.exists(tpl_path):
        tpl_path = os.path.join(base_dir, "storage", "app", "report_templates", tpl_file)

    doc = docx.Document(tpl_path)

    unit = payload.get("unit", "S1 Teknik Informatika")
    period = payload.get("period", "2025/2026")
    year = str(payload.get("year") or datetime.now().year)
    today = format_indo_date()
    author_name = payload.get("author_name") or f"Tim Penjaminan Mutu {unit}"
    kaprodi_name = payload.get("kaprodi_name") or "Ketua Program Studi"
    gpm_name = payload.get("gpm_name") or "Dr. Fajar Suryawan, S.T., M.Eng.Sc."
    dekan_name = payload.get("dekan_name") or "Dr. Ir. Endah Sudarmilah, S.T., M.Eng."
    narratives = payload.get("narratives") or {}

    replacements = [
        (r"\[Periode\s*…/…\]|\[Periode\s*\.\.\./\.\.\.\]|\[tahun akademik…\]|\[tahun akademik\.\.\.\]", period),
        (r"\[PROGRAM STUDI\s*…\s*\]|\[PROGRAM STUDI\s*\.\.\.\]|\[Program Studi\s*…\s*\]|\[Program Studi\s*\.\.\.\]|\[program studi\s*\.\.\.\]", unit),
        (r"\[NAMA FAKULTAS\s*\.\.\.\]|\[nama fakultas\s*\.\.\.\]|\[FAKULTAS\s*…\]|\[Fakultas\s*\.\.\.\]", "Fakultas Komunikasi dan Informatika"),
        (r"\[Unit Penjaminan Mutu…\]", f"Unit Penjaminan Mutu {unit}"),
        (r"\[Gugus Penjaminan Mutu Fakultas\s*\.\.\.\]", "Gugus Penjaminan Mutu (GPM) FKI"),
        (r"\[TAHUN…\]|\[TAHUN\.\.\.\]", year),
        (r"\[tanggal\]", today),
        (r"\[Nama penyusun\]", author_name),
        (r"\[Ketua Program Studi\]", f"Ketua Program Studi {unit}"),
        (r"\[Unit Penjaminan Mutu\]", f"Unit Penjaminan Mutu {unit}"),
        (r"\[Nama lengkap.*?\]", kaprodi_name),
        (r"\[sebutkan standar yang dilaporkan\]", "Standar Pendidikan, Penelitian, Pengabdian kepada Masyarakat, Kemahasiswaan, dan Tata Kelola SPMI UMS"),
        (r"\[jumlah\]", "6"),
        (r"\[Dasar lain.*?\]", "Rencana Strategis Fakultas Komunikasi dan Informatika UMS 2025–2029 serta Pedoman Audit Mutu Internal UMS."),
        (r"BAB III ANALISIS DAN RENCANA TINDAK LANJUT", "BAB IV ANALISIS DAN RENCANA TINDAK LANJUT"),
    ]

    # Map context-sensitive Petunjuk / placeholder paragraphs cleanly
    for i, p in enumerate(doc.paragraphs):
        raw = p.text.strip()
        if not raw:
            continue

        # Replace custom report title on cover for UPPS reports sharing spmi_fakultas base
        if report_type in ("kinerja_tridharma_upps", "tata_kelola_fakultas") and i in (0, 1):
            if i == 0:
                replace_paragraph_text_preserve_style(p, REPORT_TITLES[report_type])
            elif i == 1:
                replace_paragraph_text_preserve_style(p, "FAKULTAS KOMUNIKASI DAN INFORMATIKA (UPPS)")
            continue

        low = raw.lower()
        # Replace instructional Petunjuk or draft placeholders with structured AI narratives
        if low.startswith("petunjuk:") or "simkintt –" in low or "simkintt -" in low or low.startswith("menunggu ") or low.startswith("belum ada") or low.startswith("belum tahu"):
            prev_heading = ""
            for j in range(i - 1, max(-1, i - 6), -1):
                ht = doc.paragraphs[j].text.strip().lower()
                if ht:
                    prev_heading = ht
                    break

            replacement_text = narratives.get("evaluasi_capaian", "")
            if "latar belakang" in prev_heading:
                replacement_text = narratives.get("latar_belakang", replacement_text)
            elif "dasar pelaksanaan" in prev_heading:
                replacement_text = "Pelaksanaan penjaminan mutu mengacu pada Kebijakan SPMI UMS, Statuta UMS, Renstra FKI UMS 2025–2029, serta pedoman evaluasi kinerja BPP UMS."
            elif "continuous quality improvement" in prev_heading or "bab ii" in prev_heading:
                replacement_text = narratives.get("ringkasan_eksekutif", replacement_text)
            elif "penetapan" in prev_heading:
                replacement_text = narratives.get("penetapan_kebijakan", replacement_text)
            elif "pelaksanaan" in prev_heading:
                replacement_text = narratives.get("pelaksanaan_tridharma", replacement_text)
            elif "evaluasi" in prev_heading:
                replacement_text = narratives.get("evaluasi_capaian", replacement_text)
            elif "pengendalian" in prev_heading:
                replacement_text = narratives.get("pengendalian_mutu", replacement_text)
            elif "peningkatan" in prev_heading:
                replacement_text = narratives.get("peningkatan_mutu", replacement_text)
            elif "analisis" in prev_heading or "keberlanjutan" in prev_heading or "efektivitas" in prev_heading or "ketercapaian" in prev_heading:
                replacement_text = narratives.get("analisis_kinerja", replacement_text)
            elif "rencana tindak lanjut" in prev_heading:
                rtl_items = narratives.get("rencana_tindak_lanjut") or []
                if rtl_items:
                    replacement_text = "\n".join(
                        [f"{idx}. {r.get('rtl')} (PIC: {r.get('pic')}, Target: {r.get('waktu')})" for idx, r in enumerate(rtl_items, 1)]
                    )
            elif "lampiran" in prev_heading:
                replacement_text = (
                    "Seluruh kode bukti fisik merujuk pada arsip digital Sistem Monev Mutu FKI UMS, "
                    "Laporan Analisis Kinerja Prodi SIMKINTT BPP UMS, serta dokumen berita acara Audit Mutu Internal (AMI)."
                )

            if replacement_text:
                replace_paragraph_text_preserve_style(p, replacement_text)
            continue

        updated = apply_replacements(p.text, replacements)
        if updated != p.text:
            replace_paragraph_text_preserve_style(p, updated)

    # Replace placeholders inside all tables (approval signature blocks & RTL tables)
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    updated = apply_replacements(p.text, replacements)
                    updated = updated.replace("NIDN…", "NIDN. 0614058201")
                    updated = updated.replace("………………..", kaprodi_name)
                    updated = updated.replace("……………. ", "")
                    if updated != p.text:
                        replace_paragraph_text_preserve_style(p, updated)

    # Also add clean appendix with SIMKINTT metrics + RTL table
    append_summary_metrics_and_rtl(doc, payload)

    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    doc.save(output_path)
    return output_path


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(json.dumps({"success": False, "message": "Usage: generate_docx_report.py <payload.json> <output.docx>"}))
        sys.exit(1)

    with open(sys.argv[1], "r", encoding="utf-8") as f:
        payload = json.load(f)

    out_path = generate_docx(payload, sys.argv[2])
    print(json.dumps({"success": True, "output_path": out_path}))
