const { 
  suggestSummary, 
  suggestSkills, 
  suggestDescription, 
  improveSection, 
  scoreCV, 
  scorePDF 
} = require("../controllers/aiController");
const pdfParse = require("pdf-parse");

let mockChatCompletionResponse = {
  choices: [{ message: { content: "Mocked AI Response" } }]
};

jest.mock("@huggingface/inference", () => {
  return {
    HfInference: jest.fn().mockImplementation(() => ({
      chatCompletion: jest.fn().mockImplementation(async () => mockChatCompletionResponse)
    }))
  };
});

jest.mock("pdf-parse", () => {
  return jest.fn();
});

describe("AIController Tests", () => {
  let mockReq, mockRes;

  beforeEach(() => {
    jest.clearAllMocks();
    mockReq = { body: {}, file: undefined };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    // Reset the default mock behavior
    mockChatCompletionResponse = {
      choices: [{ message: { content: "Mocked AI Response" } }]
    };
  });

  describe("suggestSummary", () => {
    it("should return 400 if jobTitle is missing", async () => {
      await suggestSummary(mockReq, mockRes);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Job title is required to generate a summary." });
    });

    it("should generate a suggestion when job title is provided", async () => {
      mockReq.body = { jobTitle: "Software Engineer" };
      await suggestSummary(mockReq, mockRes);
      expect(mockRes.json).toHaveBeenCalledWith({ suggestion: "Mocked AI Response" });
    });
  });

  describe("suggestSkills", () => {
    it("should return 400 if jobTitle is missing", async () => {
      await suggestSkills(mockReq, mockRes);
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it("should parse JSON AI array successfully", async () => {
      mockChatCompletionResponse = {
        choices: [{ message: { content: '["JavaScript", "React"]' } }]
      };

      mockReq.body = { jobTitle: "Frontend Dev" };
      await suggestSkills(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith({ suggestions: ["JavaScript", "React"] });
    });
  });

  describe("suggestDescription", () => {
    it("should return 400 if title is missing", async () => {
      await suggestDescription(mockReq, mockRes);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "A title is required to generate a description." });
    });

    it("should generate a suggestion when title is provided", async () => {
      mockReq.body = { title: "Lead Developer", sectionType: "experience" };
      await suggestDescription(mockReq, mockRes);
      expect(mockRes.json).toHaveBeenCalledWith({ suggestion: "Mocked AI Response" });
    });
  });

  describe("improveSection", () => {
    it("should return 400 if content is missing", async () => {
      await improveSection(mockReq, mockRes);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Content is required to improve." });
    });

    it("should improve section when content is provided", async () => {
      mockReq.body = { content: "I did some coding." };
      await improveSection(mockReq, mockRes);
      expect(mockRes.json).toHaveBeenCalledWith({ suggestion: "Mocked AI Response" });
    });
  });

  describe("scoreCV", () => {
    it("should return 400 if cvData is missing", async () => {
      await scoreCV(mockReq, mockRes);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "CV data is required for scoring." });
    });

    it("should successfully parse standard JSON score structure", async () => {
      const standardMockScore = {
        score: 85,
        categories: [{ name: "Content Quality", score: 85 }],
        strengths: ["Great"],
        improvements: ["Needs work"],
        feedback: "Good CV"
      };

      mockChatCompletionResponse = {
        choices: [{ message: { content: JSON.stringify(standardMockScore) } }]
      };

      mockReq.body = { cvData: { personalInfo: { fullName: "Test User" } } };
      await scoreCV(mockReq, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({ score: 85 }));
    });
  });

  describe("scorePDF", () => {
    it("should return 400 if no file was uploaded", async () => {
      await scorePDF(mockReq, mockRes);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "No PDF file uploaded." });
    });

    it("should return 400 if PDF extraction yields empty text", async () => {
      mockReq.file = { buffer: Buffer.from("dummy") };
      pdfParse.mockResolvedValue({ text: "   " }); // Empty string

      await scorePDF(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Could not extract text from the PDF." });
    });

    it("should score PDF extracted text reliably", async () => {
      mockReq.file = { buffer: Buffer.from("dummy") };
      pdfParse.mockResolvedValue({ text: "Valid Extracted CV Document Data" });

      mockChatCompletionResponse = {
        choices: [{ message: { content: JSON.stringify({ score: 92 }) } }]
      };

      await scorePDF(mockReq, mockRes);
      expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({ score: 92 }));
    });
  });
});
