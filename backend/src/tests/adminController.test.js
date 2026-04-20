const { getAnalytics, getUsers, deleteUser } = require("../controllers/adminController");
const User = require("../models/User");
const CV = require("../models/CV");

jest.mock("../models/User");
jest.mock("../models/CV");

describe("Admin Controller Tests", () => {
    let mockReq;
    let mockRes;

    beforeEach(() => {
        jest.clearAllMocks();
        mockReq = {
            query: {},
            params: {}
        };
        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
    });

    describe("getAnalytics", () => {
        it("should return valid count and avg score", async () => {
            User.countDocuments.mockResolvedValue(10);
            CV.countDocuments.mockResolvedValue(5);
            CV.aggregate.mockResolvedValue([{ _id: null, avgScore: 82.4 }]);

            await getAnalytics(mockReq, mockRes);

            expect(User.countDocuments).toHaveBeenCalled();
            expect(CV.countDocuments).toHaveBeenCalled();
            expect(CV.aggregate).toHaveBeenCalled();

            expect(mockRes.json).toHaveBeenCalledWith({
                userCount: 10,
                cvCount: 5,
                avgScore: 82 // Math.round(82.4)
            });
        });

        it("should handle 0 CVs properly (avgScore 0)", async () => {
            User.countDocuments.mockResolvedValue(2);
            CV.countDocuments.mockResolvedValue(0);
            CV.aggregate.mockResolvedValue([]); // No results when empty

            await getAnalytics(mockReq, mockRes);

            expect(mockRes.json).toHaveBeenCalledWith({
                userCount: 2,
                cvCount: 0,
                avgScore: 0
            });
        });

        it("should return 500 on database error", async () => {
            User.countDocuments.mockRejectedValue(new Error("DB Error"));
            await getAnalytics(mockReq, mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({ error: "DB Error" });
        });
    });

    describe("getUsers", () => {
        it("should handle pagination and return users without search filter", async () => {
            mockReq.query = { page: "1", limit: "10" };

            User.countDocuments.mockResolvedValue(15);
            
            const mockLimit = jest.fn().mockResolvedValue([{ _id: "u1" }, { _id: "u2" }]);
            const mockSkip = jest.fn().mockReturnValue({ limit: mockLimit });
            const mockSort = jest.fn().mockReturnValue({ skip: mockSkip });
            
            User.find.mockReturnValue({ sort: mockSort });

            await getUsers(mockReq, mockRes);

            expect(User.countDocuments).toHaveBeenCalledWith({});
            expect(User.find).toHaveBeenCalledWith({}, "username email role createdAt");
            expect(mockSort).toHaveBeenCalledWith({ createdAt: -1 });
            expect(mockSkip).toHaveBeenCalledWith(0); // page 1 - 1 * 10
            expect(mockLimit).toHaveBeenCalledWith(10);

            expect(mockRes.json).toHaveBeenCalledWith({
                users: [{ _id: "u1" }, { _id: "u2" }],
                totalPages: 2,
                currentPage: 1,
                totalUsers: 15
            });
        });

        it("should correctly compile search boundaries", async () => {
            mockReq.query = { search: "test@domain.com" };

            User.countDocuments.mockResolvedValue(1);
            
            const mockLimit = jest.fn().mockResolvedValue([{ username: "tester", email: "test@domain.com" }]);
            const mockSkip = jest.fn().mockReturnValue({ limit: mockLimit });
            const mockSort = jest.fn().mockReturnValue({ skip: mockSkip });
            
            User.find.mockReturnValue({ sort: mockSort });

            await getUsers(mockReq, mockRes);

            // Filter should include regex patterns
            const expectedFilter = {
                $or: [
                    { username: { $regex: "test@domain.com", $options: "i" } },
                    { email: { $regex: "test@domain.com", $options: "i" } }
                ]
            };

            expect(User.countDocuments).toHaveBeenCalledWith(expectedFilter);
            expect(User.find).toHaveBeenCalledWith(expectedFilter, "username email role createdAt");
            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({ totalUsers: 1 }));
        });

        it("should return 500 on db error in getUsers", async () => {
            User.countDocuments.mockRejectedValue(new Error("Crash"));
            await getUsers(mockReq, mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({ error: "Crash" });
        });
    });

    describe("deleteUser", () => {
        it("should return 404 if user is missing", async () => {
            mockReq.params.id = "invalid";
            User.findById.mockResolvedValue(null);

            await deleteUser(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith({ error: "User not found" });
        });

        it("should delete the user successfully", async () => {
            mockReq.params.id = "valid";
            User.findById.mockResolvedValue({ _id: "valid" });
            User.findByIdAndDelete.mockResolvedValue(true);

            await deleteUser(mockReq, mockRes);

            expect(User.findByIdAndDelete).toHaveBeenCalledWith("valid");
            expect(mockRes.json).toHaveBeenCalledWith({ message: "User deleted successfully" });
        });

        it("should return 500 on delete User error", async () => {
            mockReq.params.id = "valid";
            User.findById.mockRejectedValue(new Error("Delete failure"));
            await deleteUser(mockReq, mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(500);
        });
    });
});
