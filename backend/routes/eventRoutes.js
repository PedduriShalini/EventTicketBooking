const express = require("express");

const router = express.Router();

const {
    createEvent
} = require("../controllers/eventController");

const {
    verifyToken,
    isAdmin
} = require("../middleware/authMiddleware");

router.post("/", verifyToken, isAdmin, createEvent);

module.exports = router;