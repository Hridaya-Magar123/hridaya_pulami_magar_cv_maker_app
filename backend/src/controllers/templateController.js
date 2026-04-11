const CVTemplate = require("../models/CVTemplate");

// Create a new CV template (admin only)
exports.createTemplate = async (req, res) => {
    try {
        const { name, description, layout, themeColor, fontFamily, sections, isActive } = req.body;

        const template = new CVTemplate({
            name,
            description,
            layout: layout || "modern",
            themeColor: themeColor || "#2563eb",
            fontFamily: fontFamily || "Inter",
            sections: sections || [
                { id: "experience", type: "experience", title: "Work Experience", isVisible: true, order: 0 },
                { id: "education", type: "education", title: "Education", isVisible: true, order: 1 },
                { id: "skills", type: "skills", title: "Skills", isVisible: true, order: 2 },
            ],
            isActive: isActive !== undefined ? isActive : true,
            createdBy: req.user.id,
        });

        const saved = await template.save();
        res.status(201).json(saved);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get all templates
exports.getTemplates = async (req, res) => {
    try {
        const templates = await CVTemplate.find()
            .populate("createdBy", "username email")
            .sort({ createdAt: -1 });
        res.json(templates);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get a single template
exports.getTemplate = async (req, res) => {
    try {
        const template = await CVTemplate.findById(req.params.id)
            .populate("createdBy", "username email");
        if (!template) return res.status(404).json({ error: "Template not found" });
        res.json(template);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Update a template (admin only)
exports.updateTemplate = async (req, res) => {
    try {
        const { name, description, layout, themeColor, fontFamily, sections, isActive } = req.body;

        const template = await CVTemplate.findById(req.params.id);
        if (!template) return res.status(404).json({ error: "Template not found" });

        if (name !== undefined) template.name = name;
        if (description !== undefined) template.description = description;
        if (layout !== undefined) template.layout = layout;
        if (themeColor !== undefined) template.themeColor = themeColor;
        if (fontFamily !== undefined) template.fontFamily = fontFamily;
        if (sections !== undefined) template.sections = sections;
        if (isActive !== undefined) template.isActive = isActive;

        const updated = await template.save();
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Delete a template (admin only)
exports.deleteTemplate = async (req, res) => {
    try {
        const template = await CVTemplate.findById(req.params.id);
        if (!template) return res.status(404).json({ error: "Template not found" });

        await CVTemplate.findByIdAndDelete(req.params.id);
        res.json({ message: "Template deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Toggle template active status (admin only)
exports.toggleTemplate = async (req, res) => {
    try {
        const template = await CVTemplate.findById(req.params.id);
        if (!template) return res.status(404).json({ error: "Template not found" });

        template.isActive = !template.isActive;
        const updated = await template.save();
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
