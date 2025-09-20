// utils/compressPdfUtil.js
import { exec } from "child_process";
import path from "path";
import { v4 as uuidv4 } from "uuid";

/**
 * Compress PDF using Ghostscript
 * @param {string} pdfPath
 * @param {"low"|"medium"|"high"} level - compression quality
 * @returns {Promise<string>} Compressed PDF path
 */
export function compressPdf(pdfPath, level = "medium") {
  return new Promise((resolve, reject) => {
    const outPath = path.join("/tmp", `${uuidv4()}.pdf`);

    const qualityMap = {
      low: "/screen",
      medium: "/ebook",
      high: "/prepress",
    };

    const quality = qualityMap[level] || "/ebook";

    const cmd = `gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=${quality} -dNOPAUSE -dQUIET -dBATCH -sOutputFile="${outPath}" "${pdfPath}"`;

    exec(cmd, (err) => {
      if (err) return reject(err);
      resolve(outPath);
    });
  });
}
