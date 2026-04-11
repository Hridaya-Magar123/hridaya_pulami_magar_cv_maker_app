const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const userRoutes = require("./src/routes/userRoutes");

dotenv.config();
const app = express();

// Enable CORS for frontend origin (local and production)
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({ origin: allowedOrigins, credentials: true }));

app.use(express.json());
app.use("/api/users", userRoutes);
app.use("/api/cvs", require("./src/routes/cvRoutes"));
app.use("/api/admin", require("./src/routes/adminRoutes"));
app.use("/api/templates", require("./src/routes/templateRoutes"));
app.use("/api/ai", require("./src/routes/aiRoutes"));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error(err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));