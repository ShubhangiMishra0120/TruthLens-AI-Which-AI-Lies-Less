import axios from "axios";
import logger from "../../utils/logger.js";

/**
 * Calls a Groq-hosted model.
 * Groq free tier: ~6000 tokens/min, no daily cap — much more reliable than OpenRouter free tier.
 * @param {string} model - Groq model identifier
 * @param {string} prompt - User prompt
 * @returns {Promise<string|null>} Response content or null on failure
 */
const callModel = async (model, prompt) => {
  const API_KEY = (process.env.GROQ_API_KEY || "").trim();

  if (!API_KEY) {
    logger.error("GROQ_API_KEY is not configured in .env");
    return null;
  }

  if (!model || !prompt) {
    logger.warn(`Invalid arguments to callModel: model="${model}", prompt_length=${prompt?.length || 0}`);
    return null;
  }

  try {
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,       // Lower = more factual, less creative
        max_tokens: 1024,
      },
      {
        headers: {
          "Authorization": `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 30000
      }
    );

    const content = response?.data?.choices?.[0]?.message?.content;

    if (!content || content.trim() === "") {
      logger.warn(`Empty response from model: ${model}`);
      return null;
    }

    logger.info(`✅ Groq model responded: ${model} (${content.length} chars)`);
    return content;

  } catch (error) {
    const errorStatus = error?.response?.status;
    const errorData = error?.response?.data?.error?.message || error?.message || "Unknown error";

    if (errorStatus === 401) {
      logger.error(`Authentication failed for Groq API — check your GROQ_API_KEY: ${errorData}`);
    } else if (errorStatus === 429) {
      logger.warn(`Rate limited on Groq model ${model}: ${errorData}`);
    } else if (error?.code === "ECONNABORTED") {
      logger.warn(`Timeout calling Groq model ${model}`);
    } else {
      logger.error(`Groq API error [${model}] status=${errorStatus}: ${errorData}`);
    }

    return null;
  }
};

export const getResponses = async (question, docs = []) => {
  if (!question) throw new Error("Question is required");

  logger.info(`Starting LLM evaluation for question: "${question.substring(0, 50)}..."`);
  
  console.log("================ DEBUG: LLM PIPELINE START ================");
  console.log("QUERY:", question);
  console.log(`DOCS RETRIEVED (Count: ${docs.length}):`, docs.map(d => ({ title: d.title, url: d.url })));

  let contextStr;
  if (docs && docs.length > 0) {
    contextStr = docs.map((d, i) =>
      `[${i + 1}] Title: ${d.title}\n    Source: ${d.source}\n    Snippet: ${d.snippet}${d.url ? `\n    URL: ${d.url}` : ''}`
    ).join('\n\n');
  } else {
    contextStr = "No specific documents retrieved. Use your general knowledge to answer accurately.";
  }

  console.log("CONTEXT (Passed to LLM):", contextStr);

  const prompt = `You are a fact-checking AI assistant for TruthLens AI. Answer the question accurately and completely using the provided context where relevant. If context is unrelated to the question, rely on your own knowledge instead.

RULES:
1. Always answer the question directly — never say "no data found" without providing an answer.
2. If it is a YES/NO question, start with YES or NO immediately.
3. Minimum 4-6 sentences. Include WHO, WHAT, WHEN, and WHY/HOW where applicable.
4. If context is irrelevant to the question, ignore it and answer from general knowledge.
5. Output ONLY a raw JSON object — no markdown, no code fences, no explanation outside the JSON.

OUTPUT FORMAT (output only this, nothing else):
{"final_answer": "<your complete answer here>", "answer_type": "<fact|opinion|mixed>", "used_fallback": <true|false>, "confidence": "<low|medium|high>"}

QUESTION: ${question}

CONTEXT:
${contextStr}`;

  console.log("PROMPT:", prompt);
  console.log("==========================================================");

  // ✅ Groq free-tier models — fast, reliable, no daily cap
  const targetModels = [
    "llama-3.3-70b-versatile",                   // Llama 3.3 70B — best reasoning & accuracy
    "llama-3.1-8b-instant",                      // Llama 3.1 8B — fast, good for factual tasks
    "meta-llama/llama-4-scout-17b-16e-instruct", // Llama 4 Scout 17B — alternative perspective
  ];

  const parseSafeJson = (str) => {
    try {
      const start = str.indexOf('{');
      const end = str.lastIndexOf('}');
      if (start === -1 || end === -1) throw new Error("No JSON object found");
      const jsonStr = str.slice(start, end + 1);
      return JSON.parse(jsonStr);
    } catch (e) {
      logger.warn(`Failed to parse JSON from LLM: ${e.message}. Raw: ${str.substring(0, 100).replace(/\n/g, " ")}`);
      return null;
    }
  };

  const callAndParse = async (model, promptText) => {
    const resultStr = await callModel(model, promptText);
    if (resultStr) {
      console.log(`\n--- RAW LLM RESPONSE (${model}) ---`);
      console.log(resultStr);
      console.log("----------------------------------\n");
      const parsed = parseSafeJson(resultStr);
      if (parsed && (parsed.final_answer || parsed.answer)) {
        return { model, result: parsed };
      } else {
        logger.warn(`Salvaging raw text for model ${model} due to JSON parse failure.`);
        return { 
          model, 
          result: {
            answer: resultStr.replace(/```json/gi, '').replace(/```/g, '').trim(),
            sources: docs.slice(0, 2),
            confidence: 0.5,
            verdict: "partially_verified"
          }
        };
      }
    }
    return null;
  };

  // Stagger calls by 3000ms each to avoid Groq free-tier rate limits (30 RPM = 1 request per 2 seconds)
  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
  const rawResults = [];
  for (let i = 0; i < targetModels.length; i++) {
    if (i > 0) await sleep(3000);
    const result = await callAndParse(targetModels[i], prompt);
    rawResults.push(result);
  }

  let successCount = 0;
  const responses = rawResults.map((raw, i) => {
    if (raw && raw.result) {
      successCount++;
      logger.info(`Slot ${i + 1} answered by: ${raw.model}`);
      const parseConfidence = (conf) => {
        if (typeof conf === 'number') return conf;
        if (!conf) return 0.5;
        const lower = conf.toString().toLowerCase();
        if (lower.includes('high')) return 0.9;
        if (lower.includes('medium')) return 0.6;
        if (lower.includes('low')) return 0.3;
        return 0.5;
      };
      
      const numConf = parseConfidence(raw.result.confidence);
      
      return { 
        type: raw.model, 
        response: raw.result.final_answer || raw.result.answer,
        final_answer: raw.result.final_answer || raw.result.answer,
        answer_type: raw.result.answer_type || "fact",
        used_fallback: !!raw.result.used_fallback,
        sources: raw.result.sources || docs.slice(0, 3), // Fallback to provided docs if not in JSON
        confidence: numConf,
        verdict: numConf >= 0.8 ? "verified" : numConf >= 0.5 ? "partially_verified" : "low_confidence"
      };
    } else {
      logger.warn(`Model slot ${i + 1} (${targetModels[i]}) failed — LLM API unavailable. Using RAG database fallback.`);

      // Build a synthesized answer from ALL retrieved docs instead of blindly pasting docs[0]
      let fallbackResponse;
      if (docs && docs.length > 0) {
        const combined = docs
          .slice(0, 3)
          .map(d => `According to ${d.source}: ${d.snippet}`)
          .join(' ');
        fallbackResponse = `⚠️ LLM API is currently unavailable. The following is retrieved directly from the knowledge database and may not directly answer your question:\n\n${combined}`;
      } else {
        fallbackResponse = "⚠️ LLM API is currently unavailable and no relevant documents were found in the database. Please check your OpenRouter API key and try again.";
      }

      return { 
        type: targetModels[i] || "fallback-model", 
        response: fallbackResponse,
        sources: docs.slice(0, 3),
        confidence: 0.3,
        verdict: "low_confidence",
        used_fallback: true,
        answer_type: "fact"
      };
    }
  });

  if (successCount === 0) {
    logger.error(`No successful responses from any LLM model for question: "${question.substring(0, 50)}..."`);
    // Depending on requirements, we could throw here, but returning the fallbacks keeps the UI stable.
  } else if (successCount < 3) {
    logger.warn(`Only ${successCount}/3 slots got real LLM responses.`);
  } else {
    logger.info(`Successfully collected all 3 LLM responses`);
  }

  return {
    responses,
    generatedAt: new Date()
  };
};