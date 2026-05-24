const express = require("express");
const {
  login,
  logout,
  toggleAvailability,
  waitForNewRide,
} = require("../controller/caption.controller");

const router = express.Router();

router.post("/login", login);
router.post("/logout", logout);
router.patch("/toggle-availability", toggleAvailability);
router.get("/new-ride", waitForNewRide);

module.exports = router;
