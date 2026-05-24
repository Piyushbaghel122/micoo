const app = require("./src/app");
const gatewayApp = require("./gateway/app");
const captionApp = require("./caption/app");
const rideApp = require("./ride/app");
const connectDB = require("./src/db/db");

connectDB().then(() => {
  app.listen(3001, () => {
    console.log("User service running on port 3001");
  });

  gatewayApp.listen(3000, () => {
    console.log("Gateway running on port 3000");
  });

  captionApp.listen(3002, () => {
    console.log("Caption service running on port 3002");
  });

  rideApp.listen(3003, () => {
    console.log("Ride service running on port 3003");
  });
});
