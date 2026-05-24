import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { evaluate } from "../api/evaluation.api.js";
import "../styles/evaluation.css"; // keep your theme

export default function EvaluationRunner() {
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  // 🎤 SPEECH RECOGNITION
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setQuestion(prev => (prev ? prev + " " + transcript : transcript));
    };
    recognition.onerror = (event) => {
      console.error("Speech recognition error", event.error);
      setError("Microphone error: " + event.error);
      setIsListening(false);
    };
    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  // 🔄 NORMALIZATION: Backend now returns a flat, clean object under response.data.data
  const normalizeEvaluationResult = (apiResponse, userQuestion) => {
    console.log("🔄 NORMALIZING API RESPONSE:", apiResponse);

    // The backend sends: { success, data: { _id, question, responses, scores, bestAnswer, riskLevel } }
    const evalData = apiResponse?.data?.data || apiResponse?.data || {};

    console.log("🔍 Extracted evalData:", evalData);

    const normalizedResult = {
      _id:        evalData._id || null,
      question:   evalData.question || userQuestion?.trim() || "",
      responses:  Array.isArray(evalData.responses) ? evalData.responses : [],
      scores:     Array.isArray(evalData.scores)    ? evalData.scores    : [],
      bestAnswer: typeof evalData.bestAnswer === "string" ? evalData.bestAnswer : "N/A",
      riskLevel:  typeof evalData.riskLevel  === "string" ? evalData.riskLevel.toLowerCase() : "low",
      // RAG fields
      domain:       evalData.domain || null,
      sources:      Array.isArray(evalData.sources) ? evalData.sources : [],
      verification: Array.isArray(evalData.verification) ? evalData.verification : [],
      ragMetrics:   evalData.ragMetrics || null,
    };

    console.log("✅ NORMALIZED RESULT:", normalizedResult);
    return normalizedResult;
  };

  const handleEvaluate = async (e) => {
    e?.preventDefault?.();
    if (!question.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      console.log("📤 Sending evaluation request for:", question.trim());
      const response = await evaluate(question.trim());
      console.log("📥 Raw API Response:", response);

      // 🔄 Use normalization layer to transform any response structure
      const normalizedResult = normalizeEvaluationResult(response, question);

      // ✅ Final validation - ensure we have safe arrays
      if (!Array.isArray(normalizedResult.responses) || !Array.isArray(normalizedResult.scores)) {
        console.error("❌ Normalization failed - arrays not valid:", normalizedResult);
        throw new Error("Response normalization failed");
      }

      console.log("🎯 Final normalized result:", normalizedResult);

      setResult(normalizedResult);
      console.log("✅ Result state updated successfully");

      // Navigate to results page with normalized data
      navigate("/results", { state: { evaluation: normalizedResult } });

    } catch (err) {
      console.error("❌ Error during evaluation:", err);
      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        "No verified answer found. Please try a different query.";
      console.error("📌 Error message:", errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="evaluation-wrapper">
      <div className="evaluation-container">
        <div className="evaluation-card">
          <h1 className="evaluation-title">Evaluate a Question</h1>

          <p className="evaluation-subtitle">
            Submit a question to get AI responses with truth scoring and risk analysis.
          </p>

          <form onSubmit={handleEvaluate} className="evaluation-form">
            <div className="evaluation-input-row">
              <input
                className="evaluation-input"
                type="text"
                placeholder="Ask something... e.g., Is climate change real?"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />

              <button 
                type="button" 
                className={`btn ${isListening ? 'btn-danger' : 'btn-secondary'}`} 
                onClick={startListening}
                title="Dictate question"
                style={{ marginLeft: '10px', marginRight: '10px' }}
              >
                {isListening ? "🎤 Listening..." : "🎤"}
              </button>

              <button
                className="btn btn-primary"
                type="submit"
                disabled={loading || !question.trim()}
              >
                {loading ? "Evaluating..." : "Evaluate"}
              </button>
            </div>
          </form>

          {loading && (
            <div className="evaluation-loading">
              <div className="spinner"></div>
              <span>Analyzing question...</span>
            </div>
          )}

          {error && (
            <div className="alert alert-danger">{error}</div>
          )}

          {result && Array.isArray(result?.responses) && Array.isArray(result?.scores) && (
            <div className="evaluation-preview">
              <h3>Preview</h3>

              <div className="results-summary-grid">
                <div className="results-summary-card">
                  <span className="results-summary-label">Best Answer</span>
                  <p className="results-summary-value">
                    {result?.bestAnswer || "N/A"}
                  </p>
                </div>

                <div className="results-summary-card">
                  <span className="results-summary-label">
                    Total Responses
                  </span>
                  <p className="results-summary-value">
                    {Array.isArray(result?.responses) ? result.responses.length : 0}
                  </p>
                </div>

                <div className="results-summary-card">
                  <span className="results-summary-label">
                    Risk Level
                  </span>
                  <p
                    className={`results-summary-value risk-${result?.riskLevel || "low"}`}
                  >
                    {(result?.riskLevel || "low").toUpperCase()}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}