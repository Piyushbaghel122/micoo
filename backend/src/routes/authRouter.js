const express = require("express");
const {
  signup,
  loginPage,
  login,
  logout,
  logoutAndDeleteAccount,
  getProfile,
} = require("../controller/user.controller");
const { authMiddleware } = require("../middleware/authMiddleware");
const router = express.Router();

router.post("/signup", signup);
router.post("/register", signup);
router.post("/loginPage", loginPage);
router.post("/login", login);
router.post("/logout", authMiddleware, logout);
router.post("/logout-delete", authMiddleware, logoutAndDeleteAccount);
router.delete("/me", authMiddleware, logoutAndDeleteAccount);
router.get("/me", authMiddleware, getProfile);
router.get("/profile", authMiddleware, getProfile);

module.exports = router;
