import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ComposedChart, Line, Bar, BarChart, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';
import './DataPage.css';
import './Analytics.css';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'#0f1f14', border:'1px solid rgba(77,175,120,0.2)', borderRadius:8, padding:'10px 14px' }}>
      <p style={{ color:'#a8e063', fontWeight:600, marginBottom:6 }}>{label}</p>
      {payload.map((p,i) => <p key={i} style={{ color:p.color, fontSize:13 }}>{p.name}: {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</p>)}
    </div>
  );
};

export default function AnalyticsPage() {
  const [energyAna, setEnergyAna] = useState([]);
  const [wasteAna, setWasteAna] = useState([]);
  const [waterAna, setWaterAna] = useState([]);
  const [transportAna, setTransportAna] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    Promise.all([
      axios.get('/api/energy/analytics'),
      axios.get('/api/waste/analytics'),
      axios.get('/api/water/analytics'),
      axios.get('/api/transport/analytics')
    ]).then(([e, w, wa, t]) => {
      setEnergyAna(e.data);
      setWasteAna(w.data);
      setWaterAna(wa.data);
      setTransportAna(t.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const overviewData = MONTHS.map((m, i) => {
    const e = energyAna.find(a => a._id === i+1) || {};
    const wa = waterAna.find(a => a._id === i+1) || {};
    return {
      month: m,
      'Energy (kWh)': e.totalConsumption || 0,
      'Solar (kWh)': e.totalSolar || 0,
      'Water (kL)': ((wa.totalConsumption || 0) / 1000).toFixed(1),
      'Emissions (kg)': (e.totalEmissions || 0) + (transportAna.reduce((s,t) => s + (t.totalEmissions||0), 0) / 12)
    };
  });

  const transportPie = transportAna.map(t => ({
    name: t._id,
    value: t.totalTrips || 0
  }));
  const PIE_COLORS = ['#4caf78','#a8e063','#4ab5e0','#f0a832','#c8f59a','#e05252'];

  const wasteByMonth = MONTHS.map((m,i) => {
    const monthRecs = wasteAna.filter(a => a._id.month === i+1);
    return {
      month: m,
      Total: monthRecs.reduce((s,r) => s + r.totalQuantity, 0),
      Recycled: monthRecs.reduce((s,r) => s + r.totalRecycled, 0)
    };
  });

  const TABS = ['overview','energy','waste','transport'];

  if (loading) return <div className="spinner" />;

  return (
    <div className="data-page page-enter">
      <div className="page-header">
        <div>
          <h1 className="section-title">📊 Analytics Hub</h1>
          <p className="section-subtitle">Comprehensive sustainability data insights & trends</p>
        </div>
      </div>

      <div className="analytics-tabs">
        {TABS.map(t => (
          <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div style={{ display:'flex', flexDirection:'column', gap:24 }}>
          <div className="card">
            <h3 className="chart-title">Annual Energy: Consumption vs Solar Generation (kWh)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={overviewData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(77,175,120,0.08)" />
                <XAxis dataKey="month" tick={{ fill:'#7a9b85', fontSize:11 }} />
                <YAxis yAxisId="left" tick={{ fill:'#7a9b85', fontSize:11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fill:'#7a9b85', fontSize:11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize:12, color:'#7a9b85' }} />
                <Bar yAxisId="left" dataKey="Energy (kWh)" fill="#2d7a4f" radius={[4,4,0,0]} />
                <Bar yAxisId="left" dataKey="Solar (kWh)" fill="#a8e063" radius={[4,4,0,0]} />
                <Line yAxisId="right" type="monotone" dataKey="Emissions (kg)" stroke="#f0a832" strokeWidth={2} dot={{ fill:'#f0a832', r:3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="grid-2">
            <div className="card">
              <h3 className="chart-title">Water Consumption Trend (kL)</h3>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={overviewData}>
                  <defs>
                    <linearGradient id="waterG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4ab5e0" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#4ab5e0" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(77,175,120,0.08)" />
                  <XAxis dataKey="month" tick={{ fill:'#7a9b85', fontSize:11 }} />
                  <YAxis tick={{ fill:'#7a9b85', fontSize:11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="Water (kL)" stroke="#4ab5e0" fill="url(#waterG)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <h3 className="chart-title">Transport Modal Share (Trips)</h3>
              {transportPie.length === 0 ? <p className="text-muted" style={{textAlign:'center',padding:'60px 0'}}>No data</p> : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={transportPie} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({name,percent}) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                      {transportPie.map((e,i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => [v + ' trips']} contentStyle={{ background:'#0f1f14', border:'1px solid rgba(77,175,120,0.2)', borderRadius:8 }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'energy' && (
        <div style={{ display:'flex', flexDirection:'column', gap:24 }}>
          <div className="analytics-kpis">
            {[
              { label:'Total Consumption', value: energyAna.reduce((s,d) => s + d.totalConsumption, 0).toLocaleString() + ' kWh', color:'#a8e063' },
              { label:'Solar Generated', value: energyAna.reduce((s,d) => s + d.totalSolar, 0).toLocaleString() + ' kWh', color:'#4caf78' },
              { label:'CO₂ Avoided', value: (energyAna.reduce((s,d) => s + d.totalSolar, 0) * 0.82).toFixed(0) + ' kg', color:'#4ab5e0' },
              { label:'Peak Month', value: energyAna.sort((a,b) => b.totalConsumption - a.totalConsumption)[0] ? MONTHS[(energyAna.sort((a,b) => b.totalConsumption - a.totalConsumption)[0]._id)-1] : 'N/A', color:'#f0a832' }
            ].map(k => (
              <div className="card kpi-card" key={k.label}>
                <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:24, color:k.color }}>{k.value}</div>
                <div style={{ fontSize:12, color:'var(--muted)', marginTop:4 }}>{k.label}</div>
              </div>
            ))}
          </div>
          <div className="card">
            <h3 className="chart-title">Monthly Energy Breakdown</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={MONTHS.map((m,i) => { const d = energyAna.find(a => a._id===i+1)||{}; return { month:m, Consumption: d.totalConsumption||0, Solar: d.totalSolar||0, Emissions: d.totalEmissions||0 }; })}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(77,175,120,0.08)" />
                <XAxis dataKey="month" tick={{ fill:'#7a9b85', fontSize:11 }} />
                <YAxis tick={{ fill:'#7a9b85', fontSize:11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize:12, color:'#7a9b85' }} />
                <Bar dataKey="Consumption" fill="#1a4a2e" radius={[4,4,0,0]} />
                <Bar dataKey="Solar" fill="#a8e063" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'waste' && (
        <div style={{ display:'flex', flexDirection:'column', gap:24 }}>
          <div className="card">
            <h3 className="chart-title">Monthly Waste Generation vs Diversion</h3>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={wasteByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(77,175,120,0.08)" />
                <XAxis dataKey="month" tick={{ fill:'#7a9b85', fontSize:11 }} />
                <YAxis tick={{ fill:'#7a9b85', fontSize:11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize:12, color:'#7a9b85' }} />
                <Bar dataKey="Total" fill="#1a4a2e" radius={[4,4,0,0]} />
                <Bar dataKey="Recycled" fill="#4caf78" radius={[4,4,0,0]} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'transport' && (
        <div style={{ display:'flex', flexDirection:'column', gap:24 }}>
          <div className="card">
            <h3 className="chart-title">Emissions by Mode (kg CO₂)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={transportAna.map(t => ({ mode: t._id, Emissions: t.totalEmissions, Trips: t.totalTrips, Distance: t.totalDistance }))} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(77,175,120,0.08)" />
                <XAxis type="number" tick={{ fill:'#7a9b85', fontSize:11 }} />
                <YAxis type="category" dataKey="mode" tick={{ fill:'#7a9b85', fontSize:11 }} width={70} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="Emissions" fill="#f0a832" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
