// Small Node.js server: serves the site and provides two API routes.
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Edit this list to add your own projects.
const projects = [
  { id: 1, title: "This portfolio", type: "Web", year: 2026,
    description: "HTML, CSS, a Node.js server and a few React components.",
    tags: ["HTML", "CSS", "Node.js", "React"] },
  { id: 2, title: "Sample C++ project", type: "Programming", year: 2026,
    description: "Replace this with a program from your CS courses.",
    tags: ["C++"] },
  { id: 3, title: "Sample Python project", type: "Programming", year: 2026,
    description: "Replace this with a script or small app you built.",
    tags: ["Python"] },
];

app.get("/api/projects", (req, res) => res.json(projects));

// Saves contact messages to messages.json next to this file.
app.post("/api/contact", (req, res) => {
  const { name, email, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: "Please fill in name, email and message." });
  }
  const file = path.join(__dirname, "messages.json");
  let saved = [];
  try { saved = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) {}
  saved.push({ name, email, message, date: new Date().toISOString() });
  fs.writeFileSync(file, JSON.stringify(saved, null, 2));
  res.json({ ok: true });
});

app.listen(PORT, () => console.log(`Portfolio running at http://localhost:${PORT}`));
