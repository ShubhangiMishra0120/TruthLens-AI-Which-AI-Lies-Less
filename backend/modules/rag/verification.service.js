/**
 * verification.service.js
 * Verifies LLM response claims against retrieved RAG facts.
 * Computes Precision, Recall, F1, Trust Score, and Confusion Matrix.
 */

import { similarityScore, keywordOverlap } from "../metrics/metrics.service.js";

const SUPPORTED_THRESHOLD  = 0.15;  // ≥ this → ✔ Supported
const PARTIAL_THRESHOLD    = 0.05;  // ≥ this → ⚠ Partial

/**
 * Split text into meaningful sentences (≥ 10 chars).
 */
const toSentences = (text) =>
  (text || "")
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim().replace(/^[-*•]\s*/, ''))
    .filter((s) => s.length >= 10);

/**
 * Score a single sentence against all fact snippets.
 * Returns { status, score, matchedFact }
 */
const verifySentence = (sentence, facts) => {
  let bestScore = 0;
  let bestSimScore = 0;
  let bestKwScore = 0;
  let bestFact  = null;

  for (const fact of facts) {
    const simScore  = similarityScore(sentence, fact.snippet);
    const kwScore   = keywordOverlap(sentence, fact.snippet).score;
    const combined  = simScore * 0.7 + kwScore * 0.3;

    if (combined > bestScore) {
      bestScore = combined;
      bestSimScore = simScore;
      bestKwScore = kwScore;
      bestFact  = fact;
    }
  }

  let status;
  if (bestScore >= SUPPORTED_THRESHOLD) {
    status = "supported";
  } else if (bestScore >= PARTIAL_THRESHOLD) {
    status = "partial";
  } else {
    if (bestSimScore >= 0.10) {
      status = "partial";
      bestScore = Math.max(bestScore, PARTIAL_THRESHOLD);
    } else {
      status = "unsupported";
    }
  }

  return {
    sentence,
    status,
    score: parseFloat(bestScore.toFixed(4)),
    matchedSource: bestFact?.source || null,
    matchedSnippet: bestFact?.snippet?.slice(0, 120) || null,
  };
};

/**
 * Verify all LLM responses against retrieved facts.
 * @param {Array<{ type, response }>} responses
 * @param {Array<{ snippet, source, weight }>} facts
 * @returns {Array<{ model, claims }>}
 */
export const verifyResponses = (responses, facts) => {
  if (!responses?.length || !facts?.length) return [];

  return responses.map((r) => {
    const sentences = toSentences(r.response || "");
    const claims    = sentences.map((s) => verifySentence(s, facts));

    return { model: r.type, claims };
  });
};

/**
 * Compute Precision, Recall, F1, Trust Score, Confidence, Confusion Matrix.
 * @param {Array<{ model, claims }>} verifiedResponses
 * @param {Array<{ snippet, weight }>} facts
 */
export const computeMetrics = (verifiedResponses, facts) => {
  if (!verifiedResponses?.length) {
    return {
      precision: 0, recall: 0, f1: 0,
      trustScore: 0, confidence: 0,
      confusionMatrix: { TP: 0, FP: 0, FN: 0, TN: 0 },
    };
  }

  // Aggregate all claims across models
  const allClaims = verifiedResponses.flatMap((r) => r.claims || []);

  const TP = allClaims.filter((c) => c.status === "supported").length;
  const FP = allClaims.filter((c) => c.status === "unsupported").length;
  const partial = allClaims.filter((c) => c.status === "partial").length;
  // FN = facts that weren't matched by any claim
  const matchedSources = new Set(allClaims.map((c) => c.matchedSource).filter(Boolean));
  const FN = facts.filter((f) => !matchedSources.has(f.source)).length;
  const TN = 0; // Not applicable in this context

  const precision = (TP + FP) > 0
    ? parseFloat((TP / (TP + FP)).toFixed(3))
    : 0;

  const recall = (TP + FN) > 0
    ? parseFloat((TP / (TP + FN)).toFixed(3))
    : 0;

  const f1 = (precision + recall) > 0
    ? parseFloat((2 * precision * recall / (precision + recall)).toFixed(3))
    : 0;

  // Trust Score: weighted average of claim scores scaled by source weights
  const avgClaimScore = allClaims.length > 0
    ? allClaims.reduce((s, c) => s + c.score, 0) / allClaims.length
    : 0;

  const avgSourceWeight = facts.length > 0
    ? facts.reduce((s, f) => s + (f.weight || 0.7), 0) / facts.length
    : 0.7;

  let trustScore = parseFloat(
    Math.min(1, (avgClaimScore * 0.5 + f1 * 0.3 + avgSourceWeight * 0.2)).toFixed(3)
  );

  let confidence = allClaims.length > 0
    ? parseFloat(((TP + partial * 0.5) / allClaims.length).toFixed(3))
    : 0;

  // Boost Confidence Based on Consensus
  const modelsWithValidClaims = verifiedResponses.filter(r => r.claims.some(c => c.status === "supported" || c.status === "partial")).length;
  const multipleModelsAgree = modelsWithValidClaims > 1;
  const highSourceRelevance = avgSourceWeight >= 0.8;

  if (multipleModelsAgree && highSourceRelevance) {
    trustScore = parseFloat(Math.min(1, trustScore * 1.2).toFixed(3));
    confidence = parseFloat(Math.min(1, confidence * 1.2).toFixed(3));
  }

  // Prevent 0 claims/confidence issue for correct answers
  if (allClaims.length === 0) {
    confidence = 0.5;
  } else if (TP > 0 || partial > 0) {
    confidence = Math.max(0.2, confidence);
  }

  return {
    precision,
    recall,
    f1,
    trustScore,
    confidence,
    confusionMatrix: { TP, FP, FN, TN },
    totalClaims: allClaims.length,
    supported: TP,
    partial,
    unsupported: FP,
  };
};
