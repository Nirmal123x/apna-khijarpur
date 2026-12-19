const mongoose = require("mongoose");

const villageShopSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    shopType: {
      type: String,
      enum: ["Kirana", "General", "Medical", "Hardware", "Clothing", "Other"],
      default: "Kirana",
    },
    address: { type: String, required: true },
    phone: { type: String, trim: true, default: "" },
    openingTime: { type: String, default: "" },
    closingTime: { type: String, default: "" },
    openStatus: {
      type: String,
      enum: ["auto", "open", "closed"],
      default: "auto",
    },
    statusNote: { type: String, trim: true, default: "" },
    mapUrl: { type: String, default: "" },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("VillageShop", villageShopSchema);
