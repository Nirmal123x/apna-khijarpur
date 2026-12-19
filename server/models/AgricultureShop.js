const mongoose = require("mongoose");

const agricultureShopSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    shopType: {
      type: String,
      enum: ["Fertilizer", "Pesticide", "Seed", "All", "Other"],
      default: "All",
    },
    address: { type: String, required: true },
    phone: { type: String, trim: true, default: "" },
    openingHours: { type: String, default: "" },
    openStatus: {
      type: String,
      enum: ["auto", "open", "closed"],
      default: "auto",
    },
    statusNote: { type: String, trim: true, default: "" },
    mapUrl: { type: String, default: "" },
    distanceFromKhijarpur: { type: String, default: "" },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AgricultureShop", agricultureShopSchema);
