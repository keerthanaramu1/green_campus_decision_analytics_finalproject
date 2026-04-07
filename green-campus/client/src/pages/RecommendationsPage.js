import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Recommendations.css';

const CATEGORY_ICONS = { energy:'⚡', waste:'♻', water:'💧', transport:'🚌' };
const IMPACT_COLORS = { high:'#e05252', medium:'#f0a832', low:'#4caf78' };

export default function RecommendationsPage() {
  const [recs, setRecs] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [implemented, setImplemented] = useState(() => {
    const s = localStorage.getItem('gc_implemented');
    return s ? JSON.parse(s) : [];
  });

  useEffect(() => {
    axios.get(`/api/recommendations?category=${filter}`)
      .then(r => setRecs(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filter]);

  const toggleImplemented = (id) => {
    const next = implemented.includes(id) ? implemented.filter(i => i !== id) : [...implemented, id];
    setImplemented(next);
    localStorage.setItem('gc_implemented', JSON.stringify(next));
  };

  const categories = ['all','energy','waste','water','transport'];

  const stats = {
    total: recs.length,
    implemented: recs.filter(r => implemented.includes(r.id)).length,
    high: recs.filter(r => r.impact === 'high').length
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="recs-page page-enter">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="section-title">🌱 Decision Analytics</h1>
          <p className="section-subtitle">AI-powered recommendations to improve campus sustainability</p>
        </div>
      </div>

      <div className="recs-summary">
        <div className="rec-stat card">
          <div className="rec-stat-num">{stats.total}</div>
          <div className="rec-stat-label">Recommendations</div>
        </div>
        <div className="rec-stat card">
          <div className="rec-stat-num" style={{ color:'#4caf78' }}>{stats.implemented}</div>
          <div className="rec-stat-label">Implemented</div>
        </div>
        <div className="rec-stat card">
          <div className="rec-stat-num" style={{ color:'#e05252' }}>{stats.high}</div>
          <div className="rec-stat-label">High Impact</div>
        </div>
        <div className="rec-stat card">
          <div className="rec-stat-num" style={{ color:'#a8e063' }}>{stats.total > 0 ? Math.round((stats.implemented/stats.total)*100) : 0}%</div>
          <div className="rec-stat-label">Progress</div>
        </div>
      </div>

      <div className="recs-filters">
        {categories.map(c => (
          <button key={c} className={`filter-btn ${filter === c ? 'active' : ''}`} onClick={() => setFilter(c)}>
            {c !== 'all' && CATEGORY_ICONS[c]} {c.charAt(0).toUpperCase() + c.slice(1)}
          </button>
        ))}
      </div>

      {stats.implemented > 0 && (
        <div className="progress-bar-wrap">
          <div className="progress-bar-label">
            <span>Implementation Progress</span>
            <span>{stats.implemented}/{stats.total} completed</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${(stats.implemented/stats.total)*100}%` }} />
          </div>
        </div>
      )}

      <div className="recs-grid">
        {recs.map(rec => (
          <div key={rec.id} className={`rec-card card ${implemented.includes(rec.id) ? 'implemented' : ''}`}>
            <div className="rec-card-header">
              <div className="rec-cat-icon">{CATEGORY_ICONS[rec.category]}</div>
              <div className="rec-badges">
                <span className="badge" style={{ background: IMPACT_COLORS[rec.impact]+'22', color: IMPACT_COLORS[rec.impact] }}>
                  {rec.impact} impact
                </span>
                <span className="badge badge-low">Priority {rec.priority}</span>
              </div>
            </div>

            <h3 className="rec-title">{rec.title}</h3>
            <p className="rec-desc">{rec.description}</p>

            <div className="rec-metrics">
              <div className="rec-metric">
                <span className="rec-metric-label">Estimated Savings</span>
                <span className="rec-metric-val text-lime">{rec.estimatedSavings}</span>
              </div>
              <div className="rec-metric">
                <span className="rec-metric-label">Investment</span>
                <span className="rec-metric-val">{rec.cost}</span>
              </div>
            </div>

            <div className="rec-tags">
              {rec.tags.map(t => (
                <span key={t} className="rec-tag">#{t}</span>
              ))}
            </div>

            <button
              className={`btn ${implemented.includes(rec.id) ? 'btn-outline rec-done' : 'btn-primary'} rec-btn`}
              onClick={() => toggleImplemented(rec.id)}
            >
              {implemented.includes(rec.id) ? '✓ Implemented' : 'Mark as Implemented'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
