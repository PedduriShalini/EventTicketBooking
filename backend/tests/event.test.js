require("dotenv").config({ quiet: true });

const request = require("supertest");
const app = require("../app");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Event = require("../models/Event");

let adminToken;
let userToken;

const adminEmail = "admin-test@example.com";
const userEmail = "user-test@example.com";

beforeAll(async () => {

    if (!process.env.MONGO_URI_TEST) {
        throw new Error("Test database URI is missing");
    }

    await mongoose.connect(process.env.MONGO_URI_TEST, {
        dbName: "EventTicketBooking_test"
    });

    await User.init();
    await Event.init();

    const hashedPassword = await bcrypt.hash("Test@123", 10);

    await User.create({
        name: "Admin",
        email: adminEmail,
        password: hashedPassword,
        role: "admin"
    });

    await User.create({
        name: "Shalini",
        email: userEmail,
        password: hashedPassword,
        role: "user"
    });

    const admin = await request(app)
        .post("/api/auth/login")
        .send({
            email: adminEmail,
            password: "Test@123"
        })
        .expect(200);

    adminToken = admin.body.token;

    const user = await request(app)
        .post("/api/auth/login")
        .send({
            email: userEmail,
            password: "Test@123"
        })
        .expect(200);

    userToken = user.body.token;

}, 30000);

const event = {
    eventCode: "EVT101",
    name: "Music Concert",
    venue: "Hyderabad",
    category: "concert",
    dateTime: new Date(Date.now() + 86400000),
    ticketPrice: 500,
    seatsAvailable: 100
};

const secondEvent = {
    eventCode: "EVT102",
    name: "Cricket Match",
    venue: "Chennai",
    category: "sports",
    dateTime: new Date(Date.now() + 10 * 86400000),
    ticketPrice: 1000,
    seatsAvailable: 200
};

// Create Event

describe("Create Event API", () => {

    test("Create event without token", async () => {

        const response = await request(app)
            .post("/api/events")
            .send(event);

        expect(response.status).toBe(401);
    });

    test("Normal user cannot create event", async () => {

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", "Bearer " + userToken)
            .send(event);

        expect(response.status).toBe(403);
    });

    test("Create event without required fields", async () => {

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", "Bearer " + adminToken)
            .send({
                name: "Music Concert"
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            "All fields are required"
        );
    });

    test("Admin can create event successfully", async () => {

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", "Bearer " + adminToken)
            .send(event);

        expect(response.status).toBe(201);
        expect(response.body.event.eventCode).toBe("EVT101");
        expect(response.body.event.name).toBe("Music Concert");
        expect(response.body.event.venue).toBe("Hyderabad");
    });

    test("Create event with existing event code", async () => {

        await request(app)
            .post("/api/events")
            .set("Authorization", "Bearer " + adminToken)
            .send(event)
            .expect(201);

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", "Bearer " + adminToken)
            .send(event);

        expect(response.status).toBe(409);
        expect(response.body.message).toBe(
            "Event code already exists"
        );
    });

});

// Get Events

describe("Get Events API", () => {

    test("User can view only upcoming events", async () => {

        await Event.create(event);

        await Event.create({
            ...secondEvent,
            dateTime: new Date(Date.now() - 86400000)
        });

        const response = await request(app)
            .get("/api/events")
            .set("Authorization", "Bearer " + userToken);

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body.events)).toBe(true);
        expect(response.body.events.length).toBe(1);
        expect(response.body.events[0].name).toBe("Music Concert");
    });

});

// Update Event

describe("Update Event API", () => {

    test("Normal user cannot update event", async () => {

        const newEvent = await Event.create(event);

        const response = await request(app)
            .put("/api/events/" + newEvent._id)
            .set("Authorization", "Bearer " + userToken)
            .send({
                name: "Dance Concert"
            });

        expect(response.status).toBe(403);
    });

    test("Admin can update event successfully", async () => {

        const newEvent = await Event.create(event);

        const response = await request(app)
            .put("/api/events/" + newEvent._id)
            .set("Authorization", "Bearer " + adminToken)
            .send({
                name: "Dance Concert",
                ticketPrice: 700
            });

        expect(response.status).toBe(200);
        expect(response.body.event.name).toBe("Dance Concert");
        expect(response.body.event.ticketPrice).toBe(700);
    });

    test("Update event which does not exist", async () => {

        const eventId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .put("/api/events/" + eventId)
            .set("Authorization", "Bearer " + adminToken)
            .send({
                name: "Dance Concert"
            });

        expect(response.status).toBe(404);
        expect(response.body.message).toBe("Event not found");
    });

    test("Update event with existing event code", async () => {

        await Event.create(event);

        const newEvent = await Event.create(secondEvent);

        const response = await request(app)
            .put("/api/events/" + newEvent._id)
            .set("Authorization", "Bearer " + adminToken)
            .send({
                eventCode: "EVT101"
            });

        expect(response.status).toBe(409);
        expect(response.body.message).toBe(
            "Event code already exists"
        );
    });

});

