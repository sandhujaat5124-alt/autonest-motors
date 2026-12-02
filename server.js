require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json({ limit: "20kb" }));

// Seed automatically on first run so the site is never empty
if (db.prepare("SELECT COUNT(*) AS n FROM cars").get().n === 0) {
  require("./seed");
}

const clean = (v) => (typeof v === "string" ? v.trim() : "");
const phoneOk = (p) => /^[+\d][\d\s-]{7,14}$/.test(p);
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// List cars, optional ?type=Hatchback|Sedan|SUV
app.get("/api/cars", (req, res) => {
  const { type } = req.query;
  const rows = type
    ? db.prepare("SELECT * FROM cars WHERE type = ? ORDER BY id").all(type)
    : db.prepare("SELECT * FROM cars ORDER BY id").all();
  res.json(rows);
});

app.get("/api/cars/:id", (req, res) => {
  const car = db.prepare("SELECT * FROM cars WHERE id = ?").get(req.params.id);
  if (!car) return res.status(404).json({ error: "Car not found" });
  res.json(car);
});

// Sell / trade quote request
app.post("/api/quotes", (req, res) => {
  const name = clean(req.body.name);
  const phone = clean(req.body.phone);
  const car = clean(req.body.car);
  const year = parseInt(req.body.year, 10);
  const action = clean(req.body.action);

  if (!name || !car) return res.status(400).json({ error: "Name and car details are required" });
  if (!phoneOk(phone)) return res.status(400).json({ error: "Enter a valid phone number" });
  if (!(year >= 1990 && year <= new Date().getFullYear() + 1))
    return res.status(400).json({ error: "Enter a valid year" });
  if (!["sell", "trade"].includes(action))
    return res.status(400).json({ error: "Action must be sell or trade" });

  const info = db
    .prepare("INSERT INTO quotes (name, phone, car, year, action) VALUES (?,?,?,?,?)")
    .run(name, phone, car, year, action);
  res.status(201).json({ id: info.lastInsertRowid, message: "Quote request received. We will call you within 24 hours." });
});

// Contact form
app.post("/api/messages", (req, res) => {
  const name = clean(req.body.name);
  const email = clean(req.body.email);
  const message = clean(req.body.message);
  if (!name || !message) return res.status(400).json({ error: "Name and message are required" });
  if (!emailOk(email)) return res.status(400).json({ error: "Enter a valid email" });

  const info = db
    .prepare("INSERT INTO messages (name, email, message) VALUES (?,?,?)")
    .run(name, email, message);
  res.status(201).json({ id: info.lastInsertRowid, message: "Thanks! We will get back to you soon." });
});

// Test drive request
app.post("/api/test-drives", (req, res) => {
  const carId = parseInt(req.body.carId, 10);
  const phone = clean(req.body.phone);
  if (!db.prepare("SELECT id FROM cars WHERE id = ?").get(carId))
    return res.status(404).json({ error: "Car not found" });
  if (!phoneOk(phone)) return res.status(400).json({ error: "Enter a valid phone number" });

  const info = db.prepare("INSERT INTO test_drives (car_id, phone) VALUES (?,?)").run(carId, phone);
  res.status(201).json({ id: info.lastInsertRowid, message: "Test drive requested. We will call you to confirm." });
});

// Optional: also serve the frontend from the same server (single-command run)
app.use(express.static(path.join(__dirname, "..", "frontend")));

app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

if (require.main === module) {
  app.listen(PORT, () => console.log(`AutoNest Motors running at http://localhost:${PORT}`));
}

module.exports = app;
