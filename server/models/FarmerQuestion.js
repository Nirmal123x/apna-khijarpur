const mongoose = require("mongoose");

const farmerQuestionSchema = new mongoose.Schema(
  {
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: "Farmer", default: null },
    name: { type: String, trim: true, default: "" },
    contactNumber: { type: String, trim: true, default: "" },
    cropName: { type: String, required: true, trim: true },
    problemDescription: { type: String, required: true },
    photoUrl: { type: String, default: "" },
    callbackRequested: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["New", "In review", "Answered", "Closed"],
      default: "New",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("FarmerQuestion", farmerQuestionSchema);
