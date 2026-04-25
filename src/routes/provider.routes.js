const express = require("express");
const Provider = require("../models/Provider");

const router = express.Router();

router.get("/services", async (_req, res, next) => {
  try {
    const services = await Provider.distinct("service");
    services.sort((a, b) => a.localeCompare(b));
    res.json({ services });
  } catch (error) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const location = String(req.query.location || "").trim();
    const service = String(req.query.service || "").trim();
    const availableNow = String(req.query.availableNow || "false") === "true";
    const sortBy = String(req.query.sortBy || "distance");
    const page = Math.max(parseInt(req.query.page || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || "12", 10), 1), 30);

    const query = {};
    if (service) query.service = service;
    if (availableNow) query.availableNow = true;
    if (location) {
      query.$or = [
        { location: { $regex: location, $options: "i" } },
        { city: { $regex: location, $options: "i" } },
        { name: { $regex: location, $options: "i" } }
      ];
    }

    const sortMap = {
      distance: { distanceKm: 1, rating: -1 },
      rating: { rating: -1, distanceKm: 1 },
      price: { price: 1, rating: -1 }
    };

    const sort = sortMap[sortBy] || sortMap.distance;
    const skip = (page - 1) * limit;

    const [providers, total] = await Promise.all([
      Provider.find(query).sort(sort).skip(skip).limit(limit).lean(),
      Provider.countDocuments(query)
    ]);

    res.json({
      providers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const provider = await Provider.findById(req.params.id).lean();
    if (!provider) {
      return res.status(404).json({ message: "Provider not found." });
    }
    return res.json({ provider });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
