const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

const {
    suggestSummary,
    suggestDescription,
    suggestSkills,
    improveSection,
    scoreCV,
    scorePDF
} = require("../controllers/aiController");

router.post("/suggest-summary", protect, suggestSummary);
router.post("/suggest-description", protect, suggestDescription);
router.post("/suggest-skills", protect, suggestSkills);
router.post("/improve-section", protect, improveSection);
router.post("/score-cv", protect, scoreCV);
router.post("/score-pdf", protect, upload.single("cvPdf"), scorePDF);

module.exports = router;
