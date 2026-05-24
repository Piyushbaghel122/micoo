const express = require("express");
const morgan = require("morgan");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const authRouter = require("./routes/authRouter");

const app = express();
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      message: "Invalid JSON body. Check commas and quotes.",
    });
  }

  return next(err);
});

app.get("/", (req, res) => {
    res.status(200).json({
      message: "sjssss"
    });
});

app.use("/auth", authRouter);
app.use("/", authRouter);

module.exports = app;
