import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { getVerification } from "../api/verification.api.js";
import {
  RadialBarChart, RadialBar, ResponsiveContainer, Tooltip,
} from "recharts";

/* ── Helpers ──────────────────────────────────────────────────────────────── */
const statusColor  = { supported: "#10b981", partial: "#f59e0b", unsupported: "#ef4444" };
const statusIcon   = { supported: "✔", partial: "⚠", unsupported: "✗" };
const statusLabel  = { supported: "Supported", partial: "Partially Supported", unsupported: "Unsupported" };

const pct = (v) => `${((v || 0) * 100).toFixed(1)}%`;

function MetricBar({ label, value, color }) {
  return (
    <div style={{ marginBottom: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 700, color }}>{pct(value)}</span>
      </div>
      <div style={{ background: "#e5e7eb", borderRadius: 8, height: 10 }}>
        <div style={{
          height: 10, borderRadius: 8,
          width: `${Math.min(100, (value || 0) * 100).toFixed(1)}%`,
          background: color, transition: "width 0.6s ease",
        }} />
      </div>
    </div>
  );
}

function ConfusionMatrix({ matrix }) {
  const cells = [
    { key: "TP", label: "True Positive\n(Supported)", color: "#d1fae5", border: "#10b981" },
    { key: "FP", label: "False Positive\n(Unsupported)", color: "#fee2e2", border: "#ef4444" },
    { key: "FN", label: "False Negative\n(Missed Facts)", color: "#fef3c7", border: "#f59e0b" },
    { key: "TN", label: "True Negative\n(N/A)", color: "#f3f4f6", border: "#d1d5db" },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
      {cells.map((c) => (
        <div key={c.key} style={{
          background: c.color, border: `2px solid ${c.border}`,
          borderRadius: 10, padding: "16px 12px", textAlign: "center",
        }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: c.border }}>
            {matrix?.[c.key] ?? 0}
          </div>
          <div style={{ fontSize: 11, color: "#4b5563", whiteSpace: "pre-line", marginTop: 4 }}>
            {c.label}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Main Page ────────────────────────────────────────────────────────────── */
export default function Verification() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();

  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    // If navigated with state (from Results), use it directly; else fetch
    if (state?.verificationData) {
      setData(state.verificationData);
      setLoading(false);
      return;
    }
    if (!id) { setError("No evaluation ID provided"); setLoading(false); return; }

    getVerification(id)
      .then(({ data: res }) => {
        setData(res?.data || null);
        setLoading(false);
      })
      .catch((err) => {
        setError(err?.response?.data?.message || "Failed to load verification data.");
        setLoading(false);
      });
  }, [id]);

  if (loading) return (
    <div className="loader"><div className="spinner" /><span>Loading verification report...</span></div>
  );

  if (error || !data) return (
    <div className="container" style={{ padding: "2rem 0" }}>
      <div className="empty-state">
        <div className="empty-state-icon">⚠️</div>
        <p className="empty-state-text">{error || "No verification data available."}</p>
        <button className="btn btn-primary" onClick={() => navigate("/evaluate")}>
          Run a New Evaluation
        </button>
      </div>
    </div>
  );

  const {
    question = "", domain = "general", sources = [],
    verification = [], ragMetrics = null, responses = [], bestAnswer = "",
  } = data;

  const m = ragMetrics || {};
  const trustPct = Math.round((m.trustScore || 0) * 100);
  const trustData = [{ name: "Trust", value: trustPct, fill: "#6366f1" }];

  const noRagData = !sources.length && !verification.length;

  return (
    <div className="container" style={{ padding: "2rem 0", maxWidth: 960 }}>
      {/* Header */}
      <button className="results-back-button" onClick={() => navigate(-1)}>← Back to Results</button>

      <div style={{ margin: "1.5rem 0 0.5rem" }}>
        <h1 style={{ marginBottom: 4 }}>🔍 Fact Verification Report</h1>
        <span style={{
          background: "#ede9fe", color: "#6d28d9", padding: "3px 12px",
          borderRadius: 999, fontSize: 12, fontWeight: 700, textTransform: "uppercase",
        }}>
          Domain: {domain}
        </span>
      </div>
      <p style={{ color: "#6b7280", marginBottom: "2rem", fontStyle: "italic" }}>
        "{question}"
      </p>

      {noRagData && (
        <div className="alert alert-warning" style={{ marginBottom: "2rem" }}>
          ⚠ No trusted sources were retrieved for this evaluation. Results may be less reliable.
        </div>
      )}

      {/* ── Section 1: Retrieved Sources ─────────────────────────────────── */}
      {sources.length > 0 && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <h2 style={{ marginBottom: "1rem" }}>📚 Retrieved Sources</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 12 }}>
            {sources.map((s, i) => (
              <div key={i} style={{
                border: "1.5px solid #e5e7eb", borderRadius: 10, padding: "14px 16px",
                background: "#fafafa", position: "relative",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 14, color: "#1f2937" }}>{s.name}</span>
                  <span style={{
                    background: "#6366f1", color: "white", fontSize: 10,
                    padding: "2px 7px", borderRadius: 999, fontWeight: 700, whiteSpace: "nowrap",
                  }}>
                    {((s.weight || 0) * 100).toFixed(0)}% trust
                  </span>
                </div>
                {s.snippet && (
                  <p style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.5, margin: 0 }}>
                    {s.snippet.slice(0, 100)}...
                  </p>
                )}
                {s.url && (
                  <a href={s.url} target="_blank" rel="noreferrer"
                    style={{ fontSize: 11, color: "#6366f1", display: "block", marginTop: 8 }}>
                    Visit source ↗
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Section 2: Claim-by-Claim Verification ───────────────────────── */}
      {verification.length > 0 && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <h2 style={{ marginBottom: "0.5rem" }}>🧪 Claim Verification</h2>
          <p style={{ fontSize: 13, color: "#6b7280", marginBottom: "1.5rem" }}>
            Each sentence from the LLM response is checked against retrieved facts.
          </p>
          {verification.map((v, mi) => (
            <div key={mi} style={{ marginBottom: "1.5rem" }}>
              <div style={{
                background: "linear-gradient(135deg,#6366f1,#a855f7)",
                color: "white", borderRadius: "8px 8px 0 0",
                padding: "8px 14px", fontSize: 12, fontWeight: 700,
              }}>
                {v.model}
                {v.model === bestAnswer && (
                  <span style={{
                    marginLeft: 10, background: "#fbbf24", color: "#1f2937",
                    padding: "2px 8px", borderRadius: 999, fontSize: 10,
                  }}>★ BEST</span>
                )}
              </div>
              <div style={{ border: "1.5px solid #e5e7eb", borderTop: 0, borderRadius: "0 0 8px 8px", overflow: "hidden" }}>
                {(v.claims || []).map((c, ci) => (
                  <div key={ci} style={{
                    display: "flex", gap: 12, padding: "10px 14px", alignItems: "flex-start",
                    background: ci % 2 === 0 ? "#fafafa" : "white",
                    borderTop: ci > 0 ? "1px solid #f3f4f6" : "none",
                  }}>
                    <span style={{
                      flexShrink: 0, width: 22, height: 22, borderRadius: "50%",
                      background: statusColor[c.status], color: "white",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 12, fontWeight: 800,
                    }}>
                      {statusIcon[c.status]}
                    </span>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: 13, color: "#1f2937", lineHeight: 1.6 }}>
                        {c.sentence}
                      </p>
                      {c.matchedSource && (
                        <span style={{ fontSize: 11, color: statusColor[c.status], fontWeight: 600 }}>
                          {statusLabel[c.status]} — via {c.matchedSource}
                        </span>
                      )}
                    </div>
                    <span style={{
                      flexShrink: 0, fontSize: 11, fontWeight: 700,
                      color: statusColor[c.status], paddingTop: 2,
                    }}>
                      {((c.score || 0) * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Section 3 & 4: Metrics + Confusion Matrix ───────────────────── */}
      {ragMetrics && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", marginBottom: "2rem" }}>
          {/* Metrics */}
          <div className="card">
            <h2 style={{ marginBottom: "1.5rem" }}>📊 Metrics</h2>
            <MetricBar label="Precision" value={m.precision} color="#6366f1" />
            <MetricBar label="Recall"    value={m.recall}    color="#a855f7" />
            <MetricBar label="F1 Score"  value={m.f1}        color="#3b82f6" />
            <MetricBar label="Confidence" value={m.confidence} color="#10b981" />
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginTop: "1rem",
            }}>
              {[
                { label: "Supported",    val: m.supported,   color: "#10b981" },
                { label: "Partial",      val: m.partial,     color: "#f59e0b" },
                { label: "Unsupported",  val: m.unsupported, color: "#ef4444" },
              ].map((stat) => (
                <div key={stat.label} style={{
                  textAlign: "center", padding: "10px 4px",
                  background: "#f9fafb", borderRadius: 8,
                  border: `1.5px solid ${stat.color}22`,
                }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: stat.color }}>{stat.val ?? 0}</div>
                  <div style={{ fontSize: 11, color: "#6b7280" }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Confusion Matrix */}
          <div className="card">
            <h2 style={{ marginBottom: "1.5rem" }}>🔢 Confusion Matrix</h2>
            <ConfusionMatrix matrix={m.confusionMatrix} />
          </div>
        </div>
      )}

      {/* ── Section 5: Trust Score Radial ────────────────────────────────── */}
      {ragMetrics && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <h2 style={{ marginBottom: "0.5rem" }}>🛡️ Trust Score</h2>
          <p style={{ fontSize: 13, color: "#6b7280", marginBottom: "1rem" }}>
            Weighted composite of source credibility, claim support, and F1 score.
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: "2rem" }}>
            <div style={{ width: 180, height: 180, position: "relative" }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  cx="50%" cy="50%"
                  innerRadius="65%" outerRadius="90%"
                  data={trustData}
                  startAngle={225} endAngle={-45}
                >
                  <RadialBar
                    minAngle={5}
                    background={{ fill: "#e5e7eb" }}
                    dataKey="value"
                    cornerRadius={10}
                    fill="#6366f1"
                  />
                  <Tooltip formatter={(v) => [`${v}%`, "Trust Score"]} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div style={{
                position: "absolute", top: "50%", left: "50%",
                transform: "translate(-50%,-50%)", textAlign: "center",
              }}>
                <div style={{ fontSize: 26, fontWeight: 800, color: "#6366f1" }}>{trustPct}%</div>
                <div style={{ fontSize: 10, color: "#6b7280" }}>Trust</div>
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, color: "#374151", marginBottom: 8 }}>
                <strong>Source Weight Avg:</strong>{" "}
                {(m.trustScore ? ((m.trustScore) * 100).toFixed(0) : 0)}%
              </div>
              <div style={{ fontSize: 14, color: "#374151", marginBottom: 8 }}>
                <strong>Total Claims Analysed:</strong> {m.totalClaims ?? 0}
              </div>
              <div style={{ fontSize: 14, color: "#374151" }}>
                <strong>F1 Score:</strong> {pct(m.f1)}
              </div>
              <p style={{ fontSize: 12, color: "#9ca3af", marginTop: 12 }}>
                ⚠ Trust score is computed heuristically from cross-model agreement and 
                source credibility. It is not a guarantee of factual accuracy.
              </p>
            </div>
          </div>
        </div>
      )}

      <div style={{ textAlign: "center", marginTop: "2rem" }}>
        <button className="btn btn-primary" onClick={() => navigate("/evaluate")}>
          + Evaluate Another Question
        </button>
      </div>
    </div>
  );
}
