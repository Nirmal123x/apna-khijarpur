const express = require("express");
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
const Farmer = require("../models/Farmer");
const { requireRole } = require("../middleware/auth");
const { upload, saveUploadedMedia } = require("../middleware/upload");
const { validId, registerCrudRoutes } = require("../utils/crudRoutes");

const router = express.Router();
router.use(requireRole("admin"));

router.post("/upload", upload.single("photo"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: "A photograph is required." });
    const url = await saveUploadedMedia(req.file);
    return res.json({ url });
  } catch (error) {
    return next(error);
  }
});

router.get("/site-settings", async (_req, res, next) => {
  try {
    const existing = await SiteSettings.findOne().lean();
    return res.json({ settings: existing || new SiteSettings().toObject() });
  } catch (error) {
    return next(error);
  }
});

router.put("/site-settings", async (req, res, next) => {
  try {
    const settings = await SiteSettings.findOneAndUpdate({}, req.body, {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    });
    return res.json({ settings });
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

router.put("/school", async (req, res, next) => {
  try {
    const school = await School.findOneAndUpdate({}, req.body, {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    });
    return res.json({ school });
  } catch (error) {
    return next(error);
  }
});

router.delete("/school", async (_req, res, next) => {
  try {
    await School.findOneAndDelete();
    return res.json({ success: true });
  } catch (error) {
    return next(error);
  }
});

registerCrudRoutes(router, Teacher, "/teachers");
registerCrudRoutes(router, SchoolNotice, "/school-notices");
registerCrudRoutes(router, VillagePhoto, "/village-photos");
registerCrudRoutes(router, Crop, "/crops");
registerCrudRoutes(router, CropProblem, "/crop-problems");
registerCrudRoutes(router, AgricultureShop, "/agriculture-shops");
registerCrudRoutes(router, VillageShop, "/village-shops");
registerCrudRoutes(router, Announcement, "/announcements");

router.get("/farmers", async (_req, res, next) => {
  try {
    const farmers = await Farmer.find().select("name phone createdAt").sort({ createdAt: -1 });
    return res.json({ farmers });
  } catch (error) {
    return next(error);
  }
});

router.delete("/farmers/:id", async (req, res, next) => {
  if (!validId(req, res)) return;
  try {
    const farmer = await Farmer.findByIdAndDelete(req.params.id);
    if (!farmer) return res.status(404).json({ error: "Farmer account not found." });
    return res.json({ success: true });
  } catch (error) {
    return next(error);
  }
});

router.get("/farmer-questions", async (_req, res, next) => {
  try {
    const questions = await FarmerQuestion.find().sort({ createdAt: -1 });
    return res.json({ questions });
  } catch (error) {
    return next(error);
  }
});

router.patch("/farmer-questions/:id", async (req, res, next) => {
  if (!validId(req, res)) return;
  try {
    const question = await FarmerQuestion.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!question) return res.status(404).json({ error: "Question not found." });
    return res.json({ question });
  } catch (error) {
    return next(error);
  }
});

router.get("/expert-responses", async (_req, res, next) => {
  try {
    const responses = await ExpertResponse.find().sort({ createdAt: -1 });
    return res.json({ responses });
  } catch (error) {
    return next(error);
  }
});

router.post("/expert-responses", async (req, res, next) => {
  try {
    const response = await ExpertResponse.create(req.body);
    await FarmerQuestion.findByIdAndUpdate(req.body.question, { status: "Answered" });
    return res.status(201).json({ response });
  } catch (error) {
    return next(error);
  }
});

router.put("/expert-responses/:id", async (req, res, next) => {
  if (!validId(req, res)) return;
  try {
    const response = await ExpertResponse.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!response) return res.status(404).json({ error: "Response not found." });
    return res.json({ response });
  } catch (error) {
    return next(error);
  }
});

router.delete("/expert-responses/:id", async (req, res, next) => {
  if (!validId(req, res)) return;
  try {
    const response = await ExpertResponse.findByIdAndDelete(req.params.id);
    if (!response) return res.status(404).json({ error: "Response not found." });
    return res.json({ success: true });
  } catch (error) {
    return next(error);
  }
});

router.get("/stats", async (_req, res, next) => {
  try {
    const [teachers, questions, crops, shops, villageShops, notices, villagePhotos, farmers] =
      await Promise.all([
        Teacher.countDocuments(),
        FarmerQuestion.countDocuments(),
        Crop.countDocuments(),
        AgricultureShop.countDocuments(),
        VillageShop.countDocuments(),
        SchoolNotice.countDocuments(),
        VillagePhoto.countDocuments(),
        Farmer.countDocuments(),
      ]);
    return res.json({
      stats: { teachers, notices, villagePhotos, questions, crops, shops, villageShops, farmers },
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
