const mongoose = require("mongoose");

const schoolNoticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["General", "Holiday", "Exam", "Admission", "Other"],
      default: "General",
    },
    message: { type: String, required: true },
    date: { type: Date, default: Date.now },
    publish: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SchoolNotice", schoolNoticeSchema);
