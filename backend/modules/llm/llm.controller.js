import llmRoutes from "./llm.routes.js";

export const generate = async (req, res, next) => {
  try {
    const { question } = req.body;
    const data = await getResponses(question);
    res.status(200).json({ success: true, message: "Responses generated", data });
  } catch (err) {
    next(err);
  }
};