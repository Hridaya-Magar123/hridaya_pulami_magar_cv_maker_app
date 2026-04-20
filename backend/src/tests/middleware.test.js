const { adminOnly } = require("../middleware/adminMiddleware");
const { protect } = require("../middleware/authMiddleware");
const errorHandler = require("../middleware/errorHandler");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

jest.mock("jsonwebtoken");
jest.mock("../models/User");

describe("Middleware Tests", () => {
    let mockReq, mockRes, mockNext;

    beforeEach(() => {
        jest.clearAllMocks();
        mockReq = {
            headers: {},
            user: {}
        };
        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
        mockNext = jest.fn();
    });

    describe("adminMiddleware (adminOnly)", () => {
        it("should call next() if user is admin", () => {
            mockReq.user.role = "admin";
            adminOnly(mockReq, mockRes, mockNext);
            expect(mockNext).toHaveBeenCalled();
            expect(mockRes.status).not.toHaveBeenCalled();
        });

        it("should return 403 if user is not admin", () => {
            mockReq.user.role = "user";
            adminOnly(mockReq, mockRes, mockNext);
            expect(mockNext).not.toHaveBeenCalled();
            expect(mockRes.status).toHaveBeenCalledWith(403);
            expect(mockRes.json).toHaveBeenCalledWith({ error: "Access denied. Admin privileges required." });
        });

        it("should return 403 if user is missing", () => {
            mockReq.user = undefined;
            adminOnly(mockReq, mockRes, mockNext);
            expect(mockNext).not.toHaveBeenCalled();
            expect(mockRes.status).toHaveBeenCalledWith(403);
            expect(mockRes.json).toHaveBeenCalledWith({ error: "Access denied. Admin privileges required." });
        });
    });

    describe("authMiddleware (protect)", () => {
        it("should return 401 if no authorization header is present", async () => {
            await protect(mockReq, mockRes, mockNext);
            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith({ error: "Not authorized, no token" });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it("should return 401 if token is invalid or verify fails", async () => {
            mockReq.headers.authorization = "Bearer invalidtoken";
            jwt.verify.mockImplementation(() => { throw new Error("Invalid token"); });

            await protect(mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith({ error: "Not authorized, token failed" });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it("should call next() when token is valid", async () => {
            mockReq.headers.authorization = "Bearer validtoken";
            jwt.verify.mockReturnValue({ id: "user123" });
            
            const mockSelect = jest.fn().mockResolvedValue({ _id: "user123", username: "Test User" });
            User.findById.mockReturnValue({ select: mockSelect });

            await protect(mockReq, mockRes, mockNext);

            expect(jwt.verify).toHaveBeenCalledWith("validtoken", expect.any(String));
            expect(User.findById).toHaveBeenCalledWith("user123");
            expect(mockSelect).toHaveBeenCalledWith("-password");
            expect(mockReq.user).toBeDefined();
            expect(mockNext).toHaveBeenCalled();
        });
    });

    describe("errorHandler", () => {
        let mockConsoleError;

        beforeAll(() => {
            mockConsoleError = jest.spyOn(console, "error").mockImplementation(() => {});
        });

        afterAll(() => {
            mockConsoleError.mockRestore();
        });

        it("should return 500 for generic unhandled errors", () => {
            const err = new Error("Generic server fault");
            errorHandler(err, mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({ success: false, error: "Generic server fault" });
            expect(mockConsoleError).toHaveBeenCalled();
        });

        it("should return 404 for mongoose CastError (bad ObjectId)", () => {
            const err = new Error("Cast fault");
            err.name = "CastError";
            errorHandler(err, mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith({ success: false, error: "Resource not found" });
        });

        it("should return 400 for mongoose duplicate key error", () => {
            const err = new Error("Duplicate key");
            err.code = 11000;
            errorHandler(err, mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({ success: false, error: "Duplicate field value entered" });
        });

        it("should return 400 for Mongoose ValidationError", () => {
            const err = new Error("Validation Failed");
            err.name = "ValidationError";
            err.errors = {
                field1: { message: "Path `field1` is required." },
                field2: { message: "Path `field2` is invalid." }
            };
            errorHandler(err, mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({ success: false, error: "Path `field1` is required., Path `field2` is invalid." });
        });
    });
});
