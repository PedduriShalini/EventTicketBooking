require("dotenv").config({ quiet: true });

const request = require("supertest");
const app = require("../app");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Event = require("../models/Event");
const Booking = require("../models/Booking");

let userToken;
let anotherToken;
let event;
let user;
let anotherUser;

beforeAll(async () => {

    if (!process.env.MONGO_URI_TEST) {
        throw new Error("Test database URI is missing");
    }

    await mongoose.connect(process.env.MONGO_URI_TEST, {
        dbName: "EventTicketBooking_test"
    });

    await Booking.init();

    const hashedPassword = await bcrypt.hash("Test@123", 10);

    user = await User.create({
        name: "Shalini",
        email: "bookinguser@example.com",
        password: hashedPassword,
        role: "user"
    });

    anotherUser = await User.create({
        name: "Priya",
        email: "anotheruser@example.com",
        password: hashedPassword,
        role: "user"
    });

    const login = await request(app)
        .post("/api/auth/login")
        .send({
            email: user.email,
            password: "Test@123"
        })
        .expect(200);

    userToken = login.body.token;

    const anotherLogin = await request(app)
        .post("/api/auth/login")
        .send({
            email: anotherUser.email,
            password: "Test@123"
        })
        .expect(200);

    anotherToken = anotherLogin.body.token;

}, 30000);

beforeEach(async () => {

    event = await Event.create({
        eventCode: "BOOK101",
        name: "Music Concert",
        venue: "Hyderabad",
        category: "concert",
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        seatsAvailable: 50
    });

});

// Ticket Booking

describe("Book Tickets API", () => {

    test("Book tickets without token", async () => {

        const response = await request(app)
            .post("/api/events/" + event._id + "/book")
            .send({
                tickets: 2
            });

        expect(response.status).toBe(401);
    });

    test("Book zero tickets", async () => {

        const response = await request(app)
            .post("/api/events/" + event._id + "/book")
            .set("Authorization", "Bearer " + userToken)
            .send({
                tickets: 0
            });

        expect(response.status).toBe(400);
    });

    test("Book negative tickets", async () => {

        const response = await request(app)
            .post("/api/events/" + event._id + "/book")
            .set("Authorization", "Bearer " + userToken)
            .send({
                tickets: -2
            });

        expect(response.status).toBe(400);
    });

    test("Book decimal tickets", async () => {

        const response = await request(app)
            .post("/api/events/" + event._id + "/book")
            .set("Authorization", "Bearer " + userToken)
            .send({
                tickets: 1.5
            });

        expect(response.status).toBe(400);
    });

    test("Cannot book more than available seats", async () => {

        const response = await request(app)
            .post("/api/events/" + event._id + "/book")
            .set("Authorization", "Bearer " + userToken)
            .send({
                tickets: 60
            });

        expect(response.status).toBe(400);

        const updatedEvent = await Event.findById(event._id);

        expect(updatedEvent.seatsAvailable).toBe(50);
    });

    test("Cannot book tickets for past event", async () => {

        event.dateTime = new Date(Date.now() - 86400000);

        await event.save();

        const response = await request(app)
            .post("/api/events/" + event._id + "/book")
            .set("Authorization", "Bearer " + userToken)
            .send({
                tickets: 2
            });

        expect(response.status).toBe(400);
    });

    test("User can book tickets successfully", async () => {

        const response = await request(app)
            .post("/api/events/" + event._id + "/book")
            .set("Authorization", "Bearer " + userToken)
            .send({
                tickets: 3
            });

        expect(response.status).toBe(201);
        expect(response.body.booking.tickets).toBe(3);
        expect(response.body.booking.totalPrice).toBe(1500);
        expect(response.body.booking.status).toBe("confirmed");

        const updatedEvent = await Event.findById(event._id);

        expect(updatedEvent.seatsAvailable).toBe(47);

        const savedBooking = await Booking.findById(
            response.body.booking._id
        );

        expect(savedBooking).not.toBeNull();
    });

});

// My Bookings

describe("My Bookings API", () => {

    test("User can view only their bookings", async () => {

        await request(app)
            .post("/api/events/" + event._id + "/book")
            .set("Authorization", "Bearer " + userToken)
            .send({ tickets: 2 })
            .expect(201);

        await request(app)
            .post("/api/events/" + event._id + "/book")
            .set("Authorization", "Bearer " + anotherToken)
            .send({ tickets: 1 })
            .expect(201);

        const response = await request(app)
            .get("/api/bookings/me")
            .set("Authorization", "Bearer " + userToken);

        expect(response.status).toBe(200);
        expect(response.body.bookings.length).toBe(1);
        expect(response.body.bookings[0].tickets).toBe(2);
    });

});

// Cancel Booking

describe("Cancel Booking API", () => {

    let bookingId;

    beforeEach(async () => {

        const response = await request(app)
            .post("/api/events/" + event._id + "/book")
            .set("Authorization", "Bearer " + userToken)
            .send({
                tickets: 2
            })
            .expect(201);

        bookingId = response.body.booking._id;

    });

    test("User can cancel their booking", async () => {

        const response = await request(app)
            .post("/api/bookings/" + bookingId + "/cancel")
            .set("Authorization", "Bearer " + userToken);

        expect(response.status).toBe(200);
        expect(response.body.booking.status).toBe("cancelled");

        const updatedEvent = await Event.findById(event._id);

        expect(updatedEvent.seatsAvailable).toBe(50);
    });

    test("Cannot cancel another user's booking", async () => {

        const response = await request(app)
            .post("/api/bookings/" + bookingId + "/cancel")
            .set("Authorization", "Bearer " + anotherToken);

        expect(response.status).toBe(403);

        const updatedEvent = await Event.findById(event._id);

        expect(updatedEvent.seatsAvailable).toBe(48);
    });

    test("Cannot cancel booking twice", async () => {

        await request(app)
            .post("/api/bookings/" + bookingId + "/cancel")
            .set("Authorization", "Bearer " + userToken)
            .expect(200);

        const response = await request(app)
            .post("/api/bookings/" + bookingId + "/cancel")
            .set("Authorization", "Bearer " + userToken);

        expect(response.status).toBe(400);

        const updatedEvent = await Event.findById(event._id);

        expect(updatedEvent.seatsAvailable).toBe(50);
    });

    test("Cannot cancel after event starts", async () => {

        event.dateTime = new Date(Date.now() - 86400000);

        await event.save();

        const response = await request(app)
            .post("/api/bookings/" + bookingId + "/cancel")
            .set("Authorization", "Bearer " + userToken);

        expect(response.status).toBe(400);

        const updatedEvent = await Event.findById(event._id);

        expect(updatedEvent.seatsAvailable).toBe(48);
    });

});

afterEach(async () => {

    if (mongoose.connection.name === "EventTicketBooking_test"
        && event) {

        await Booking.deleteMany({
            eventId: event._id
        });

        await Event.deleteOne({
            _id: event._id
        });
    }

});

afterAll(async () => {

    if (mongoose.connection.name === "EventTicketBooking_test") {

        if (user) {
            await User.deleteOne({ _id: user._id });
        }

        if (anotherUser) {
            await User.deleteOne({ _id: anotherUser._id });
        }
    }

    await mongoose.disconnect();

});