const { createTemplate, getTemplates, getTemplate, updateTemplate, deleteTemplate, toggleTemplate } = require("../controllers/templateController");
const CVTemplate = require("../models/CVTemplate");

// Mock the mongoose model
jest.mock("../models/CVTemplate");

describe("Template Controller Tests", () => {
    let mockReq;
    let mockRes;

    beforeEach(() => {
        // Reset mocks before each test
        jest.clearAllMocks();

        mockReq = {
            body: {},
            params: {},
            user: { id: "mockUserId123" }
        };

        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
    });

    describe("createTemplate", () => {
        it("should create a new template successfully", async () => {
            mockReq.body = { name: "Mock Template", layout: "classic" };

            // Mock the save function of the CVTemplate instance
            const mockSave = jest.fn().mockResolvedValue({ _id: "template123", name: "Mock Template", layout: "classic" });
            CVTemplate.mockImplementation(() => ({
                save: mockSave
            }));

            await createTemplate(mockReq, mockRes);

            expect(CVTemplate).toHaveBeenCalledWith(expect.objectContaining({
                name: "Mock Template",
                layout: "classic",
                createdBy: "mockUserId123"
            }));
            expect(mockSave).toHaveBeenCalled();
            expect(mockRes.status).toHaveBeenCalledWith(201);
            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({ _id: "template123" }));
        });

        it("should return 500 on validation or save error", async () => {
            const errorMessage = "Database error";
            CVTemplate.mockImplementation(() => ({
                save: jest.fn().mockRejectedValue(new Error(errorMessage))
            }));

            await createTemplate(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({ error: errorMessage });
        });
    });

    describe("getTemplates", () => {
        it("should return a list of templates", async () => {
            const mockTemplates = [{ _id: "t1", name: "Template 1" }, { _id: "t2", name: "Template 2" }];
            
            // Mock chained mongoose queries using jest chaining
            const mockSort = jest.fn().mockResolvedValue(mockTemplates);
            const mockPopulate = jest.fn().mockReturnValue({ sort: mockSort });
            CVTemplate.find.mockReturnValue({ populate: mockPopulate });

            await getTemplates(mockReq, mockRes);

            expect(CVTemplate.find).toHaveBeenCalled();
            expect(mockPopulate).toHaveBeenCalledWith("createdBy", "username email");
            expect(mockSort).toHaveBeenCalledWith({ createdAt: -1 });
            expect(mockRes.json).toHaveBeenCalledWith(mockTemplates);
        });
    });

    describe("getTemplate", () => {
        it("should return 404 if template not found", async () => {
            mockReq.params.id = "invalidId";
            
            const mockPopulate = jest.fn().mockResolvedValue(null);
            CVTemplate.findById.mockReturnValue({ populate: mockPopulate });

            await getTemplate(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith({ error: "Template not found" });
        });

        it("should return a single template successfully", async () => {
            mockReq.params.id = "validId";
            const mockTemplate = { _id: "validId", name: "My Template" };
            
            const mockPopulate = jest.fn().mockResolvedValue(mockTemplate);
            CVTemplate.findById.mockReturnValue({ populate: mockPopulate });

            await getTemplate(mockReq, mockRes);

            expect(mockRes.json).toHaveBeenCalledWith(mockTemplate);
        });
    });

    describe("updateTemplate", () => {
        it("should return 404 if template not found", async () => {
            mockReq.params.id = "invalidId";
            CVTemplate.findById.mockResolvedValue(null);
            
            await updateTemplate(mockReq, mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith({ error: "Template not found" });
        });

        it("should update and save the template securely", async () => {
            mockReq.params.id = "validId";
            mockReq.body = { name: "New Name" };
            const mockSave = jest.fn().mockResolvedValue({ _id: "validId", name: "New Name" });
            const mockTemplate = { _id: "validId", name: "Old Name", save: mockSave };
            CVTemplate.findById.mockResolvedValue(mockTemplate);

            await updateTemplate(mockReq, mockRes);
            expect(mockTemplate.name).toBe("New Name");
            expect(mockSave).toHaveBeenCalled();
            expect(mockRes.json).toHaveBeenCalledWith({ _id: "validId", name: "New Name" });
        });
    });

    describe("deleteTemplate", () => {
        it("should return 404 if template not found", async () => {
            mockReq.params.id = "invalidId";
            CVTemplate.findById.mockResolvedValue(null);

            await deleteTemplate(mockReq, mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith({ error: "Template not found" });
        });

        it("should delete the template successfully", async () => {
            mockReq.params.id = "validId";
            CVTemplate.findById.mockResolvedValue({ _id: "validId" });
            CVTemplate.findByIdAndDelete.mockResolvedValue(true);

            await deleteTemplate(mockReq, mockRes);
            expect(CVTemplate.findByIdAndDelete).toHaveBeenCalledWith("validId");
            expect(mockRes.json).toHaveBeenCalledWith({ message: "Template deleted successfully" });
        });
    });

    describe("toggleTemplate", () => {
        it("should return 404 if template not found", async () => {
            mockReq.params.id = "invalidId";
            CVTemplate.findById.mockResolvedValue(null);

            await toggleTemplate(mockReq, mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith({ error: "Template not found" });
        });

        it("should toggle the isActive flag and save", async () => {
            mockReq.params.id = "validId";
            const mockSave = jest.fn().mockResolvedValue({ _id: "validId", isActive: false });
            const mockTemplate = { _id: "validId", isActive: true, save: mockSave };
            CVTemplate.findById.mockResolvedValue(mockTemplate);

            await toggleTemplate(mockReq, mockRes);
            expect(mockTemplate.isActive).toBe(false);
            expect(mockSave).toHaveBeenCalled();
            expect(mockRes.json).toHaveBeenCalledWith({ _id: "validId", isActive: false });
        });
    });
});
