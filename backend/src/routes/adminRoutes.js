const express = require("express");
const router = express.Router();
const { getAnalytics, getUsers, deleteUser } = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");

router.get("/analytics", protect, getAnalytics);
router.get("/users", protect, getUsers);
router.delete("/users/:id", protect, deleteUser);

module.exports = router;
