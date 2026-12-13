const Event = require("../models/Event");
const mongoose = require("mongoose");

// Create Event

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

        if (typeof eventCode !== "string") {

            return res.status(400).json({
                message: "Invalid event code"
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

// Get Upcoming Events

const getEvents = async (req, res) => {

    try {

        const events = await Event.find({
            dateTime: { $gt: new Date() }
        }).sort({ dateTime: 1 });

        return res.status(200).json({
            events: events
        });

    } catch (error) {

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Update Event

const updateEvent = async (req, res) => {

    try {

        const eventId = req.params.id;

        if (!mongoose.isValidObjectId(eventId)) {

            return res.status(404).json({
                message: "Event not found"
            });
        }

        const event = await Event.findById(eventId);

        if (!event) {

            return res.status(404).json({
                message: "Event not found"
            });
        }

        const {
            eventCode,
            name,
            venue,
            category,
            dateTime,
            ticketPrice,
            seatsAvailable
        } = req.body || {};

        if (eventCode !== undefined) {

            if (typeof eventCode !== "string" ||
                !eventCode.trim()) {

                return res.status(400).json({
                    message: "Invalid event code"
                });
            }

            const existingEvent = await Event.findOne({
                eventCode: eventCode.trim().toUpperCase(),
                _id: { $ne: eventId }
            });

            if (existingEvent) {

                return res.status(409).json({
                    message: "Event code already exists"
                });
            }

            event.eventCode = eventCode;
        }

        if (name !== undefined) {
            event.name = name;
        }

        if (venue !== undefined) {
            event.venue = venue;
        }

        if (category !== undefined) {
            event.category = category;
        }

        if (dateTime !== undefined) {
            event.dateTime = dateTime;
        }

        if (ticketPrice !== undefined) {

            if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {

                return res.status(400).json({
                    message: "Invalid ticket price"
                });
            }

            event.ticketPrice = ticketPrice;
        }

        if (seatsAvailable !== undefined) {

            if (!Number.isSafeInteger(seatsAvailable) ||
                seatsAvailable < 0) {

                return res.status(400).json({
                    message: "Invalid number of seats"
                });
            }

            event.seatsAvailable = seatsAvailable;
        }

        await event.save();

        return res.status(200).json({
            message: "Event updated successfully",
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

// Delete Event

const deleteEvent = async (req, res) => {

    try {

        const eventId = req.params.id;

        if (!mongoose.isValidObjectId(eventId)) {

            return res.status(404).json({
                message: "Event not found"
            });
        }

        const event = await Event.findByIdAndDelete(eventId);

        if (!event) {

            return res.status(404).json({
                message: "Event not found"
            });
        }

        return res.status(200).json({
            message: "Event deleted successfully"
        });

    } catch (error) {

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Search Events

const escapeSearch = (text) => {
    return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const searchEvents = async (req, res) => {

    try {

        const {
            name,
            venue,
            category,
            minPrice,
            maxPrice,
            from,
            to
        } = req.query;

        const filter = {
            dateTime: { $gt: new Date() }
        };

        if (name) {

            filter.name = {
                $regex: escapeSearch(name),
                $options: "i"
            };
        }

        if (venue) {

            filter.venue = {
                $regex: escapeSearch(venue),
                $options: "i"
            };
        }

        if (category) {

            filter.category = {
                $regex: escapeSearch(category),
                $options: "i"
            };
        }

        if (minPrice || maxPrice) {

            filter.ticketPrice = {};

            if (minPrice) {

                if (!Number.isFinite(Number(minPrice))) {

                    return res.status(400).json({
                        message: "Invalid minimum price"
                    });
                }

                filter.ticketPrice.$gte = Number(minPrice);
            }

            if (maxPrice) {

                if (!Number.isFinite(Number(maxPrice))) {

                    return res.status(400).json({
                        message: "Invalid maximum price"
                    });
                }

                filter.ticketPrice.$lte = Number(maxPrice);
            }
        }

        if (from) {

            const startDate = new Date(from);

            if (isNaN(startDate.getTime())) {

                return res.status(400).json({
                    message: "Invalid start date"
                });
            }

            filter.dateTime.$gte = startDate;
        }

        if (to) {

            const endDate = new Date(to);

            if (isNaN(endDate.getTime())) {

                return res.status(400).json({
                    message: "Invalid end date"
                });
            }

            filter.dateTime.$lte = endDate;
        }

        const events = await Event.find(filter)
            .sort({ dateTime: 1 });

        return res.status(200).json({
            events: events
        });

    } catch (error) {

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Add Seats

const addSeats = async (req, res) => {

    try {

        const eventId = req.params.id;

        const { seats } = req.body || {};

        if (!Number.isSafeInteger(seats) || seats <= 0) {

            return res.status(400).json({
                message: "Enter a valid number of seats"
            });
        }

        if (!mongoose.isValidObjectId(eventId)) {

            return res.status(404).json({
                message: "Event not found"
            });
        }

        const event = await Event.findByIdAndUpdate(
            eventId,
            {
                $inc: { seatsAvailable: seats }
            },
            {
                returnDocument: "after"
            }
        );

        if (!event) {

            return res.status(404).json({
                message: "Event not found"
            });
        }

        return res.status(200).json({
            message: "Seats added successfully",
            event: event
        });

    } catch (error) {

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = {
    createEvent,
    getEvents,
    updateEvent,
    deleteEvent,
    searchEvents,
    addSeats
};