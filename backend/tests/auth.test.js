const request = require("supertest");
const app = require("../app");

test("Register without name", async () => {

    const response = await request(app)
        .post("/api/auth/register")
        .send({
            email: "testRegister@gmail.com",
            password: "Test@123"
        });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Name is required");
});