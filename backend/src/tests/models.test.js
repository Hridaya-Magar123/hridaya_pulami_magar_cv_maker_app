const mongoose = require("mongoose");
const User = require("../models/User");
const CV = require("../models/CV");
const CVTemplate = require("../models/CVTemplate");

describe("Database Models & Schemas Validation", () => {
  describe("User Model Validation", () => {
    it("should successfully validate when given required fields", () => {
      const user = new User({
        username: "testuser",
        email: "test@example.com",
        password: "securepassword",
      });
      const err = user.validateSync();
      expect(err).toBeUndefined();
    });

    it("should fail validation when missing required fields (email, password)", () => {
      const user = new User({ username: "testuser" });
      const err = user.validateSync();
      expect(err).toBeDefined();
      expect(err.errors.email).toBeDefined();
      expect(err.errors.password).toBeDefined();
    });
  });

  describe("CV Model Validation", () => {
    it("should successfully validate when given required user reference", () => {
      const cv = new CV({
        user: new mongoose.Types.ObjectId(),
        title: "Software Engineer CV",
      });
      const err = cv.validateSync();
      expect(err).toBeUndefined();
    });

    it("should fail validation when user reference is missing", () => {
      const cv = new CV({ title: "No user CV" });
      const err = cv.validateSync();
      expect(err).toBeDefined();
      expect(err.errors.user).toBeDefined();
    });
  });

  describe("CVTemplate Model Validation", () => {
    it("should successfully validate when given required fields (name, createdBy)", () => {
      const template = new CVTemplate({
        name: "Standard Template",
        createdBy: new mongoose.Types.ObjectId(),
      });
      const err = template.validateSync();
      expect(err).toBeUndefined();
    });

    it("should fail validation when required fields are missing", () => {
      const template = new CVTemplate({ description: "Empty template" });
      const err = template.validateSync();
      expect(err).toBeDefined();
      expect(err.errors.name).toBeDefined();
      expect(err.errors.createdBy).toBeDefined();
    });

    it("should fail validation if an invalid enum value is provided for layout", () => {
      const template = new CVTemplate({
        name: "Invalid layout Template",
        layout: "unsupported_layout",
        createdBy: new mongoose.Types.ObjectId(),
      });
      const err = template.validateSync();
      expect(err).toBeDefined();
      expect(err.errors.layout).toBeDefined();
      expect(err.errors.layout.properties.message).toContain("`unsupported_layout` is not a valid enum value for path `layout`");
    });
  });
});
