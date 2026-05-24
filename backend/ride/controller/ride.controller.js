const rideModel = require("../models/ride.model");
const { publishToQueue } = require("../services/rabbit");

module.exports.createRide = async (req, res, next) => {
  try {
    const { pickup, destination } = req.body;

    if (!pickup || !destination) {
      return res.status(400).json({
        message: "Pickup and destination are required",
      });
    }

    const newRide = new rideModel({
      user: req.user?._id,
      pickup,
      destination,
    });

    await newRide.save();
    await publishToQueue("new-ride", newRide);

    return res.status(201).json({
      message: "Ride created successfully",
      ride: newRide,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports.acceptRide = async (req, res, next) => {
  try {
    const { rideId } = req.query;

    const ride = await rideModel.findById(rideId);

    if (!ride) {
      return res.status(404).json({
        message: "Ride not found",
      });
    }

    ride.status = "accepted";
    await ride.save();
    await publishToQueue("ride-accepted", ride);

    return res.status(200).json({
      message: "Ride accepted successfully",
      ride,
    });
  } catch (error) {
    return next(error);
  }
};
