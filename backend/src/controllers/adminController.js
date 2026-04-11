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

// Get users with pagination and search
exports.getUsers = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.max(1, Math.min(50, parseInt(req.query.limit) || 10));
        const search = req.query.search || "";

        const filter = search
            ? {
                $or: [
                    { username: { $regex: search, $options: "i" } },
                    { email: { $regex: search, $options: "i" } },
                ],
            }
            : {};

        const totalUsers = await User.countDocuments(filter);
        const totalPages = Math.ceil(totalUsers / limit) || 1;
        const safePage = Math.min(page, totalPages);

        const users = await User.find(filter, "username email role createdAt")
            .sort({ createdAt: -1 })
            .skip((safePage - 1) * limit)
            .limit(limit);

        res.json({ users, totalPages, currentPage: safePage, totalUsers });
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
