import Tesseract from "tesseract.js";
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import ExcelJS from "exceljs";

/**
 * Convert image (scanned table) to Excel
 * @param {string} imgPath
 * @returns {Promise<string>} Excel path
 */
export async function imageToExcel(imgPath) {
  try {
    const { data: { text, lines } } = await Tesseract.recognize(imgPath, "eng", {
      logger: m => console.log(m) // Optional: remove in production
    });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("OCR Result");
    
    // Try to detect table structure
    if (lines && lines.length > 0) {
      // If we have line data, try to parse as table
      for (const line of lines) {
        const row = [];
        if (line.words && line.words.length > 0) {
          for (const word of line.words) {
            row.push(word.text);
          }
          sheet.addRow(row);
        } else {
          sheet.addRow([line.text]);
        }
      }
    } else {
      // Fallback: put all text in first cell
      sheet.addRow([text]);
    }

    const excelPath = path.join("/tmp", `${uuidv4()}.xlsx`);
    await workbook.xlsx.writeFile(excelPath);

    return excelPath;
  } catch (error) {
    console.error("OCR Error:", error);
    throw new Error(`OCR processing failed: ${error.message}`);
  }
}