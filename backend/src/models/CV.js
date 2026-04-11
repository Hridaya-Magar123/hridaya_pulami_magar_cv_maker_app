const mongoose = require("mongoose");

const cvSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, default: "My CV" },
    templateId: { type: String, default: "modern" },
    themeColor: { type: String, default: "#2563eb" },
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
            type: { type: String },
            title: { type: String },
            isVisible: { type: Boolean, default: true },
            spacing: {
                marginTop: { type: Number, default: 0 },
                marginBottom: { type: Number, default: 0 },
                paddingLeft: { type: Number, default: 0 },
                paddingRight: { type: Number, default: 0 },
            },
            items: [
                {
                    id: { type: String },
                    title: { type: String },
                    subtitle: { type: String },
                    date: { type: String },
                    startDate: { type: String },
                    endDate: { type: String },
                    currentlyEmployed: { type: Boolean, default: false },
                    currentlyStudying: { type: Boolean, default: false },
                    location: { type: String },
                    company: { type: String },
                    description: { type: String },
                    url: { type: String },
                    level: { type: String },
                    email: { type: String },
                    phone: { type: String },
                    socialLink: { type: String },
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
