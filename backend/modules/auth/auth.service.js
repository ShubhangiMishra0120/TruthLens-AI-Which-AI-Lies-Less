import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "./auth.model.js";
import env from "../../config/env.js";

const SALT_ROUNDS = 10;

// 🔑 Generate JWT
const generateToken = (payload) => {
  if (!env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured. Check your .env file.");
  }

  console.log(`🔑 Generating JWT for: ${payload.email}`);

  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN || "7d",
  });
};

// 📝 REGISTER
export const registerUser = async (name, email, password) => {
  console.log(`📝 Register attempt: ${email}`);

  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`❌ Email already exists: ${email}`);
    throw Object.assign(new Error("Email already in use"), { status: 409 });
  }

  const hashed = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await User.create({
    name,
    email,
    password: hashed,
  });

  const token = generateToken({
    id: user._id,
    email: user.email,
  });

  console.log(`✅ Registered: ${email}`);

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  };
};

// 🔓 LOGIN
export const loginUser = async (email, password) => {
  console.log(`🔓 Login attempt: ${email}`);

  const user = await User.findOne({ email });
  if (!user) {
    console.log(`❌ User not found`);
    throw Object.assign(new Error("Invalid credentials"), { status: 401 });
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    console.log(`❌ Password mismatch`);
    throw Object.assign(new Error("Invalid credentials"), { status: 401 });
  }

  const token = generateToken({
    id: user._id,
    email: user.email,
  });

  console.log(`✅ Login success: ${email}`);

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  };
};