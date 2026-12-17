const mongoose = require("mongoose");

const expertResponseSchema = new mongoose.Schema(
  {
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FarmerQuestion",
      required: true,
    },
    expertName: { type: String, trim: true, default: "" },
    answer: { type: String, required: true },
    sourceUrls: { type: [String], default: [] },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ExpertResponse", expertResponseSchema);
