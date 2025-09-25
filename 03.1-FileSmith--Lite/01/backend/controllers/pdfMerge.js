const { PDFDocument } = require('pdf-lib');
const { triggerDownload } = require('../../shared/helpers');

const mergePdfs = async (req, res) => {
  try {
    if (!req.files || req.files.length < 2) {
      return res.status(400).json({ error: 'At least two PDF files are required for merging' });
    }

    const mergedPdf = await PDFDocument.create();
    
    for (const file of req.files) {
      if (file.mimetype !== 'application/pdf') {
        return res.status(400).json({ error: 'All files must be PDFs' });
      }
      
      const pdfDoc = await PDFDocument.load(file.buffer);
      const pages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
      pages.forEach(page => mergedPdf.addPage(page));
    }

    const pdfBytes = await mergedPdf.save();
    const filename = `merged-${Date.now()}.pdf`;

    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/pdf');
    res.send(Buffer.from(pdfBytes));
  } catch (error) {
    console.error('PDF merge error:', error);
    res.status(500).json({ error: 'Failed to merge PDFs' });
  }
};

module.exports = mergePdfs;