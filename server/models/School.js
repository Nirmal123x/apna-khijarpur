const mongoose = require("mongoose");

const schoolSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: "" },
    photoUrl: { type: String, default: "" },
    address: { type: String, trim: true, default: "" },
    mapUrl: { type: String, default: "" },
    phone: { type: String, trim: true, default: "" },
    whatsapp: { type: String, trim: true, default: "" },
    principalName: { type: String, trim: true, default: "" },
    principalPhone: { type: String, trim: true, default: "" },
    schoolType: {
      type: String,
      enum: ["Government", "Private", "Other", ""],
      default: "",
    },
    classesAvailable: { type: [Number], default: [] },
    openingTime: { type: String, default: "" },
    closingTime: { type: String, default: "" },
    admissionInfo: { type: String, default: "" },
    subjects: { type: [String], default: [] },
    facilities: { type: [String], default: [] },
    about: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("School", schoolSchema);
