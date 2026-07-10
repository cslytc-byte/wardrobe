const express = require("express");
const router = express.Router();
const { Item, Log, Settings } = require("../models");

// ---------- items ----------

router.get("/items", async (req, res) => {
  const items = await Item.find().sort({ createdAt: 1 });
  res.json(items);
});

router.post("/items", async (req, res) => {
  const { name, category, color } = req.body;
  if (!name || !category || !color) {
    return res.status(400).json({ error: "name, category and color are required" });
  }
  const item = await Item.create({ name, category, color });
  res.status(201).json(item);
});

router.delete("/items/:id", async (req, res) => {
  await Item.findByIdAndDelete(req.params.id);
  // also strip this item out of any logged days
  await Log.updateMany({}, { $pull: { itemIds: req.params.id } });
  res.json({ ok: true });
});

// ---------- logs ----------
// returns { "2026-07-10": ["<itemId>", ...], ... }

router.get("/logs", async (req, res) => {
  const logs = await Log.find();
  const map = {};
  for (const l of logs) {
    map[l.date] = l.itemIds.map((id) => id.toString());
  }
  res.json(map);
});

router.put("/logs/:date", async (req, res) => {
  const { itemIds } = req.body;
  const log = await Log.findOneAndUpdate(
    { date: req.params.date },
    { date: req.params.date, itemIds: itemIds || [] },
    { upsert: true, new: true }
  );
  res.json({ date: log.date, itemIds: log.itemIds.map((id) => id.toString()) });
});

// ---------- settings (single document) ----------

router.get("/settings", async (req, res) => {
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});
  res.json(settings);
});

router.put("/settings", async (req, res) => {
  const { reminderEnabled, reminderTime } = req.body;
  let settings = await Settings.findOne();
  if (!settings) settings = new Settings({});
  if (reminderEnabled !== undefined) settings.reminderEnabled = reminderEnabled;
  if (reminderTime !== undefined) settings.reminderTime = reminderTime;
  await settings.save();
  res.json(settings);
});

module.exports = router;
