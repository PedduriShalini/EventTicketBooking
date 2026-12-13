const express = require("express");

const router = express.Router();

const {
    createEvent,
    getEvents,
    updateEvent,
    deleteEvent,
    searchEvents,
    addSeats
} = require("../controllers/eventController");

const {
    bookTickets
} = require("../controllers/bookingController");

const {
    verifyToken,
    isAdmin
} = require("../middleware/authMiddleware");

router.post("/", verifyToken, isAdmin, createEvent);

router.get("/", verifyToken, getEvents);

router.get("/search", verifyToken, searchEvents);

router.put("/:id", verifyToken, isAdmin, updateEvent);

router.delete("/:id", verifyToken, isAdmin, deleteEvent);

router.post("/:id/add-seats", verifyToken, isAdmin, addSeats);

router.post("/:id/book", verifyToken, bookTickets);

module.exports = router;