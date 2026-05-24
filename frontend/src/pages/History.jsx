import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getHistory, getEvaluation } from "../api/evaluation.api.js";

export default function History() {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await getHistory();
        setHistory(data?.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load history");
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  const openResult = async (item) => {
    const evaluation = item.evaluation || item;
    if (evaluation?.evaluation || evaluation?.question) {
      navigate("/results", { state: { evaluation } });
      return;
    }

    const id = item._id || item.id;
    if (!id) return;

    setSelectedId(id);
    try {
      const { data } = await getEvaluation(id);
      const evaluationDetail = data?.data || {};
      navigate("/results", { state: { evaluation: evaluationDetail } });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load evaluation");
    } finally {
      setSelectedId(null);
    }
  };

  const getRiskBadgeClass = (level) => {
    switch(level?.toLowerCase()) {
      case "low": return "badge-success";
      case "medium": return "badge-warning";
      case "high": return "badge-danger";
      default: return "badge-primary";
    }
  };

  return (
    <div className="dashboard-wrapper">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Evaluation History</h1>
            <p className="dashboard-header-subtitle">
              Review your past questions and reopen results instantly.
            </p>
          </div>
          <div className="dashboard-actions">
            <button className="btn btn-primary" onClick={() => navigate("/evaluate")}>
              + New Evaluation
            </button>
            <button className="btn btn-secondary" onClick={() => window.location.reload()}>
              Refresh
            </button>
          </div>
        </div>

        {loading && (
          <div className="loader">
            <div className="spinner"></div>
            <span>Loading history...</span>
          </div>
        )}

        {error && <div className="alert alert-danger">{error}</div>}

        {!loading && !history.length && (
          <div className="empty-state">
            <div className="empty-state-icon">📊</div>
            <p className="empty-state-text">No evaluations yet. Start by evaluating a question.</p>
            <button className="btn btn-primary" onClick={() => navigate("/evaluate")}>
              Evaluate a Question
            </button>
          </div>
        )}

        <div className="history-list">
          {history.map((item) => {
            const id = item._id || item.id;
            const question = item.question || item.evaluation?.question || "Untitled question";
            const risk = item.evaluation?.riskLevel || item.riskLevel || "unknown";
            const time = item.createdAt || item.updatedAt || item.evaluation?.createdAt || null;
            const formattedTime = time ? new Date(time).toLocaleString() : "No date";
            const isActive = selectedId === id;

            return (
              <button
                key={id || question}
                className="history-item"
                onClick={() => openResult(item)}
                disabled={isActive}
                style={{ opacity: isActive ? 0.6 : 1 }}
              >
                <div className="history-item-content">
                  <span className="history-item-question">{question}</span>
                  <div className="history-item-meta">
                    <span>{formattedTime}</span>
                    <span className={`badge ${getRiskBadgeClass(risk)}`}>
                      {risk.toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="history-item-status">
                  {isActive ? (
                    <>
                      <div className="spinner" style={{ marginBottom: "8px" }}></div>
                      Opening...
                    </>
                  ) : (
                    "View →"
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
