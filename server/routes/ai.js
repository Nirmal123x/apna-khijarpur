const express = require("express");
const mongoose = require("mongoose");
const SiteSettings = require("../models/SiteSettings");
const { upload } = require("../middleware/upload");
const {
  MAX_MESSAGE_LENGTH,
  getGeminiModel,
  isGeminiConfigured,
  generateGeminiReply,
} = require("../services/gemini");
const { loadVillageContext } = require("../services/villageContext");

const router = express.Router();

function createRateLimiter({ windowMs = 60_000, max = 20 } = {}) {
  const hits = new Map();

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || req.headers["x-forwarded-for"] || "anonymous";
    const timestamps = (hits.get(key) || []).filter((ts) => now - ts < windowMs);

    if (timestamps.length >= max) {
      return res.status(429).json({
        error: "Too many AI requests. Please wait a minute and try again.",
        code: "RATE_LIMITED",
      });
    }

    timestamps.push(now);
    hits.set(key, timestamps);

    // Occasional cleanup to avoid unbounded growth in long-running processes
    if (hits.size > 500) {
      for (const [entryKey, list] of hits.entries()) {
        const active = list.filter((ts) => now - ts < windowMs);
        if (active.length === 0) hits.delete(entryKey);
        else hits.set(entryKey, active);
      }
    }

    return next();
  };
}

const aiRateLimiter = createRateLimiter({ windowMs: 60_000, max: 20 });

async function isAiEnabled() {
  if (mongoose.connection.readyState !== 1) return true;
  const settings = await SiteSettings.findOne().select("enableGeminiAssistant").lean();
  return settings ? settings.enableGeminiAssistant !== false : true;
}

router.get("/status", async (_req, res, next) => {
  try {
    const enabled = await isAiEnabled();
    return res.json({
      configured: isGeminiConfigured(),
      enabled,
      model: getGeminiModel(),
      maxMessageLength: MAX_MESSAGE_LENGTH,
      supportedLanguages: ["en", "hi"],
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/chat", aiRateLimiter, upload.single("photo"), async (req, res, next) => {
  try {
    const enabled = await isAiEnabled();
    if (!enabled) {
      return res.status(403).json({
        error: "The Gemini village assistant is currently disabled by the administrator.",
        code: "AI_DISABLED",
      });
    }

    const language = String(req.body?.language || "en").toLowerCase() === "hi" ? "hi" : "en";
    const message = String(req.body?.message || "").trim();
    const history = req.body?.history || [];
    const image = req.file
      ? { mimetype: req.file.mimetype, buffer: req.file.buffer }
      : null;

    const villageContext = await loadVillageContext();
    const result = await generateGeminiReply({
      message,
      history,
      image,
      language,
      villageContext,
    });

    const disclaimer =
      language === "hi"
        ? "एआई सुझाव केवल जानकारी के लिए हैं। फसल दवा या रासायनिक छिड़काव से पहले कृषि अधिकारी या KVK विशेषज्ञ से सलाह लें।"
        : "AI responses are informational only. Consult a qualified agriculture officer or KVK expert before applying chemicals or relying on crop photo observations.";

    return res.json({
      ...result,
      hasImage: Boolean(image),
      disclaimer,
    });
  } catch (error) {
    if (error?.statusCode) {
      return res.status(error.statusCode).json({
        error: error.message,
        ...(error.code ? { code: error.code } : {}),
      });
    }
    return next(error);
  }
});

router.createRateLimiter = createRateLimiter;
module.exports = router;
