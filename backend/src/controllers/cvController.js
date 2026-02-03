const CV = require("../models/CV");

// Create a new CV
exports.createCV = async (req, res) => {
    try {
        const { title, templateId } = req.body;
        const newCV = new CV({
            user: req.user.id, // Assuming auth middleware adds user to req
            title: title || "My Untitled CV",
            templateId: templateId || "modern",
            themeColor: req.body.themeColor || "#2563eb",
            personalInfo: req.body.personalInfo || {},
            sections: req.body.sections || [
                {
                    id: "education",
                    type: "education",
                    title: "Education",
                    isVisible: true,
                    items: [],
                },
                {
                    id: "experience",
                    type: "experience",
                    title: "Experience",
                    isVisible: true,
                    items: [],
                },
                {
                    id: "skills",
                    type: "skills",
                    title: "Skills",
                    isVisible: true,
                    items: [],
                },
            ],
            score: req.body.score || 0,
        });

        const savedCV = await newCV.save();
        res.status(201).json(savedCV);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get all CVs for the logged-in user
exports.getCVs = async (req, res) => {
    try {
        const cvs = await CV.find({ user: req.user.id }).sort({ updatedAt: -1 });
        res.json(cvs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get a single CV by ID
exports.getCV = async (req, res) => {
    try {
        const cv = await CV.findById(req.params.id);
        if (!cv) return res.status(404).json({ error: "CV not found" });

        // Ensure user owns this CV
        if (cv.user.toString() !== req.user.id) {
            return res.status(403).json({ error: "Not authorized" });
        }

        res.json(cv);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Update a CV
exports.updateCV = async (req, res) => {
    try {
        const { title, templateId, themeColor, personalInfo, sections, score } = req.body;

        let cv = await CV.findById(req.params.id);
        if (!cv) return res.status(404).json({ error: "CV not found" });

        if (cv.user.toString() !== req.user.id) {
            return res.status(403).json({ error: "Not authorized" });
        }

        cv.title = title || cv.title;
        cv.templateId = templateId || cv.templateId;
        cv.themeColor = themeColor || cv.themeColor;
        cv.personalInfo = personalInfo || cv.personalInfo;
        cv.sections = sections || cv.sections;
        if (score !== undefined) cv.score = score;

        const updatedCV = await cv.save();
        res.json(updatedCV);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Delete a CV
exports.deleteCV = async (req, res) => {
    try {
        const cv = await CV.findById(req.params.id);
        if (!cv) return res.status(404).json({ error: "CV not found" });

        if (cv.user.toString() !== req.user.id) {
            return res.status(403).json({ error: "Not authorized" });
        }

        await CV.findByIdAndDelete(req.params.id);
        res.json({ message: "CV deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
