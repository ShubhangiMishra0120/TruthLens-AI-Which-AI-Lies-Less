import jwt from "jsonwebtoken";
import env from "../config/env.js";

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  console.log(`🔐 Auth check - Header: ${authHeader ? "Present" : "Missing"}`);

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    console.log(`❌ Auth failed: No valid Bearer token`);
    return res.status(401).json({ success: false, message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
  console.log(`🔑 Token found, verifying...`);

  try {
    if (!env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);
    req.user = decoded;
    console.log(`✅ Token verified for user: ${decoded.email}`);
    next();
  } catch (err) {
    console.log(`❌ Token verification failed: ${err.message}`);
    const message =
      err.name === "TokenExpiredError" ? "Token expired" : "Invalid token";
    return res.status(401).json({ success: false, message });
  }
};

export default authMiddleware;