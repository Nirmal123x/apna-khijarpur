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
const { requireRole } = require("../middleware/auth");
const { upload } = require("../middleware/upload");

const router = express.Router();
router.use(requireRole("admin"));

function validId(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({ error: "Invalid record ID." });
    return false;
  }
  return true;
}

router.post("/upload", upload.single("photo"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "A photograph is required." });
  return res.json({ url: `/uploads/${req.file.filename}` });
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

    router.delete("/school", async (_req, res, next) => {
      try {
        await School.findOneAndDelete();
        return res.json({ success: true });
      } catch (error) {
        return next(error);
      }
    });
    return res.json({ school });
  } catch (error) {
    return next(error);
  }
});

function crudRoutes(model, path) {
  router.get(path, async (_req, res, next) => {
    try {
      return res.json({ items: await model.find().sort({ createdAt: -1 }) });
    } catch (error) {
      return next(error);
    }
  });
  router.post(path, async (req, res, next) => {
    try {
      return res.status(201).json({ item: await model.create(req.body) });
    } catch (error) {
      return next(error);
    }
  });
  router.put(`${path}/:id`, async (req, res, next) => {
    if (!validId(req, res)) return;
    try {
      const item = await model.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!item) return res.status(404).json({ error: "Record not found." });
      return res.json({ item });
    } catch (error) {
      return next(error);
    }
  });
  router.delete(`${path}/:id`, async (req, res, next) => {
    if (!validId(req, res)) return;
    try {
      const item = await model.findByIdAndDelete(req.params.id);
      if (!item) return res.status(404).json({ error: "Record not found." });
      return res.json({ success: true });
    } catch (error) {
      return next(error);
    }
  });
}

crudRoutes(Teacher, "/teachers");
crudRoutes(SchoolNotice, "/school-notices");
crudRoutes(Crop, "/crops");
crudRoutes(CropProblem, "/crop-problems");
crudRoutes(AgricultureShop, "/agriculture-shops");
crudRoutes(VillageShop, "/village-shops");
crudRoutes(Announcement, "/announcements");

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
    const [teachers, questions, crops, shops, villageShops, notices] = await Promise.all([
      Teacher.countDocuments(),
      FarmerQuestion.countDocuments(),
      Crop.countDocuments(),
      AgricultureShop.countDocuments(),
      VillageShop.countDocuments(),
      SchoolNotice.countDocuments(),
    ]);
    return res.json({ stats: { teachers, questions, crops, shops, villageShops, notices } });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
