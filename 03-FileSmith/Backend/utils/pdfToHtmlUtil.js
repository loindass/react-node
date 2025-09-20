import { exec } from "child_process";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";

/**
 * Convert PDF to HTML using pdftohtml (from poppler-utils)
 * @param {string} pdfPath
 * @returns {Promise<string>} HTML file path
 */
export function pdfToHtml(pdfPath) {
  return new Promise((resolve, reject) => {
    const outputDir = "/tmp";
    const baseName = path.basename(pdfPath, path.extname(pdfPath));
    const outputBase = path.join(outputDir, `${uuidv4()}_${baseName}`);
    
    // Use pdftohtml instead of pdf2htmlEX (more reliable and available)
    const cmd = `pdftohtml -c -noframes -p -s -i "${pdfPath}" "${outputBase}"`;
    
    exec(cmd, (err) => {
      if (err) return reject(err);
      
      // Check which file was created (.html or .htm)
      const htmlPath = `${outputBase}.html`;
      const htmPath = `${outputBase}.htm`;
      
      if (fs.existsSync(htmlPath)) {
        resolve(htmlPath);
      } else if (fs.existsSync(htmPath)) {
        resolve(htmPath);
      } else {
        reject(new Error("No HTML file was generated"));
      }
    });
  });
}