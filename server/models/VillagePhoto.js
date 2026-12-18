const mongoose = require("mongoose");

const villagePhotoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    caption: { type: String, trim: true, default: "", maxlength: 400 },
    category: {
      type: String,
      enum: [
        "Village Life",
        "Farming & Crops",
        "Temple",
        "Chavali River",
        "School",
        "Festival",
        "Other",
      ],
      default: "Village Life",
    },
    uploadedBy: { type: String, trim: true, default: "Khijarpur Villager", maxlength: 80 },
    photoUrl: { type: String, required: true },
    approved: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("VillagePhoto", villagePhotoSchema);
