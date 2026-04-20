const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const jwt = require("jsonwebtoken");
const app = require("../app");
const User = require("../models/User");
const CVTemplate = require("../models/CVTemplate");

let mongoServer, adminToken, userToken, adminId;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    const admin = await User.create({ username: "Admin", email: "admin@test.com", password: "123", role: "admin" });
    adminId = admin._id;
    adminToken = jwt.sign({ id: admin._id, role: admin.role }, process.env.JWT_SECRET || "fallback_secret");

    const user = await User.create({ username: "User", email: "user@test.com", password: "123", role: "user" });
    userToken = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || "fallback_secret");
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

afterEach(async () => {
    await CVTemplate.deleteMany({});
});

describe("Template Routes (/api/templates)", () => {
    describe("GET /api/templates", () => {
        it("should allow regular users to fetch templates", async () => {
            await CVTemplate.create({ name: "T1", createdBy: adminId });
            
            const res = await request(app)
                .get("/api/templates")
                .set("Authorization", `Bearer ${userToken}`);
                
            expect(res.statusCode).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
        });
    });

    describe("POST /api/templates", () => {
        it("should reject non-admin users", async () => {
            const res = await request(app)
                .post("/api/templates")
                .set("Authorization", `Bearer ${userToken}`)
                .send({ name: "Hacker Template" });
                
            expect(res.statusCode).toBe(403);
            expect(res.body.error).toMatch(/Admin privileges required/);
        });

        it("should allow admin users to create templates", async () => {
            const res = await request(app)
                .post("/api/templates")
                .set("Authorization", `Bearer ${adminToken}`)
                .send({ name: "Official Template", layout: "classic" });
                
            expect(res.statusCode).toBe(201);
            expect(res.body.name).toBe("Official Template");
        });
    });
});
