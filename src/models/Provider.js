const mongoose = require("mongoose");

const providerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    service: { type: String, required: true, trim: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    distanceKm: { type: Number, required: true, min: 0 },
    availableNow: { type: Boolean, default: true },
    price: { type: Number, required: true, min: 0 },
    etaMinutes: { type: Number, required: true, min: 1 },
    location: { type: String, required: true, trim: true, index: true },
    city: { type: String, required: true, trim: true, index: true },
    description: { type: String, required: true, trim: true },
    experienceYears: { type: Number, default: 1 },
    jobsCompleted: { type: Number, default: 0 },
    workers: { type: [String], default: [] }
  },
  {
    timestamps: true
  }
);

providerSchema.index({ service: 1, availableNow: 1, rating: -1 });

module.exports = mongoose.model("Provider", providerSchema);
