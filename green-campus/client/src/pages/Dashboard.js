import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import './Dashboard.css';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function GreenScoreGauge({ score }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 70 ? '#a8e063' : score >= 40 ? '#f0a832' : '#e05252';

  return (
    <div className="gauge-wrap">
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={r} fill="none" stroke="rgba(77,175,120,0.12)" strokeWidth="12" />
        <circle cx="70" cy="70" r={r} fill="none" stroke={color} strokeWidth="12"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 70 70)"
          style={{ transition: 'stroke-dashoffset 1.5s ease' }} />
        <text x="70" y="65" textAnchor="middle" fill={color} fontSize="28" fontFamily="Syne" fontWeight="800">{score}</text>
        <text x="70" y="83" textAnchor="middle" fill="#7a9b85" fontSize="11" fontFamily="DM Sans">GREEN SCORE</text>
      </svg>
    </div>
  );
}

function StatCard({ icon, label, value, unit, sub, color = 'mint', link }) {
  const card = (
    <div className={`stat-card card color-${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-value">{value}<span className="stat-unit">{unit}</span></div>
      <div className="stat-label">{label}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
  return link ? <Link to={link} style={{ textDecoration: 'none' }}>{card}</Link> : card;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/dashboard/summary')
      .then(r => setSummary(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" />;

  const s = summary || {};
  const energy = s.energy || {};
  const waste = s.waste || {};
  const water = s.water || {};
  const transport = s.transport || {};

  return (
    <div className="dashboard page-enter">
      <div className="dash-header">
        <div>
          <h1 className="section-title">Campus Overview <span className="year-tag">{s.year || new Date().getFullYear()}</span></h1>
          <p className="section-subtitle">Sustainability metrics & decision analytics for {user?.department || 'all departments'}</p>
        </div>
        <Link to="/recommendations" className="btn btn-primary">View Decisions →</Link>
      </div>

      <div className="dash-top">
        <div className="card score-card">
          <GreenScoreGauge score={s.greenScore || 0} />
          <div className="score-info">
            <div className="score-status">
              {(s.greenScore || 0) >= 70 ? '🟢 Excellent' : (s.greenScore || 0) >= 40 ? '🟡 Moderate' : '🔴 Needs Improvement'}
            </div>
            <p>Your campus sustainability index based on energy, waste, water & transport metrics.</p>
            <div className="score-bars">
              {[
                { label: 'Renewable Energy', val: parseFloat(energy.renewableRate) || 0, color: '#a8e063' },
                { label: 'Recycling Rate', val: parseFloat(waste.recyclingRate) || 0, color: '#4caf78' },
                { label: 'Water Recovery', val: parseFloat(water.waterRecoveryRate) || 0, color: '#4ab5e0' },
              ].map(b => (
                <div key={b.label} className="score-bar-item">
                  <div className="score-bar-header">
                    <span>{b.label}</span><span>{b.val}%</span>
                  </div>
                  <div className="score-bar-track">
                    <div className="score-bar-fill" style={{ width: `${b.val}%`, background: b.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="dash-stats">
          <StatCard icon="⚡" label="Energy Consumed" value={(energy.totalConsumption || 0).toLocaleString()} unit=" kWh" sub={`${energy.renewableRate || 0}% renewable`} color="lime" link="/energy" />
          <StatCard icon="♻" label="Waste Recycled" value={(waste.recyclingRate || 0)} unit="%" sub={`${(waste.totalWaste || 0).toFixed(0)} kg total`} color="mint" link="/waste" />
          <StatCard icon="💧" label="Water Used" value={((water.totalConsumption || 0) / 1000).toFixed(1)} unit=" kL" sub={`${water.waterRecoveryRate || 0}% recovered`} color="info" link="/water" />
          <StatCard icon="🌫" label="Carbon Footprint" value={(s.totalCarbonFootprint || 0)} unit=" kg" sub="CO₂ equivalent" color="warning" link="/transport" />
        </div>
      </div>

      <div className="dash-cards grid-3">
        <div className="card">
          <div className="card-header-row">
            <h3>⚡ Energy Summary</h3>
            <Link to="/energy" className="view-link">View →</Link>
          </div>
          <div className="metric-list">
            <div className="metric-row"><span>Total Consumption</span><strong>{(energy.totalConsumption || 0).toLocaleString()} kWh</strong></div>
            <div className="metric-row"><span>Solar Generated</span><strong className="text-lime">{(energy.totalSolar || 0).toLocaleString()} kWh</strong></div>
            <div className="metric-row"><span>Carbon Emissions</span><strong className="text-warning">{(energy.totalEmissions || 0).toFixed(1)} kg CO₂</strong></div>
            <div className="metric-row"><span>Renewable Share</span><strong className="text-mint">{energy.renewableRate || 0}%</strong></div>
          </div>
        </div>

        <div className="card">
          <div className="card-header-row">
            <h3>♻ Waste Summary</h3>
            <Link to="/waste" className="view-link">View →</Link>
          </div>
          <div className="metric-list">
            <div className="metric-row"><span>Total Generated</span><strong>{(waste.totalWaste || 0).toFixed(1)} kg</strong></div>
            <div className="metric-row"><span>Recycled</span><strong className="text-mint">{(waste.totalRecycled || 0).toFixed(1)} kg</strong></div>
            <div className="metric-row"><span>Composted</span><strong className="text-lime">{(waste.totalComposted || 0).toFixed(1)} kg</strong></div>
            <div className="metric-row"><span>Diversion Rate</span><strong className="text-mint">{waste.recyclingRate || 0}%</strong></div>
          </div>
        </div>

        <div className="card">
          <div className="card-header-row">
            <h3>🚌 Transport Summary</h3>
            <Link to="/transport" className="view-link">View →</Link>
          </div>
          <div className="metric-list">
            <div className="metric-row"><span>Total Trips</span><strong>{(transport.totalTrips || 0).toLocaleString()}</strong></div>
            <div className="metric-row"><span>CO₂ Emissions</span><strong className="text-warning">{(transport.totalEmissions || 0).toFixed(1)} kg</strong></div>
            <div className="metric-row"><span>Water Harvested</span><strong className="text-info">{((water.totalRainwater || 0) / 1000).toFixed(1)} kL</strong></div>
            <div className="metric-row"><span>Water Recycled</span><strong className="text-mint">{((water.totalRecycled || 0) / 1000).toFixed(1)} kL</strong></div>
          </div>
        </div>
      </div>

      <div className="dash-cta">
        <div className="cta-card card">
          <div className="cta-content">
            <div className="cta-icon">🌱</div>
            <div>
              <h3>Explore AI-Powered Recommendations</h3>
              <p>Data-driven decisions to improve your campus sustainability score</p>
            </div>
          </div>
          <Link to="/recommendations" className="btn btn-primary">View All Recommendations →</Link>
        </div>
      </div>
    </div>
  );
}
