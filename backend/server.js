const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: [
    "https://siamislam4441.github.io",
    "http://localhost:8080",
    "http://127.0.0.1:8080"
  ],
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"]
}));
app.use(express.json({ limit: "100kb" }));

app.get("/", (_req, res) => {
  res.type("text").send("1DM Web Pro Backend is running!");
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, name: "1DM Web Pro API", status: "online" });
});

app.get("/api/info", (_req, res) => {
  res.json({
    ok: true,
    features: ["health-check", "direct-link-validation"],
    note: "This API does not bypass DRM, logins, paywalls, or site restrictions."
  });
});

app.post("/api/validate-link", (req, res) => {
  const value = req.body && req.body.url;
  try {
    const parsed = new URL(value);
    if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("protocol");
    res.json({ ok: true, url: parsed.toString() });
  } catch {
    res.status(400).json({ ok: false, error: "A valid http/https URL is required." });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`1DM Web Pro backend listening on ${PORT}`);
});