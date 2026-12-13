const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({

    eventCode: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        uppercase: true
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    venue: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        required: true,
        trim: true
    },

    dateTime: {
        type: Date,
        required: true
    },

    ticketPrice: {
        type: Number,
        required: true,
        min: 0
    },

    seatsAvailable: {
        type: Number,
        required: true,
        min: 0,
        validate: Number.isSafeInteger
    }

}, { timestamps: true });

module.exports = mongoose.model("Event", eventSchema);