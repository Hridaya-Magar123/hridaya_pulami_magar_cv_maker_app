const mongoose = require("mongoose");

const cvSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, default: "My CV" },
    templateId: { type: String, default: "modern" }, // modern, classic, etc.
    themeColor: { type: String, default: "#2563eb" }, // Default blue-600
    personalInfo: {
        fullName: { type: String, default: "" },
        email: { type: String, default: "" },
        phone: { type: String, default: "" },
        address: { type: String, default: "" },
        summary: { type: String, default: "" },
        jobTitle: { type: String, default: "" },
    },
    sections: [
        {
            id: { type: String },
            type: { type: String }, // education, experience, skills, custom
            title: { type: String },
            isVisible: { type: Boolean, default: true },
            items: [
                {
                    id: { type: String },
                    title: { type: String }, // e.g., Company or School
                    subtitle: { type: String }, // e.g., Degree or Role
                    date: { type: String },
                    description: { type: String },
                },
            ],
        },
    ],
    score: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

cvSchema.pre("save", function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model("CV", cvSchema);
