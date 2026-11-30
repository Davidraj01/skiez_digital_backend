import path from "path";
import crypto from "crypto";
import multer from "multer";
import StoredImage from "../models/StoredImage.js";

const allowed = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);

function fileFilter(req, file, cb) {
  if (allowed.has(file.mimetype)) cb(null, true);
  else cb(new Error("Only JPG, PNG, WEBP, GIF, or AVIF images are allowed."));
}

// Images are kept in memory by multer, then persisted to MongoDB
// (see models/StoredImage.js) and served from /uploads/:folder/:filename.
export function createImageUpload(subfolder) {
  const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: { fileSize: 8 * 1024 * 1024 },
  });

  return {
    single: (field) => (req, res, next) => {
      upload.single(field)(req, res, async (err) => {
        if (err) return res.status(400).json({ ok: false, message: err.message });
        if (!req.file) return next();

        try {
          const ext = path.extname(req.file.originalname).toLowerCase();
          const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
          await StoredImage.create({
            folder: subfolder,
            filename,
            contentType: req.file.mimetype,
            data: req.file.buffer,
          });
          req.file.filename = filename;
          next();
        } catch (e) {
          console.error("Image save error:", e);
          res.status(500).json({ ok: false, message: "Unable to save image." });
        }
      });
    },
  };
}

export function publicPathFor(subfolder, filename) {
  return `/uploads/${subfolder}/${filename}`;
}
