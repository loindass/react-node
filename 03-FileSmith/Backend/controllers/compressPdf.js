// controllers/compressPdf.js
import Busboy from "busboy";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { compressPdf } from "../utils/compressPdfUtil.js";

export function compressPdfController(req, res) {
  const busboy = Busboy({ headers: req.headers });
  let uploadedFilePath = "";
  let compressionLevel = "medium";

  busboy.on("field", (fieldname, val) => {
    if (fieldname === "level") compressionLevel = val;
  });

  busboy.on("file", (fieldname, file, info) => {
    uploadedFilePath = path.join("/tmp", `${uuidv4()}.pdf`);
    file.pipe(fs.createWriteStream(uploadedFilePath));
  });

  busboy.on("finish", async () => {
    try {
      const compressedFile = await compressPdf(uploadedFilePath, compressionLevel);
      res.download(compressedFile, () => {
        try { fs.unlinkSync(uploadedFilePath); fs.unlinkSync(compressedFile); } catch {}
      });
    } catch (err) {
      try { fs.unlinkSync(uploadedFilePath); } catch {}
      res.status(500).json({ error: err.message });
    }
  });

  req.pipe(busboy);
}
