// utils/excelToPdfUtil.js
import { exec } from "child_process";
import path from "path";
import { v4 as uuidv4 } from "uuid";

/**
 * Convert Excel to PDF using LibreOffice
 * @param {string} excelPath
 * @returns {Promise<string>} PDF file path
 */
export function excelToPdf(excelPath) {
  return new Promise((resolve, reject) => {
    const outDir = "/tmp";
    const cmd = `libreoffice --headless --convert-to pdf --outdir "${outDir}" "${excelPath}"`;

    exec(cmd, (err) => {
      if (err) return reject(err);

      const pdfPath = path.join(outDir, path.basename(excelPath, path.extname(excelPath)) + ".pdf");
      resolve(pdfPath);
    });
  });
}
