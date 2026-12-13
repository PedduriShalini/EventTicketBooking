const request = require("supertest");
const app = require("../app");
describe("Register API", () => {
    test("It needs to return error if name is missing", async () => {
        const user = {
            email: "testRegister@gmail.com",
            password: "Test@123"
        };
        const res = await request(app)
            .post("/api/auth/register")
            .send(user);
        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Name is required");
    });
});