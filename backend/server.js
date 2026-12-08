
const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.send("1DM Web Pro Backend is running!");
});

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    name: "1DM Web Pro API"
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("Backend running on port " + PORT);
});
