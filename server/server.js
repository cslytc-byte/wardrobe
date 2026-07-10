require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const apiRoutes = require("./routes/api");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

// Allow requests from your Vercel frontend
app.use(
  cors({
    origin: [
      "https://wardrobe-mowtr1ajn-cacoding1.vercel.app",
      "http://localhost:5173",
    ],
    credentials: true,
  })
);

app.use(express.json());

// API routes
app.use("/api", apiRoutes);

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Wardrobe Log is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Could not connect to MongoDB.");
    console.error(err.message);
    process.exit(1);
  });