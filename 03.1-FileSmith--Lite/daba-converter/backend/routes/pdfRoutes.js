const express = require('express');
const multer = require('multer');
const pdfController = require('../controllers/pdfController');

const router = express.Router();

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

// Routes
router.post('/to-text', upload.single('pdf'), pdfController.pdfToText);
router.post('/merge', upload.array('pdfs', 10), pdfController.mergePdfs);
router.post('/split', upload.single('pdf'), pdfController.splitPdf);
router.post('/compress', upload.single('pdf'), pdfController.compressPdf);
router.get('/generate-sample', pdfController.generatePdf);

module.exports = router;