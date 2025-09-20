// controllers/pdfToExcel.js
import Busboy from "busboy";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { pdfToExcel } from "../utils/pdfToExcelUtil.js";

export function pdfToExcelController(req, res) {
  const busboy = Busboy({ headers: req.headers });
  let uploadedFilePath = "";

  busboy.on("file", (fieldname, file, info) => {
    uploadedFilePath = path.join("/tmp", `${uuidv4()}.pdf`);
    file.pipe(fs.createWriteStream(uploadedFilePath));
  });

  busboy.on("finish", async () => {
    try {
      const excelFile = await pdfToExcel(uploadedFilePath);
      res.download(excelFile, () => {
        try { fs.unlinkSync(uploadedFilePath); fs.unlinkSync(excelFile); } catch {}
      });
    } catch (err) {
      try { fs.unlinkSync(uploadedFilePath); } catch {}
      res.status(500).json({ error: err.message });
    }
  });

  req.pipe(busboy);
}
