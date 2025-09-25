const { PDFDocument } = require('pdf-lib');

const splitPdf = async (req, res) => {
  try {
    if (!req.file || req.file.mimetype !== 'application/pdf') {
      return res.status(400).json({ error: 'PDF file is required' });
    }

    const { pages } = req.body;
    if (!pages) {
      return res.status(400).json({ error: 'Pages parameter is required' });
    }

    const pdfDoc = await PDFDocument.load(req.file.buffer);
    const pageCount = pdfDoc.getPageCount();
    
    // Parse pages parameter (e.g., "1-3,5,7-9")
    const pageRanges = pages.split(',').map(range => {
      if (range.includes('-')) {
        const [start, end] = range.split('-').map(Number);
        return Array.from({ length: end - start + 1 }, (_, i) => start + i - 1);
      } else {
        return [Number(range) - 1];
      }
    }).flat();

    // Validate page numbers
    if (pageRanges.some(page => page < 0 || page >= pageCount)) {
      return res.status(400).json({ error: 'Invalid page numbers' });
    }

    const newPdf = await PDFDocument.create();
    for (const pageIndex of pageRanges) {
      const [copiedPage] = await newPdf.copyPages(pdfDoc, [pageIndex]);
      newPdf.addPage(copiedPage);
    }

    const pdfBytes = await newPdf.save();
    const filename = `split-${Date.now()}.pdf`;

    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/pdf');
    res.send(Buffer.from(pdfBytes));
  } catch (error) {
    console.error('PDF split error:', error);
    res.status(500).json({ error: 'Failed to split PDF' });
  }
};

module.exports = splitPdf;