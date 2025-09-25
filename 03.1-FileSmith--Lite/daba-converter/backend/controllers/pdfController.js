const PDFDocument = require('pdfkit');
const { PDFDocument: PDFLib } = require('pdf-lib');
const pdfParse = require('pdf-parse');
const { formatFileSize, validatePdfPageRange } = require('../../shared/helpers');

class PdfController {
  async pdfToText(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'No PDF file uploaded' });
      }

      const data = await pdfParse(req.file.buffer);
      res.json({ 
        success: true, 
        text: data.text,
        pages: data.numpages,
        metadata: data.info
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async mergePdfs(req, res) {
    try {
      if (!req.files || req.files.length < 2) {
        return res.status(400).json({ success: false, message: 'At least 2 PDF files required' });
      }

      const mergedPdf = await PDFLib.create();
      
      for (const file of req.files) {
        const pdfDoc = await PDFLib.load(file.buffer);
        const pages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
        pages.forEach(page => mergedPdf.addPage(page));
      }

      const mergedPdfBytes = await mergedPdf.save();
      const base64 = Buffer.from(mergedPdfBytes).toString('base64');
      
      res.json({ 
        success: true, 
        pdf: base64,
        message: `Successfully merged ${req.files.length} PDFs`,
        size: formatFileSize(mergedPdfBytes.length)
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async splitPdf(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'No PDF file uploaded' });
      }

      const { startPage, endPage } = req.body;
      const originalPdf = await PDFLib.load(req.file.buffer);
      const pageCount = originalPdf.getPageCount();

      if (!validatePdfPageRange(startPage, endPage, pageCount)) {
        return res.status(400).json({ 
          success: false, 
          message: `Invalid page range. PDF has ${pageCount} pages.` 
        });
      }

      const splitPdf = await PDFLib.create();
      const pages = await splitPdf.copyPages(originalPdf, 
        Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage - 1 + i)
      );
      
      pages.forEach(page => splitPdf.addPage(page));
      
      const splitPdfBytes = await splitPdf.save();
      const base64 = Buffer.from(splitPdfBytes).toString('base64');
      
      res.json({ 
        success: true, 
        pdf: base64,
        pages: pages.length,
        originalPages: pageCount,
        size: formatFileSize(splitPdfBytes.length)
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async compressPdf(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'No PDF file uploaded' });
      }

      const pdfDoc = await PDFLib.load(req.file.buffer);
      const compressedBytes = await pdfDoc.save({
        useObjectStreams: true,
        addDefaultPage: false,
      });

      const base64 = Buffer.from(compressedBytes).toString('base64');
      
      const originalSize = req.file.size;
      const compressedSize = compressedBytes.length;
      const reduction = ((originalSize - compressedSize) / originalSize * 100).toFixed(1);
      
      res.json({ 
        success: true, 
        pdf: base64,
        originalSize: formatFileSize(originalSize),
        compressedSize: formatFileSize(compressedSize),
        reduction: parseFloat(reduction)
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async generatePdf(req, res) {
    try {
      const doc = new PDFDocument();
      const chunks = [];
      
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => {
        const pdfBuffer = Buffer.concat(chunks);
        const base64 = pdfBuffer.toString('base64');
        res.json({ 
          success: true, 
          pdf: base64,
          size: formatFileSize(pdfBuffer.length)
        });
      });

      // Add content to PDF
      doc.fontSize(25).text('DABA Converter Sample PDF', 100, 100);
      doc.fontSize(12).text(`Generated on: ${new Date().toLocaleString()}`, 100, 150);
      doc.text('This is a sample PDF generated using PDFKit.', 100, 200);
      doc.text('DABA Converter - Your reliable file conversion tool.', 100, 250);
      
      doc.end();
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new PdfController();