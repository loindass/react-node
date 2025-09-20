// utils/pdfToImageUtil.js
import { exec } from "child_process";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";

/**
 * Convert PDF to PNG images (one per page).
 * @param {string} pdfPath - Input PDF file path
 * @returns {Promise<string[]>} - List of output image file paths
 */
export function pdfToImage(pdfPath) {
  return new Promise((resolve, reject) => {
    const baseName = uuidv4();
    const outputPrefix = path.join("/tmp", baseName);

    // Poppler command (creates files like baseName-1.png, baseName-2.png)
    const cmd = `pdftoppm -png "${pdfPath}" "${outputPrefix}"`;

    exec(cmd, (err) => {
      if (err) return reject(err);

      // Collect generated images
      const images = [];
      let page = 1;
      while (true) {
        const imgPath = `${outputPrefix}-${page}.png`;
        if (fs.existsSync(imgPath)) {
          images.push(imgPath);
          page++;
        } else {
          break;
        }
      }

      if (images.length === 0) return reject(new Error("No images generated"));
      resolve(images);
    });
  });
}
