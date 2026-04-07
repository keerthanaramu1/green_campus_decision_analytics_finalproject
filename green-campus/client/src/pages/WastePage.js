import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import './DataPage.css';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const COLORS = { organic: '#a8e063', recyclable: '#4caf78', hazardous: '#e05252', general: '#f0a832' };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#0f1f14', border: '1px solid rgba(77,175,120,0.2)', borderRadius: 8, padding: '10px 14px' }}>
      <p style={{ color: '#a8e063', fontWeight: 600, marginBottom: 6 }}>{label}</p>
      {payload.map((p, i) => <p key={i} style={{ color: p.color, fontSize: 13 }}>{p.name}: {p.value} kg</p>)}
    </div>
  );
};

export default function WastePage() {
  const [records, setRecords] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [form, setForm] = useState({ category: 'organic', quantity: '', recycled: '', composted: '', landfill: '', location: '', month: new Date().getMonth() + 1, year: new Date().getFullYear() });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const fetchData = async () => {
    try {
      const [rec, ana] = await Promise.all([axios.get('/api/waste'), axios.get('/api/waste/analytics')]);
      setRecords(rec.data);
      setAnalytics(ana.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/waste', form);
      setMsg('Record added!');
      setShowForm(false);
      fetchData();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg('Error adding record');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return;
    await axios.delete(`/api/waste/${id}`);
    fetchData();
  };

  const catTotals = ['organic','recyclable','hazardous','general'].map(cat => ({
    name: cat.charAt(0).toUpperCase() + cat.slice(1),
    value: records.filter(r => r.category === cat).reduce((s, r) => s + r.quantity, 0)
  })).filter(c => c.value > 0);

  const monthlyData = MONTHS.map((m, i) => {
    const monthRecs = records.filter(r => r.month === i + 1);
    return {
      month: m,
      Total: monthRecs.reduce((s, r) => s + r.quantity, 0),
      Recycled: monthRecs.reduce((s, r) => s + r.recycled, 0),
      Composted: monthRecs.reduce((s, r) => s + r.composted, 0)
    };
  });

  if (loading) return <div className="spinner" />;

  return (
    <div className="data-page page-enter">
      <div className="page-header">
        <div>
          <h1 className="section-title">♻ Waste Management</h1>
          <p className="section-subtitle">Track waste generation, recycling & composting rates</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add Record'}
        </button>
      </div>

      {msg && <div className={`alert ${msg.includes('success') || msg === 'Record added!' ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

      {showForm && (
        <div className="card form-card">
          <h3 style={{ marginBottom: 16 }}>Add Waste Record</h3>
          <form onSubmit={handleSubmit}>
            <div className="grid-3">
              <div className="form-group">
                <label>Category</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                  {['organic','recyclable','hazardous','general'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Location</label>
                <input placeholder="Cafeteria Block" value={form.location} onChange={e => setForm({...form, location: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Month</label>
                <select value={form.month} onChange={e => setForm({...form, month: parseInt(e.target.value)})}>
                  {MONTHS.map((m,i) => <option key={i} value={i+1}>{m}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Total Quantity (kg)</label>
                <input type="number" placeholder="120" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Recycled (kg)</label>
                <input type="number" placeholder="40" value={form.recycled} onChange={e => setForm({...form, recycled: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Composted (kg)</label>
                <input type="number" placeholder="30" value={form.composted} onChange={e => setForm({...form, composted: e.target.value})} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Save Record</button>
          </form>
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <h3 className="chart-title">Waste by Category</h3>
          {catTotals.length === 0 ? <p className="text-muted" style={{textAlign:'center',padding:'40px 0'}}>No data yet</p> : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={catTotals} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value" label={({name, percent}) => `${name} ${(percent*100).toFixed(0)}%`}>
                  {catTotals.map((entry, i) => <Cell key={i} fill={COLORS[entry.name.toLowerCase()] || '#4caf78'} />)}
                </Pie>
                <Tooltip formatter={(v) => [`${v} kg`]} contentStyle={{ background:'#0f1f14', border:'1px solid rgba(77,175,120,0.2)', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="card">
          <h3 className="chart-title">Monthly Waste Trends (kg)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(77,175,120,0.08)" />
              <XAxis dataKey="month" tick={{ fill:'#7a9b85', fontSize:11 }} />
              <YAxis tick={{ fill:'#7a9b85', fontSize:11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize:12, color:'#7a9b85' }} />
              <Bar dataKey="Total" fill="#1a4a2e" radius={[4,4,0,0]} />
              <Bar dataKey="Recycled" fill="#4caf78" radius={[4,4,0,0]} />
              <Bar dataKey="Composted" fill="#a8e063" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 16 }}>Waste Records</h3>
        {records.length === 0 ? (
          <p className="text-muted" style={{ textAlign:'center', padding:'24px 0' }}>No records yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Category</th><th>Location</th><th>Period</th><th>Quantity</th><th>Recycled</th><th>Composted</th><th>Diversion</th><th></th></tr></thead>
              <tbody>
                {records.map(r => {
                  const div = r.quantity > 0 ? (((r.recycled + r.composted) / r.quantity) * 100).toFixed(0) : 0;
                  return (
                    <tr key={r._id}>
                      <td><span className="badge" style={{ background: COLORS[r.category]+'22', color: COLORS[r.category] }}>{r.category}</span></td>
                      <td>{r.location}</td>
                      <td>{MONTHS[r.month-1]} {r.year}</td>
                      <td>{r.quantity} kg</td>
                      <td className="text-mint">{r.recycled} kg</td>
                      <td className="text-lime">{r.composted} kg</td>
                      <td><span className="badge badge-low">{div}%</span></td>
                      <td><button className="btn btn-danger" style={{ padding:'4px 10px', fontSize:12 }} onClick={() => handleDelete(r._id)}>Delete</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
