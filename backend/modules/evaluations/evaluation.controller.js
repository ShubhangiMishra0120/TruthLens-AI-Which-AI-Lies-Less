import { runEvaluation, getUserEvaluations, getEvaluationById, getPlatformStats } from "./evaluation.service.js";

export const evaluate = async (req, res, next) => {
  try {
    const { question } = req.body;
    const userId = req.user.id;
    const { evaluation, generatedAt } = await runEvaluation(userId, question);

    res.status(201).json({
      success: true,
      message: "Evaluation complete",
      data: {
        _id:          evaluation._id,
        question:     evaluation.question,
        responses:    evaluation.responses,
        scores:       evaluation.scores,
        bestAnswer:   evaluation.bestAnswer,
        riskLevel:    evaluation.riskLevel,
        domain:       evaluation.domain,
        sources:      evaluation.sources,
        verification: evaluation.verification,
        ragMetrics:   evaluation.ragMetrics,
        createdAt:    evaluation.createdAt,
        generatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getAll = async (req, res, next) => {
  try {
    const data = await getUserEvaluations(req.user.id);
    res.status(200).json({ success: true, message: "Evaluations fetched", data });
  } catch (err) {
    next(err);
  }
};

export const getOne = async (req, res, next) => {
  try {
    const data = await getEvaluationById(req.params.id, req.user.id);
    res.status(200).json({ success: true, message: "Evaluation fetched", data });
  } catch (err) {
    next(err);
  }
};

// New: returns full verification detail for a single evaluation
export const getVerification = async (req, res, next) => {
  try {
    const evaluation = await getEvaluationById(req.params.id, req.user.id);
    res.status(200).json({
      success: true,
      message: "Verification fetched",
      data: {
        _id:          evaluation._id,
        question:     evaluation.question,
        domain:       evaluation.domain,
        sources:      evaluation.sources,
        verification: evaluation.verification,
        ragMetrics:   evaluation.ragMetrics,
        responses:    evaluation.responses,
        bestAnswer:   evaluation.bestAnswer,
      },
    });
  } catch (err) {
    next(err);
  }
};

// Public route controller for landing page stats
export const getPublicStats = async (req, res, next) => {
  try {
    const stats = await getPlatformStats();
    res.status(200).json({
      success: true,
      message: "Public stats fetched",
      data: stats
    });
  } catch (err) {
    next(err);
  }
};