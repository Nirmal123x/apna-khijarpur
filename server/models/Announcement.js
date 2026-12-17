const mongoose = require("mongoose");

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    category: {
      type: String,
      enum: ["Agriculture", "Weather", "Scheme", "Mandi", "General"],
      default: "Agriculture",
    },
    sourceUrl: { type: String, default: "" },
    publish: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Announcement", announcementSchema);
