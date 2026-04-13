import React from 'react';
import { ARAMCO_CP_BUTANE, BUTANE_MT_TO_GAL, RIPET_FREIGHT_MT } from '../data/cpData';

// Butane price on Mont Belvieu trades at ~90-95% of propane price historically
// Since FRED doesn't carry butane, we estimate it at 92% of propane
function estimateButaneMT(propaneGal) {
  if (!propaneGal) return null;
  const propaneMT = propaneGal * 507.4;
  return propaneMT * 0.92;
}

function getSpreadColor(spread) {
  if (spread > 80) return '#10b981';
  if (spread > 40) return '#f59e0b';
  if (spread > 0) return '#f97316';
  return '#ef4444';
}

const s = {
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    padding: '18px 20px',
    marginBottom: '16px',
  },
  title: {
    fontSize: '11px',
    color: 'var(--text-muted)',
    letterSpacing: '0.07em',
    textTransform: 'uppercase',
    fontFamily: 'var(--font-mono)',
    marginBottom: '14px',
  },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
  item: {
    background: 'var(--bg-raised)',
    borderRadius: 'var(--radius-sm)',
    padding: '10px 12px',
  },
  label: {
    fontSize: '10px',
    color: 'var(--text-muted)',
    fontFamily: 'var(--font-mono)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '4px',
  },
  val: { fontSize: '18px', fontWeight: '500', fontFamily: 'var(--font-mono)' },
  sub: { fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px' },
  compRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '7px 0',
    borderBottom: '1px solid var(--border)',
    fontSize: '12px',
  },
  badge: {
    fontSize: '10px',
    padding: '2px 8px',
    borderRadius: '20px',
    fontFamily: 'var(--font-mono)',
  },
};

export default function ButaneSpread({ propaneGal, usdcad, loading }) {
  const latestCP = ARAMCO_CP_BUTANE[ARAMCO_CP_BUTANE.length - 1];
  const butaneMT = estimateButaneMT(propaneGal);
  const spread = butaneMT && latestCP ? latestCP.value - RIPET_FREIGHT_MT - butaneMT : null;
  const spreadColor = spread != null ? getSpreadColor(spread) : 'var(--text-muted)';

  const propaneCP = [...ARAMCO_CP_BUTANE].reverse();
  const butaneCP = ARAMCO_CP_BUTANE[ARAMCO_CP_BUTANE.length - 1];
  const propaneCPLatest = 520; // Apr 2026

  return (
    <div style={s.card}>
      <div style={s.title}>Butane spread analysis</div>

      <div style={s.grid}>
        <div style={s.item}>
          <div style={s.label}>Saudi CP butane</div>
          <div style={{ ...s.val, color: '#3b82f6' }}>${latestCP.value}/MT</div>
          <div style={s.sub}>Apr 2026 benchmark</div>
        </div>
        <div style={s.item}>
          <div style={s.label}>Butane spread (RIPET)</div>
          <div style={{ ...s.val, color: spreadColor }}>
            {loading || !spread ? '--' : `${spread >= 0 ? '+' : ''}$${spread.toFixed(0)}/MT`}
          </div>
          <div style={s.sub}>vs estimated Mont Belvieu butane</div>
        </div>
        <div style={s.item}>
          <div style={s.label}>Est. butane price</div>
          <div style={{ ...s.val, color: 'var(--amber)' }}>
            {butaneMT ? `$${butaneMT.toFixed(0)}/MT` : '--'}
          </div>
          <div style={s.sub}>~92% of propane (est.)</div>
        </div>
        <div style={s.item}>
          <div style={s.label}>Spread in CAD/MT</div>
          <div style={{ ...s.val, color: spreadColor }}>
            {spread && usdcad ? `C$${(spread * usdcad).toFixed(0)}/MT` : '--'}
          </div>
          <div style={s.sub}>AltaGas reporting currency</div>
        </div>
      </div>

      <div style={{ marginTop: '14px' }}>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Propane vs butane CP comparison
        </div>
        {[
          ['Apr 2026', propaneCPLatest, latestCP.value],
          ['Mar 2026', 530, 520],
          ['Feb 2026', 540, 530],
          ['Jan 2026', 525, 520],
          ['Dec 2025', 495, 485],
        ].map(([month, propCP, butCP]) => {
          const diff = butCP - propCP;
          return (
            <div key={month} style={s.compRow}>
              <span style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', minWidth: '70px' }}>{month}</span>
              <span style={{ color: '#f59e0b', fontFamily: 'var(--font-mono)' }}>C3: ${propCP}/MT</span>
              <span style={{ color: '#8b5cf6', fontFamily: 'var(--font-mono)' }}>C4: ${butCP}/MT</span>
              <span style={{
                ...s.badge,
                background: diff >= 0 ? 'rgba(139,92,246,0.12)' : 'rgba(245,158,11,0.12)',
                color: diff >= 0 ? '#8b5cf6' : '#f59e0b',
              }}>
                {diff >= 0 ? '+' : ''}{diff}
              </span>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '10px', fontFamily: 'var(--font-mono)' }}>
        C3 = propane, C4 = butane. Butane spot price estimated at 92% of propane (FRED does not carry butane spot). For precise butane pricing, OPIS subscription required.
      </div>
    </div>
  );
}
