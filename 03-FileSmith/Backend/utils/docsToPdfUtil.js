import { exec } from "child_process";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";

/**
 * Convert Word DOC/DOCX to PDF
 * @param {string} docPath
 * @returns {Promise<string>} PDF path
 */
export function docsToPdf(docPath) {
  return new Promise((resolve, reject) => {
    const outDir = "/tmp";
    const outputName = `${uuidv4()}.pdf`;
    const outputPath = path.join(outDir, outputName);
    
    const cmd = `libreoffice --headless --convert-to pdf --outdir "${outDir}" "${docPath}"`;
    
    exec(cmd, (err) => {
      if (err) return reject(err);
      
      // LibreOffice creates file with same name but .pdf extension
      const originalName = path.basename(docPath, path.extname(docPath));
      const expectedPath = path.join(outDir, `${originalName}.pdf`);
      
      if (fs.existsSync(expectedPath)) {
        // Rename to our UUID filename to avoid conflicts
        fs.renameSync(expectedPath, outputPath);
        resolve(outputPath);
      } else {
        // Try to find any PDF file in the directory
        fs.readdir(outDir, (readErr, files) => {
          if (readErr) return reject(readErr);
          
          const pdfFiles = files.filter(file => file.endsWith('.pdf') && 
            file.startsWith(originalName));
            
          if (pdfFiles.length > 0) {
            const foundPath = path.join(outDir, pdfFiles[0]);
            fs.renameSync(foundPath, outputPath);
            resolve(outputPath);
          } else {
            reject(new Error("PDF file was not created by LibreOffice"));
          }
        });
      }
    });
  });
}