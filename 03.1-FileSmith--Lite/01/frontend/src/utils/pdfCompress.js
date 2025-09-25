import { PDFDocument } from 'pdf-lib';

const pdfCompress = async (file) => {
  if (!file || file.type !== 'application/pdf') {
    throw new Error('PDF file is required');
  }

  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  
  // Basic compression by removing metadata and using faster serialization
  const pdfBytes = await pdfDoc.save({
    useObjectStreams: false,
    addDefaultPage: false,
    metadata: null
  });

  const filename = `compressed-${Date.now()}.pdf`;
  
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
  
  return { success: true, filename, originalSize: file.size, compressedSize: blob.size };
};

export default pdfCompress;