import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/results.css";

export default function Results() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const evaluation = state?.evaluation;
  
  const [shareText, setShareText] = useState("Share Result");

  const handleShare = () => {
    // Generate a mock shareable link based on evaluation ID if it exists
    const url = window.location.origin + "/results/" + (evaluation?._id || "mock-123");
    navigator.clipboard.writeText(url);
    setShareText("Copied!");
    setTimeout(() => setShareText("Share Result"), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  if (!evaluation) {
    return (
      <div className="results-wrapper">
        <div className="results-container">
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <p className="empty-state-text">No evaluation found.</p>
            <button
              className="btn btn-primary"
              onClick={() => navigate("/evaluate")}
            >
              Evaluate a Question
            </button>
          </div>
        </div>
      </div>
    );
  }

  const {
    question    = "",
    responses   = [],
    scores      = [],
    bestAnswer  = "N/A",
    riskLevel   = "low",
    domain      = null,
    ragMetrics  = null,
    _id         = null,
    verification = [],
    hallucinationRisk = null,
    consensusStrength = null,
  } = evaluation || {};

  const totalSimilarity = scores.reduce(
    (sum, score) => sum + (score?.similarityScore ?? 0),
    0
  );

  const totalOverlap = scores.reduce(
    (sum, score) => sum + (score?.keywordOverlap?.score ?? 0),
    0
  );

  const averageSimilarity = scores.length
    ? totalSimilarity / scores.length
    : 0;

  const averageOverlap = scores.length
    ? totalOverlap / scores.length
    : 0;

  const explanation = `This answer was selected because it has the strongest combined scoring profile. It shows ${(averageSimilarity * 100).toFixed(
    0
  )}% similarity and ${(averageOverlap * 100).toFixed(
    0
  )}% keyword overlap.`;

  const getRiskClass = (level) => {
    switch (level?.toLowerCase()) {
      case "low":
        return "risk-low";
      case "medium":
        return "risk-medium";
      case "high":
        return "risk-high";
      default:
        return "risk-low";
    }
  };

  return (
    <div className="results-wrapper">
      <div className="results-container">
        <button
          className="results-back-button"
          onClick={() => navigate(-1)}
        >
          ← Back
        </button>

        <div className="results-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1>Evaluation Results</h1>
            <span className={`results-risk-badge ${getRiskClass(riskLevel)}`}>
              {riskLevel.toUpperCase()}
            </span>
          </div>
          <div className="results-actions hide-on-print" style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-secondary" onClick={handleShare}>
              🔗 {shareText}
            </button>
            <button className="btn btn-secondary" onClick={handlePrint}>
              📄 Download PDF
            </button>
          </div>
        </div>

        <div className="results-question-card">
          <p className="results-question-text">“{question}”</p>
        </div>

        {/* ── Prominent Final Answer ───────────────────────────────────── */}
        <div className="final-answer-container" style={{
          background: "#ffffff",
          border: "2px solid #6366f1",
          borderRadius: "16px",
          padding: "2rem",
          marginBottom: "2rem",
          boxShadow: "0 10px 25px -5px rgba(99, 102, 241, 0.1), 0 8px 10px -6px rgba(99, 102, 241, 0.1)",
          position: "relative",
          overflow: "hidden"
        }}>
          <div style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "6px",
            height: "100%",
            background: "#6366f1"
          }} />
          
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "1rem" }}>
            <span style={{ fontSize: "24px" }}>🎯</span>
            <h2 style={{ margin: 0, fontSize: "1.5rem", color: "#1e1b4b", fontWeight: "800", letterSpacing: "-0.025em" }}>
              Verified Answer
            </h2>
            <span style={{
              background: "#e0e7ff",
              color: "#4338ca",
              fontSize: "0.75rem",
              fontWeight: "700",
              padding: "4px 12px",
              borderRadius: "9999px",
              textTransform: "uppercase"
            }}>
              Primary Result
            </span>
          </div>

          <div style={{ 
            fontSize: "1.125rem", 
            lineHeight: "1.75", 
            color: "#374151",
            whiteSpace: "pre-wrap"
          }}>
            {responses.find(r => r.type === bestAnswer)?.response || "Generating verified response..."}
          </div>

          <div style={{ 
            marginTop: "1.5rem", 
            paddingTop: "1rem", 
            borderTop: "1px solid #f3f4f6",
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
            fontSize: "0.875rem",
            color: "#6b7280"
          }}>
            <span>Verified by <strong>{bestAnswer}</strong></span>
            <span>•</span>
            <span style={{ color: "#059669", fontWeight: "600" }}>Confidence: {(responses.find(r => r.type === bestAnswer)?.confidence * 100 || 0).toFixed(0)}%</span>
            
            {responses.find(r => r.type === bestAnswer)?.answer_type && (
              <>
                <span>•</span>
                <span style={{
                  background: "#f3f4f6",
                  color: "#374151",
                  padding: "2px 8px",
                  borderRadius: "4px",
                  fontSize: "0.75rem",
                  fontWeight: "600",
                  textTransform: "uppercase"
                }}>
                  Type: {responses.find(r => r.type === bestAnswer).answer_type}
                </span>
              </>
            )}

            {responses.find(r => r.type === bestAnswer)?.used_fallback && (
              <>
                <span>•</span>
                <span style={{
                  background: "#fef3c7",
                  color: "#92400e",
                  padding: "2px 8px",
                  borderRadius: "4px",
                  fontSize: "0.75rem",
                  fontWeight: "600",
                  textTransform: "uppercase"
                }}>
                  Using fallback knowledge due to limited data
                </span>
              </>
            )}
          </div>
        </div>

        <div className="results-summary-grid">
          <div className="results-summary-card">
            <span>Best Answer</span>
            <p>{bestAnswer}</p>
          </div>
          <div className="results-summary-card">
            <span>Total Responses</span>
            <p>{responses.length}</p>
          </div>
          <div className="results-summary-card">
            <span>Score Sets</span>
            <p>{scores.length}</p>
          </div>
        </div>

        <div className="results-explanation-card">
          <p>{explanation}</p>
        </div>

        {/* ── AI Reliability & Safety ───────────────────────────────── */}
        {(hallucinationRisk || consensusStrength) && (
          <div style={{
            background: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: "16px",
            padding: "1.5rem",
            marginBottom: "1.5rem",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "1.5rem" }}>
              <span style={{ fontSize: "20px" }}>🛡️</span>
              <h3 style={{ margin: 0, color: "#111827", fontSize: "1.25rem" }}>AI Reliability & Safety</h3>
            </div>
            
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "2rem" }}>
              
              {/* Hallucination Risk */}
              {hallucinationRisk && (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <span style={{ fontWeight: 600, color: "#374151", display: "flex", alignItems: "center", gap: "4px" }}>
                      Hallucination Risk
                      <span title="Measures the likelihood that the AI generated unsupported or fabricated information based on cross-model checks and source grounding." style={{ cursor: "help", color: "#9ca3af", fontSize: "14px" }}>ⓘ</span>
                    </span>
                    <span style={{ 
                      fontWeight: 700, 
                      color: hallucinationRisk.label === "LOW" ? "#10b981" : hallucinationRisk.label === "MEDIUM" ? "#f59e0b" : "#ef4444" 
                    }}>
                      {hallucinationRisk.label} ({hallucinationRisk.score}%)
                    </span>
                  </div>
                  <div style={{ height: "8px", background: "#f3f4f6", borderRadius: "999px", overflow: "hidden" }}>
                    <div style={{
                      height: "100%",
                      width: `${hallucinationRisk.score}%`,
                      background: hallucinationRisk.label === "LOW" ? "#10b981" : hallucinationRisk.label === "MEDIUM" ? "#f59e0b" : "#ef4444",
                      transition: "width 1s ease-in-out"
                    }} />
                  </div>
                </div>
              )}

              {/* Consensus Strength */}
              {consensusStrength && (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <span style={{ fontWeight: 600, color: "#374151", display: "flex", alignItems: "center", gap: "4px" }}>
                      Consensus Strength
                      <span title="Measures how strongly different AI models agree on the core factual conclusion and supporting details." style={{ cursor: "help", color: "#9ca3af", fontSize: "14px" }}>ⓘ</span>
                    </span>
                    <span style={{ 
                      fontWeight: 700, 
                      color: consensusStrength.score >= 70 ? "#10b981" : consensusStrength.score >= 40 ? "#f59e0b" : "#ef4444" 
                    }}>
                      {consensusStrength.score}%
                    </span>
                  </div>
                  <div style={{ height: "8px", background: "#f3f4f6", borderRadius: "999px", overflow: "hidden", marginBottom: "8px" }}>
                    <div style={{
                      height: "100%",
                      width: `${consensusStrength.score}%`,
                      background: consensusStrength.score >= 70 ? "#10b981" : consensusStrength.score >= 40 ? "#f59e0b" : "#ef4444",
                      transition: "width 1s ease-in-out"
                    }} />
                  </div>
                  <p style={{ fontSize: "0.875rem", color: "#6b7280", margin: 0 }}>
                    {consensusStrength.summary}
                  </p>
                </div>
              )}

            </div>
          </div>
        )}

        {/* ── Fact Verification Summary ───────────────────────────────── */}
        {ragMetrics && (
          <div style={{
            background: "linear-gradient(135deg,#ede9fe 0%,#e0e7ff 100%)",
            border: "1.5px solid #c4b5fd",
            borderRadius: 12, padding: "1.25rem 1.5rem",
            marginBottom: "1.5rem",
          }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
              <span style={{ fontSize:20 }}>🔍</span>
              <h3 style={{ margin:0, color:"#5b21b6" }}>Fact Verification Summary</h3>
              {domain && (
                <span style={{
                  background:"#6366f1",color:"white",fontSize:11,
                  padding:"2px 10px",borderRadius:999,fontWeight:700,
                  textTransform:"uppercase",letterSpacing:0.5,
                }}>Domain: {domain}</span>
              )}
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:10 }}>
              {[
                { label:"✔ Supported",   val:`${((ragMetrics.supported||0))} claims`, color:"#10b981" },
                { label:"Trust Score",    val:`${((ragMetrics.trustScore||0)*100).toFixed(0)}%`, color:"#6366f1" },
                { label:"Confidence",     val:`${((ragMetrics.confidence||0)*100).toFixed(0)}%`, color:"#3b82f6" },
              ].map((s)=>(
                <div key={s.label} style={{ textAlign:"center" }}>
                  <div style={{ fontWeight:700, color:s.color, fontSize:18 }}>{s.val}</div>
                  <div style={{ fontSize:11, color:"#6b7280" }}>{s.label}</div>
                </div>
              ))}
            </div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {[
                { label:"Precision", val:ragMetrics.precision },
                { label:"Recall",    val:ragMetrics.recall },
                { label:"F1 Score",  val:ragMetrics.f1 },
              ].map((m)=>(
                <div key={m.label} style={{
                  background:"white", border:"1px solid #c4b5fd",
                  borderRadius:8, padding:"6px 14px", fontSize:13,
                }}>
                  <strong>{m.label}:</strong> {((m.val||0)*100).toFixed(1)}%
                </div>
              ))}
            </div>
            {_id && (
              <button
                className="btn btn-secondary"
                style={{ marginTop:14, fontSize:13 }}
                onClick={() => navigate(`/verification/${_id}`, { state:{ verificationData: evaluation } })}
              >
                View Full Verification Report →
              </button>
            )}
          </div>
        )}

        <h2>Responses</h2>
        <div className="results-responses-grid">
          {responses.map((r, i) => {
            const isBest = r?.type === bestAnswer;

            return (
              <div
                key={i}
                className={`results-response-card ${isBest ? "best" : ""}`}
              >
                <div className="response-card-header">
                  <span className="response-tag">{r?.type}</span>
                  {isBest && <span className="best-tag">★ Best</span>}
                </div>

                <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                  {r.verdict && (
                    <span style={{
                      padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold',
                      background: r.verdict === 'verified' ? '#d1fae5' : r.verdict === 'partially_verified' ? '#fef3c7' : '#fee2e2',
                      color: r.verdict === 'verified' ? '#065f46' : r.verdict === 'partially_verified' ? '#92400e' : '#991b1b'
                    }}>
                      {r.verdict.replace('_', ' ').toUpperCase()}
                    </span>
                  )}
                  {r.confidence !== undefined && (
                    <span style={{ padding: '3px 8px', borderRadius: '4px', fontSize: '11px', background: '#f3f4f6', color: '#374151', fontWeight: 'bold' }}>
                      CONFIDENCE: {(r.confidence * 100).toFixed(0)}%
                    </span>
                  )}
                </div>

                <p>{r?.response}</p>

                {r?.sources && r.sources.length > 0 && (
                  <div style={{ marginTop: '15px', borderTop: '1px solid #e5e7eb', paddingTop: '10px' }}>
                    <h4 style={{ fontSize: '13px', color: '#374151', marginBottom: '8px', fontWeight: 'bold' }}>📚 Sources:</h4>
                    <ul style={{ listStyleType: 'none', paddingLeft: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {r.sources.map((src, srcIdx) => (
                        <li key={srcIdx} style={{ fontSize: '13px', color: '#4b5563', display: 'flex', alignItems: 'center' }}>
                          <span style={{ marginRight: '6px' }}>•</span>
                          {src.url && src.url !== "#" ? (
                            <a href={src.url} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb', textDecoration: 'none', fontWeight: '500' }}>
                              {src.title || src.name || "Source"}
                            </a>
                          ) : (
                            <span style={{ fontWeight: '500' }}>{src.title || src.name || "Source"}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {scores.length > 0 && totalSimilarity > 0 && (
          <>
            <h2>Detailed Scores</h2>
            <div className="results-responses-grid">
              {scores.map((s, i) => (
                <div key={i} className="results-response-card">
                  <p>{s?.pair?.join(" vs ")}</p>
                  <p>Similarity: {(s.similarityScore * 100).toFixed(1)}%</p>
                  <p>
                    Overlap:{" "}
                    {(s?.keywordOverlap?.score * 100).toFixed(1)}%
                  </p>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="hide-on-print" style={{ textAlign: "center", marginTop: "2rem", display: "flex", justifyContent: "center", gap: "1rem" }}>
          <button
            className="btn btn-primary"
            onClick={() => navigate("/evaluate")}
          >
            + Evaluate Another
          </button>
        </div>
      </div>
    </div>
  );
}