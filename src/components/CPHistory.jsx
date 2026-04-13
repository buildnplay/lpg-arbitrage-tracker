import React from 'react';
import { ARAMCO_CP_PROPANE } from '../data/cpData';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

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
    marginBottom: '14px',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '7px 0',
    borderBottom: '1px solid var(--border)',
    fontSize: '13px',
  },
  month: { color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', minWidth: '80px' },
  val: { fontWeight: '500', fontFamily: 'var(--font-mono)' },
  change: { fontSize: '11px', fontFamily: 'var(--font-mono)', minWidth: '70px', textAlign: 'right' },
  badge: {
    fontSize: '10px',
    padding: '2px 7px',
    borderRadius: '20px',
    fontFamily: 'var(--font-mono)',
  },
};

export default function CPHistory() {
  const recent = [...ARAMCO_CP_PROPANE].reverse().slice(0, 12);

  return (
    <div style={s.card}>
      <div style={s.title}>Saudi Aramco CP â€” propane ($/MT)</div>
      {recent.map((d, i) => {
        const prev = ARAMCO_CP_PROPANE[ARAMCO_CP_PROPANE.length - 1 - i - 1];
        const change = prev ? d.value - prev.value : null;
        const changeColor = change > 0 ? 'var(--green)' : change < 0 ? 'var(--red)' : 'var(--text-muted)';
        const dt = new Date(d.date);
        const label = `${MONTHS[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
        const isLatest = i === 0;

        return (
          <div key={d.date} style={{ ...s.row, borderBottom: i < recent.length - 1 ? '1px solid var(--border)' : 'none' }}>
            <div style={{ ...s.month, color: isLatest ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
              {label}
              {isLatest && (
                <span style={{
                  ...s.badge,
                  background: 'rgba(16,185,129,0.12)',
                  color: 'var(--green)',
                  marginLeft: '8px',
                }}>latest</span>
              )}
            </div>
            <div style={{ ...s.val, color: isLatest ? 'var(--blue)' : 'var(--text-primary)' }}>
              ${d.value}/MT
            </div>
            <div style={{ ...s.change, color: changeColor }}>
              {change != null ? `${change > 0 ? '+' : ''}$${change}/MT` : '--'}
            </div>
          </div>
        );
      })}
      <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '10px', fontFamily: 'var(--font-mono)' }}>
        Source: Saudi Aramco monthly announcements via public DOE/industry reports
      </div>
    </div>
  );
}
