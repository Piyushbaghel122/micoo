function login(req, res) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: "Name, email and password are required",
    });
  }

  return res.status(200).json({
    message: "Caption login successfully",
    caption: {
      name,
      email,
    },
  });
}

function logout(req, res) {
  return res.status(200).json({
    message: "Caption logout successfully",
    caption: null,
  });
}

function toggleAvailability(req, res) {
  return res.status(200).json({
    message: "Caption availability toggled successfully",
  });
}

const waitingClients = [];
const queuedRides = [];

function normalizeRide(data) {
  if (typeof data !== "string") {
    return data;
  }

  try {
    return JSON.parse(data);
  } catch {
    return data;
  }
}

function waitForNewRide(req, res) {
  if (queuedRides.length > 0) {
    return res.status(200).json({
      ride: queuedRides.shift(),
    });
  }

  const timeout = setTimeout(() => {
    const index = waitingClients.indexOf(res);

    if (index !== -1) {
      waitingClients.splice(index, 1);
    }

    return res.status(204).end();
  }, 30000);

  res.on("close", () => {
    clearTimeout(timeout);
    const index = waitingClients.indexOf(res);

    if (index !== -1) {
      waitingClients.splice(index, 1);
    }
  });

  res.locals.longPollingTimeout = timeout;
  waitingClients.push(res);
}

function sendNewRideToWaitingClients(data) {
  const ride = normalizeRide(data);

  if (waitingClients.length === 0) {
    queuedRides.push(ride);
    return;
  }

  while (waitingClients.length > 0) {
    const res = waitingClients.shift();
    clearTimeout(res.locals.longPollingTimeout);

    if (!res.headersSent) {
      res.status(200).json({ ride });
    }
  }
}

module.exports = {
  login,
  logout,
  toggleAvailability,
  waitForNewRide,
  sendNewRideToWaitingClients,
};
