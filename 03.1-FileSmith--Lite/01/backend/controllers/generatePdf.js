const PDFDocument = require('pdfkit');

const generatePdf = (req, res) => {
  try {
    const { content, options = {} } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const doc = new PDFDocument();
    const filename = `generated-${Date.now()}.pdf`;

    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/pdf');

    doc.pipe(res);
    
    // Set document properties
    if (options.title) doc.info.Title = options.title;
    if (options.author) doc.info.Author = options.author;
    
    // Add content based on type
    if (content.type === 'text') {
      doc.fontSize(options.fontSize || 12);
      doc.text(content.value, {
        align: options.align || 'left',
        lineGap: options.lineGap || 5
      });
    } else if (content.type === 'image' && content.value) {
      // This would need proper image handling in a real implementation
      doc.text('Image placeholder - backend image handling requires additional setup');
    }

    doc.end();
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
};

module.exports = generatePdf;