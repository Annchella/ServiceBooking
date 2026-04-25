require("dotenv").config();
const express = require("express");
const fs = require("fs");
const morgan = require("morgan");
const path = require("path");
const cors = require("cors");

const connectDatabase = require("./src/config/database");
const authRoutes = require("./src/routes/auth.routes");
const providerRoutes = require("./src/routes/provider.routes");
const bookingRoutes = require("./src/routes/booking.routes");

const PORT = process.env.PORT || 3000;
const app = express();
const clientDistDir = path.join(__dirname, "dist");
const clientIndexPath = path.join(clientDistDir, "index.html");
const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map(value => value.trim())
  .filter(Boolean);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use(cors({ origin: allowedOrigins }));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "OhoMAN Service Platform",
    timestamp: new Date().toISOString()
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/providers", providerRoutes);
app.use("/api/bookings", bookingRoutes);

app.use("/api/*", (_req, res) => {
  res.status(404).json({ message: "API route not found." });
});

if (fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir));
}

app.get("*", (req, res) => {
  if (req.path.startsWith("/api")) {
    return res.status(404).json({ message: "API route not found." });
  }

  if (fs.existsSync(clientIndexPath)) {
    return res.sendFile(clientIndexPath);
  }

  return res.status(200).send(
    "Frontend build is not available. Start Vite with `npm run dev:web` or run `npm run build:web`."
  );
});

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || "Internal server error."
  });
});

async function start() {
  await connectDatabase(process.env.MONGODB_URI);
  app.listen(PORT, () => {
    console.log(`OhoMAN API running at http://localhost:${PORT}`);
  });
}

start().catch(error => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
