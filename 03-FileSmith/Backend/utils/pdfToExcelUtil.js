import { exec } from "child_process";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";

/**
 * Convert PDF tables into Excel using Tabula
 * @param {string} pdfPath
 * @returns {Promise<string>} Excel file path
 */
export function pdfToExcel(pdfPath) {
  return new Promise((resolve, reject) => {
    const csvPath = path.join("/tmp", `${uuidv4()}.csv`);
    const cmd = `java -jar /usr/local/bin/tabula.jar -n -o "${csvPath}" -f CSV "${pdfPath}"`;

    exec(cmd, (err) => {
      if (err) {
        // Try alternative approach with pdftotext for simple tables
        console.warn("Tabula failed, trying alternative approach:", err.message);
        return convertWithAlternativeApproach(pdfPath)
          .then(resolve)
          .catch(reject);
      }

      // Convert CSV to XLSX for better compatibility
      const xlsxPath = csvPath.replace('.csv', '.xlsx');
      const convertCmd = `libreoffice --headless --convert-to xlsx:"Calc MS Excel 2007 XML" --outdir "/tmp" "${csvPath}"`;
      
      exec(convertCmd, (conversionErr) => {
        // Clean up CSV file regardless of conversion result
        try {
          fs.unlinkSync(csvPath);
        } catch (e) {
          console.warn("Could not delete CSV file:", e.message);
        }
        
        if (conversionErr) {
          // If conversion fails, try to return CSV instead
          if (fs.existsSync(csvPath)) {
            resolve(csvPath);
          } else {
            reject(conversionErr);
          }
        } else {
          resolve(xlsxPath);
        }
      });
    });
  });
}

// Alternative approach for simple tables
function convertWithAlternativeApproach(pdfPath) {
  return new Promise((resolve, reject) => {
    const txtPath = path.join("/tmp", `${uuidv4()}.txt`);
    const cmd = `pdftotext "${pdfPath}" "${txtPath}"`;
    
    exec(cmd, (err) => {
      if (err) return reject(err);
      
      // Read the text and create a simple CSV
      try {
        const text = fs.readFileSync(txtPath, 'utf8');
        const lines = text.split('\n').filter(line => line.trim().length > 0);
        
        // Simple heuristic: if we have lines with multiple space-separated "columns"
        // we'll convert them to CSV
        const csvPath = path.join("/tmp", `${uuidv4()}.csv`);
        const csvContent = lines.map(line => {
          // Split on multiple spaces and convert to CSV format
          const columns = line.split(/\s{2,}/).map(col => `"${col.replace(/"/g, '""')}"`);
          return columns.join(',');
        }).join('\n');
        
        fs.writeFileSync(csvPath, csvContent, 'utf8');
        
        // Clean up text file
        try {
          fs.unlinkSync(txtPath);
        } catch (e) {}
        
        resolve(csvPath);
      } catch (error) {
        // Clean up text file
        try {
          fs.unlinkSync(txtPath);
        } catch (e) {}
        
        reject(error);
      }
    });
  });
}