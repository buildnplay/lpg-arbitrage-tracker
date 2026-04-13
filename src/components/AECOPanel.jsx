import React from 'react';
import { AECO_HH_BASIS } from '../data/cpData';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function getAECO(hhValue, month) {
  if (!hhValue || !month) return null;
  const basis = AECO_HH_BASIS.find(b => b.date.slice(0, 7) === month);
  if (!basis) return null;
  return hhValue - basis.value;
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
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' },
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
  basisRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '6px 0',
    borderBottom: '1px solid var(--border)',
    fontSize: '12px',
  },
  context: {
    background: 'var(--bg-raised)',
    borderRadius: 'var(--radius-sm)',
    padding: '10px 12px',
    marginTop: '12px',
    fontSize: '12px',
    color: 'var(--text-secondary)',
    lineHeight: '1.6',
  },
  contextTitle: {
    fontSize: '10px',
    color: 'var(--text-muted)',
    fontFamily: 'var(--font-mono)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '6px',
  },
};

export default function AECOPanel({ hhData, loading }) {
  const latestHH = hhData && hhData.length > 0 ? hhData[hhData.length - 1] : null;
  const currentMonth = latestHH ? latestHH.date.slice(0, 7) : null;
  const latestBasis = AECO_HH_BASIS[AECO_HH_BASIS.length - 1];
  const aeco = latestHH ? getAECO(latestHH.value, currentMonth) || (latestHH.value - latestBasis.value) : null;

  const recent = [...AECO_HH_BASIS].reverse().slice(0, 8);

  return (
    <div style={s.card}>
      <div style={s.title}>AECO natural gas — WCSB indicator</div>

      <div style={s.grid}>
        <div style={s.item}>
          <div style={s.label}>Est. AECO price</div>
          <div style={{ ...s.val, color: '#14b8a6' }}>
            {loading || !aeco ? '--' : `$${aeco.toFixed(2)}/MMBtu`}
          </div>
          <div style={s.sub}>HH minus basis differential</div>
        </div>
        <div style={s.item}>
          <div style={s.label}>HH-AECO basis</div>
          <div style={{ ...s.val, color: '#f59e0b' }}>
            -${latestBasis.value.toFixed(2)}/MMBtu
          </div>
          <div style={s.sub}>Apr 2026 estimated</div>
        </div>
        <div style={s.item}>
          <div style={s.label}>Henry Hub</div>
          <div style={{ ...s.val, color: '#8b5cf6' }}>
            {loading || !latestHH ? '--' : `$${latestHH.value.toFixed(2)}/MMBtu`}
          </div>
          <div style={s.sub}>Live via FRED (DHHNGSP)</div>
        </div>
        <div style={s.item}>
          <div style={s.label}>Basis trend</div>
          <div style={{ ...s.val, color: '#10b981', fontSize: '14px' }}>
            Narrowing
          </div>
          <div style={s.sub}>LNG Canada impact 2025-26</div>
        </div>
      </div>

      <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        HH-AECO basis history (USD/MMBtu)
      </div>
      {recent.map((b, i) => {
        const dt = new Date(b.date);
        const label = `${MONTHS[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
        const prev = recent[i + 1];
        const change = prev ? b.value - prev.value : null;
        const narrowing = change !== null && change < 0;
        return (
          <div key={b.date} style={{ ...s.basisRow, borderBottom: i < recent.length - 1 ? '1px solid var(--border)' : 'none' }}>
            <span style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', minWidth: '75px' }}>{label}</span>
            <span style={{ color: '#f59e0b', fontFamily: 'var(--font-mono)' }}>-${b.value.toFixed(2)}/MMBtu</span>
            {change !== null && (
              <span style={{
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                color: narrowing ? '#10b981' : '#ef4444',
                padding: '2px 7px',
                background: narrowing ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                borderRadius: '20px',
              }}>
                {narrowing ? '' : '+'}{change.toFixed(2)}
              </span>
            )}
          </div>
        );
      })}

      <div style={s.context}>
        <div style={s.contextTitle}>Why AECO matters for AltaGas</div>
        AECO is the Western Canadian gas benchmark — it reflects input costs for NE BC and Alberta midstream processing. A lower AECO-to-Henry Hub basis means Canadian producers get less for their gas, which can pressure upstream activity and future throughput volumes at AltaGas processing plants. The narrowing basis in 2025-26 is driven by LNG Canada Phase 1 providing new export capacity out of Kitimat.
      </div>

      <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '8px', fontFamily: 'var(--font-mono)' }}>
        AECO estimated as Henry Hub minus historical basis differential. Source: AER ST-98, industry reports. FRED does not carry AECO directly.
      </div>
    </div>
  );
}
