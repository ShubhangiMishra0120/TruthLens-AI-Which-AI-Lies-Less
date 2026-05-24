import { keywordOverlap, similarityScore } from "./metrics.service.js";

export const score = async (req, res, next) => {
  try {
    const { responses } = req.body;

    if (!Array.isArray(responses) || responses.length < 2) {
      return res.status(400).json({
        success: false,
        message: "At least 2 responses are required",
      });
    }

    const results = [];

    for (let i = 0; i < responses.length; i++) {
      for (let j = i + 1; j < responses.length; j++) {
        const text1 = responses[i].response || responses[i];
        const text2 = responses[j].response || responses[j];

        results.push({
          pair: [responses[i].type ?? `response_${i}`, responses[j].type ?? `response_${j}`],
          keywordOverlap: keywordOverlap(text1, text2),
          similarityScore: similarityScore(text1, text2),
        });
      }
    }

    res.status(200).json({
      success: true,
      message: "Scores calculated",
      data: { totalPairs: results.length, results },
    });
  } catch (err) {
    next(err);
  }
};