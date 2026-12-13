const express = require("express");

const router = express.Router();

const {
    getMyBookings,
    cancelBooking
} = require("../controllers/bookingController");

const {
    verifyToken
} = require("../middleware/authMiddleware");

router.get("/me", verifyToken, getMyBookings);

router.post("/:id/cancel", verifyToken, cancelBooking);

module.exports = router;