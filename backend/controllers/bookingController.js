const Booking = require("../models/Booking");
const Event = require("../models/Event");
const mongoose = require("mongoose");

// Book Tickets

const bookTickets = async (req, res) => {
   const bookTickets = async (req, res) => {

    try {

        if (req.user.role !== "user") {
            return res.status(403).json({
                message: "Only users can book tickets"
            });
        }

        const eventId = req.params.id;

        const { tickets } = req.body || {};
    try {

        const eventId = req.params.id;

        const { tickets } = req.body || {};

        if (!Number.isSafeInteger(tickets) || tickets <= 0) {

            return res.status(400).json({
                message: "Enter a valid number of tickets"
            });
        }

        if (!mongoose.isValidObjectId(eventId)) {

            return res.status(404).json({
                message: "Event not found"
            });
        }

        const result = await mongoose.connection.transaction(
            async (session) => {

                const event = await Event.findById(eventId)
                    .session(session);

                if (!event) {

                    return {
                        status: 404,
                        message: "Event not found"
                    };
                }

                if (event.dateTime <= new Date()) {

                    return {
                        status: 400,
                        message: "Cannot book tickets for past events"
                    };
                }

                if (tickets > event.seatsAvailable) {

                    return {
                        status: 400,
                        message: "Not enough seats available"
                    };
                }

                const totalPrice =
                    Math.round(event.ticketPrice * 100) * tickets / 100;

                const booking = new Booking({
                    userId: req.user._id,
                    eventId: event._id,
                    tickets: tickets,
                    totalPrice: totalPrice,
                    status: "confirmed"
                });

                event.seatsAvailable -= tickets;

                await event.save({ session });

                await booking.save({ session });

                return {
                    status: 201,
                    message: "Tickets booked successfully",
                    booking: booking
                };
            }
        );

        return res.status(result.status).json(result);

    } catch (error) {

        console.log("Booking Error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Get My Bookings

const getMyBookings = async (req, res) => {

    try {

        const bookings = await Booking.find({
            userId: req.user._id
        })
            .populate("eventId")
            .sort({ bookedAt: -1 });

        return res.status(200).json({
            bookings: bookings
        });

    } catch (error) {

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Cancel Booking

const cancelBooking = async (req, res) => {

    try {

        const bookingId = req.params.id;

        if (!mongoose.isValidObjectId(bookingId)) {

            return res.status(404).json({
                message: "Booking not found"
            });
        }

        const result = await mongoose.connection.transaction(
            async (session) => {

                const booking = await Booking.findById(bookingId)
                    .session(session);

                if (!booking) {

                    return {
                        status: 404,
                        message: "Booking not found"
                    };
                }

                if (booking.userId.toString() !==
                    req.user._id.toString()) {

                    return {
                        status: 403,
                        message: "You cannot cancel this booking"
                    };
                }

                if (booking.status === "cancelled") {

                    return {
                        status: 400,
                        message: "Booking already cancelled"
                    };
                }

                const event = await Event.findById(booking.eventId)
                    .session(session);

                if (!event) {

                    return {
                        status: 404,
                        message: "Event not found"
                    };
                }

                if (event.dateTime <= new Date()) {

                    return {
                        status: 400,
                        message: "Event has already started"
                    };
                }

                booking.status = "cancelled";

                event.seatsAvailable += booking.tickets;

                await booking.save({ session });

                await event.save({ session });

                return {
                    status: 200,
                    message: "Booking cancelled successfully",
                    booking: booking
                };
            }
        );

        return res.status(result.status).json(result);

    } catch (error) {

        console.log("Cancellation Error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Get all bookings for admin

const getAllBookings = async (req, res) => {

    try {

        const bookings = await Booking.find()
            .populate("userId", "name email")
            .populate("eventId", "name venue dateTime eventCode")
            .sort({ bookedAt: -1 });

        let totalRevenue = 0;
        let ticketsSold = 0;
        let confirmedBookings = 0;
        let cancelledBookings = 0;

        for (const booking of bookings) {

            if (booking.status === "confirmed") {

                totalRevenue += Math.round(booking.totalPrice * 100);
                ticketsSold += booking.tickets;
                confirmedBookings++;

            } else if (booking.status === "cancelled") {

                cancelledBookings++;
            }
        }

        return res.status(200).json({
            totalBookings: bookings.length,
            confirmedBookings,
            cancelledBookings,
            ticketsSold,
            totalRevenue: totalRevenue / 100,
            bookings
        });

    } catch (error) {

        console.log("Get bookings error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = {
    bookTickets,
    getMyBookings,
    cancelBooking,
    getAllBookings
};