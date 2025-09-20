import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.js';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

// Set up the worker
const pdfjsWorker = await import('pdfjs-dist/legacy/build/pdf.worker.js');
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

/**
 * Extract text from PDF using pdf.js (legacy build for Node.js)
 * @param {string} pdfPath - Input PDF
 * @returns {Promise<string>} - Path to TXT file
 */
export async function pdfToText(pdfPath) {
  try {
    // Read the PDF file
    const data = new Uint8Array(fs.readFileSync(pdfPath));
    
    // Load the PDF document
    const loadingTask = pdfjsLib.getDocument(data);
    const pdfDocument = await loadingTask.promise;
    
    let fullText = '';
    
    // Extract text from each page
    for (let pageNum = 1; pageNum <= pdfDocument.numPages; pageNum++) {
      const page = await pdfDocument.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      // Combine text items while preserving layout
      let lastY = null;
      let lineText = '';
      
      for (const item of textContent.items) {
        // Simple layout preservation: new line when Y position changes significantly
        if (lastY !== null && Math.abs(item.transform[5] - lastY) > 5) {
          fullText += lineText + '\n';
          lineText = '';
        }
        
        lineText += item.str + ' ';
        lastY = item.transform[5];
      }
      
      // Add the last line and page separator
      if (lineText) {
        fullText += lineText + '\n';
      }
      fullText += '\n'; // Page separator
    }
    
    // Create the text file
    const txtPath = path.join('/tmp', `${uuidv4()}.txt`);
    fs.writeFileSync(txtPath, fullText, 'utf8');
    
    return txtPath;
  } catch (error) {
    console.error('PDF text extraction error:', error);
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
}