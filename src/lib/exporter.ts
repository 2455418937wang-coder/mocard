import { toPng } from 'html-to-image';
import JSZip from 'jszip';
import { jsPDF } from 'jspdf';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] ?? '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function renderElementToPngDataUrl(
  el: HTMLElement,
  pixelRatio: number
): Promise<{ dataUrl: string; width: number; height: number }> {
  // Ensure web fonts are loaded before snapshot
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  const rect = el.getBoundingClientRect();
  const width = Math.round(rect.width || el.offsetWidth);
  const height = Math.round(rect.height || el.offsetHeight);

  const dataUrl = await toPng(el, {
    cacheBust: true,
    pixelRatio,
    width,
    height,
    style: {
      transform: 'none',
      margin: '0',
    },
  });

  return { dataUrl, width, height };
}

export async function exportSingleSlidePng(
  el: HTMLElement,
  slideIndex: number,
  pixelRatio: number
): Promise<void> {
  const { dataUrl } = await renderElementToPngDataUrl(el, pixelRatio);
  const bytes = dataUrlToUint8Array(dataUrl);
  const blob = new Blob([bytes as BlobPart], { type: 'image/png' });
  const pad = String(slideIndex + 1).padStart(2, '0');
  triggerDownload(blob, `mocard-${pad}.png`);
}

export async function exportSlidesAsZip(
  slideCount: number,
  renderSlideAt: (index: number) => Promise<HTMLElement>,
  pixelRatio: number,
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  const zip = new JSZip();
  for (let i = 0; i < slideCount; i++) {
    onProgress?.(i + 1, slideCount);
    const el = await renderSlideAt(i);
    const { dataUrl } = await renderElementToPngDataUrl(el, pixelRatio);
    const pad = String(i + 1).padStart(2, '0');
    zip.file(`mocard-${pad}.png`, dataUrlToUint8Array(dataUrl));
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  triggerDownload(blob, `mocard-deck-${dateTag}.zip`);
}

export async function exportSlidesAsPdf(
  slideCount: number,
  renderSlideAt: (index: number) => Promise<HTMLElement>,
  pixelRatio: number,
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  let pdf: jsPDF | null = null;

  for (let i = 0; i < slideCount; i++) {
    onProgress?.(i + 1, slideCount);
    const el = await renderSlideAt(i);
    const { dataUrl, width, height } = await renderElementToPngDataUrl(el, pixelRatio);
    const orientation = width >= height ? 'landscape' : 'portrait';

    if (!pdf) {
      pdf = new jsPDF({
        orientation,
        unit: 'px',
        format: [width, height],
        compress: true,
      });
    } else {
      pdf.addPage([width, height], orientation);
    }

    pdf.addImage(dataUrl, 'PNG', 0, 0, width, height, undefined, 'FAST');
  }

  if (pdf) {
    const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    pdf.save(`mocard-deck-${dateTag}.pdf`);
  }
}

export async function exportA4ElementToPdf(
  el: HTMLElement,
  filename: string,
  pixelRatio = 2
): Promise<void> {
  const { dataUrl } = await renderElementToPngDataUrl(el, pixelRatio);
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });
  pdf.addImage(dataUrl, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
  pdf.save(filename);
}

