const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");

const app = require("../app");
const User = require("../models/User");

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await User.deleteMany();
});

describe("User Auth Routes", () => {

  // SIGNUP
  describe("POST /api/users/signup", () => {

    it("should create user with name, email, password", async () => {
      const res = await request(app)
        .post("/api/users/signup")
        .send({
          username: "Test User",
          email: "test@example.com",
          password: "123456"
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.user).toHaveProperty("email", "test@example.com");
    });

    it("should fail if username is missing", async () => {
      const res = await request(app)
        .post("/api/users/signup")
        .send({
          email: "test@example.com",
          password: "123456"
        });

      expect(res.statusCode).toBe(400);
    });

  });

  // LOGIN
  describe("POST /api/users/login", () => {

    it("should login with correct email and password", async () => {

      // create user first
      await User.create({
        username: "Test User",
        email: "test@example.com",
        password: "123456"
      });

      const res = await request(app)
        .post("/api/users/login")
        .send({
          email: "test@example.com",
          password: "123456"
        });

      expect(res.statusCode).toBe(200);
    });

    it("should fail with wrong password", async () => {

      await User.create({
        username: "Test User",
        email: "test@example.com",
        password: "123456"
      });

      const res = await request(app)
        .post("/api/users/login")
        .send({
          email: "test@example.com",
          password: "wrongpass"
        });

      expect(res.statusCode).toBe(401);
    });

    it("should fail if email is missing", async () => {
      const res = await request(app)
        .post("/api/users/login")
        .send({
          password: "123456"
        });

      expect(res.statusCode).toBe(400);
    });

  });

});