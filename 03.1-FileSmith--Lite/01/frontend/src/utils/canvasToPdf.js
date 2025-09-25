import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const canvasToPdf = async (canvasElement) => {
  if (!canvasElement || !(canvasElement instanceof HTMLCanvasElement)) {
    throw new Error('A canvas element is required for this conversion');
  }

  const pdf = new jsPDF();
  const filename = `converted-${Date.now()}.pdf`;
  
  // Convert canvas to image data
  const imgData = canvasElement.toDataURL('image/jpeg', 1.0);
  
  // Get PDF page dimensions
  const width = pdf.internal.pageSize.getWidth();
  const height = pdf.internal.pageSize.getHeight();
  
  // Calculate dimensions to maintain aspect ratio
  const canvasRatio = canvasElement.width / canvasElement.height;
  const pageRatio = width / height;
  
  let pdfWidth = width;
  let pdfHeight = height;
  
  if (canvasRatio > pageRatio) {
    pdfHeight = pdfWidth / canvasRatio;
  } else {
    pdfWidth = pdfHeight * canvasRatio;
  }
  
  const x = (width - pdfWidth) / 2;
  const y = (height - pdfHeight) / 2;
  
  // Add image to PDF
  pdf.addImage(imgData, 'JPEG', x, y, pdfWidth, pdfHeight);
  
  // Save and trigger download
  pdf.save(filename);
  
  return { success: true, filename };
};

export default canvasToPdf;