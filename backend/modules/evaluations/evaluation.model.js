import mongoose from "mongoose";

const responseSchema = new mongoose.Schema(
  {
    type:               { type: String },
    model:              { type: String },
    response:           { type: String },
    final_answer:       { type: String },
    answer_type:        { type: String },
    used_fallback:      { type: Boolean },
    key_points:         { type: [String], default: [] },
    context:            { type: String },
    fact_check_summary: { type: mongoose.Schema.Types.Mixed },
    evidence:           { type: [mongoose.Schema.Types.Mixed], default: [] },
  },
  { _id: false }
);

const scoreSchema = new mongoose.Schema(
  {
    pair:            { type: [String] },
    similarityScore: { type: Number },
    keywordOverlap:  { type: mongoose.Schema.Types.Mixed },
  },
  { _id: false }
);

// ─── RAG / Verification Schemas ──────────────────────────────────────────────

const sourceSchema = new mongoose.Schema(
  {
    name:    { type: String },
    url:     { type: String },
    snippet: { type: String },
    weight:  { type: Number, default: 0.7 },
    domain:  { type: String },
  },
  { _id: false }
);

const claimSchema = new mongoose.Schema(
  {
    sentence:       { type: String },
    status:         { type: String, enum: ["supported", "partial", "unsupported"], default: "unsupported" },
    score:          { type: Number, default: 0 },
    matchedSource:  { type: String, default: null },
    matchedSnippet: { type: String, default: null },
  },
  { _id: false }
);

const verificationSchema = new mongoose.Schema(
  {
    model:  { type: String },
    claims: { type: [claimSchema], default: [] },
  },
  { _id: false }
);

const metricsSchema = new mongoose.Schema(
  {
    precision:       { type: Number },
    recall:          { type: Number },
    f1:              { type: Number },
    trustScore:      { type: Number },
    confidence:      { type: Number },
    totalClaims:     { type: Number },
    supported:       { type: Number },
    partial:         { type: Number },
    unsupported:     { type: Number },
    confusionMatrix: { type: mongoose.Schema.Types.Mixed },
  },
  { _id: false }
);

// ─── Main Schema ──────────────────────────────────────────────────────────────

const evaluationSchema = new mongoose.Schema(
  {
    userId:       { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    question:     { type: String, required: true, trim: true },
    responses:    { type: [responseSchema],   default: [] },
    scores:       { type: [scoreSchema],      default: [] },
    bestAnswer:   { type: String,             default: null },
    riskLevel:    { type: String, enum: ["low", "medium", "high"], default: "low" },
    // RAG fields (optional — null if pipeline not run)
    domain:       { type: String,             default: null },
    sources:      { type: [sourceSchema],     default: [] },
    verification: { type: [verificationSchema], default: [] },
    ragMetrics:   { type: metricsSchema,      default: null },
    hallucinationRisk: {
      score: { type: Number, default: null },
      label: { type: String, default: null },
    },
    consensusStrength: {
      score: { type: Number, default: null },
      summary: { type: String, default: null },
    },
  },
  { timestamps: true }
);

export default mongoose.model("Evaluation", evaluationSchema);