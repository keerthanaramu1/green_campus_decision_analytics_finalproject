import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import './DataPage.css';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#0f1f14', border: '1px solid rgba(77,175,120,0.2)', borderRadius: 8, padding: '10px 14px' }}>
      <p style={{ color: '#4ab5e0', fontWeight: 600, marginBottom: 6 }}>{label}</p>
      {payload.map((p, i) => <p key={i} style={{ color: p.color, fontSize: 13 }}>{p.name}: {p.value?.toLocaleString()} L</p>)}
    </div>
  );
};

export default function WaterPage() {
  const [records, setRecords] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [form, setForm] = useState({ location: '', consumption: '', recycled: '', rainwaterHarvested: '', leakageDetected: false, month: new Date().getMonth() + 1, year: new Date().getFullYear() });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const fetchData = async () => {
    try {
      const [rec, ana] = await Promise.all([axios.get('/api/water'), axios.get('/api/water/analytics')]);
      setRecords(rec.data);
      setAnalytics(ana.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/water', form);
      setMsg('Record added!');
      setShowForm(false);
      fetchData();
      setTimeout(() => setMsg(''), 3000);
    } catch { setMsg('Error adding record'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return;
    await axios.delete(`/api/water/${id}`);
    fetchData();
  };

  const chartData = MONTHS.map((m, i) => {
    const d = analytics.find(a => a._id === i + 1) || {};
    return { month: m, Consumption: d.totalConsumption || 0, Recycled: d.totalRecycled || 0, Rainwater: d.totalRainwater || 0 };
  });

  const totalConsumption = records.reduce((s, r) => s + r.consumption, 0);
  const totalRecovered = records.reduce((s, r) => s + r.recycled + r.rainwaterHarvested, 0);
  const leakageCount = records.filter(r => r.leakageDetected).length;

  if (loading) return <div className="spinner" />;

  return (
    <div className="data-page page-enter">
      <div className="page-header">
        <div>
          <h1 className="section-title">💧 Water Management</h1>
          <p className="section-subtitle">Track consumption, recycling & rainwater harvesting</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add Record'}
        </button>
      </div>

      {msg && <div className={`alert ${msg === 'Record added!' ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

      <div className="grid-3">
        {[
          { label: 'Total Consumed', value: (totalConsumption / 1000).toFixed(1) + ' kL', color: '#4ab5e0' },
          { label: 'Total Recovered', value: (totalRecovered / 1000).toFixed(1) + ' kL', color: '#4caf78' },
          { label: 'Leakage Alerts', value: leakageCount, color: '#e05252' }
        ].map(s => (
          <div className="card" key={s.label} style={{ textAlign: 'center', padding: '20px' }}>
            <div style={{ fontSize: 28, fontFamily: 'Syne', fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="card form-card">
          <h3 style={{ marginBottom: 16 }}>Add Water Record</h3>
          <form onSubmit={handleSubmit}>
            <div className="grid-3">
              <div className="form-group">
                <label>Location</label>
                <input placeholder="Hostel Block C" value={form.location} onChange={e => setForm({...form, location: e.target.value})} required />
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
                <label>Consumption (Liters)</label>
                <input type="number" placeholder="12000" value={form.consumption} onChange={e => setForm({...form, consumption: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Recycled (Liters)</label>
                <input type="number" placeholder="2000" value={form.recycled} onChange={e => setForm({...form, recycled: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Rainwater Harvested (L)</label>
                <input type="number" placeholder="500" value={form.rainwaterHarvested} onChange={e => setForm({...form, rainwaterHarvested: e.target.value})} />
              </div>
            </div>
            <div className="form-group" style={{ display:'flex', alignItems:'center', gap:10 }}>
              <input type="checkbox" id="leakage" checked={form.leakageDetected} onChange={e => setForm({...form, leakageDetected: e.target.checked})} style={{ width:'auto' }} />
              <label htmlFor="leakage" style={{ marginBottom:0, textTransform:'none', fontSize:14, color:'var(--white)' }}>Leakage Detected</label>
            </div>
            <button type="submit" className="btn btn-primary">Save Record</button>
          </form>
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <h3 className="chart-title">Monthly Water Consumption (L)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4ab5e0" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#4ab5e0" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(77,175,120,0.08)" />
              <XAxis dataKey="month" tick={{ fill:'#7a9b85', fontSize:11 }} />
              <YAxis tick={{ fill:'#7a9b85', fontSize:11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="Consumption" stroke="#4ab5e0" fill="url(#waterGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="chart-title">Recovery Breakdown (L)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(77,175,120,0.08)" />
              <XAxis dataKey="month" tick={{ fill:'#7a9b85', fontSize:11 }} />
              <YAxis tick={{ fill:'#7a9b85', fontSize:11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize:12, color:'#7a9b85' }} />
              <Bar dataKey="Recycled" fill="#4caf78" radius={[4,4,0,0]} />
              <Bar dataKey="Rainwater" fill="#4ab5e0" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 16 }}>Water Records</h3>
        {records.length === 0 ? <p className="text-muted" style={{ textAlign:'center', padding:'24px 0' }}>No records yet.</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Location</th><th>Period</th><th>Consumption</th><th>Recycled</th><th>Rainwater</th><th>Leakage</th><th></th></tr></thead>
              <tbody>
                {records.map(r => (
                  <tr key={r._id}>
                    <td><strong>{r.location}</strong></td>
                    <td>{MONTHS[r.month-1]} {r.year}</td>
                    <td style={{ color:'#4ab5e0' }}>{(r.consumption/1000).toFixed(2)} kL</td>
                    <td className="text-mint">{(r.recycled/1000).toFixed(2)} kL</td>
                    <td className="text-lime">{(r.rainwaterHarvested/1000).toFixed(2)} kL</td>
                    <td>{r.leakageDetected ? <span className="badge badge-high">⚠ Detected</span> : <span className="badge badge-low">✓ None</span>}</td>
                    <td><button className="btn btn-danger" style={{ padding:'4px 10px', fontSize:12 }} onClick={() => handleDelete(r._id)}>Delete</button></td>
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
