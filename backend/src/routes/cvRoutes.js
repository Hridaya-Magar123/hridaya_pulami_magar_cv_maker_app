const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
    createCV,
    getCVs,
    getCV,
    updateCV,
    deleteCV
} = require("../controllers/cvController");

router.route("/")
    .post(protect, createCV)
    .get(protect, getCVs);

router.route("/:id")
    .get(protect, getCV)
    .put(protect, updateCV)
    .delete(protect, deleteCV);

module.exports = router;
