// controllers/pdfToImage.js
import Busboy from "busboy";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import archiver from "archiver";
import { pdfToImage } from "../utils/pdfToImageUtil.js";

export function pdfToImageController(req, res) {
  const busboy = Busboy({ headers: req.headers });
  let uploadedFilePath = "";

  busboy.on("file", (fieldname, file, info) => {
    const ext = path.extname(info.filename) || ".pdf";
    uploadedFilePath = path.join("/tmp", `${uuidv4()}${ext}`);
    file.pipe(fs.createWriteStream(uploadedFilePath));
  });

  busboy.on("finish", async () => {
    try {
      const images = await pdfToImage(uploadedFilePath);

      const cleanup = (files = []) => {
        (Array.isArray(files) ? files : [files]).forEach((f) => {
          try { fs.unlinkSync(f); } catch {}
        });
      };

      if (images.length === 1) {
        res.download(images[0], () => cleanup([uploadedFilePath, ...images]));
      } else {
        const zipPath = path.join("/tmp", `${uuidv4()}.zip`);
        const output = fs.createWriteStream(zipPath);
        const archive = archiver("zip", { zlib: { level: 9 } });

        output.on("close", () => {
          res.download(zipPath, () => cleanup([uploadedFilePath, ...images, zipPath]));
        });

        archive.on("error", (err) => {
          cleanup([uploadedFilePath, ...images]);
          res.status(500).json({ error: err.message });
        });

        archive.pipe(output);
        images.forEach((img) => archive.file(img, { name: path.basename(img) }));
        archive.finalize();
      }
    } catch (err) {
      try { fs.unlinkSync(uploadedFilePath); } catch {}
      res.status(500).json({ error: err.message });
    }
  });

  req.pipe(busboy);
}
