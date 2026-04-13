import React from 'react';

const s = {
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    padding: '16px 18px',
  },
  label: {
    fontSize: '10px',
    color: 'var(--text-muted)',
    letterSpacing: '0.07em',
    textTransform: 'uppercase',
    fontFamily: 'var(--font-mono)',
    marginBottom: '8px',
  },
  val: {
    fontSize: '26px',
    fontWeight: '300',
    letterSpacing: '-0.02em',
    marginBottom: '4px',
  },
  change: {
    fontSize: '12px',
    fontFamily: 'var(--font-mono)',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  sub: {
    fontSize: '11px',
    color: 'var(--text-muted)',
    marginTop: '2px',
  },
  dot: {
    width: '5px',
    height: '5px',
    borderRadius: '50%',
    display: 'inline-block',
  },
};

export default function MetricCard({ label, value, unit, change, sub, accentColor, loading }) {
  const changeColor = change > 0 ? 'var(--green)' : change < 0 ? 'var(--red)' : 'var(--text-muted)';
  const changeSign = change > 0 ? '+' : '';

  return (
    <div style={{ ...s.card, borderTop: accentColor ? `2px solid ${accentColor}` : '1px solid var(--border)' }}>
      <div style={s.label}>{label}</div>
      {loading ? (
        <div style={{ ...s.val, color: 'var(--text-muted)', fontSize: '18px' }}>loading...</div>
      ) : (
        <>
          <div style={{ ...s.val, color: accentColor || 'var(--text-primary)' }}>
            {value}{unit && <span style={{ fontSize: '14px', color: 'var(--text-secondary)', marginLeft: '4px' }}>{unit}</span>}
          </div>
          {change != null && (
            <div style={{ ...s.change, color: changeColor }}>
              <span style={{ ...s.dot, background: changeColor }} />
              {changeSign}{Math.abs(change).toFixed(1)}% vs 30d ago
            </div>
          )}
          {sub && <div style={s.sub}>{sub}</div>}
        </>
      )}
    </div>
  );
}
