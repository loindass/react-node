import { PDFDocument } from 'pdf-lib';

const pdfReorder = async (file, options = {}) => {
  if (!file || file.type !== 'application/pdf') {
    throw new Error('PDF file is required');
  }

  const { order, rotation = 0 } = options;
  if (!order) {
    throw new Error('Page order is required');
  }

  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  const pageCount = pdfDoc.getPageCount();
  
  // Parse order parameter (e.g., "3,1,2")
  const newOrder = order.split(',').map(Number).map(n => n - 1);
  
  // Validate page numbers
  if (newOrder.some(page => page < 0 || page >= pageCount)) {
    throw new Error('Invalid page numbers');
  }

  const newPdf = await PDFDocument.create();
  for (const pageIndex of newOrder) {
    const [copiedPage] = await newPdf.copyPages(pdfDoc, [pageIndex]);
    
    // Apply rotation if specified
    if (rotation && [90, 180, 270].includes(Number(rotation))) {
      const { width, height } = copiedPage.getSize();
      
      if (rotation === 90 || rotation === 270) {
        copiedPage.setSize(height, width);
      }
      
      copiedPage.setRotation(Number(rotation));
    }
    
    newPdf.addPage(copiedPage);
  }

  const pdfBytes = await newPdf.save();
  const filename = `reordered-${Date.now()}.pdf`;
  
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

export default pdfReorder;