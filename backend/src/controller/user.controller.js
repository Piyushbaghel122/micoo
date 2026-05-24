const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const authModel = require("../models/authModel");
const blackListTokenModel = require("../models/blackListtoken.model");
const { getTokenFromRequest } = require("../middleware/authMiddleware");

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

function getCookieClearOptions() {
  return {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  };
}

function normalizeEmail(email) {
  return String(email || "").toLowerCase().trim();
}

function buildUserResponse(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
  };
}

function buildAuthResponse(user, token) {
  return {
    isAuthenticated: true,
    user: buildUserResponse(user),
    token,
  };
}

function createToken(user) {
  if (!process.env.KEY_SECRET) {
    throw new Error("JWT secret is missing");
  }

  return jwt.sign({ userId: user._id }, process.env.KEY_SECRET, {
    expiresIn: "7d",
  });
}

async function signup(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    const normalizedEmail = normalizeEmail(email);
    const existingUser = await authModel.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await authModel.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = createToken(user);

    res.cookie("token", token, getCookieOptions());

    return res.status(201).json({
      message: "User created successfully",
      isAuthenticated: true,
      user: buildUserResponse(user),
      token,
      data: buildAuthResponse(user, token),
    });
  } catch (err) {
    return res.status(500).json({
      message:
        err.message === "JWT secret is missing"
          ? err.message
          : "Something went wrong",
      error: err.message,
    });
  }
}

async function login(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    let user = await authModel.findOne({ email: normalizeEmail(email) });

    if (!user && name) {
      const hashedPassword = await bcrypt.hash(password, 10);

      user = await authModel.create({
        name,
        email: normalizeEmail(email),
        password: hashedPassword,
      });

      const token = createToken(user);
      res.cookie("token", token, getCookieOptions());

      return res.status(201).json({
        message: "User created and logged in successfully",
        isAuthenticated: true,
        user: buildUserResponse(user),
        token,
        data: buildAuthResponse(user, token),
      });
    }

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = createToken(user);
    res.cookie("token", token, getCookieOptions());

    return res.status(200).json({
      message: "Logged in successfully",
      isAuthenticated: true,
      user: buildUserResponse(user),
      token,
      data: buildAuthResponse(user, token),
    });
  } catch (err) {
    return res.status(500).json({
      message:
        err.message === "JWT secret is missing"
          ? err.message
          : "Something went wrong",
      error: err.message,
    });
  }
}

async function logout(req, res) {
  const token = req.token || getTokenFromRequest(req);
  const email = req.body.email || req.query.email;
  const password = req.body.password || req.query.password;
  let userToDelete = req.user;

  if (token) {
    await blackListTokenModel.updateOne(
      { token },
      { $setOnInsert: { token } },
      { upsert: true }
    );

    if (!userToDelete && process.env.KEY_SECRET) {
      try {
        const decoded = jwt.verify(token, process.env.KEY_SECRET);
        userToDelete = await authModel.findById(decoded.userId);
      } catch (err) {
        userToDelete = null;
      }
    }
  }

  if (!userToDelete && email && password) {
    const user = await authModel.findOne({ email: normalizeEmail(email) });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    userToDelete = user;
  }

  if (!userToDelete) {
    return res.status(400).json({
      message: "Send login token or email and password to logout and delete user",
    });
  }

  await authModel.findByIdAndDelete(userToDelete._id);

  res.clearCookie("token", getCookieClearOptions());

  return res.status(200).json({
    message: "Successfully logged out and user deleted from database",
    isAuthenticated: false,
    user: null,
    token: null,
    data: {
      isAuthenticated: false,
      user: null,
      token: null,
    },
  });
}

async function logoutAndDeleteAccount(req, res) {
  const token = req.token || getTokenFromRequest(req);

  if (token) {
    await blackListTokenModel.updateOne(
      { token },
      { $setOnInsert: { token } },
      { upsert: true }
    );
  }

  await authModel.findByIdAndDelete(req.user._id);
  res.clearCookie("token", getCookieClearOptions());

  return res.status(200).json({
    message: "Successfully logged out and account deleted",
    isAuthenticated: false,
    user: null,
    token: null,
    data: {
      isAuthenticated: false,
      user: null,
      token: null,
    },
  });
}

async function getProfile(req, res) {
  return res.status(200).json({
    user: buildUserResponse(req.user),
  });
}

module.exports = {
  signup,
  loginPage: signup,
  login,
  logout,
  logoutAndDeleteAccount,
  getProfile,
};
