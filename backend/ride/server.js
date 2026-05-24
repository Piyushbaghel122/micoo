const app = require("./app");
const connectDB = require("./db/db");
const RabbitMQ = require("./services/rabbit");

const PORT = process.env.PORT || 3003;

async function startServer() {
  try {
    await RabbitMQ.subscribe("ride-service", async (data) => {
      console.log("Ride service received:", data);
    });
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Ride service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Ride service failed to start:", error.stack || error.message || error);
    process.exit(1);
  }
}

startServer();
