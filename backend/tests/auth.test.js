require("dotenv").config({ quiet: true });

const request = require("supertest");
const app = require("../app");
const mongoose = require("mongoose");
const User = require("../models/User");

beforeAll(async () => {
    if (!process.env.MONGO_URI_TEST) {
        throw new Error("MONGO_URI_TEST is missing");
    }

    await mongoose.connect(process.env.MONGO_URI_TEST, {
        dbName: "EventTicketBooking_test"
    });

    await User.init();
}, 30000);

afterEach(async () => {
    if (
        mongoose.connection.readyState === 1 &&
        mongoose.connection.name === "EventTicketBooking_test"
    ) {
        await User.deleteMany({
            email: "test@example.com"
        });
    }
});

afterAll(async () => {
    await mongoose.disconnect();
});

describe("Register API", () => {

    test("Register without name", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                email: "test@example.com",
                password: "Test@123"
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe("Name is required");
    });

    test("Register without email", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Shalini",
                password: "Test@123"
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe("Email is required");
    });

    test("Register without password", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Shalini",
                email: "test@example.com"
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe("Password is required");
    });

    test("Register with invalid email", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Shalini",
                email: "testgmail.com",
                password: "Test@123"
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe("Invalid email address");
    });

    test("Register with short password", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Shalini",
                email: "test@example.com",
                password: "123"
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            "Password must be at least 6 characters"
        );
    });

    test("Register with valid details", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Shalini",
                email: "test@example.com",
                password: "Test@123"
            });

        expect(response.status).toBe(201);
        expect(response.body.message).toBe(
            "User registered successfully"
        );
    });

    test("Register with existing email", async () => {
        const user = {
            name: "Shalini",
            email: "test@example.com",
            password: "Test@123"
        };

        await request(app)
            .post("/api/auth/register")
            .send(user)
            .expect(201);

        const response = await request(app)
            .post("/api/auth/register")
            .send(user);

        expect(response.status).toBe(409);
        expect(response.body.message).toBe("User already exists");
    });

});

describe("Login API", () => {

    test("Login without email", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                password: "Test@123"
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe("Email is required");
    });

    test("Login without password", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "test@example.com"
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe("Password is required");
    });

    test("Login with unregistered email", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "unknown@example.com",
                password: "Test@123"
            });

        expect(response.status).toBe(401);
        expect(response.body.message).toBe(
            "Invalid email or password"
        );
    });

    test("Login with incorrect password", async () => {
        await request(app)
            .post("/api/auth/register")
            .send({
                name: "Shalini",
                email: "test@example.com",
                password: "Test@123"
            })
            .expect(201);

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "test@example.com",
                password: "Wrong@123"
            });

        expect(response.status).toBe(401);
        expect(response.body.message).toBe(
            "Invalid email or password"
        );
    });

    test("Login with valid email and password", async () => {
        await request(app)
            .post("/api/auth/register")
            .send({
                name: "Shalini",
                email: "test@example.com",
                password: "Test@123"
            })
            .expect(201);

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "test@example.com",
                password: "Test@123"
            });

        expect(response.status).toBe(200);
        expect(response.body.message).toBe("Login successful");
        expect(response.body.token).toBeDefined();
    });

});