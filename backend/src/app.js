const express = require("express");
const cors = require("cors");

const app = express();

// Enable CORS for frontend origin (local, production, and Vercel previews)
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL
].filter(Boolean);

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (origin.includes("localhost") || origin.endsWith(".vercel.app") || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());

app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/cvs", require("./routes/cvRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/templates", require("./routes/templateRoutes"));
app.use("/api/ai", require("./routes/aiRoutes"));

module.exports = app;