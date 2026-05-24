const app = require("./app");
const connectDB = require("../src/db/db");
const RabbitMQ = require("./services/rabbit");

const PORT = process.env.PORT || 3001;

async function startServer() {
  try {
    await RabbitMQ.subscribe("user-service", async (data) => {
      console.log("User service received:", data);
    });
    await connectDB();

    app.listen(PORT, () => {
      console.log(`User service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("User service failed to start:", error.stack || error.message || error);
    process.exit(1);
  }
}

startServer();
