import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import html2pdf from 'html2pdf.js';
import { PDFDocument } from 'pdf-lib';

// Image to PDF
export const imageToPdf = async (imageFile, fileName = 'converted.pdf') => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = function(event) {
      const img = new Image();
      img.onload = function() {
        try {
          const pdf = new jsPDF({
            orientation: img.width > img.height ? 'landscape' : 'portrait',
            unit: 'mm',
            format: 'a4'
          });

          const pageWidth = pdf.internal.pageSize.getWidth();
          const pageHeight = pdf.internal.pageSize.getHeight();
          
          // Calculate dimensions to fit image on page
          const imgWidth = img.width;
          const imgHeight = img.height;
          const ratio = Math.min(pageWidth / imgWidth, pageHeight / imgHeight) * 0.95;
          const finalWidth = imgWidth * ratio;
          const finalHeight = imgHeight * ratio;
          
          const x = (pageWidth - finalWidth) / 2;
          const y = (pageHeight - finalHeight) / 2;

          pdf.addImage(img, 'JPEG', x, y, finalWidth, finalHeight);
          pdf.save(fileName);
          resolve({ success: true, fileName });
        } catch (error) {
          reject(new Error(`Image to PDF conversion failed: ${error.message}`));
        }
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = event.target.result;
    };
    reader.onerror = error => reject(new Error(`File reading failed: ${error}`));
    reader.readAsDataURL(imageFile);
  });
};

// Canvas to PDF
export const canvasToPdf = async (canvasElement, fileName = 'converted.pdf') => {
  try {
    const canvas = await html2canvas(canvasElement, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff'
    });

    const imgData = canvas.toDataURL('image/jpeg', 1.0);
    const pdf = new jsPDF({
      orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = Math.min(pageWidth / imgWidth, pageHeight / imgHeight) * 0.95;
    const finalWidth = imgWidth * ratio;
    const finalHeight = imgHeight * ratio;
    
    const x = (pageWidth - finalWidth) / 2;
    const y = (pageHeight - finalHeight) / 2;

    pdf.addImage(imgData, 'JPEG', x, y, finalWidth, finalHeight);
    pdf.save(fileName);
    return { success: true, fileName };
  } catch (error) {
    throw new Error(`Canvas to PDF conversion failed: ${error.message}`);
  }
};

// HTML to PDF
export const htmlToPdf = async (htmlElement, fileName = 'converted.pdf') => {
  try {
    const options = {
      margin: 10,
      filename: fileName,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2, 
        useCORS: true,
        logging: false 
      },
      jsPDF: { 
        unit: 'mm', 
        format: 'a4', 
        orientation: 'portrait' 
      }
    };

    await html2pdf().set(options).from(htmlElement).save();
    return { success: true, fileName };
  } catch (error) {
    throw new Error(`HTML to PDF conversion failed: ${error.message}`);
  }
};

// Text to PDF
export const textToPdf = async (text, fileName = 'converted.pdf') => {
  try {
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const margin = 15;
    const maxWidth = pageWidth - 2 * margin;
    const lineHeight = 7;
    
    // Configure text styling
    pdf.setFont('helvetica');
    pdf.setFontSize(12);
    pdf.setTextColor(0, 0, 0);
    
    const lines = pdf.splitTextToSize(text, maxWidth);
    let yPosition = margin;
    let pageNumber = 1;
    
    for (let i = 0; i < lines.length; i++) {
      if (yPosition > pdf.internal.pageSize.getHeight() - margin - 10) {
        pdf.addPage();
        pageNumber++;
        yPosition = margin;
        
        // Add page number
        pdf.setFontSize(10);
        pdf.text(`Page ${pageNumber}`, pageWidth - 20, pdf.internal.pageSize.getHeight() - 10);
        pdf.setFontSize(12);
      }
      
      pdf.text(lines[i], margin, yPosition);
      yPosition += lineHeight;
    }
    
    // Add page number to first page
    pdf.setPage(1);
    pdf.setFontSize(10);
    pdf.text(`Page 1`, pageWidth - 20, pdf.internal.pageSize.getHeight() - 10);
    
    pdf.save(fileName);
    return { success: true, fileName, pages: pageNumber };
  } catch (error) {
    throw new Error(`Text to PDF conversion failed: ${error.message}`);
  }
};

