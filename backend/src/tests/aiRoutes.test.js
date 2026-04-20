const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const jwt = require("jsonwebtoken");
const app = require("../app");
const User = require("../models/User");

// Mock the AI controllers to test route mapping and file uploads
jest.mock("../controllers/aiController", () => ({
    suggestSummary: jest.fn((req, res) => res.json({ success: true })),
    suggestDescription: jest.fn((req, res) => res.json({ success: true })),
    suggestSkills: jest.fn((req, res) => res.json({ success: true })),
    improveSection: jest.fn((req, res) => res.json({ success: true })),
    scoreCV: jest.fn((req, res) => res.json({ success: true })),
    scorePDF: jest.fn((req, res) => {
        if (!req.file) return res.status(400).json({ error: "No file" });
        return res.json({ success: true });
    })
}));

let mongoServer, token;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    const user = await User.create({ username: "AI User", email: "ai@test.com", password: "123", role: "user" });
    token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || "fallback_secret");
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

describe("AI Routes (/api/ai)", () => {
    describe("POST endpoints (without upload)", () => {
        const endpoints = [
            "/api/ai/suggest-summary",
            "/api/ai/suggest-description",
            "/api/ai/suggest-skills",
            "/api/ai/improve-section",
            "/api/ai/score-cv"
        ];

        endpoints.forEach(endpoint => {
            it(`should hit ${endpoint} successfully when authenticated`, async () => {
                const res = await request(app)
                    .post(endpoint)
                    .set("Authorization", `Bearer ${token}`)
                    .send({});
                
                expect(res.statusCode).toBe(200);
                expect(res.body.success).toBe(true);
            });

            it(`should block ${endpoint} without token`, async () => {
                const res = await request(app).post(endpoint).send({});
                expect(res.statusCode).toBe(401);
            });
        });
    });

    describe("POST /api/ai/score-pdf", () => {
        it("should accept multer file upload for cvPdf field", async () => {
            const res = await request(app)
                .post("/api/ai/score-pdf")
                .set("Authorization", `Bearer ${token}`)
                .attach("cvPdf", Buffer.from("dummy pdf info"), "test.pdf");

            expect(res.statusCode).toBe(200);
            expect(res.body.success).toBe(true);
        });

        it("should error if no file attached (as handled by our mock simulation)", async () => {
            const res = await request(app)
                .post("/api/ai/score-pdf")
                .set("Authorization", `Bearer ${token}`);
                
            expect(res.statusCode).toBe(400); // Because we mocked scorePDF to return 400 when !req.file
        });
    });
});
