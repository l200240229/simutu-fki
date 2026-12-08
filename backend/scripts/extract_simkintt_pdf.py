import sys
import os
import json
import re
import tempfile
import subprocess
import fitz  # PyMuPDF


PS_BATCH_OCR = r'''
param([string]$FolderPath, [string]$JsonOutPath)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime]
$null = [Windows.Media.Ocr.OcrEngine, Windows.Media.Ocr, ContentType=WindowsRuntime]

function Await($WinRtTask, $ResultType) {
  $asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.IsGenericMethod })[0]
  $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
  $netTask = $asTask.Invoke($null, @($WinRtTask))
  $netTask.Wait(-1) | Out-Null
  return $netTask.Result
}

$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
if ($null -eq $engine) {
  $lang = New-Object Windows.Globalization.Language("en-US")
  $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($lang)
}
$files = Get-ChildItem -Path $FolderPath -Filter "*.png" | Sort-Object Name
$out = @{}
foreach ($f in $files) {
  $sf = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($f.FullName)) ([Windows.Storage.StorageFile])
  $stream = Await ($sf.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
  $decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $bitmap = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
  $res = Await ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
  $out[$f.BaseName] = $res.Text
  $stream.Dispose()
}
$jsonStr = $out | ConvertTo-Json -Depth 3 -Compress
[System.IO.File]::WriteAllText($JsonOutPath, $jsonStr, [System.Text.UTF8Encoding]::new($false))
'''


def classify_section(header_text: str, page_num: int) -> str:
    low = header_text.lower()
    if page_num == 1 or "analisis kinerja program studi" in low:
        return "cover"
    if "profil prodi" in low:
        return "profil_prodi"
    if "profil sdm" in low:
        return "sdm_dosen"
    if "kinerja pendidikan" in low:
        return "pendidikan"
    if "kinerja penelitian" in low:
        return "penelitian"
    if "kinerja publikasi" in low:
        return "publikasi"
    if "kinerja pengabdian" in low:
        return "pengabdian"
    if "prestasi mahasiswa" in low:
        return "prestasi_mahasiswa"
    if "kinerja lulusan" in low:
        return "lulusan"
    if "kelembagaan" in low or "apples" in low:
        return "kelembagaan"
    if "tren mahasiswa" in low:
        return "tren_mahasiswa"
    if "kerjasama" in low or "mbkm" in low:
        return "kerjasama_mbkm"
    if "hasil audit bpm" in low or "audit bpm" in low:
        return "audit_bpm"
    return f"halaman_{page_num}"


def parse_structured_metrics(cover_text: str, sections: dict) -> dict:
    """Extract reliable structured metadata & key metrics from cover + OCR text."""
    prodi = ""
    fakultas = "Fakultas Komunikasi dan Informatika"
    published_date = ""

    lines = [l.strip() for l in cover_text.splitlines() if l.strip()]
    for i, ln in enumerate(lines):
        if "ANALISIS KINERJA PROGRAM STUDI" in ln.upper() and i + 1 < len(lines):
            prodi = lines[i + 1]
        if "Fakultas " in ln:
            fakultas = ln
        if ln.lower().startswith("diterbitkan:"):
            published_date = ln.split(":", 1)[1].strip()

    full_text = "\n".join(sections.values())

    def find_first(pattern, text=full_text):
        m = re.search(pattern, text, re.IGNORECASE)
        return m.group(1).strip().rstrip(".") if m else None

    def normalize_num_ocr(val):
        if not val:
            return "-"
        return val.replace("IO", "10").replace("I", "1").replace("O", "0").strip().rstrip(".")

    profil = sections.get("profil_prodi", "")
    pend = sections.get("pendidikan", "")
    penel = sections.get("penelitian", "")
    pub = sections.get("publikasi", "")
    pkm = sections.get("pengabdian", "")
    audit = sections.get("audit_bpm", "")

    metrics = {
        "prodi": prodi or find_first(r"Program Studi\s+([A-Za-z0-9\s\(\)]+?)\s*\(") or "Program Studi FKI",
        "fakultas": fakultas,
        "published_date": published_date,
        "akreditasi": find_first(r"akreditasi\s+(Unggul|Baik Sekali|Baik|A|B)", profil) or "-",
        "kode_prodi": find_first(r"Kode Prodi[^\d]*(\d{4,6})", profil) or "-",
        "mahasiswa_aktif": find_first(r"([\d\.,]+)\s+mahasiswa aktif", profil) or "-",
        "jumlah_dosen": normalize_num_ocr(find_first(r"([0-9IO]+)\s+dosen tetap", profil)),
        "rasio_dosen_mhs": normalize_num_ocr(find_first(r"rasio\s+dosen\s*:\s*mahasiswa\s+([0-9\s:.,IO]+)\)", profil)),
        "lulusan_5_tahun": find_first(r"meluluskan\s+([\d\.,]+)\s+mahasiswa", pend) or "-",
        "rerata_ipk": find_first(r"rata-rata\s+IPK\s+([\d\.,]+)", pend) or "-",
        "rerata_masa_studi": find_first(r"masa studi\s+([\d\.,]+)\s+tahun", pend) or "-",
        "skor_edom": find_first(r"EDOM/EPBM\s+terbaru\s*\(\d+\)\s*rata-rata\s+([\d]+(?:\.\d+)?)", pend) or "-",
        "audit_spmi_auditor": find_first(r"AUDIT STANDAR SPMI\s+([\d]+(?:\.\d+)?)", audit) or "-",
        "audit_spmi_eval_diri": find_first(r"AUDITOR\s+([\d]+(?:\.\d+)?)", audit) or "-",
        "audit_aktivitas_rpps": find_first(r"AUDIT AKTIVITAS \(RPPS\)\s+([\d]+(?:\.\d+)?)", audit) or "-",
        "total_penelitian": find_first(r"([\d\.,]+)\s+(?:judul\s+)?penelitian", penel) or "-",
        "total_publikasi": find_first(r"([\d\.,]+)\s+publikasi", pub) or "-",
        "total_pengabdian": find_first(r"([\d\.,]+)\s+(?:kegiatan\s+)?pengabdian", pkm) or "-",
    }
    return metrics


