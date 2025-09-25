import { PDFDocument } from 'pdf-lib';

const pdfSplit = async (file, options = {}) => {
  if (!file || file.type !== 'application/pdf') {
    throw new Error('PDF file is required');
  }

  const { pages } = options;
  if (!pages) {
    throw new Error('Pages parameter is required');
  }

  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  const pageCount = pdfDoc.getPageCount();
  
  // Parse pages parameter (e.g., "1-3,5,7-9")
  const pageRanges = pages.split(',').map(range => {
    if (range.includes('-')) {
      const [start, end] = range.split('-').map(Number);
      return Array.from({ length: end - start + 1 }, (_, i) => start + i - 1);
    } else {
      return [Number(range) - 1];
    }
  }).flat();

  // Validate page numbers
  if (pageRanges.some(page => page < 0 || page >= pageCount)) {
    throw new Error('Invalid page numbers');
  }

  const newPdf = await PDFDocument.create();
  for (const pageIndex of pageRanges) {
    const [copiedPage] = await newPdf.copyPages(pdfDoc, [pageIndex]);
    newPdf.addPage(copiedPage);
  }

  const pdfBytes = await newPdf.save();
  const filename = `split-${Date.now()}.pdf`;
  
  // Create blob and trigger download
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  
  return { success: true, filename };
};

export default pdfSplit;