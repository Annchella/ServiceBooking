const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data", "db.json");
const PUBLIC_DIR = path.join(__dirname, "public");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg"
};

function readDb() {
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function writeDb(db) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
  });
}

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function createId(prefix) {
  return `${prefix}-${crypto.randomBytes(8).toString("hex")}`;
}

function publicUser(user) {
  const { password, ...safeUser } = user;
  return safeUser;
}

function getServices(providers) {
  return [...new Set(providers.map(provider => provider.service))].sort();
}

function getProviders(req, res) {
  const db = readDb();
  const url = new URL(req.url, `http://${req.headers.host}`);
  const service = normalize(url.searchParams.get("service"));
  const location = normalize(url.searchParams.get("location"));
  const availableNow = url.searchParams.get("availableNow") === "true";
  const sortBy = url.searchParams.get("sortBy") || "distance";

  let providers = db.providers.filter(provider => {
    const matchesService = !service || normalize(provider.service) === service;
    const matchesAvailability = !availableNow || provider.availableNow;
    const locationText = normalize(`${provider.location} ${provider.name} ${provider.description}`);
    const matchesLocation = !location || locationText.includes(location) || location.includes(normalize(provider.location));
    return matchesService && matchesAvailability && matchesLocation;
  });

  if (sortBy === "rating") {
    providers.sort((a, b) => b.rating - a.rating || a.distanceKm - b.distanceKm);
  } else {
    providers.sort((a, b) => a.distanceKm - b.distanceKm || b.rating - a.rating);
  }

  sendJson(res, 200, {
    providers,
    services: getServices(db.providers)
  });
}

async function signup(req, res) {
  const body = await parseBody(req);
  const name = String(body.name || "").trim();
  const email = normalize(body.email);
  const password = String(body.password || "");
  const location = String(body.location || "").trim();

  if (!name || !email || password.length < 6) {
    return sendJson(res, 400, { message: "Name, email, and a 6+ character password are required." });
  }

  const db = readDb();
  if (db.users.some(user => normalize(user.email) === email)) {
    return sendJson(res, 409, { message: "An account with this email already exists." });
  }

  const user = { id: createId("user"), name, email, password, location };
  db.users.push(user);
  writeDb(db);
  sendJson(res, 201, { user: publicUser(user) });
}

async function login(req, res) {
  const body = await parseBody(req);
  const email = normalize(body.email);
  const password = String(body.password || "");
  const db = readDb();
  const user = db.users.find(candidate => normalize(candidate.email) === email && candidate.password === password);

  if (!user) {
    return sendJson(res, 401, { message: "Invalid email or password." });
  }

  sendJson(res, 200, { user: publicUser(user) });
}

async function createBooking(req, res) {
  const body = await parseBody(req);
  const db = readDb();
  const provider = db.providers.find(item => item.id === body.providerId);
  const user = db.users.find(item => item.id === body.userId);

  if (!provider) return sendJson(res, 404, { message: "Provider not found." });
  if (!user) return sendJson(res, 404, { message: "User not found. Please log in first." });

  const booking = {
    id: createId("booking"),
    userId: user.id,
    providerId: provider.id,
    service: provider.service,
    providerName: provider.name,
    customerName: user.name,
    customerLocation: String(body.location || user.location || "").trim(),
    price: provider.price,
    status: "Confirmed",
    scheduledFor: "Today",
    createdAt: new Date().toISOString()
  };

  db.bookings.unshift(booking);
  writeDb(db);
  sendJson(res, 201, { booking });
}

function getBookings(req, res) {
  const db = readDb();
  const url = new URL(req.url, `http://${req.headers.host}`);
  const userId = url.searchParams.get("userId");
  const bookings = userId ? db.bookings.filter(booking => booking.userId === userId) : db.bookings;
  sendJson(res, 200, { bookings });
}

function serveStatic(req, res) {
  const requestedPath = req.url === "/" ? "/index.html" : new URL(req.url, `http://${req.headers.host}`).pathname;
  const safePath = path.normalize(requestedPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(PUBLIC_DIR, safePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(404);
      return res.end("Not found");
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === "GET" && url.pathname === "/api/providers") return getProviders(req, res);
    if (req.method === "GET" && url.pathname === "/api/bookings") return getBookings(req, res);
    if (req.method === "POST" && url.pathname === "/api/signup") return signup(req, res);
    if (req.method === "POST" && url.pathname === "/api/login") return login(req, res);
    if (req.method === "POST" && url.pathname === "/api/bookings") return createBooking(req, res);

    if (url.pathname.startsWith("/api/")) {
      return sendJson(res, 404, { message: "API route not found." });
    }

    serveStatic(req, res);
  } catch (error) {
    sendJson(res, 500, { message: error.message || "Something went wrong." });
  }
});

server.listen(PORT, () => {
  console.log(`OhoMAN module running at http://localhost:${PORT}`);
});
