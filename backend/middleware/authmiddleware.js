// middleware/authMiddleware.js

const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    // 🔹 Header se token lena
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "No token provided ❌"
      });
    }

    // 🔹 "Bearer token" me se token nikaal
    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Invalid token format ❌"
      });
    }

    // 🔹 Token verify kar
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    // 🔥 User data attach kar
    req.user = decoded;
    console.log("✅ Authenticated user:", req.user);

    // 👉 next route pe bhej
    next();

  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Token expired or invalid ❌"
    });
  }
};

module.exports = authMiddleware;