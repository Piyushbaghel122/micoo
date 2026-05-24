const amqp = require("amqplib");

const RABBITMQ_URL =
  process.env.RABBITMQ_URL || process.env.ROBBITMQ_URL || "amqp://localhost";

let channel;

async function connectRabbitMQ() {
  if (channel) {
    return channel;
  }

  const connection = await amqp.connect(RABBITMQ_URL);
  channel = await connection.createChannel();
  console.log("Connected to RabbitMQ");

  connection.on("error", (error) => {
    console.error("RabbitMQ connection error:", error.message || error);
  });

  connection.on("close", () => {
    channel = null;
  });

  return channel;
}

async function publishToQueue(queueName, data) {
  const rabbitChannel = await connectRabbitMQ();
  const message = Buffer.from(JSON.stringify(data));

  await rabbitChannel.assertQueue(queueName, { durable: true });
  return rabbitChannel.sendToQueue(queueName, message, { persistent: true });
}

async function subscribe(queueName, callback) {
  const rabbitChannel = await connectRabbitMQ();

  await rabbitChannel.assertQueue(queueName, { durable: true });
  return rabbitChannel.consume(queueName, async (message) => {
    if (!message) {
      return;
    }

    try {
      const data = JSON.parse(message.content.toString());
      await callback(data);
      rabbitChannel.ack(message);
    } catch (error) {
      console.error("RabbitMQ message error:", error.message || error);
      rabbitChannel.nack(message, false, false);
    }
  });
}

module.exports = {
  publishToQueue,
  subscribe,
};
