const express = require("express");
const School = require("../models/School");
const Teacher = require("../models/Teacher");
const SchoolNotice = require("../models/SchoolNotice");
const SiteSettings = require("../models/SiteSettings");
const { requireRole } = require("../middleware/auth");
const { upload, saveUploadedMedia } = require("../middleware/upload");
const { registerCrudRoutes } = require("../utils/crudRoutes");

const router = express.Router();
router.use(requireRole("school", "admin"));

router.use(async (req, res, next) => {
  try {
    if (req.user?.role === "school") {
      const settings = await SiteSettings.findOne().lean();
      if (settings && settings.enableSchoolDashboard === false) {
        return res.status(403).json({
          error: "School dashboard editing is currently disabled by the administrator.",
        });
      }
    }
    return next();
  } catch (error) {
    return next(error);
  }
});

router.post("/upload", upload.single("photo"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: "A photograph is required." });
    const url = await saveUploadedMedia(req.file);
    return res.json({ url });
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

registerCrudRoutes(router, Teacher, "/teachers");
registerCrudRoutes(router, SchoolNotice, "/school-notices");

module.exports = router;
