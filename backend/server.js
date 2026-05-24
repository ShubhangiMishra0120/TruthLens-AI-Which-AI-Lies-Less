import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import env from "./config/env.js";
import authRoutes from "./modules/auth/auth.routes.js";
import llmRoutes from "./modules/llm/llm.routes.js";
import metricsRoutes from "./modules/metrics/metrics.routes.js";
import evaluationRoutes from "./modules/evaluations/evaluation.routes.js";

const app = express();
const PORT = env.PORT;
const MONGO_URI = env.MONGO_URI;

console.log(`
🚀 TruthLens AI Backend Starting...
   JWT_SECRET configured: ${env.JWT_SECRET ? "✓ YES" : "✗ NO"}
   MONGO_URI configured: ${env.MONGO_URI ? "✓ YES" : "✗ NO"}
`);

// Middleware
app.use(cors({ origin: "*" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.path}`);
  next();
});

// Base route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "TruthLens AI API is running",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/llm", llmRoutes);
app.use("/api/metrics", metricsRoutes);
app.use("/api/evaluations", evaluationRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// MongoDB connection + server start
const LOCAL_MONGO_URI = "mongodb://127.0.0.1:27017/truthlens";
// const MONGO_OPTIONS = {
//   useNewUrlParser: true,
//   useUnifiedTopology: true,
// };

const startServer = async () => {
  const primaryUri = MONGO_URI || LOCAL_MONGO_URI;

  try {
    await mongoose.connect(primaryUri);
    console.log(`[DB] MongoDB connected to ${primaryUri}`);
  } catch (primaryError) {
    console.error(`[DB] Primary MongoDB connection failed: ${primaryError.message}`);

    if (primaryUri === LOCAL_MONGO_URI) {
      console.error("[DB] No fallback available. Exiting.");
      process.exit(1);
    }

    try {
      console.log("[DB] Falling back to local MongoDB at mongodb://127.0.0.1:27017/truthlens");
      await mongoose.connect(LOCAL_MONGO_URI);
      console.log("[DB] Connected to local MongoDB fallback");
    } catch (fallbackError) {
      console.error(`[DB] Local MongoDB fallback failed: ${fallbackError.message}`);
      process.exit(1);
    }
  }

  app.listen(PORT, () => {
    console.log(`[SERVER] Running on http://localhost:${PORT}`);
  });
};

startServer();

export default app;