// controllers/excelToPdf.js
import Busboy from "busboy";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { excelToPdf } from "../utils/excelToPdfUtil.js";

export function excelToPdfController(req, res) {
  const busboy = Busboy({ headers: req.headers });
  let uploadedFilePath = "";

  busboy.on("file", (fieldname, file, info) => {
    uploadedFilePath = path.join("/tmp", `${uuidv4()}.xlsx`);
    file.pipe(fs.createWriteStream(uploadedFilePath));
  });

  busboy.on("finish", async () => {
    try {
      const pdfFile = await excelToPdf(uploadedFilePath);
      res.download(pdfFile, () => {
        try { fs.unlinkSync(uploadedFilePath); fs.unlinkSync(pdfFile); } catch {}
      });
    } catch (err) {
      try { fs.unlinkSync(uploadedFilePath); } catch {}
      res.status(500).json({ error: err.message });
    }
  });

  req.pipe(busboy);
}
