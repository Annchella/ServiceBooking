const express = require("express");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const requireAuth = require("../middleware/auth");
const signAuthToken = require("../utils/auth-token");

const router = express.Router();

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function mapUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    location: user.location || ""
  };
}

router.post("/signup", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");
    const phone = String(req.body.phone || "").trim();
    const location = String(req.body.location || "").trim();

    if (!name || !email || password.length < 6) {
      return res.status(400).json({
        message: "Name, email, and password (minimum 6 characters) are required."
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash, phone, location });
    const token = signAuthToken(user);

    return res.status(201).json({
      token,
      user: mapUser(user)
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const matched = await bcrypt.compare(password, user.passwordHash);
    if (!matched) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = signAuthToken(user);
    return res.json({
      token,
      user: mapUser(user)
    });
  } catch (error) {
    return next(error);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: "User not found." });
    return res.json({ user: mapUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.put("/profile", requireAuth, async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const phone = String(req.body.phone || "").trim();
    const location = String(req.body.location || "").trim();

    if (!name) {
      return res.status(400).json({ message: "Name is required." });
    }

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { name, phone, location },
      { new: true }
    );

    if (!user) return res.status(404).json({ message: "User not found." });
    return res.json({ user: mapUser(user) });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
