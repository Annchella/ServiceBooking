const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: "Provider", required: true, index: true },
    providerName: { type: String, required: true, trim: true },
    workerName: { type: String, trim: true, default: "" },
    service: { type: String, required: true, trim: true },
    customerName: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    scheduleDate: { type: String, required: true, trim: true },
    scheduleSlot: { type: String, required: true, trim: true },
    notes: { type: String, trim: true, default: "" },
    totalPrice: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["Confirmed", "In Progress", "Completed", "Cancelled"],
      default: "Confirmed"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Booking", bookingSchema);
