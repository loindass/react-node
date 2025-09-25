import { PDFDocument } from 'pdf-lib';

const pdfMerge = async (files) => {
  if (files.length < 2) {
    throw new Error('At least two PDF files are required for merging');
  }

  const mergedPdf = await PDFDocument.create();
  const filename = `merged-${Date.now()}.pdf`;

  for (const file of files) {
    if (file.type !== 'application/pdf') {
      throw new Error('All files must be PDFs');
    }
    
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    const pages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
    
    pages.forEach(page => mergedPdf.addPage(page));
  }

  const pdfBytes = await mergedPdf.save();
  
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

export default pdfMerge;