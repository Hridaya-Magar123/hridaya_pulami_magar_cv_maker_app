const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const jwt = require("jsonwebtoken");
const app = require("../app");
const User = require("../models/User");

jest.mock("../controllers/adminController", () => ({
    getAnalytics: jest.fn((req, res) => res.status(200).json({ stats: "mocked" })),
    getUsers: jest.fn((req, res) => res.status(200).json([{ id: "1" }])),
    deleteUser: jest.fn((req, res) => res.status(200).json({ message: "deleted" }))
}));

let mongoServer, token;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    const user = await User.create({ username: "Admin", email: "admin2@test.com", password: "123", role: "admin" });
    token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || "fallback_secret");
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

describe("Admin Routes (/api/admin)", () => {
    it("GET /api/admin/analytics should be protected and call getAnalytics", async () => {
        const res = await request(app)
            .get("/api/admin/analytics")
            .set("Authorization", `Bearer ${token}`);
            
        expect(res.statusCode).toBe(200);
        expect(res.body.stats).toBe("mocked");
    });

    it("should reject access if no token provided", async () => {
        const res = await request(app).get("/api/admin/analytics");
        expect(res.statusCode).toBe(401);
    });

    it("GET /api/admin/users should be protected and call getUsers", async () => {
        const res = await request(app)
            .get("/api/admin/users")
            .set("Authorization", `Bearer ${token}`);
            
        expect(res.statusCode).toBe(200);
    });
    
    it("DELETE /api/admin/users/123 should be protected and call deleteUser", async () => {
        const res = await request(app)
            .delete("/api/admin/users/123")
            .set("Authorization", `Bearer ${token}`);
            
        expect(res.statusCode).toBe(200);
        expect(res.body.message).toBe("deleted");
    });
});
