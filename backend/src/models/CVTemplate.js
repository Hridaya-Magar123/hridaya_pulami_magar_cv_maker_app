const mongoose = require("mongoose");

const cvTemplateSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, default: "" },
    layout: {
        type: String,
        enum: ["modern", "classic", "vibrant", "minimal", "executive"],
        default: "modern",
    },
    themeColor: { type: String, default: "#2563eb" },
    fontFamily: { type: String, default: "Inter" },
    sections: [
        {
            id: { type: String },
            type: { type: String },
            title: { type: String },
            isVisible: { type: Boolean, default: true },
            order: { type: Number, default: 0 },
            spacing: {
                marginTop: { type: Number, default: 0 },
                marginBottom: { type: Number, default: 0 },
                paddingLeft: { type: Number, default: 0 },
                paddingRight: { type: Number, default: 0 },
            },
        },
    ],
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

cvTemplateSchema.pre("save", function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model("CVTemplate", cvTemplateSchema);
