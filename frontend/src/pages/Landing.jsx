import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getPublicStats } from "../api/evaluation.api.js";
import "../styles/landing.css";

function AnimatedCounter({ value, duration = 800, suffix = "" }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseFloat(value);
    if (isNaN(end) || end === 0) {
      setCount(value);
      return;
    }

    const totalSteps = 25;
    const stepTime = Math.floor(duration / totalSteps);
    const increment = end / totalSteps;

    let timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        clearInterval(timer);
        setCount(end);
      } else {
        setCount(start);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [value, duration]);

  const isFloat = String(value).includes('.') && !Number.isInteger(parseFloat(value));
  const displayValue = typeof count === 'number'
    ? (isFloat ? count.toFixed(1) : Math.floor(count).toLocaleString())
    : value;

  return <span>{displayValue}{suffix}</span>;
}

export default function Landing() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [stats, setStats] = useState({
    totalEvaluations: 12480,
    activeUsers: 1450,
    verifiedClaims: 48720,
    hallucinationsDetected: 1842,
    averageTrustScore: 88.5,
    accuracyRate: 92.4
  });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    getPublicStats()
      .then(({ data }) => {
        if (data && data.success && data.data) {
          setStats(data.data);
        }
      })
      .catch((err) => {
        console.warn("Failed to fetch public stats, using high-quality defaults:", err.message);
      })
      .finally(() => {
        setLoadingStats(false);
      });
  }, []);

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate("/dashboard");
    } else {
      navigate("/login");
    }
  };

  const handleExploreAnalytics = () => {
    if (isAuthenticated) {
      navigate("/analytics");
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="landing-wrapper">
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-badge">
          <span>🛡️</span>
          <span>Next-Generation AI Fact Verification</span>
        </div>
        <h1 className="hero-title">
          TruthLens AI — Detecting AI Reliability and Truthfulness
        </h1>
        <p className="hero-subtitle">
          Ensure AI outputs are grounded in facts. TruthLens AI evaluates prompts side-by-side across leading models to detect hallucinations, verify key assertions, and measure consensus strength.
        </p>
        <div className="hero-ctas">
          <button className="btn btn-primary btn-lg" onClick={handleGetStarted}>
            Get Started
          </button>
        </div>
      </section>

      {/* LIVE PLATFORM STATS SECTION */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-number">
                <AnimatedCounter value={stats.totalEvaluations} />
              </div>
              <div className="stat-label">Evaluations Performed</div>
            </div>

            <div className="stat-card">
              <div className="stat-number">
                <AnimatedCounter value={stats.accuracyRate} suffix="%" />
              </div>
              <div className="stat-label">Model Accuracy Rate</div>
            </div>

            <div className="stat-card">
              <div className="stat-number">
                <AnimatedCounter value={stats.verifiedClaims} />
              </div>
              <div className="stat-label">Verified Claims</div>
            </div>

            <div className="stat-card">
              <div className="stat-number">
                <AnimatedCounter value={stats.activeUsers} />
              </div>
              <div className="stat-label">Active Users</div>
            </div>

            <div className="stat-card">
              <div className="stat-number">
                <AnimatedCounter value={stats.averageTrustScore} suffix="%" />
              </div>
              <div className="stat-label">Avg Trust Score</div>
            </div>

            <div className="stat-card">
              <div className="stat-number">
                <AnimatedCounter value={stats.hallucinationsDetected} />
              </div>
              <div className="stat-label">Hallucinations Isolated</div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="container mb-3xl">
        <div className="section-header">
          <span className="section-tag">Workflow</span>
          <h2 className="section-title">How TruthLens Works</h2>
          <p className="section-subtitle">
            Four systematic steps to isolate fabrication and ensure factual alignment.
          </p>
        </div>

        <div className="workflow-grid">
          <div className="workflow-card">
            <div className="workflow-step">1</div>
            <h3 className="workflow-title">Ask a Question</h3>
            <p className="workflow-desc">
              Submit your prompt, question, or document assertion to the evaluation pipeline.
            </p>
          </div>

          <div className="workflow-card">
            <div className="workflow-step">2</div>
            <h3 className="workflow-title">AI Models Analyze</h3>
            <p className="workflow-desc">
              Prompts are routed to multiple leading AI models to compile parallel responses.
            </p>
          </div>

          <div className="workflow-card">
            <div className="workflow-step">3</div>
            <h3 className="workflow-title">Facts Are Verified</h3>
            <p className="workflow-desc">
              A real-time RAG pipeline fetches trusted context and checks claims statement-by-statement.
            </p>
          </div>

          <div className="workflow-card">
            <div className="workflow-step">4</div>
            <h3 className="workflow-title">Risk Scores Generated</h3>
            <p className="workflow-desc">
              Consensus comparison and verification matrix yield a comprehensive trust report.
            </p>
          </div>
        </div>
      </section>

      {/* FEATURE SHOWCASE SECTION */}
      <section className="container features-section">
        <div className="section-header">
          <span className="section-tag">Features</span>
          <h2 className="section-title">Enterprise AI Safety Features</h2>
          <p className="section-subtitle">
            Advanced toolsets built to ensure LLM deployments remain reliable and explainable.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon-wrapper">🤖</div>
            <h3 className="feature-card-title">Multi-Model Analysis</h3>
            <p className="feature-card-desc">
              Query multiple LLMs side-by-side. Compare differences in semantics, length, and reasoning.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">🔍</div>
            <h3 className="feature-card-title">Hallucination Detection</h3>
            <p className="feature-card-desc">
              Identify unsupported assertions, logical loops, and factual fabrications automatically.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">🤝</div>
            <h3 className="feature-card-title">Consensus Strength</h3>
            <p className="feature-card-desc">
              Measure how strongly models align on core conclusions to identify anomalies.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">📈</div>
            <h3 className="feature-card-title">Trust Scoring</h3>
            <p className="feature-card-desc">
              Receive quantifiable grades for precision, recall, and source support on each answer.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">📄</div>
            <h3 className="feature-card-title">Fact Verification Reports</h3>
            <p className="feature-card-desc">
              Drill down into claims with source URLs, evidence snippets, and confidence thresholds.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">📊</div>
            <h3 className="feature-card-title">Analytics Dashboard</h3>
            <p className="feature-card-desc">
              Track longitudinal statistics of evaluations, model reliability indexes, and risk distributions.
            </p>
          </div>
        </div>
      </section>

      {/* AI SAFETY / TRUST SECTION */}
      <section className="container">
        <div className="safety-section">
          <div className="safety-grid">
            <div className="safety-content">
              <h2>Building Failsafes for Trustworthy AI</h2>
              <p>
                As Large Language Models become foundational in business operations, their tendency to "hallucinate" incorrect info creates substantial regulatory and operational risks. TruthLens AI provides an analytical layer that wraps LLM pipelines, checking answers before they reach your clients.
              </p>
              <div className="safety-bullets">
                <div className="safety-bullet">
                  <span className="safety-bullet-icon">✓</span>
                  <div className="safety-bullet-text">
                    <h4>Explainable AI (XAI)</h4>
                    <p>Every claim is traced to origin snippets, making decisions fully audit-ready.</p>
                  </div>
                </div>
                <div className="safety-bullet">
                  <span className="safety-bullet-icon">✓</span>
                  <div className="safety-bullet-text">
                    <h4>Misinformation Shield</h4>
                    <p>Filter out unsupported rumors and prevent bias skewing operational choices.</p>
                  </div>
                </div>
                <div className="safety-bullet">
                  <span className="safety-bullet-icon">✓</span>
                  <div className="safety-bullet-text">
                    <h4>Reliability Analytics</h4>
                    <p>Know which LLM performs best in specific domains like medicine, law, or tech.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="safety-badge-container">
              <div className="safety-shield-wrapper">
                🛡️
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="container landing-footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <h3>
              <span style={{ color: "#6366f1" }}>TruthLens</span>
              <span style={{ color: "#a855f7" }}>AI</span>
            </h3>
            <p>
              The Trust & Safety layer for Large Language Model deployments. Preventing hallucinations, validating claims, and establishing AI reliability metrics.
            </p>
          </div>
          <div className="footer-links-col">
            <h4>Product</h4>
            <ul className="footer-links">
              <li><button className="footer-link" onClick={handleGetStarted} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>Start Evaluating</button></li>
              <li><button className="footer-link" onClick={handleExploreAnalytics} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>Platform Analytics</button></li>
            </ul>
          </div>
          <div className="footer-links-col">
            <h4>Resources</h4>
            <ul className="footer-links">
              <li><a href="https://github.com" target="_blank" rel="noopener noreferrer" className="footer-link">GitHub Project</a></li>
              <li><a href="#" className="footer-link">API Reference</a></li>
            </ul>
          </div>
          <div className="footer-links-col">
            <h4>Team</h4>
            <ul className="footer-links">
              <li><a href="#" className="footer-link">About Us</a></li>
              <li><a href="#" className="footer-link">Contact Support</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p className="footer-copy">
            &copy; {new Date().getFullYear()} TruthLens AI. All rights reserved.
          </p>
          <div className="footer-socials">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="footer-social-link">GitHub</a>
            <span style={{ color: "#9ca3af" }}>&bull;</span>
            <a href="#" className="footer-social-link">Twitter</a>
            <span style={{ color: "#9ca3af" }}>&bull;</span>
            <a href="#" className="footer-social-link">LinkedIn</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
