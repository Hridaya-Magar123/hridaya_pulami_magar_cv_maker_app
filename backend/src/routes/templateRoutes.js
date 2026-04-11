const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");
const {
    createTemplate,
    getTemplates,
    getTemplate,
    updateTemplate,
    deleteTemplate,
    toggleTemplate,
} = require("../controllers/templateController");

// Public (authenticated) routes
router.get("/", protect, getTemplates);
router.get("/:id", protect, getTemplate);

// Admin-only routes
router.post("/", protect, adminOnly, createTemplate);
router.put("/:id", protect, adminOnly, updateTemplate);
router.delete("/:id", protect, adminOnly, deleteTemplate);
router.patch("/:id/toggle", protect, adminOnly, toggleTemplate);

module.exports = router;
