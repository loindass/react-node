const express = require('express');
const upload = require('../middleware/upload');
const {textToPdf} = require('../controllers/textToPdf');
const {generatePdf} = require('../controllers/generatePdf');
const {compressPdf} = require('../controllers/pdfCompress');
const {extractTextFromPdf} = require('../controllers/pdfExtractText');
const {mergePdfs} = require('../controllers/pdfMerge');
const {reorderPdf} = require('../controllers/pdfReorder');
const {splitPdf} = require('../controllers/pdfSplit');

const router = express.Router();

// Text to PDF
router.post('/text-to-pdf', textToPdf);

// Merge PDFs
router.post('/merge-pdfs', upload.array('files', 10), mergePdfs);

// Split PDF
router.post('/split-pdf', upload.single('file'), splitPdf);

// Reorder PDF pages
router.post('/reorder-pdf', upload.single('file'), reorderPdf);

// Compress PDF
router.post('/compress-pdf', upload.single('file'), compressPdf);

// Extract text from PDF
router.post('/extract-text', upload.single('file'), extractTextFromPdf);

// Generate PDF programmatically
router.post('/generate-pdf', generatePdf);

module.exports = router;