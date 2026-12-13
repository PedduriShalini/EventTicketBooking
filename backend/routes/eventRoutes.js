const express = require("express");

const router = express.Router();

const {
    createEvent,
    getEvents,
    updateEvent,
    deleteEvent,
    searchEvents
} = require("../controllers/eventController");

const {
    verifyToken,
    isAdmin
} = require("../middleware/authMiddleware");

router.post("/", verifyToken, isAdmin, createEvent);

router.get("/", verifyToken, getEvents);

router.get("/search", verifyToken, searchEvents);

router.put("/:id", verifyToken, isAdmin, updateEvent);

router.delete("/:id", verifyToken, isAdmin, deleteEvent);

module.exports = router;