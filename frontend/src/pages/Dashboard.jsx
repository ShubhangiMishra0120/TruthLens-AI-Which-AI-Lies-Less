import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getHistory, getEvaluation } from "../api/evaluation.api.js";
import { PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, AreaChart, Area } from "recharts";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [quickQuestion, setQuickQuestion] = useState("");

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const { data } = await getHistory();
        setHistory(data?.data || []);
      } catch (err) {
        console.error("Failed to load dashboard statistics:", err);
        setError(err.response?.data?.message || "Could not retrieve statistics.");
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const handleQuickEvaluate = (e) => {
    e.preventDefault();
    if (!quickQuestion || quickQuestion.trim().length < 5) return;
    navigate("/evaluate", { state: { question: quickQuestion } });
  };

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

  // ── Stats Calculations ────────────────────────────────────────────────
  const totalEvaluations = history.length;

  // Average Trust Score
  let trustScoreSum = 0;
  let trustScoreCount = 0;
  let hallucinationSum = 0;
  let hallucinationCount = 0;
  const riskCounts = { low: 0, medium: 0, high: 0 };
  const domainCounts = {};

  history.forEach((item) => {
    const evalObj = item.evaluation || item;
    
    // Risk level
    const risk = evalObj.riskLevel || "low";
    riskCounts[risk.toLowerCase()] = (riskCounts[risk.toLowerCase()] || 0) + 1;

    // Trust Score
    if (evalObj.ragMetrics && typeof evalObj.ragMetrics.trustScore === "number") {
      trustScoreSum += evalObj.ragMetrics.trustScore;
      trustScoreCount += 1;
    }

    // Hallucination Risk Score
    if (evalObj.hallucinationRisk && typeof evalObj.hallucinationRisk.score === "number") {
      hallucinationSum += evalObj.hallucinationRisk.score;
      hallucinationCount += 1;
    }

    // Domain / Topic
    const dom = evalObj.domain || "General";
    domainCounts[dom] = (domainCounts[dom] || 0) + 1;
  });

  const avgTrustScore = trustScoreCount > 0
    ? Math.round((trustScoreSum / trustScoreCount) * 100)
    : 0;

  const avgHallucinationRisk = hallucinationCount > 0
    ? Math.round(hallucinationSum / hallucinationCount)
    : 0;

  // Most common domain
  const topDomains = Object.entries(domainCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([dom]) => dom);
  const mostAskedTopic = topDomains[0] || "General";

  // Recharts Pie Chart Data (Risk Level Distribution)
  const pieData = [
    { name: "Low Risk", value: riskCounts.low, color: "#10b981" },
    { name: "Medium Risk", value: riskCounts.medium, color: "#f59e0b" },
    { name: "High Risk", value: riskCounts.high, color: "#ef4444" },
  ].filter((d) => d.value > 0);

  // Recharts Area Chart Data (Hallucination Risk Trend - last 6 evaluations)
  const trendData = [...history]
    .reverse()
    .slice(-6)
    .map((item, idx) => {
      const evalObj = item.evaluation || item;
      const date = evalObj.createdAt ? new Date(evalObj.createdAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}) : `Eval ${idx + 1}`;
      return {
        name: date,
        score: evalObj.hallucinationRisk?.score !== undefined ? evalObj.hallucinationRisk.score : 30,
        trust: evalObj.ragMetrics?.trustScore !== undefined ? Math.round(evalObj.ragMetrics.trustScore * 100) : 75
      };
    });

  const getRiskBadgeClass = (level) => {
    switch (level?.toLowerCase()) {
      case "low": return "badge-success";
      case "medium": return "badge-warning";
      case "high": return "badge-danger";
      default: return "badge-primary";
    }
  };

  if (loading) {
    return (
      <div className="loader">
        <div className="spinner"></div>
        <span>Loading your dashboard...</span>
      </div>
    );
  }

  return (
    <div className="dashboard-wrapper">
      <div className="container">
        
        {/* Welcome Section */}
        <div className="dashboard-header">
          <div>
            <h1>Welcome back, {user?.name || "Explorer"}!</h1>
            <p className="dashboard-header-subtitle">
              Here is your AI trust and safety overview for today.
            </p>
          </div>
          <div className="dashboard-actions">
            <button className="btn btn-primary" onClick={() => navigate("/evaluate")}>
              + Start Evaluation
            </button>
          </div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {!history.length ? (
          /* Empty State */
          <div className="empty-state">
            <div className="empty-state-icon">📊</div>
            <h2 style={{ marginBottom: "1rem" }}>Your Dashboard is Ready</h2>
            <p className="empty-state-text">
              Evaluate your first question to unlock personalized insights, trust scoring, and multi-model analysis.
            </p>
            <button className="btn btn-primary" onClick={() => navigate("/evaluate")}>
              Evaluate a Question
            </button>
          </div>
        ) : (
          <>
            {/* Quick Evaluation Card */}
            <div className="quick-eval-card">
              <h3 className="quick-eval-title">Quick Evaluation</h3>
              <p className="quick-eval-desc">Submit a prompt directly to analyze response consensus and verify claims.</p>
              <form onSubmit={handleQuickEvaluate} className="quick-eval-input-group">
                <input
                  type="text"
                  className="input"
                  placeholder="Ask a question (e.g., 'What are the core causes of inflation?')"
                  value={quickQuestion}
                  onChange={(e) => setQuickQuestion(e.target.value)}
                  minLength={5}
                  required
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>
                  Evaluate
                </button>
              </form>
            </div>

            {/* Stats Cards Grid */}
            <div className="dashboard-stats-grid">
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-header">
                  <h3 className="dashboard-stat-title">Evaluations</h3>
                  <div className="dashboard-stat-icon">📈</div>
                </div>
                <div>
                  <div className="dashboard-stat-value">{totalEvaluations}</div>
                  <p className="dashboard-stat-desc">Total questions analyzed</p>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div className="dashboard-stat-header">
                  <h3 className="dashboard-stat-title">Avg Trust Score</h3>
                  <div className="dashboard-stat-icon">🎯</div>
                </div>
                <div>
                  <div className="dashboard-stat-value">{avgTrustScore}%</div>
                  <p className="dashboard-stat-desc">Statement support score</p>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div className="dashboard-stat-header">
                  <h3 className="dashboard-stat-title">Hallucination Risk</h3>
                  <div className="dashboard-stat-icon">⚠️</div>
                </div>
                <div>
                  <div className="dashboard-stat-value">{avgHallucinationRisk}%</div>
                  <p className="dashboard-stat-desc">Average fabrication risk</p>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div className="dashboard-stat-header">
                  <h3 className="dashboard-stat-title">Top Topic</h3>
                  <div className="dashboard-stat-icon">📚</div>
                </div>
                <div>
                  <div className="dashboard-stat-value" style={{ fontSize: '1.5rem', fontWeight: 800, padding: '8px 0' }}>
                    {mostAskedTopic}
                  </div>
                  <p className="dashboard-stat-desc">Most evaluated domain</p>
                </div>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="dashboard-charts-grid">
              {/* Pie Chart Widget */}
              <div className="dashboard-chart-card">
                <h3 className="dashboard-chart-title">
                  <span>📊</span> Risk Level Distribution
                </h3>
                <div style={{ height: 260, display: "flex", justifyContent: "center" }}>
                  {pieData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={85}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p style={{ color: "#9ca3af", alignSelf: "center" }}>No risk metadata found.</p>
                  )}
                </div>
              </div>

              {/* Area Chart Widget */}
              <div className="dashboard-chart-card">
                <h3 className="dashboard-chart-title">
                  <span>📉</span> Hallucination Risk vs Trust Score
                </h3>
                <div style={{ height: 260 }}>
                  {trendData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorTrust" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
                        <Tooltip />
                        <Legend />
                        <Area name="Hallucination Risk" type="monotone" dataKey="score" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorRisk)" />
                        <Area name="Trust Score" type="monotone" dataKey="trust" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorTrust)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <p style={{ color: "#9ca3af", alignSelf: "center" }}>Insufficient trend data.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Split Content: Recent Evaluations and Activity Timeline */}
            <div className="dashboard-content-layout">
              {/* Recent Evaluations List */}
              <div className="dashboard-recent-card">
                <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 800 }}>Recent Evaluations</h2>
                <div className="history-list">
                  {history.slice(0, 3).map((item) => {
                    const id = item._id || item.id;
                    const question = item.question || item.evaluation?.question || "Untitled question";
                    const risk = item.evaluation?.riskLevel || item.riskLevel || "unknown";
                    const time = item.createdAt || item.updatedAt || item.evaluation?.createdAt || null;
                    const formattedTime = time ? new Date(time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : "No date";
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
                          <span className="history-item-question" style={{ fontSize: '0.95rem' }}>{question}</span>
                          <div className="history-item-meta">
                            <span>{formattedTime}</span>
                            <span className={`badge ${getRiskBadgeClass(risk)}`}>
                              {risk.toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="history-item-status" style={{ alignSelf: "center" }}>
                          {isActive ? <div className="spinner" style={{ width: '16px', height: '16px' }}></div> : "View →"}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <button
                  className="btn btn-outline btn-sm"
                  style={{ marginTop: '1.5rem', width: '100%', textTransform: 'uppercase' }}
                  onClick={() => navigate("/history")}
                >
                  View Full History
                </button>
              </div>

              {/* Activity Timeline */}
              <div className="dashboard-recent-card">
                <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 800 }}>Activity Timeline</h2>
                <div className="timeline-container">
                  {history.slice(0, 3).map((item, idx) => {
                    const evalObj = item.evaluation || item;
                    const time = evalObj.createdAt || null;
                    const timeStr = time ? new Date(time).toLocaleDateString(undefined, {month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'}) : "Recent";
                    const question = evalObj.question || "Evaluated Question";
                    const trust = evalObj.ragMetrics ? Math.round(evalObj.ragMetrics.trustScore * 100) : null;
                    
                    return (
                      <div key={idx} className="timeline-item">
                        <div className="timeline-dot"></div>
                        <span className="timeline-time">{timeStr}</span>
                        <div className="timeline-title">{question.length > 50 ? question.slice(0, 50) + "..." : question}</div>
                        <p className="timeline-desc">
                          {trust !== null ? `Evaluation complete with a trust score of ${trust}%.` : "Side-by-side consensus evaluation compiled."}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
