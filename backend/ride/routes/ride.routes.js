const express = require("express");
const { createRide, acceptRide } = require("../controller/ride.controller");
const { userAuth } = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/create", userAuth, createRide);
router.post("/create-ride", userAuth, createRide);
router.put("/accept-ride", acceptRide);

module.exports = router;
