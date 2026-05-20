const jwt = require("jsonwebtoken");
const authModel = require("../models/authModel");
const blackListTokenModel = require("../models/blackListtoken.model");

function getTokenFromRequest(req) {
  const authHeader = req.headers.authorization || "";

  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }

  return req.cookies?.token;
}

async function authMiddleware(req, res, next) {
  try {
    const token = getTokenFromRequest(req);

    if (!token) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const blacklistedToken = await blackListTokenModel.findOne({ token });

    if (blacklistedToken) {
      return res.status(401).json({
        message: "Token is logged out",
      });
    }

    if (!process.env.KEY_SECRET) {
      return res.status(500).json({
        message: "JWT secret is missing",
      });
    }

    const decoded = jwt.verify(token, process.env.KEY_SECRET);
    const user = await authModel.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    req.user = user;
    req.token = token;

    return next();
  } catch (err) {
    return res.status(401).json({
      message: "Invalid or expired token",
      error: err.message,
    });
  }
}

module.exports = {
  authMiddleware,
  getTokenFromRequest,
};
