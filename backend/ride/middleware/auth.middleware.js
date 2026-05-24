const jwt = require("jsonwebtoken");
const axios = require("axios");

const USER_SERVICE_URL = process.env.USER_SERVICE_URL || "http://localhost:3001";

function getTokenFromRequest(req) {
  const authHeader = req.headers.authorization || "";

  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }

  return req.cookies?.token;
}

module.exports.userAuth = async (req, res, next) => {
  try {
    const token = getTokenFromRequest(req);

    if (!token) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (process.env.KEY_SECRET) {
      jwt.verify(token, process.env.KEY_SECRET);
    }

    const response = await axios.get(`${USER_SERVICE_URL}/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const user = response.data?.user || response.data;

    if (!user) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    req.user = user;
    req.token = token;

    return next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
      error: error.response?.data || error.message,
    });
  }
};

module.exports.getTokenFromRequest = getTokenFromRequest;
