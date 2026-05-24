const mongoose = require("mongoose");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/caption";

async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Caption database connected");
  } catch (err) {
    console.error("Caption database connection failed:", err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
