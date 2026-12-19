require("dotenv").config({ path: require("node:path").join(__dirname, "..", ".env") });

const path = require("node:path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const mongoose = require("mongoose");
const authRoutes = require("./routes/auth");
const publicRoutes = require("./routes/public");
const adminRoutes = require("./routes/admin");
const schoolDashboardRoutes = require("./routes/schoolDashboard");
const aiRoutes = require("./routes/ai");
const { uploadDirectory } = require("./middleware/upload");
const { loadVillageContext } = require("./services/villageContext");

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      if (
        process.env.ALLOW_VERCEL_PREVIEWS === "true" &&
        /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error("This frontend origin is not allowed."));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan("tiny"));
app.use("/uploads", express.static(uploadDirectory));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", database: mongoose.connection.readyState === 1 });
});
app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api", publicRoutes);
app.use("/api/school-dashboard", schoolDashboardRoutes);
app.use("/api/admin", adminRoutes);

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: error.message });
  }
  if (error?.code === 11000) {
    return res.status(409).json({ error: "A record with this value already exists." });
  }
  if (error?.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      error: "The photograph is too large. Choose an image smaller than 10 MB.",
    });
  }
  if (error?.message?.includes("photograph")) {
    return res.status(400).json({ error: error.message });
  }
  return res.status(500).json({ error: "The server could not complete this request." });
});

async function start() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("MONGODB_URI is required.");
  }
  await mongoose.connect(mongoUri);
  await loadVillageContext();
  app.listen(PORT, () => {
    console.log(`Apna Khijarpur API running on http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  start().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

module.exports = { app, start };
