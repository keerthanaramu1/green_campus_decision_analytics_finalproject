import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import './DataPage.css';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#0f1f14', border: '1px solid rgba(77,175,120,0.2)', borderRadius: 8, padding: '10px 14px' }}>
      <p style={{ color: '#a8e063', fontWeight: 600, marginBottom: 6 }}>{label}</p>
      {payload.map((p, i) => <p key={i} style={{ color: p.color, fontSize: 13 }}>{p.name}: {p.value}</p>)}
    </div>
  );
};

export default function EnergyPage() {
  const [records, setRecords] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [form, setForm] = useState({ building: '', consumption: '', renewablePercentage: '', solarGeneration: '', carbonEmissions: '', cost: '', month: new Date().getMonth() + 1, year: new Date().getFullYear() });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const fetchData = async () => {
    try {
      const [rec, ana] = await Promise.all([
        axios.get('/api/energy'),
        axios.get('/api/energy/analytics')
      ]);
      setRecords(rec.data);
      setAnalytics(ana.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/energy', form);
      setMsg('Record added successfully!');
      setShowForm(false);
      fetchData();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg(err.response?.data?.msg || 'Error adding record');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    await axios.delete(`/api/energy/${id}`);
    fetchData();
  };

  const chartData = MONTHS.map((m, i) => {
    const d = analytics.find(a => a._id === i + 1) || {};
    return { month: m, Consumption: d.totalConsumption || 0, Solar: d.totalSolar || 0, Emissions: d.totalEmissions || 0 };
  });

  if (loading) return <div className="spinner" />;

  return (
    <div className="data-page page-enter">
      <div className="page-header">
        <div>
          <h1 className="section-title">⚡ Energy Management</h1>
          <p className="section-subtitle">Monitor consumption, solar generation & carbon emissions</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add Record'}
        </button>
      </div>

      {msg && <div className={`alert ${msg.includes('success') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

      {showForm && (
        <div className="card form-card">
          <h3 style={{ marginBottom: 16 }}>Add Energy Record</h3>
          <form onSubmit={handleSubmit}>
            <div className="grid-3">
              <div className="form-group">
                <label>Building</label>
                <input placeholder="Main Block A" value={form.building} onChange={e => setForm({...form, building: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Month</label>
                <select value={form.month} onChange={e => setForm({...form, month: parseInt(e.target.value)})}>
                  {MONTHS.map((m,i) => <option key={i} value={i+1}>{m}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Year</label>
                <input type="number" value={form.year} onChange={e => setForm({...form, year: parseInt(e.target.value)})} />
              </div>
              <div className="form-group">
                <label>Consumption (kWh)</label>
                <input type="number" placeholder="1250" value={form.consumption} onChange={e => setForm({...form, consumption: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Solar Generation (kWh)</label>
                <input type="number" placeholder="300" value={form.solarGeneration} onChange={e => setForm({...form, solarGeneration: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Renewable %</label>
                <input type="number" placeholder="24" value={form.renewablePercentage} onChange={e => setForm({...form, renewablePercentage: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Carbon Emissions (kg)</label>
                <input type="number" placeholder="520" value={form.carbonEmissions} onChange={e => setForm({...form, carbonEmissions: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Cost (₹)</label>
                <input type="number" placeholder="9800" value={form.cost} onChange={e => setForm({...form, cost: e.target.value})} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Save Record</button>
          </form>
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <h3 className="chart-title">Monthly Consumption vs Solar (kWh)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(77,175,120,0.08)" />
              <XAxis dataKey="month" tick={{ fill: '#7a9b85', fontSize: 11 }} />
              <YAxis tick={{ fill: '#7a9b85', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, color: '#7a9b85' }} />
              <Bar dataKey="Consumption" fill="#2d7a4f" radius={[4,4,0,0]} />
              <Bar dataKey="Solar" fill="#a8e063" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="chart-title">Monthly Carbon Emissions (kg CO₂)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(77,175,120,0.08)" />
              <XAxis dataKey="month" tick={{ fill: '#7a9b85', fontSize: 11 }} />
              <YAxis tick={{ fill: '#7a9b85', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="Emissions" stroke="#f0a832" strokeWidth={2} dot={{ fill: '#f0a832', r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 16 }}>Energy Records</h3>
        {records.length === 0 ? (
          <p className="text-muted" style={{ textAlign: 'center', padding: '24px 0' }}>No records yet. Add your first energy record above.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Building</th><th>Month/Year</th><th>Consumption</th><th>Solar</th><th>Renewable %</th><th>Emissions</th><th>Cost</th><th></th>
                </tr>
              </thead>
              <tbody>
                {records.map(r => (
                  <tr key={r._id}>
                    <td><strong>{r.building}</strong></td>
                    <td>{MONTHS[r.month-1]} {r.year}</td>
                    <td>{r.consumption.toLocaleString()} kWh</td>
                    <td className="text-lime">{r.solarGeneration} kWh</td>
                    <td><span className="badge badge-low">{r.renewablePercentage}%</span></td>
                    <td className="text-warning">{r.carbonEmissions} kg</td>
                    <td>₹{r.cost?.toLocaleString()}</td>
                    <td><button className="btn btn-danger" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => handleDelete(r._id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
