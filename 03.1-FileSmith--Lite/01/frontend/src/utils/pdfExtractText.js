import { PDFDocument } from 'pdf-lib';

const pdfExtractText = async (file) => {
  if (!file || file.type !== 'application/pdf') {
    throw new Error('PDF file is required');
  }

  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  const pageCount = pdfDoc.getPageCount();
  
  let extractedText = '';
  
  // Basic text extraction using pdf-lib (limited capability)
  // Note: For more robust text extraction, the backend should be used
  for (let i = 0; i < pageCount; i++) {
    const page = pdfDoc.getPage(i);
    const textContent = await page.getTextContent();
    const text = textContent.items.map(item => item.str).join(' ');
    extractedText += `Page ${i + 1}:\n${text}\n\n`;
  }
  
  return { text: extractedText, pages: pageCount };
};

export default pdfExtractText;