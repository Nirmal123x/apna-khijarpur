const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Farmer = require("../models/Farmer");
const { requireRole } = require("../middleware/auth");

const router = express.Router();

function createToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
}

router.post("/admin/login", (req, res) => {
  const password = String(req.body?.password || "");
  if (!process.env.ADMIN_PASSWORD || !process.env.JWT_SECRET) {
    return res.status(503).json({ error: "Admin authentication is not configured." });
  }
  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Incorrect admin password." });
  }
  return res.json({
    token: createToken({ role: "admin", subject: "admin" }),
    role: "admin",
  });
});

router.post("/farmer/register", async (req, res, next) => {
  try {
    const name = String(req.body?.name || "").trim();
    const phone = String(req.body?.phone || "").replace(/\s+/g, "");
    const password = String(req.body?.password || "");
    if (!name || !phone || password.length < 8) {
      return res.status(400).json({
        error: "Name, phone number, and a password of at least 8 characters are required.",
      });
    }
    if (!/^[0-9+]{8,15}$/.test(phone)) {
      return res.status(400).json({ error: "Enter a valid phone number." });
    }
    if (await Farmer.exists({ phone })) {
      return res.status(409).json({ error: "This phone number is already registered." });
    }
    const farmer = await Farmer.create({
      name,
      phone,
      passwordHash: await bcrypt.hash(password, 12),
    });
    return res.status(201).json({
      token: createToken({ role: "farmer", farmerId: farmer.id }),
      farmer: { id: farmer.id, name: farmer.name },
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/farmer/login", async (req, res, next) => {
  try {
    const phone = String(req.body?.phone || "").replace(/\s+/g, "");
    const password = String(req.body?.password || "");
    const farmer = await Farmer.findOne({ phone });
    if (!farmer || !(await bcrypt.compare(password, farmer.passwordHash))) {
      return res.status(401).json({ error: "Incorrect phone number or password." });
    }
    return res.json({
      token: createToken({ role: "farmer", farmerId: farmer.id }),
      farmer: { id: farmer.id, name: farmer.name },
    });
  } catch (error) {
    return next(error);
  }
});

router.get("/farmer/me", requireRole("farmer"), async (req, res, next) => {
  try {
    const farmer = await Farmer.findById(req.user.farmerId).select("name phone");
    if (!farmer) {
      return res.status(404).json({ error: "Farmer account not found." });
    }
    return res.json({ farmer });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
