const PDFDocument = require('pdfkit');
const { triggerDownload } = require('../../shared/helpers');

const textToPdf = (req, res) => {
  try {
    const { text, fontSize = 12, lineHeight = 1.5 } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: 'Text content is required' });
    }

    const doc = new PDFDocument();
    const filename = `converted-${Date.now()}.pdf`;

    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/pdf');

    doc.pipe(res);
    
    // Set up document
    doc.fontSize(fontSize);
    const lines = text.split('\n');
    
    lines.forEach((line, index) => {
      if (index > 0) doc.y += lineHeight * doc.currentLineHeight();
      doc.text(line, { align: 'left' });
    });

    doc.end();
  } catch (error) {
    console.error('Text to PDF conversion error:', error);
    res.status(500).json({ error: 'Failed to convert text to PDF' });
  }
};

module.exports = textToPdf;