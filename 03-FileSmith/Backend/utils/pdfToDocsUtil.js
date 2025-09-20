import { exec } from "child_process";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";

/**
 * Convert PDF to DOCX using LibreOffice
 * Note: This conversion has limitations as PDF is not an editable format
 * @param {string} pdfPath
 * @returns {Promise<string>} Docx path
 */
export function pdfToDocs(pdfPath) {
  return new Promise((resolve, reject) => {
    const outDir = "/tmp";
    const outputName = `${uuidv4()}.docx`;
    const outputPath = path.join(outDir, outputName);
    
    const cmd = `libreoffice --headless --convert-to docx --outdir "${outDir}" "${pdfPath}"`;
    
    exec(cmd, (err) => {
      if (err) return reject(err);
      
      // LibreOffice creates file with same name but .docx extension
      const originalName = path.basename(pdfPath, path.extname(pdfPath));
      const expectedPath = path.join(outDir, `${originalName}.docx`);
      
      if (fs.existsSync(expectedPath)) {
        // Rename to our UUID filename to avoid conflicts
        fs.renameSync(expectedPath, outputPath);
        resolve(outputPath);
      } else {
        // Try to find any DOCX file in the directory
        fs.readdir(outDir, (readErr, files) => {
          if (readErr) return reject(readErr);
          
          const docxFiles = files.filter(file => file.endsWith('.docx') && 
            file.startsWith(originalName));
            
          if (docxFiles.length > 0) {
            const foundPath = path.join(outDir, docxFiles[0]);
            fs.renameSync(foundPath, outputPath);
            resolve(outputPath);
          } else {
            reject(new Error("DOCX file was not created by LibreOffice"));
          }
        });
      }
    });
  });
}