import dotenv from "dotenv";

dotenv.config();

const getEnv = (key, defaultValue = null) => {
  const value = process.env[key] || defaultValue;
  if (!value) {
    console.warn(`⚠️  Missing environment variable: ${key}`);
  }
  return value;
};

const env = {
  // Database
  MONGO_URI: getEnv("MONGO_URI"),

  // Server
  PORT: getEnv("PORT", 5000),
  CLIENT_URL: getEnv("CLIENT_URL", "http://localhost:5173"),

  // JWT - CRITICAL: Must have a value
  JWT_SECRET: getEnv("JWT_SECRET", "default-secret-key-change-in-production"),
  JWT_EXPIRES_IN: getEnv("JWT_EXPIRES_IN", "7d"),

  // LLM
  OPENROUTER_API_KEY: getEnv("OPENROUTER_API_KEY"),
};

// Validate critical environment variables
if (!env.JWT_SECRET || env.JWT_SECRET === "default-secret-key-change-in-production") {
  console.error("🔴 CRITICAL: JWT_SECRET must be set in .env file!");
}

if (!env.MONGO_URI) {
  console.error("🔴 CRITICAL: MONGO_URI must be set in .env file!");
}

console.log(`
🟢 Environment Configuration Loaded:
   - PORT: ${env.PORT}
   - CLIENT_URL: ${env.CLIENT_URL}
   - JWT_SECRET: ${env.JWT_SECRET ? "✓ SET" : "✗ NOT SET"}
   - MONGO_URI: ${env.MONGO_URI ? "✓ SET" : "✗ NOT SET"}
   - OPENROUTER_API_KEY: ${env.OPENROUTER_API_KEY ? "✓ SET" : "✗ NOT SET"}
`);

export default env;
