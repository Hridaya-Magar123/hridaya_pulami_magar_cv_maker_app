const { createCV, getCVs, getCV, updateCV, deleteCV } = require("../controllers/cvController");
const CV = require("../models/CV");

jest.mock("../models/CV");

describe("CVController Tests", () => {
  let mockReq, mockRes;

  beforeEach(() => {
    jest.clearAllMocks();
    mockReq = {
      body: {},
      params: {},
      user: { id: "user123" }
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  describe("createCV", () => {
    it("should create CV successfully", async () => {
      mockReq.body = { title: "Dev CV", templateId: "modern" };
      const mockSave = jest.fn().mockResolvedValue({ _id: "cv123", title: "Dev CV", user: "user123" });
      CV.mockImplementation(() => ({ save: mockSave }));

      await createCV(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({ _id: "cv123" }));
    });
  });

  describe("getCVs", () => {
    it("should retrieve correctly sorted CVs for logged-in user", async () => {
      const mockResult = [{ _id: "cv1" }, { _id: "cv2" }];
      const mockSort = jest.fn().mockResolvedValue(mockResult);
      CV.find.mockReturnValue({ sort: mockSort });

      await getCVs(mockReq, mockRes);

      expect(CV.find).toHaveBeenCalledWith({ user: "user123" });
      expect(mockSort).toHaveBeenCalledWith({ updatedAt: -1 });
      expect(mockRes.json).toHaveBeenCalledWith(mockResult);
    });
  });

  describe("getCV", () => {
    it("should return 404 if CV not found", async () => {
      mockReq.params.id = "invalidId";
      CV.findById.mockResolvedValue(null);

      await getCV(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "CV not found" });
    });

    it("should return 403 if user does not own CV", async () => {
      mockReq.params.id = "cv123";
      CV.findById.mockResolvedValue({ _id: "cv123", user: "otherUser" });

      await getCV(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Not authorized" });
    });

    it("should return CV successfully", async () => {
      mockReq.params.id = "cv123";
      const validCV = { _id: "cv123", user: "user123", title: "My CV" };
      
      // Override toString locally for ownership check
      validCV.user = { toString: () => "user123" };
      
      CV.findById.mockResolvedValue(validCV);

      await getCV(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith(validCV);
    });
  });
});
