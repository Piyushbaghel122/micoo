const express = require("express");
const expressProxy = require("express-http-proxy");

const app = express();

app.use("/user", expressProxy("http://localhost:3001"));
app.use("/caption", expressProxy("http://localhost:3002"));
app.use("/captain", expressProxy("http://localhost:3002"));
app.use("/ride", expressProxy("http://localhost:3003"));

if (require.main === module) {
  app.listen(3000, () => {
    console.log("Gateway server listening on port 3000");
  });
}

module.exports = app;
