import express from "express";
import cors from "cors";
import { pdfToImageController } from "./controllers/pdfToImage.js";
import { pdfToTextController } from "./controllers/pdfToText.js";
import { pdfToExcelController } from "./controllers/pdfToExcel.js";
import { excelToPdfController } from "./controllers/excelToPdf.js";
import { docsToPdfController } from "./controllers/docsToPdf.js";
import { pdfToDocsController } from "./controllers/pdfToDocs.js";
import { pdfToHtmlController } from "./controllers/pdfToHtml.js";
import { compressPdfController } from "./controllers/compressPdf.js";
import { imageToExcelController } from "./controllers/imageToExcel.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'PDF Converter API is running' });
});

// Serve frontend in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
  });
}

// Define endpoints
app.post("/convert/pdf-to-image", pdfToImageController);
app.post("/convert/pdf-to-text", pdfToTextController);
app.post("/convert/pdf-to-excel", pdfToExcelController);
app.post("/convert/excel-to-pdf", excelToPdfController);
app.post("/convert/docs-to-pdf", docsToPdfController);
app.post("/convert/pdf-to-docs", pdfToDocsController);
app.post("/convert/pdf-to-html", pdfToHtmlController);
app.post("/convert/compress-pdf", compressPdfController);
app.post("/convert/image-to-excel", imageToExcelController);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});