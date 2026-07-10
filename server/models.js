const mongoose = require("mongoose");

const ItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  color: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const LogSchema = new mongoose.Schema({
  date: { type: String, required: true, unique: true }, // "YYYY-MM-DD"
  itemIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Item" }],
});

const SettingsSchema = new mongoose.Schema({
  reminderEnabled: { type: Boolean, default: false },
  reminderTime: { type: String, default: "08:00" },
});

const Item = mongoose.model("Item", ItemSchema);
const Log = mongoose.model("Log", LogSchema);
const Settings = mongoose.model("Settings", SettingsSchema);

module.exports = { Item, Log, Settings };
