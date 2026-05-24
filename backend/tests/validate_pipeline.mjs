/**
 * TruthLens LLM Pipeline Validation Script
 * Run from backend directory: node tests/validate_pipeline.mjs
 *
 * Tests:
 *  1. Who invented the telephone?
 *  2. When did World War 2 end?
 *  3. Are online degrees less valuable than offline ones?
 */

import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import { getResponses } from "../modules/llm/llm.service.js";
import { getRelevantDocs } from "../modules/rag/rag.service.js";

const TEST_QUESTIONS = [
  "Who invented the telephone?",
  "When did World War 2 end?",
  "Are online degrees less valuable than offline ones?",
];

const SEPARATOR = "=".repeat(65);
const THIN_SEP  = "-".repeat(65);

function checkRelevance(question, answer) {
  const qWords = question.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter(w => w.length > 3);
  const aLower = answer.toLowerCase();
  const matchedWords = qWords.filter(w => aLower.includes(w));
  return { score: matchedWords.length / qWords.length, matched: matchedWords };
}

async function validateQuestion(question, idx) {
  console.log(`\n${SEPARATOR}`);
  console.log(`TEST ${idx + 1}: "${question}"`);
  console.log(SEPARATOR);

  const issues = [];
  const passes = [];

  // ── Step 1: RAG docs ─────────────────────────────────────────────────
  let docs = [];
  try {
    docs = getRelevantDocs(question) || [];
  } catch (e) {
    docs = [];
  }

  console.log(`\n📄 DOCS RETRIEVED: ${docs.length}`);
  if (docs.length === 0) {
    console.log(`   → No RAG docs found. Fallback mode will be used.`);
    passes.push("✅ No blocking on empty docs – fallback path active");
  } else {
    passes.push(`✅ RAG retrieved ${docs.length} doc(s)`);
    docs.forEach((d, i) => console.log(`   [${i + 1}] ${d.title} | ${d.url || "#"}`));
  }

  // ── Step 2: LLM Call ─────────────────────────────────────────────────
  console.log(`\n🤖 CALLING LLM MODELS...`);
  let llmResult;
  try {
    llmResult = await getResponses(question, docs);
    passes.push("✅ LLM was always called (no early return triggered)");
  } catch (err) {
    issues.push(`❌ LLM threw an error: ${err.message}`);
    console.error(`   Error: ${err.message}`);
    return { question, passes, issues };
  }

  const responses = llmResult?.responses || [];
  console.log(`\n📊 RESPONSES RECEIVED: ${responses.length}`);

  if (responses.length === 0) {
    issues.push("❌ No responses returned from LLM");
    return { question, passes, issues };
  }

  // ── Step 3: Per-response checks ──────────────────────────────────────
  const answerTexts = new Set();
  responses.forEach((r, i) => {
    console.log(`\n${THIN_SEP}`);
    console.log(`  Model ${i + 1}: ${r.type}`);
    console.log(`  Verdict:    ${r.verdict}`);
    console.log(`  Confidence: ${(r.confidence * 100).toFixed(0)}%`);
    console.log(`  Fallback:   ${r.used_fallback ? "YES" : "NO"}`);
    console.log(`  Answer:     ${r.response?.substring(0, 150)}...`);

    // Check: final_answer must exist
    if (!r.response || r.response.trim().length === 0) {
      issues.push(`❌ Model ${i + 1} (${r.type}): Empty response`);
    } else {
      passes.push(`✅ Model ${i + 1} (${r.type}): Has non-empty answer`);
    }

    // Check: answer must not say "no data found"
    if (r.response?.toLowerCase().includes("no relevant data found") ||
        r.response?.toLowerCase().includes("no data found")) {
      issues.push(`❌ Model ${i + 1} (${r.type}): Contains blocked fallback message`);
    } else {
      passes.push(`✅ Model ${i + 1} (${r.type}): No blocking fallback text`);
    }

    // Check: answer relevance to question
    const rel = checkRelevance(question, r.response || "");
    if (rel.score < 0.2) {
      issues.push(`❌ Model ${i + 1} (${r.type}): Low relevance score ${(rel.score * 100).toFixed(0)}% (matched: ${rel.matched.join(", ") || "none"})`);
    } else {
      passes.push(`✅ Model ${i + 1} (${r.type}): Relevance OK – ${(rel.score * 100).toFixed(0)}% (matched: ${rel.matched.join(", ")})`);
    }

    // Collect unique answer texts for diversity check
    answerTexts.add(r.response?.substring(0, 80));
  });

  // ── Step 4: Diversity check ──────────────────────────────────────────
  if (answerTexts.size < responses.length) {
    issues.push(`❌ DUPLICATE RESPONSES DETECTED – only ${answerTexts.size} unique answer(s) from ${responses.length} models`);
  } else {
    passes.push(`✅ All ${responses.length} models returned distinct responses`);
  }

  // ── Step 5: Best answer check ────────────────────────────────────────
  const best = llmResult?.responses?.find(r => r.type === llmResult?.bestAnswer);
  if (!best) {
    issues.push("❌ bestAnswer field missing or not matching a response");
  } else {
    passes.push(`✅ bestAnswer points to valid model: ${best.type}`);
  }

  return { question, passes, issues };
}

async function runAll() {
  console.log(`\n${"█".repeat(65)}`);
  console.log(`  TRUTHLENS LLM PIPELINE VALIDATION`);
  console.log(`  Running ${TEST_QUESTIONS.length} test cases...`);
  console.log(`${"█".repeat(65)}`);

  const allResults = [];

  for (let i = 0; i < TEST_QUESTIONS.length; i++) {
    const result = await validateQuestion(TEST_QUESTIONS[i], i);
    allResults.push(result);
  }

  // ── Final Report ──────────────────────────────────────────────────────
  console.log(`\n\n${"█".repeat(65)}`);
  console.log(`  VALIDATION REPORT`);
  console.log(`${"█".repeat(65)}\n`);

  let totalPasses = 0;
  let totalIssues = 0;

  allResults.forEach(({ question, passes, issues }, i) => {
    console.log(`TEST ${i + 1}: "${question}"`);
    passes.forEach(p => console.log(`  ${p}`));
    issues.forEach(e => console.log(`  ${e}`));
    totalPasses += passes.length;
    totalIssues += issues.length;
    console.log();
  });

  console.log(SEPARATOR);
  console.log(`  TOTAL PASSES: ${totalPasses}`);
  console.log(`  TOTAL ISSUES: ${totalIssues}`);
  console.log(SEPARATOR);

  if (totalIssues === 0) {
    console.log(`\n🎉 ALL CHECKS PASSED – Pipeline is healthy!\n`);
  } else {
    console.log(`\n⚠️  ${totalIssues} issue(s) found. Review above for details.\n`);
  }
}

runAll().catch(err => {
  console.error("Fatal error during validation:", err);
  process.exit(1);
});
