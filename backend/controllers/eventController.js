const Event = require("../models/Event");

const createEvent = async (req, res) => {
    try {
        const {
            eventCode,
            name,
            venue,
            category,
            dateTime,
            ticketPrice,
            seatsAvailable
        } = req.body || {};

        if (!eventCode || !name || !venue || !category ||
            !dateTime || ticketPrice == null ||
            seatsAvailable == null) {

            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {
            return res.status(400).json({
                message: "Invalid ticket price"
            });
        }

        if (!Number.isSafeInteger(seatsAvailable) ||
            seatsAvailable < 0) {

            return res.status(400).json({
                message: "Invalid number of seats"
            });
        }

        if (typeof eventCode !== "string") {
            return res.status(400).json({
                message: "Invalid event code"
            });
        }

        const existingEvent = await Event.findOne({
            eventCode: eventCode.trim().toUpperCase()
        });

        if (existingEvent) {
            return res.status(409).json({
                message: "Event code already exists"
            });
        }

        const event = new Event({
            eventCode,
            name,
            venue,
            category,
            dateTime,
            ticketPrice,
            seatsAvailable
        });

        await event.save();

        return res.status(201).json({
            message: "Event created successfully",
            event: event
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Event code already exists"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Invalid event details"
            });
        }

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = { createEvent };