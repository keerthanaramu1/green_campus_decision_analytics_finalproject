import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import './DataPage.css';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const TYPE_COLORS = { bus:'#4caf78', cycle:'#a8e063', ev:'#4ab5e0', carpool:'#f0a832', walk:'#c8f59a', private:'#e05252' };
const TYPE_LABELS = { bus:'Campus Bus', cycle:'Bicycle', ev:'Electric Vehicle', carpool:'Carpool', walk:'Walking', private:'Private Vehicle' };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'#0f1f14', border:'1px solid rgba(77,175,120,0.2)', borderRadius:8, padding:'10px 14px' }}>
      <p style={{ color:'#a8e063', fontWeight:600, marginBottom:6 }}>{label}</p>
      {payload.map((p,i) => <p key={i} style={{ color:p.color, fontSize:13 }}>{p.name}: {p.value}</p>)}
    </div>
  );
};

export default function TransportPage() {
  const [records, setRecords] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [form, setForm] = useState({ type:'bus', trips:'', distance:'', carbonEmissions:'', passengers:'', month: new Date().getMonth()+1, year: new Date().getFullYear() });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const fetchData = async () => {
    try {
      const [rec, ana] = await Promise.all([axios.get('/api/transport'), axios.get('/api/transport/analytics')]);
      setRecords(rec.data);
      setAnalytics(ana.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/transport', form);
      setMsg('Record added!');
      setShowForm(false);
      fetchData();
      setTimeout(() => setMsg(''), 3000);
    } catch { setMsg('Error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return;
    await axios.delete(`/api/transport/${id}`);
    fetchData();
  };

  const radarData = Object.keys(TYPE_LABELS).map(t => {
    const d = analytics.find(a => a._id === t) || {};
    return { type: TYPE_LABELS[t].split(' ')[0], Trips: d.totalTrips || 0, Distance: d.totalDistance || 0, Emissions: d.totalEmissions || 0 };
  });

  const barData = analytics.map(d => ({
    type: TYPE_LABELS[d._id] || d._id,
    Emissions: d.totalEmissions || 0,
    Trips: d.totalTrips || 0
  }));

  if (loading) return <div className="spinner" />;

  return (
    <div className="data-page page-enter">
      <div className="page-header">
        <div>
          <h1 className="section-title">🚌 Transport Analytics</h1>
          <p className="section-subtitle">Monitor campus mobility patterns & carbon emissions</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add Record'}
        </button>
      </div>

      {msg && <div className={`alert ${msg === 'Record added!' ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

      <div className="grid-4">
        {Object.keys(TYPE_LABELS).map(t => {
          const d = analytics.find(a => a._id === t) || {};
          return (
            <div className="card" key={t} style={{ padding:'16px', textAlign:'center' }}>
              <div style={{ fontSize:22, marginBottom:6 }}>{t==='bus'?'🚌':t==='cycle'?'🚲':t==='ev'?'⚡':t==='carpool'?'🚗':t==='walk'?'🚶':'🔴'}</div>
              <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:20, color: TYPE_COLORS[t] }}>{(d.totalTrips || 0)}</div>
              <div style={{ fontSize:11, color:'var(--muted)', marginTop:2 }}>{TYPE_LABELS[t]} trips</div>
            </div>
          );
        })}
      </div>

      {showForm && (
        <div className="card form-card">
          <h3 style={{ marginBottom:16 }}>Add Transport Record</h3>
          <form onSubmit={handleSubmit}>
            <div className="grid-3">
              <div className="form-group">
                <label>Transport Type</label>
                <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                  {Object.entries(TYPE_LABELS).map(([v,l]) => <option key={v} value={v}>{l}</option>)}
                </select>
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
                <label>Number of Trips</label>
                <input type="number" placeholder="120" value={form.trips} onChange={e => setForm({...form, trips: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Total Distance (km)</label>
                <input type="number" placeholder="340" value={form.distance} onChange={e => setForm({...form, distance: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Carbon Emissions (kg CO₂)</label>
                <input type="number" placeholder="85" value={form.carbonEmissions} onChange={e => setForm({...form, carbonEmissions: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Avg Passengers</label>
                <input type="number" placeholder="1" value={form.passengers} onChange={e => setForm({...form, passengers: e.target.value})} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Save Record</button>
          </form>
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <h3 className="chart-title">Transport Mode Distribution</h3>
          {radarData.some(d => d.Trips > 0) ? (
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(77,175,120,0.15)" />
                <PolarAngleAxis dataKey="type" tick={{ fill:'#7a9b85', fontSize:11 }} />
                <Radar name="Trips" dataKey="Trips" stroke="#4caf78" fill="#4caf78" fillOpacity={0.2} />
                <Tooltip contentStyle={{ background:'#0f1f14', border:'1px solid rgba(77,175,120,0.2)', borderRadius:8 }} />
              </RadarChart>
            </ResponsiveContainer>
          ) : <p className="text-muted" style={{textAlign:'center',padding:'60px 0'}}>No data yet</p>}
        </div>
        <div className="card">
          <h3 className="chart-title">Emissions by Transport Type (kg CO₂)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(77,175,120,0.08)" />
              <XAxis type="number" tick={{ fill:'#7a9b85', fontSize:11 }} />
              <YAxis type="category" dataKey="type" tick={{ fill:'#7a9b85', fontSize:10 }} width={100} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Emissions" fill="#f0a832" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom:16 }}>Transport Records</h3>
        {records.length === 0 ? <p className="text-muted" style={{textAlign:'center',padding:'24px 0'}}>No records yet.</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Type</th><th>Period</th><th>Trips</th><th>Distance</th><th>Emissions</th><th>Passengers</th><th></th></tr></thead>
              <tbody>
                {records.map(r => (
                  <tr key={r._id}>
                    <td><span className="badge" style={{ background: TYPE_COLORS[r.type]+'22', color: TYPE_COLORS[r.type] }}>{TYPE_LABELS[r.type]}</span></td>
                    <td>{MONTHS[r.month-1]} {r.year}</td>
                    <td>{r.trips}</td>
                    <td>{r.distance} km</td>
                    <td className="text-warning">{r.carbonEmissions} kg CO₂</td>
                    <td>{r.passengers}</td>
                    <td><button className="btn btn-danger" style={{padding:'4px 10px',fontSize:12}} onClick={() => handleDelete(r._id)}>Delete</button></td>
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
