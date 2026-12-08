import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { buildSectionsFromPages } from './simkinttParser.js';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Ekstrak teks PDF SIMKINTT langsung di browser (mendukung PDF besar >4.5MB tanpa limit Vercel).
 * Jika ada halaman berbasis scan gambar (teks < 350 karakter & memuat gambar), otomatis menjalankan OCR browser.
 */
export async function extractSimkinttPdfInBrowser(file, onProgress = null) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const totalPages = pdf.numPages;

  const rawPages = [];
  const scanPages = [];

  for (let pnum = 1; pnum <= totalPages; pnum += 1) {
    if (onProgress) onProgress(`Membaca halaman ${pnum} dari ${totalPages}...`);
    const page = await pdf.getPage(pnum);
    const content = await page.getTextContent();
    const linesText = content.items.map((it) => it.str || '').join(' ').replace(/\s+/g, ' ').trim();
    rawPages.push({ page: pnum, header: linesText, text: linesText });

    if (pnum > 1 && linesText.length < 350) {
      const ops = await page.getOperatorList();
      const hasImage = ops.fnArray.some(
        (fn) =>
          fn === pdfjsLib.OPS.paintImageXObject ||
          fn === pdfjsLib.OPS.paintInlineImageXObject ||
          fn === pdfjsLib.OPS.paintImageMaskXObject
      );
      if (hasImage) {
        scanPages.push({ pnum, page });
      }
    }
  }

  let ocrProcessed = 0;
  if (scanPages.length > 0) {
    try {
      const Tesseract = await import('tesseract.js');
      const worker = await Tesseract.createWorker('ind+eng');
      for (let i = 0; i < scanPages.length; i += 1) {
        const { pnum, page } = scanPages[i];
        if (onProgress) onProgress(`Menjalankan OCR halaman ${pnum} (${i + 1}/${scanPages.length})...`);
        const viewport = page.getViewport({ scale: 1.6 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport }).promise;
        const { data } = await worker.recognize(canvas);
        if (data?.text?.trim()) {
          const target = rawPages.find((p) => p.page === pnum);
          if (target) target.text = data.text.trim();
        }
        ocrProcessed += 1;
      }
      await worker.terminate();
    } catch (ocrErr) {
      console.warn('Browser OCR fallback skipped:', ocrErr);
    }
  }

  const parsed = buildSectionsFromPages(rawPages);
  return {
    success: true,
    source_file: file.name,
    ocr_pages_processed: ocrProcessed,
    raw_pages: rawPages,
    ...parsed,
  };
}
