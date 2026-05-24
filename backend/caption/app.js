const express = require("express");
const captionRoutes = require("./routes/caption.routes");

const app = express();

app.use(express.json());
app.use("/", captionRoutes);

module.exports = app;
