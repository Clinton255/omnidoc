import { PDFDocument } from "pdf-lib";

/**
 * Real client-side PDF Merger using pdf-lib
 */
export async function mergePdfs(fileBuffers: ArrayBuffer[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create();

  for (const buffer of fileBuffers) {
    const pdf = await PDFDocument.load(buffer);
    const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }

  return await mergedPdf.save();
}

/**
 * Real client-side PDF Splitter
 * Returns array of PDF byte arrays for each page or requested range
 */
export async function splitPdf(fileBuffer: ArrayBuffer, splitMode: "pages" | "half"): Promise<{ name: string; bytes: Uint8Array }[]> {
  const pdf = await PDFDocument.load(fileBuffer);
  const totalPages = pdf.getPageCount();
  const results: { name: string; bytes: Uint8Array }[] = [];

  if (splitMode === "pages" || totalPages <= 2) {
    for (let i = 0; i < totalPages; i++) {
      const newPdf = await PDFDocument.create();
      const [copiedPage] = await newPdf.copyPages(pdf, [i]);
      newPdf.addPage(copiedPage);
      const bytes = await newPdf.save();
      results.push({ name: `page-${i + 1}.pdf`, bytes });
    }
  } else {
    // Split in half
    const mid = Math.ceil(totalPages / 2);
    const part1 = await PDFDocument.create();
    const pages1 = await part1.copyPages(pdf, Array.from({ length: mid }, (_, i) => i));
    pages1.forEach(p => part1.addPage(p));
    results.push({ name: `part-1-pages-1-to-${mid}.pdf`, bytes: await part1.save() });

    const part2 = await PDFDocument.create();
    const pages2 = await part2.copyPages(pdf, Array.from({ length: totalPages - mid }, (_, i) => mid + i));
    pages2.forEach(p => part2.addPage(p));
    results.push({ name: `part-2-pages-${mid + 1}-to-${totalPages}.pdf`, bytes: await part2.save() });
  }

  return results;
}

/**
 * Client-side PDF Optimizer / Structure Cleaner
 */
export async function compressPdfDocument(fileBuffer: ArrayBuffer): Promise<Uint8Array> {
  const pdf = await PDFDocument.load(fileBuffer);
  // Strip metadata and resave with objects remapped
  pdf.setTitle("");
  pdf.setAuthor("");
  pdf.setSubject("");
  pdf.setKeywords([]);
  pdf.setProducer("OmniDoc Optimizer Engine");
  pdf.setCreator("OmniDoc SaaS");
  return await pdf.save({ useObjectStreams: true });
}

/**
 * Image to PDF Generator
 */
export async function imagesToPdf(imageFiles: File[]): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();

  for (const file of imageFiles) {
    const buffer = await file.arrayBuffer();
    let img;
    if (file.type.includes("png")) {
      img = await pdfDoc.embedPng(buffer);
    } else {
      img = await pdfDoc.embedJpg(buffer);
    }

    const { width, height } = img.scale(1);
    const page = pdfDoc.addPage([width, height]);
    page.drawImage(img, {
      x: 0,
      y: 0,
      width,
      height,
    });
  }

  return await pdfDoc.save();
}

/**
 * Canvas Image Format Converter
 */
export function convertImageFormat(file: File, targetFormat: "image/jpeg" | "image/png" | "image/webp", quality = 0.9): Promise<{ url: string; ext: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas context failed"));
        
        // Fill white bg for transparent png to jpeg
        if (targetFormat === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL(targetFormat, quality);
        const ext = targetFormat === "image/jpeg" ? "jpg" : targetFormat === "image/webp" ? "webp" : "png";
        resolve({ url: dataUrl, ext });
      };
      img.onerror = () => reject(new Error("Failed to decode image"));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("File read error"));
    reader.readAsDataURL(file);
  });
}
