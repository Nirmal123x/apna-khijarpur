const fs = require("node:fs");
const path = require("node:path");
const multer = require("multer");
const Media = require("../models/Media");

const uploadDirectory =
  process.env.UPLOAD_DIR ||
  path.join(__dirname, "..", "uploads");

fs.mkdirSync(uploadDirectory, { recursive: true });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return callback(new Error("Only JPG, PNG, and WEBP photographs are allowed."));
    }
    return callback(null, true);
  },
});

async function saveUploadedMedia(file) {
  if (!file) return "";
  const safeBase = path
    .basename(file.originalname || "photo", path.extname(file.originalname || ".jpg"))
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .slice(0, 60);
  const ext = path.extname(file.originalname || ".jpg").toLowerCase() || ".jpg";
  const media = await Media.create({
    filename: `${Date.now()}-${safeBase}${ext}`,
    contentType: file.mimetype,
    size: file.size,
    data: file.buffer,
  });
  return `/api/media/${media.id}`;
}

module.exports = { upload, uploadDirectory, saveUploadedMedia };
