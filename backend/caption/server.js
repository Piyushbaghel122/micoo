const app = require("./app");
const connectDB = require("./db/db");
const RabbitMQ = require("./services/rabbit");
const { sendNewRideToWaitingClients } = require("./controller/caption.controller");

const PORT = process.env.PORT || 3002;

async function startServer() {
  try {
    await RabbitMQ.subscribe("new-ride", async (data) => {
      console.log("New ride received");
      sendNewRideToWaitingClients(data);
    });
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Caption service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Caption service failed to start:", error.stack || error.message || error);
    process.exit(1);
  }
}

startServer();