// Merge PDFs
export const mergePdfs = async (pdfFiles, fileName = 'merged.pdf') => {
  try {
    const mergedPdf = await PDFDocument.create();
    
    for (const file of pdfFiles) {
      const pdfBytes = await file.arrayBuffer();
      const pdf = await PDFDocument.load(pdfBytes);
      const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      pages.forEach(page => mergedPdf.addPage(page));
    }
    
    const mergedPdfBytes = await mergedPdf.save();
    downloadFile(mergedPdfBytes, fileName, 'application/pdf');
    return { 
      success: true, 
      fileName, 
      fileCount: pdfFiles.length,
      size: mergedPdfBytes.length 
    };
  } catch (error) {
    throw new Error(`PDF merge failed: ${error.message}`);
  }
};

// Split PDF
export const splitPdf = async (pdfFile, startPage, endPage, fileName = 'split.pdf') => {
  try {
    const pdfBytes = await pdfFile.arrayBuffer();
    const originalPdf = await PDFDocument.load(pdfBytes);
    const totalPages = originalPdf.getPageCount();
    
    if (startPage < 1 || endPage > totalPages || startPage > endPage) {
      throw new Error(`Invalid page range. PDF has ${totalPages} pages.`);
    }

    const splitPdf = await PDFDocument.create();
    const pages = await splitPdf.copyPages(originalPdf, 
      Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage - 1 + i)
    );
    
    pages.forEach(page => splitPdf.addPage(page));
    const splitPdfBytes = await splitPdf.save();
    downloadFile(splitPdfBytes, fileName, 'application/pdf');
    
    return { 
      success: true, 
      fileName, 
      pages: pages.length,
      originalPages: totalPages,
      size: splitPdfBytes.length 
    };
  } catch (error) {
    throw new Error(`PDF split failed: ${error.message}`);
  }
};

// Compress PDF (basic)
export const compressPdf = async (pdfFile, fileName = 'compressed.pdf') => {
  try {
    const pdfBytes = await pdfFile.arrayBuffer();
    const pdfDoc = await PDFDocument.load(pdfBytes);
    
    // Basic compression by optimizing save options
    const compressedBytes = await pdfDoc.save({
      useObjectStreams: true,
      addDefaultPage: false,
    });
    
    downloadFile(compressedBytes, fileName, 'application/pdf');
    
    return { 
      success: true, 
      fileName,
      originalSize: pdfBytes.byteLength,
      compressedSize: compressedBytes.length,
      reduction: ((pdfBytes.byteLength - compressedBytes.length) / pdfBytes.byteLength * 100).toFixed(1)
    };
  } catch (error) {
    throw new Error(`PDF compression failed: ${error.message}`);
  }
};

// Helper function to download files
export const downloadFile = (data, fileName, mimeType) => {
  try {
    const blob = new Blob([data], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up URL object
    setTimeout(() => {
      window.URL.revokeObjectURL(url);
    }, 100);
  } catch (error) {
    throw new Error(`Download failed: ${error.message}`);
  }
};

// Utility functions
export const validateFiles = (files, options = {}) => {
  const {
    maxFiles = 10,
    maxSizeMB = 50,
    allowedTypes = null
  } = options;

  const errors = [];
  const validFiles = [];

  if (files.length > maxFiles) {
    errors.push(`Maximum ${maxFiles} files allowed`);
    return { validFiles, errors };
  }

  for (const file of files) {
    if (allowedTypes && !allowedTypes.includes(file.type)) {
      errors.push(`"${file.name}" - Invalid file type`);
      continue;
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
      errors.push(`"${file.name}" - File too large (max ${maxSizeMB}MB)`);
      continue;
    }

    validFiles.push(file);
  }

  return { validFiles, errors };
};