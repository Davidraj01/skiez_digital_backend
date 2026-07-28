import fs from "fs";
import path from "path";
import crypto from "crypto";
import multer from "multer";

const UPLOAD_ROOT = path.resolve("uploads");

const allowed = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);

function fileFilter(req, file, cb) {
  if (allowed.has(file.mimetype)) cb(null, true);
  else cb(new Error("Only JPG, PNG, WEBP, GIF, or AVIF images are allowed."));
}

export function createImageUpload(subfolder) {
  const dir = path.join(UPLOAD_ROOT, subfolder);
  fs.mkdirSync(dir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, dir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`);
    },
  });

  const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 8 * 1024 * 1024 },
  });

  return {
    single: (field) => (req, res, next) => {
      upload.single(field)(req, res, (err) => {
        if (err) return res.status(400).json({ ok: false, message: err.message });
        next();
      });
    },
  };
}

export function publicPathFor(subfolder, filename) {
  return `/uploads/${subfolder}/${filename}`;
}
