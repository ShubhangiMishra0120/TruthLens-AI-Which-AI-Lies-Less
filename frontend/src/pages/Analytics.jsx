import React, { useEffect, useState } from 'react';
import { getHistory } from '../api/evaluation.api';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function Analytics() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHistory().then(({ data }) => {
      setHistory(data?.data || []);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="loader"><div className="spinner"></div>Loading Analytics...</div>;

  // Only show data for the 3 currently active models (avoids confusion from old DB records)
  const CURRENT_MODELS = [
    "llama-3.3-70b-versatile",
    "llama-3.1-8b-instant",
    "meta-llama/llama-4-scout-17b-16e-instruct",
  ];

  // Process data
  const riskCounts = { low: 0, medium: 0, high: 0 };
  const modelScores = {};

  history.forEach(item => {
    const risk = item.evaluation?.riskLevel || item.riskLevel || 'low';
    riskCounts[risk.toLowerCase()] = (riskCounts[risk.toLowerCase()] || 0) + 1;

    const scores = item.evaluation?.scores || item.scores || [];
    scores.forEach(s => {
      const models = s.pair || [];
      const score = s.similarityScore || 0;
      models.forEach(m => {
        // Only aggregate scores for currently active models
        if (!CURRENT_MODELS.includes(m)) return;
        if (!modelScores[m]) modelScores[m] = { total: 0, count: 0 };
        modelScores[m].total += score;
        modelScores[m].count += 1;
      });
    });
  });

  const pieData = [
    { name: 'Low Risk', value: riskCounts.low, color: '#10b981' },
    { name: 'Medium Risk', value: riskCounts.medium, color: '#f59e0b' },
    { name: 'High Risk', value: riskCounts.high, color: '#ef4444' }
  ].filter(d => d.value > 0);

  const barData = Object.entries(modelScores).map(([model, data]) => ({
    model: model.split('/').pop() || model, // Shorten model name
    avgScore: (data.total / data.count) * 100
  }));

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <h1>Analytics Dashboard</h1>
      <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
        Track your evaluation history and model performance over time.
      </p>

      <div className="grid-2">
        <div className="card">
          <h2>Risk Level Distribution</h2>
          <div style={{ height: 300 }}>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label>
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : <p>No data available</p>}
          </div>
        </div>

        <div className="card">
          <h2>Average Model Similarity (%)</h2>
          <div style={{ height: 300 }}>
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="model" tick={{fontSize: 12}} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="avgScore" fill="#6366f1" />
                </BarChart>
              </ResponsiveContainer>
            ) : <p>No data available</p>}
          </div>
        </div>
      </div>
      
      <div className="card" style={{ marginTop: '2rem' }}>
        <h2>Most Used Topics / Recent Questions</h2>
        <ul style={{ listStyleType: 'disc', paddingLeft: '1.5rem', color: '#4b5563', lineHeight: '1.6' }}>
          {history.length > 0 ? history.slice(0, 5).map((h, i) => (
            <li key={i} style={{ marginBottom: '0.5rem' }}>{h.question || h.evaluation?.question}</li>
          )) : <li>No history yet.</li>}
        </ul>
      </div>
    </div>
  );
}
