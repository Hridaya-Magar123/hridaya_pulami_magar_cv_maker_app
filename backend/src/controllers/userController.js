const User = require("../models/User");

const signupUser = async (req, res) => {
  const { username, email, password, role, adminKey } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log("Duplicate email signup attempt:", email);
      return res.status(400).json({ error: "Email already exists" });
    }

    // Admin validation
    if (role === 'admin') {
      const ADMIN_SECRET = process.env.ADMIN_SECRET;
      if (!ADMIN_SECRET || adminKey !== ADMIN_SECRET) {
        return res.status(403).json({ error: "Invalid Admin Key" });
      }
    }

    const newUser = new User({ username, email, password, role: role || 'user' });
    const savedUser = await newUser.save();

    console.log("User saved successfully:", savedUser);
    res.status(201).json({ message: "User created successfully", user: savedUser });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ error: err.message });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  try {
    const user = await User.findOne({ email });
    if (!user) {
      console.log("Login failed: user not found", email);
      return res.status(400).json({ error: "User not found" });
    }

    if (user.password !== password) {
      console.log("Login failed: invalid password for", email);
      return res.status(401).json({ error: "Invalid password" });
    }

    console.log("Login successful:", user.username);

    // Generate JWT
    const jwt = require("jsonwebtoken");
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || "fallback_secret", {
      expiresIn: "30d",
    });

    res.json({
      message: "Login successful",
      username: user.username,
      role: user.role,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      },
      token
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = { signupUser, loginUser };