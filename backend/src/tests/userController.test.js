const { signupUser, loginUser } = require("../controllers/userController");
const User = require("../models/User");
const jwt = require("jsonwebtoken");

jest.mock("../models/User");
jest.mock("jsonwebtoken");

describe("UserController Tests", () => {
  let mockReq, mockRes;

  beforeEach(() => {
    jest.clearAllMocks();
    mockReq = { body: {} };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  describe("signupUser", () => {
    it("should return 400 if required fields are missing", async () => {
      mockReq.body = { username: "test" }; // missing email and password
      await signupUser(mockReq, mockRes);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Missing required fields" });
    });

    it("should return 400 if email already exists", async () => {
      mockReq.body = { username: "test", email: "test@test.com", password: "123" };
      User.findOne.mockResolvedValue({ email: "test@test.com" });
      
      await signupUser(mockReq, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Email already exists" });
    });

    it("should create user successfully", async () => {
      mockReq.body = { username: "test", email: "test@test.com", password: "123" };
      User.findOne.mockResolvedValue(null);
      
      const mockSave = jest.fn().mockResolvedValue({ _id: "1", username: "test" });
      User.mockImplementation(() => ({ save: mockSave }));
      
      await signupUser(mockReq, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({ message: "User created successfully" }));
    });
  });

  describe("loginUser", () => {
    it("should return 400 if login fields are missing", async () => {
      mockReq.body = { email: "test@test.com" }; // missing password
      await loginUser(mockReq, mockRes);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Missing required fields" });
    });

    it("should return 400 if user not found", async () => {
      mockReq.body = { email: "test@test.com", password: "123" };
      User.findOne.mockResolvedValue(null);
      
      await loginUser(mockReq, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "User not found" });
    });

    it("should return 401 if password is wrong", async () => {
      mockReq.body = { email: "test@test.com", password: "wrong" };
      User.findOne.mockResolvedValue({ email: "test@test.com", password: "correct" });
      
      await loginUser(mockReq, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Invalid password" });
    });

    it("should login successfully and return token", async () => {
      mockReq.body = { email: "test@test.com", password: "correct" };
      User.findOne.mockResolvedValue({ _id: "1", username: "test", email: "test@test.com", password: "correct", role: "user" });
      jwt.sign.mockReturnValue("mockToken");
      
      await loginUser(mockReq, mockRes);
      
      expect(jwt.sign).toHaveBeenCalled();
      expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
        message: "Login successful",
        token: "mockToken"
      }));
    });
  });
});
