const { PDFDocument } = require('pdf-lib');

const reorderPdf = async (req, res) => {
  try {
    if (!req.file || req.file.mimetype !== 'application/pdf') {
      return res.status(400).json({ error: 'PDF file is required' });
    }

    const { order, rotation = 0 } = req.body;
    if (!order) {
      return res.status(400).json({ error: 'Page order is required' });
    }

    const pdfDoc = await PDFDocument.load(req.file.buffer);
    const pageCount = pdfDoc.getPageCount();
    
    // Parse order parameter (e.g., "3,1,2")
    const newOrder = order.split(',').map(Number).map(n => n - 1);
    
    // Validate page numbers
    if (newOrder.some(page => page < 0 || page >= pageCount)) {
      return res.status(400).json({ error: 'Invalid page numbers' });
    }

    const newPdf = await PDFDocument.create();
    for (const pageIndex of newOrder) {
      const [copiedPage] = await newPdf.copyPages(pdfDoc, [pageIndex]);
      
      // Apply rotation if specified
      if (rotation && [90, 180, 270].includes(Number(rotation))) {
        copiedPage.setRotation(Number(rotation));
      }
      
      newPdf.addPage(copiedPage);
    }

    const pdfBytes = await newPdf.save();
    const filename = `reordered-${Date.now()}.pdf`;

    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/pdf');
    res.send(Buffer.from(pdfBytes));
  } catch (error) {
    console.error('PDF reorder error:', error);
    res.status(500).json({ error: 'Failed to reorder PDF pages' });
  }
};

module.exports = reorderPdf;