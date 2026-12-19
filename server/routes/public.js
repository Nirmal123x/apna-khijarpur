const express = require("express");
const mongoose = require("mongoose");
const School = require("../models/School");
const Teacher = require("../models/Teacher");
const SchoolNotice = require("../models/SchoolNotice");
const Crop = require("../models/Crop");
const CropProblem = require("../models/CropProblem");
const FarmerQuestion = require("../models/FarmerQuestion");
const ExpertResponse = require("../models/ExpertResponse");
const AgricultureShop = require("../models/AgricultureShop");
const VillageShop = require("../models/VillageShop");
const Announcement = require("../models/Announcement");
const VillagePhoto = require("../models/VillagePhoto");
const SiteSettings = require("../models/SiteSettings");
const Media = require("../models/Media");
const { requireRole } = require("../middleware/auth");
const { upload, saveUploadedMedia } = require("../middleware/upload");

const router = express.Router();

router.get("/media/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Media not found." });
    }
    const media = await Media.findById(req.params.id).lean();
    if (!media) {
      return res.status(404).json({ error: "Media not found." });
    }
    res.set("Content-Type", media.contentType);
    res.set("Cache-Control", "public, max-age=31536000, immutable");
    return res.send(media.data.buffer ? Buffer.from(media.data.buffer) : media.data);
  } catch (error) {
    return next(error);
  }
});

router.get("/site-settings", async (_req, res, next) => {
  try {
    const existing = await SiteSettings.findOne().lean();
    const settings = existing
      ? {
          ...existing,
          themeTemplate: ["classic", "luxury", "royal", "nature"].includes(existing.themeTemplate)
            ? existing.themeTemplate
            : "classic",
        }
      : new SiteSettings().toObject();
    return res.json({ settings });
  } catch (error) {
    return next(error);
  }
});

router.get("/village-photos", async (req, res, next) => {
  try {
    const filter = { approved: true };
    if (req.query.category && req.query.category !== "All") {
      filter.category = String(req.query.category);
    }
    const photos = await VillagePhoto.find(filter).sort({ createdAt: -1 });
    return res.json({ photos });
  } catch (error) {
    return next(error);
  }
});

router.post("/village-photos", upload.single("photo"), async (req, res, next) => {
  try {
    const settings = await SiteSettings.findOne().lean();
    if (settings && settings.allowVillagerPhotoUploads === false) {
      return res.status(403).json({
        error: "Village photo uploads are currently paused by the administrator.",
      });
    }
    const title = String(req.body?.title || "").trim();
    if (!title) {
      return res.status(400).json({ error: "Photo title is required." });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Please select a photograph to upload." });
    }

    const photoUrl = await saveUploadedMedia(req.file);
    const approved = settings ? settings.autoApproveVillagePhotos !== false : true;
    const photo = await VillagePhoto.create({
      title,
      caption: String(req.body?.caption || "").trim(),
      category: String(req.body?.category || "Village Life").trim() || "Village Life",
      uploadedBy: String(req.body?.uploadedBy || "Khijarpur Villager").trim() || "Khijarpur Villager",
      photoUrl,
      approved,
    });

    return res.status(201).json({ photo, requiresApproval: !approved });
  } catch (error) {
    return next(error);
  }
});

router.get("/school", async (_req, res, next) => {
  try {
    return res.json({ school: (await School.findOne()) || null });
  } catch (error) {
    return next(error);
  }
});

router.get("/teachers", async (_req, res, next) => {
  try {
    const teachers = await Teacher.find().sort({ name: 1 }).lean();
    return res.json({
      teachers: teachers.map(({ contactNumber, permissionToDisplayPhone, ...teacher }) => ({
        ...teacher,
        contactNumber: permissionToDisplayPhone ? contactNumber : "",
      })),
    });
  } catch (error) {
    return next(error);
  }
});

router.get("/school-notices", async (_req, res, next) => {
  try {
    const notices = await SchoolNotice.find({ publish: true }).sort({ date: -1 });
    return res.json({ notices });
  } catch (error) {
    return next(error);
  }
});

router.get("/crops", async (_req, res, next) => {
  try {
    const crops = await Crop.find({ published: true }).sort({ name: 1 });
    return res.json({ crops });
  } catch (error) {
    return next(error);
  }
});

router.get("/crop-problems", async (req, res, next) => {
  try {
    const filter = { published: true, verified: true };
    if (req.query.crop) filter.cropName = req.query.crop;
    const problems = await CropProblem.find(filter).sort({ cropName: 1, problemName: 1 });
    return res.json({ problems });
  } catch (error) {
    return next(error);
  }
});

router.get("/agriculture-shops", async (_req, res, next) => {
  try {
    const shops = await AgricultureShop.find({ verified: true }).sort({ name: 1 });
    return res.json({ shops });
  } catch (error) {
    return next(error);
  }
});

router.get("/village-shops", async (_req, res, next) => {
  try {
    const shops = await VillageShop.find({ verified: true }).sort({ shopType: 1, name: 1 });
    return res.json({ shops });
  } catch (error) {
    return next(error);
  }
});

router.get("/announcements", async (_req, res, next) => {
  try {
    const announcements = await Announcement.find({ publish: true }).sort({ createdAt: -1 });
    return res.json({ announcements });
  } catch (error) {
    return next(error);
  }
});

async function createFarmerQuestion(req, res, next, farmerId = null) {
  try {
    const settings = await SiteSettings.findOne().lean();
    if (settings && settings.enableFarmerQuestions === false) {
      return res.status(403).json({
        error: "Farmer question submissions are currently disabled by the administrator.",
      });
    }

    const cropName = String(req.body?.cropName || "").trim();
    const problemDescription = String(req.body?.problemDescription || "").trim();
    if (!cropName || !problemDescription) {
      return res.status(400).json({ error: "Crop and problem description are required." });
    }
    const photoUrl = await saveUploadedMedia(req.file);
    const question = await FarmerQuestion.create({
      farmer: farmerId,
      name: String(req.body?.name || "").trim(),
      contactNumber: String(req.body?.contactNumber || "").trim(),
      cropName,
      problemDescription,
      callbackRequested: req.body?.callbackRequested === "true",
      photoUrl,
    });
    return res.status(201).json({
      question: {
        id: question.id,
        cropName: question.cropName,
        status: question.status,
      },
    });
  } catch (error) {
    return next(error);
  }
}

router.post("/farmer-questions", upload.single("photo"), (req, res, next) =>
  createFarmerQuestion(req, res, next)
);

router.post(
  "/farmer-questions/mine",
  requireRole("farmer"),
  upload.single("photo"),
  (req, res, next) => createFarmerQuestion(req, res, next, req.user.farmerId)
);

router.get("/farmer-questions/mine", requireRole("farmer"), async (req, res, next) => {
  try {
    const questions = await FarmerQuestion.find({ farmer: req.user.farmerId })
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ questions });
  } catch (error) {
    return next(error);
  }
});

router.get("/expert-responses/question/:id", async (req, res, next) => {
  try {
    const responses = await ExpertResponse.find({
      question: req.params.id,
      published: true,
    }).sort({ createdAt: -1 });
    return res.json({ responses });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
