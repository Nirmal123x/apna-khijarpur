const mongoose = require("mongoose");

const cropSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    hindiName: { type: String, trim: true, default: "" },
    cropCalendar: { type: String, default: "" },
    sowingSeason: { type: String, default: "" },
    irrigationGuidance: { type: String, default: "" },
    fertilizerInformation: { type: String, default: "" },
    soilHealth: { type: String, default: "" },
    governmentSchemes: { type: String, default: "" },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

cropSchema.index({ name: 1 }, { unique: true });

module.exports = mongoose.model("Crop", cropSchema);