def extract_simkintt_pdf(pdf_path: str) -> dict:
    doc = fitz.open(pdf_path)
    total_pages = len(doc)
    cover_text = doc[0].get_text("text") if total_pages > 0 else ""

    page_headers = {}
    pages_needing_ocr = []

    with tempfile.TemporaryDirectory() as tmpdir:
        ps_path = os.path.join(tmpdir, "batch_ocr.ps1")
        with open(ps_path, "w", encoding="utf-8") as f:
            f.write(PS_BATCH_OCR)

        for idx, page in enumerate(doc):
            pnum = idx + 1
            txt = page.get_text("text").strip()
            page_headers[pnum] = txt
            # If text is minimal (< 350 chars) and page contains embedded images, render for OCR
            if pnum > 1 and len(txt) < 350 and len(page.get_images()) > 0:
                pix = page.get_pixmap(dpi=135)
                img_path = os.path.join(tmpdir, f"page_{pnum:03d}.png")
                pix.save(img_path)
                pages_needing_ocr.append(pnum)

        ocr_results = {}
        ocr_json_path = os.path.join(tmpdir, "ocr_out.json")
        if pages_needing_ocr:
            if sys.platform.startswith("win"):
                proc = subprocess.run(
                    [
                        "powershell",
                        "-NoProfile",
                        "-ExecutionPolicy",
                        "Bypass",
                        "-File",
                        ps_path,
                        "-FolderPath",
                        tmpdir,
                        "-JsonOutPath",
                        ocr_json_path,
                    ],
                    capture_output=True,
                    text=True,
                    encoding="utf-8",
                    errors="replace",
                    timeout=150,
                )
                if os.path.exists(ocr_json_path):
                    try:
                        with open(ocr_json_path, "r", encoding="utf-8") as jf:
                            raw_json = json.load(jf)
                        if isinstance(raw_json, dict):
                            ocr_results = raw_json
                    except Exception:
                        pass
            else:
                # Cross-platform Linux/Docker fallback using Tesseract OCR
                for pnum in pages_needing_ocr:
                    img_path = os.path.join(tmpdir, f"page_{pnum:03d}.png")
                    if not os.path.exists(img_path):
                        continue
                    for lang_args in (["-l", "ind+eng"], ["-l", "eng"], []):
                        try:
                            proc = subprocess.run(
                                ["tesseract", img_path, "stdout", *lang_args, "--psm", "6"],
                                capture_output=True,
                                text=True,
                                encoding="utf-8",
                                errors="replace",
                                timeout=45,
                            )
                            if proc.returncode == 0 and proc.stdout.strip():
                                ocr_results[f"page_{pnum:03d}"] = proc.stdout.strip()
                                break
                        except Exception:
                            break

    sections = {}
    pages_data = []
    for pnum in range(1, total_pages + 1):
        hdr = page_headers.get(pnum, "")
        key = classify_section(hdr, pnum)
        ocr_key = f"page_{pnum:03d}"
        body = ocr_results.get(ocr_key, "") or hdr
        if key not in sections:
            sections[key] = body
        else:
            sections[key] += "\n" + body
        pages_data.append({
            "page": pnum,
            "section": key,
            "header": " ".join(hdr.split()),
            "text": body,
        })

    metrics = parse_structured_metrics(cover_text, sections)

    return {
        "success": True,
        "source_file": os.path.basename(pdf_path),
        "total_pages": total_pages,
        "ocr_pages_processed": len(pages_needing_ocr),
        "metrics": metrics,
        "sections": sections,
        "pages": pages_data,
    }


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"success": False, "message": "Usage: extract_simkintt_pdf.py <pdf_path>"}))
        sys.exit(1)
    pdf_path = sys.argv[1]
    if not os.path.exists(pdf_path):
        print(json.dumps({"success": False, "message": f"File not found: {pdf_path}"}))
        sys.exit(1)
    res = extract_simkintt_pdf(pdf_path)
    print(json.dumps(res, ensure_ascii=True))
