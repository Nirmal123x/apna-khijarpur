const mongoose = require("mongoose");

const teacherSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    photoUrl: { type: String, default: "" },
    subject: { type: String, required: true, trim: true },
    classesTaught: { type: [String], default: [] },
    contactNumber: { type: String, trim: true, default: "" },
    permissionToDisplayPhone: { type: Boolean, default: false },
    experience: { type: String, trim: true, default: "" },
    availability: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Teacher", teacherSchema);
