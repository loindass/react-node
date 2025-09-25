const pdfParse = require('pdf-parse');

const extractTextFromPdf = async (req, res) => {
  try {
    if (!req.file || req.file.mimetype !== 'application/pdf') {
      return res.status(400).json({ error: 'PDF file is required' });
    }

    const data = await pdfParse(req.file.buffer);
    res.json({ text: data.text, pages: data.numpages });
  } catch (error) {
    console.error('PDF text extraction error:', error);
    res.status(500).json({ error: 'Failed to extract text from PDF' });
  }
};

module.exports = extractTextFromPdf;