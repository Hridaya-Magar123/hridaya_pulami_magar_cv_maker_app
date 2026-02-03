const User = require("../models/User");
const CV = require("../models/CV");

// Get system analytics
exports.getAnalytics = async (req, res) => {
    try {
        const userCount = await User.countDocuments();
        const cvCount = await CV.countDocuments();

        // Calculate average score if there are CVs
        const result = await CV.aggregate([
            { $group: { _id: null, avgScore: { $avg: "$score" } } }
        ]);
        const avgScore = result.length > 0 ? Math.round(result[0].avgScore) : 0;

        res.json({
            userCount,
            cvCount,
            avgScore
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get all users
exports.getUsers = async (req, res) => {
    try {
        const users = await User.find({}, "username email role createdAt");
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Delete user
exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        await User.findByIdAndDelete(req.params.id);
        res.json({ message: "User deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
