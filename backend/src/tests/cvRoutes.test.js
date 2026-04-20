const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const jwt = require("jsonwebtoken");

const app = require("../app");
const User = require("../models/User");
const CV = require("../models/CV");

let mongoServer;
let token;
let testUser;

beforeAll(async () => {
    // Setup in-memory MongoDB
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    // Create a test user
    testUser = await User.create({
        username: "Route Tester",
        email: "route_cv@test.com",
        password: "password123",
        role: "user"
    });

    // Generate JWT token for testUser
    token = jwt.sign(
        { id: testUser._id, role: testUser.role },
        process.env.JWT_SECRET || "fallback_secret",
        { expiresIn: "10m" }
    );
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

afterEach(async () => {
    await CV.deleteMany({});
});

describe("CV Routes (/api/cvs)", () => {

    describe("POST /api/cvs", () => {
        it("should create a new CV successfully", async () => {
            const res = await request(app)
                .post("/api/cvs")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    title: "Integration Test CV",
                    templateId: "vibrant"
                });

            expect(res.statusCode).toBe(201);
            expect(res.body.title).toBe("Integration Test CV");
            expect(res.body.user).toBe(testUser._id.toString());
        });

        it("should fail without auth token", async () => {
            const res = await request(app)
                .post("/api/cvs")
                .send({ title: "No Auth CV" });

            expect(res.statusCode).toBe(401);
        });
    });

    describe("GET /api/cvs", () => {
        it("should retrieve a list of CVs for the user", async () => {
            await CV.create({ user: testUser._id, title: "My CV 1" });
            await CV.create({ user: testUser._id, title: "My CV 2" });

            const res = await request(app)
                .get("/api/cvs")
                .set("Authorization", `Bearer ${token}`);

            expect(res.statusCode).toBe(200);
            expect(res.body).toHaveLength(2);
            expect(res.body[0].title).toBeTruthy();
        });
    });

    describe("GET /api/cvs/:id", () => {
        it("should retrieve a single CV if authorized", async () => {
            const cv = await CV.create({ user: testUser._id, title: "Target CV" });

            const res = await request(app)
                .get(`/api/cvs/${cv._id}`)
                .set("Authorization", `Bearer ${token}`);

            expect(res.statusCode).toBe(200);
            expect(res.body.title).toBe("Target CV");
        });

        it("should return 403 if trying to fetch another user's CV", async () => {
            // Create another dummy user and CV
            const dummyUser = await User.create({ username: "Dummy", email: "dummy@test.com", password: "123" });
            const dummyCV = await CV.create({ user: dummyUser._id, title: "Dummy's CV" });

            const res = await request(app)
                .get(`/api/cvs/${dummyCV._id}`)
                .set("Authorization", `Bearer ${token}`); // Requesting with testUser token

            expect(res.statusCode).toBe(403);
            expect(res.body.error).toBe("Not authorized");
        });

        it("should return 404 for invalid ObjectId", async () => {
            const dummyObjectId = new mongoose.Types.ObjectId();
            const res = await request(app)
                .get(`/api/cvs/${dummyObjectId}`)
                .set("Authorization", `Bearer ${token}`);

            expect(res.statusCode).toBe(404);
        });
    });

    describe("PUT /api/cvs/:id", () => {
        it("should update user's CV successfully", async () => {
            const cv = await CV.create({ user: testUser._id, title: "Old Title" });

            const res = await request(app)
                .put(`/api/cvs/${cv._id}`)
                .set("Authorization", `Bearer ${token}`)
                .send({ title: "Updated Title" });

            expect(res.statusCode).toBe(200);
            expect(res.body.title).toBe("Updated Title");

            // Direct check
            const updatedInDb = await CV.findById(cv._id);
            expect(updatedInDb.title).toBe("Updated Title");
        });
    });

    describe("DELETE /api/cvs/:id", () => {
        it("should delete CV successfully", async () => {
            const cv = await CV.create({ user: testUser._id, title: "To Delete CV" });

            const res = await request(app)
                .delete(`/api/cvs/${cv._id}`)
                .set("Authorization", `Bearer ${token}`);

            expect(res.statusCode).toBe(200);
            expect(res.body.message).toBe("CV deleted successfully");

            // Assure it got removed
            const checkCv = await CV.findById(cv._id);
            expect(checkCv).toBeNull();
        });
    });

});
