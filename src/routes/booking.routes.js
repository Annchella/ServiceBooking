const express = require("express");
const Booking = require("../models/Booking");
const Provider = require("../models/Provider");
const User = require("../models/User");
const requireAuth = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const status = String(req.query.status || "").trim();
    const query = { user: req.user.userId };
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate("provider", "rating distanceKm etaMinutes location")
      .sort({ createdAt: -1 })
      .lean();

    res.json({ bookings });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user.userId
    })
      .populate("provider", "name service rating distanceKm etaMinutes location")
      .lean();

    if (!booking) return res.status(404).json({ message: "Booking not found." });
    return res.json({ booking });
  } catch (error) {
    return next(error);
  }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const providerId = String(req.body.providerId || "").trim();
    const address = String(req.body.address || "").trim();
    const scheduleDate = String(req.body.scheduleDate || "").trim();
    const scheduleSlot = String(req.body.scheduleSlot || "").trim();
    const notes = String(req.body.notes || "").trim();
    const workerName = String(req.body.workerName || "").trim();

    if (!providerId || !address || !scheduleDate || !scheduleSlot) {
      return res.status(400).json({
        message: "Provider, address, date, and time slot are required."
      });
    }

    const [provider, user] = await Promise.all([
      Provider.findById(providerId),
      User.findById(req.user.userId)
    ]);

    if (!provider) return res.status(404).json({ message: "Provider not found." });
    if (!user) return res.status(404).json({ message: "User not found." });

    const booking = await Booking.create({
      user: user._id,
      provider: provider._id,
      providerName: provider.name,
      workerName: workerName || "",
      service: provider.service,
      customerName: user.name,
      address,
      scheduleDate,
      scheduleSlot,
      notes,
      totalPrice: provider.price,
      status: "Confirmed"
    });

    return res.status(201).json({ booking });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
