const mongoose = require("mongoose");

const cropProblemSchema = new mongoose.Schema(
  {
    cropName: { type: String, required: true, trim: true },
    problemName: { type: String, required: true, trim: true },
    problemNameHindi: { type: String, trim: true, default: "" },
    possibleDiseaseOrPest: { type: String, default: "" },
    symptoms: { type: String, default: "" },
    prevention: { type: String, default: "" },
    treatmentInformation: { type: String, default: "" },
    activeIngredient: { type: String, default: "" },
    approvedPesticideInformation: { type: String, default: "" },
    safetyPrecautions: { type: String, default: "" },
    applicationInstructions: { type: String, default: "" },
    waitingPeriod: { type: String, default: "" },
    expertConsultation: { type: String, default: "" },
    verifiedSourceUrls: { type: [String], default: [] },
    verified: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CropProblem", cropProblemSchema);