// Delete Event

describe("Delete Event API", () => {

    test("Normal user cannot delete event", async () => {

        const newEvent = await Event.create(event);

        const response = await request(app)
            .delete("/api/events/" + newEvent._id)
            .set("Authorization", "Bearer " + userToken);

        expect(response.status).toBe(403);
    });

    test("Admin can delete event successfully", async () => {

        const newEvent = await Event.create(event);

        const response = await request(app)
            .delete("/api/events/" + newEvent._id)
            .set("Authorization", "Bearer " + adminToken);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe(
            "Event deleted successfully"
        );

        const deletedEvent = await Event.findById(newEvent._id);

        expect(deletedEvent).toBeNull();
    });

    test("Delete event which does not exist", async () => {

        const eventId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .delete("/api/events/" + eventId)
            .set("Authorization", "Bearer " + adminToken);

        expect(response.status).toBe(404);
        expect(response.body.message).toBe("Event not found");
    });

});

// Search Events

describe("Search Events API", () => {

    beforeEach(async () => {

        await Event.create(event);
        await Event.create(secondEvent);

    });

    test("Search event by name", async () => {

        const response = await request(app)
            .get("/api/events/search")
            .set("Authorization", "Bearer " + userToken)
            .query({
                name: "Music"
            });

        expect(response.status).toBe(200);
        expect(response.body.events.length).toBe(1);
        expect(response.body.events[0].name).toBe("Music Concert");
    });

    test("Search event by venue", async () => {

        const response = await request(app)
            .get("/api/events/search")
            .set("Authorization", "Bearer " + userToken)
            .query({
                venue: "Hyderabad"
            });

        expect(response.status).toBe(200);
        expect(response.body.events.length).toBe(1);
        expect(response.body.events[0].venue).toBe("Hyderabad");
    });

    test("Search event by category", async () => {

        const response = await request(app)
            .get("/api/events/search")
            .set("Authorization", "Bearer " + userToken)
            .query({
                category: "sports"
            });

        expect(response.status).toBe(200);
        expect(response.body.events.length).toBe(1);
        expect(response.body.events[0].category).toBe("sports");
    });

    test("Search event by price range", async () => {

        const response = await request(app)
            .get("/api/events/search")
            .set("Authorization", "Bearer " + userToken)
            .query({
                minPrice: 300,
                maxPrice: 600
            });

        expect(response.status).toBe(200);
        expect(response.body.events.length).toBe(1);
        expect(response.body.events[0].ticketPrice).toBe(500);
    });

    test("Search event by date range", async () => {

        const from = new Date();

        const to = new Date(Date.now() + 5 * 86400000);

        const response = await request(app)
            .get("/api/events/search")
            .set("Authorization", "Bearer " + userToken)
            .query({
                from: from.toISOString(),
                to: to.toISOString()
            });

        expect(response.status).toBe(200);
        expect(response.body.events.length).toBe(1);
        expect(response.body.events[0].name).toBe("Music Concert");
    });

    test("Search events using multiple filters", async () => {

        const response = await request(app)
            .get("/api/events/search")
            .set("Authorization", "Bearer " + userToken)
            .query({
                category: "concert",
                venue: "Hyderabad",
                maxPrice: 600
            });

        expect(response.status).toBe(200);
        expect(response.body.events.length).toBe(1);
        expect(response.body.events[0].name).toBe("Music Concert");
    });

});

// Remove test events after each test

afterEach(async () => {

    if (mongoose.connection.name === "EventTicketBooking_test") {

        await Event.deleteOne({ eventCode: "EVT101" });
        await Event.deleteOne({ eventCode: "EVT102" });

    }

});

// Remove test users and disconnect database

afterAll(async () => {

    if (mongoose.connection.name === "EventTicketBooking_test") {

        await User.deleteOne({ email: adminEmail });
        await User.deleteOne({ email: userEmail });

    }

    await mongoose.disconnect();

});