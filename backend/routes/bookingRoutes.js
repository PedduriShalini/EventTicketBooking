const express = require("express");

const router = express.Router();

const {
    getMyBookings,
    cancelBooking,
    getAllBookings
} = require("../controllers/bookingController");

const {
    verifyToken,
    isAdmin
} = require("../middleware/authMiddleware");

router.get("/me", verifyToken, getMyBookings);

router.get("/all", verifyToken, isAdmin, getAllBookings);

router.post("/:id/cancel", verifyToken, cancelBooking);

module.exports = router;