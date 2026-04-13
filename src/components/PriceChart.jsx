import React, { useMemo } from 'react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend
} from 'recharts';
import { MT_TO_GAL } from '../data/cpData';
import { ARAMCO_CP_PROPANE } from '../data/cpData';

function mergeByMonth(propaneData, hhData, fxData) {
  const months = {};

  propaneData.forEach(d => {
    const m = d.date.slice(0, 7);
    if (!months[m]) months[m] = { month: m };
    if (!months[m].propaneSamples) months[m].propaneSamples = [];
    months[m].propaneSamples.push(d.value);
  });

  hhData.forEach(d => {
    const m = d.date.slice(0, 7);
    if (!months[m]) months[m] = { month: m };
    if (!months[m].hhSamples) months[m].hhSamples = [];
    months[m].hhSamples.push(d.value);
  });

  fxData.forEach(d => {
    const m = d.date.slice(0, 7);
    if (!months[m]) months[m] = { month: m };
    if (!months[m].fxSamples) months[m].fxSamples = [];
    months[m].fxSamples.push(d.value);
  });

  ARAMCO_CP_PROPANE.forEach(d => {
    const m = d.date.slice(0, 7);
    if (!months[m]) months[m] = { month: m };
    months[m].cp = d.value;
  });

  return Object.values(months)
    .sort((a, b) => a.month.localeCompare(b.month))
    .map(m => {
      const avg = arr => arr && arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
      const propaneGal = avg(m.propaneSamples);
      const propaneMT = propaneGal ? propaneGal * MT_TO_GAL : null;
      const cp = m.cp || null;
      const fx = avg(m.fxSamples);
      const spread = (propaneMT && cp) ? cp - 47 - propaneMT : null;
      return {
        month: m.month,
        propaneMT: propaneMT ? Math.round(propaneMT) : null,
        cp,
        spread: spread ? Math.round(spread) : null,
        hh: avg(m.hhSamples) ? parseFloat(avg(m.hhSamples).toFixed(2)) : null,
        fx: fx ? parseFloat(fx.toFixed(4)) : null,
      };
    })
    .filter(m => m.propaneMT || m.cp);
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div style={{
      background: 'var(--bg-raised)',
      border: '1px solid var(--border-hover)',
      borderRadius: 'var(--radius-sm)',
      padding: '10px 14px',
      fontSize: '12px',
      fontFamily: 'var(--font-mono)',
    }}>
      <div style={{ color: 'var(--text-muted)', marginBottom: '6px' }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color, marginBottom: '3px' }}>
          {p.name}: {p.value != null ? p.value : 'N/A'}
        </div>
      ))}
    </div>
  );
};

const s = {
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    padding: '20px 24px',
    marginBottom: '16px',
  },
  title: {
    fontSize: '11px',
    color: 'var(--text-muted)',
    letterSpacing: '0.07em',
    textTransform: 'uppercase',
    fontFamily: 'var(--font-mono)',
    marginBottom: '16px',
  },
  tabs: { display: 'flex', gap: '8px', marginBottom: '16px' },
  tab: {
    fontSize: '11px',
    padding: '4px 12px',
    borderRadius: '20px',
    border: '1px solid var(--border)',
    background: 'transparent',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    fontFamily: 'var(--font-mono)',
  },
  tabActive: {
    background: 'rgba(59,130,246,0.12)',
    borderColor: 'rgba(59,130,246,0.4)',
    color: 'var(--blue)',
  },
};

export default function PriceChart({ propaneData, hhData, fxData, loading }) {
  const [activeChart, setActiveChart] = React.useState('spread');

  const merged = useMemo(() => {
    if (!propaneData?.length) return [];
    return mergeByMonth(propaneData, hhData || [], fxData || []);
  }, [propaneData, hhData, fxData]);

  const recent = merged.slice(-18);

  if (loading) {
    return (
      <div style={s.card}>
        <div style={s.title}>Historical price analysis</div>
        <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>Loading...</div>
      </div>
    );
  }

  const charts = {
    spread: {
      label: 'Arbitrage spread',
      lines: [
        { key: 'spread', color: '#10b981', name: 'Spread ($/MT)', unit: '$/MT' },
      ],
    },
    prices: {
      label: 'Price comparison',
      lines: [
        { key: 'propaneMT', color: '#f59e0b', name: 'Mont Belvieu ($/MT)' },
        { key: 'cp', color: '#3b82f6', name: 'Saudi CP ($/MT)' },
      ],
    },
    hh: {
      label: 'Henry Hub gas',
      lines: [
        { key: 'hh', color: '#8b5cf6', name: 'Henry Hub ($/MMBtu)' },
      ],
    },
    fx: {
      label: 'USD/CAD',
      lines: [
        { key: 'fx', color: '#14b8a6', name: 'USD/CAD rate' },
      ],
    },
  };

  const current = charts[activeChart];

  return (
    <div style={s.card}>
      <div style={s.title}>Historical price analysis â€” trailing 18 months</div>
      <div style={s.tabs}>
        {Object.entries(charts).map(([k, v]) => (
          <button
            key={k}
            style={{ ...s.tab, ...(activeChart === k ? s.tabActive : {}) }}
            onClick={() => setActiveChart(k)}
          >
            {v.label}
          </button>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={recent} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
          <XAxis
            dataKey="month"
            tick={{ fill: '#4a5060', fontSize: 10, fontFamily: 'DM Mono' }}
            tickFormatter={v => v.slice(2)}
            axisLine={{ stroke: 'rgba(255,255,255,0.07)' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#4a5060', fontSize: 10, fontFamily: 'DM Mono' }}
            axisLine={false}
            tickLine={false}
            width={48}
          />
          <Tooltip content={<CustomTooltip />} />
          {current.lines.map(l => (
            <Line
              key={l.key}
              type="monotone"
              dataKey={l.key}
              stroke={l.color}
              name={l.name}
              strokeWidth={2}
              dot={false}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
      {activeChart === 'spread' && (
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px', fontFamily: 'var(--font-mono)' }}>
          Spread = Saudi CP - RIPET freight (~$47/MT) - Mont Belvieu equivalent. Positive = export arbitrage open.
        </div>
      )}
    </div>
  );
}
