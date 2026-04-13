import React from 'react';
import { MT_TO_GAL, RIPET_FREIGHT_MT } from '../data/cpData';

// Convert Mont Belvieu $/gal to $/MT
const GAL_TO_MT = MT_TO_GAL;

function getSpreadColor(spread) {
  if (spread > 80) return 'var(--green)';
  if (spread > 40) return 'var(--amber)';
  if (spread > 0) return '#f97316';
  return 'var(--red)';
}

function getSpreadLabel(spread) {
  if (spread > 80) return 'Strong â€” favourable for export';
  if (spread > 40) return 'Moderate â€” marginal arbitrage';
  if (spread > 0) return 'Thin â€” below target margins';
  return 'Negative â€” arbitrage closed';
}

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
  spreadVal: {
    fontSize: '48px',
    fontWeight: '300',
    letterSpacing: '-0.03em',
    lineHeight: 1,
    marginBottom: '6px',
  },
  spreadLabel: {
    fontSize: '13px',
    fontFamily: 'var(--font-mono)',
    marginBottom: '20px',
  },
  bar: {
    height: '6px',
    background: 'var(--bg-raised)',
    borderRadius: '3px',
    overflow: 'hidden',
    marginBottom: '20px',
  },
  fill: {
    height: '100%',
    borderRadius: '3px',
    transition: 'width 0.5s ease',
  },
  breakdown: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
  },
  bItem: {
    background: 'var(--bg-raised)',
    borderRadius: 'var(--radius-sm)',
    padding: '10px 12px',
  },
  bLabel: {
    fontSize: '10px',
    color: 'var(--text-muted)',
    fontFamily: 'var(--font-mono)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '4px',
  },
  bVal: {
    fontSize: '16px',
    fontWeight: '500',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-mono)',
  },
  bSub: {
    fontSize: '11px',
    color: 'var(--text-muted)',
    marginTop: '2px',
  },
  arrow: {
    fontSize: '20px',
    color: 'var(--text-muted)',
    textAlign: 'center',
    padding: '8px 0',
  },
  flowRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '16px',
    flexWrap: 'wrap',
  },
  flowNode: {
    background: 'var(--bg-raised)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    padding: '8px 14px',
    fontSize: '12px',
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-secondary)',
  },
  flowArrow: {
    fontSize: '14px',
    color: 'var(--text-muted)',
  },
  flowVal: {
    fontSize: '13px',
    fontWeight: '500',
    color: 'var(--text-primary)',
  },
};

export default function ArbitrageGauge({ propaneGal, cpMT, usdcad, loading }) {
  if (loading || !propaneGal || !cpMT) {
    return (
      <div style={s.card}>
        <div style={s.title}>RIPET export arbitrage spread</div>
        <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>
          Loading market data...
        </div>
      </div>
    );
  }

  const propaneMT = propaneGal * GAL_TO_MT;
  const netback = cpMT - RIPET_FREIGHT_MT;
  const spread = netback - propaneMT;
  const spreadColor = getSpreadColor(spread);
  const barPct = Math.max(0, Math.min(100, ((spread + 50) / 200) * 100));

  return (
    <div style={s.card}>
      <div style={s.title}>RIPET export arbitrage spread</div>

      <div style={{ ...s.spreadVal, color: spreadColor }}>
        {spread >= 0 ? '+' : ''}${spread.toFixed(0)}<span style={{ fontSize: '20px', color: 'var(--text-secondary)' }}>/MT</span>
      </div>
      <div style={{ ...s.spreadLabel, color: spreadColor }}>{getSpreadLabel(spread)}</div>

      <div style={s.bar}>
        <div style={{ ...s.fill, width: `${barPct}%`, background: spreadColor }} />
      </div>

      <div style={{ ...s.flowRow }}>
        <div style={s.flowNode}>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '2px' }}>Mont Belvieu</div>
          <div style={s.flowVal}>${propaneGal.toFixed(3)}/gal</div>
        </div>
        <div style={s.flowArrow}>--&gt;</div>
        <div style={s.flowNode}>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '2px' }}>As $/MT</div>
          <div style={s.flowVal}>${propaneMT.toFixed(0)}/MT</div>
        </div>
        <div style={s.flowArrow}>vs</div>
        <div style={{ ...s.flowNode, borderColor: 'rgba(59,130,246,0.3)' }}>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '2px' }}>Saudi CP Asia</div>
          <div style={{ ...s.flowVal, color: 'var(--blue)' }}>${cpMT}/MT</div>
        </div>
        <div style={s.flowArrow}>-</div>
        <div style={s.flowNode}>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '2px' }}>RIPET freight</div>
          <div style={s.flowVal}>~${RIPET_FREIGHT_MT}/MT</div>
        </div>
        <div style={s.flowArrow}>=</div>
        <div style={{ ...s.flowNode, borderColor: `${spreadColor}55` }}>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '2px' }}>Net spread</div>
          <div style={{ ...s.flowVal, color: spreadColor }}>${spread.toFixed(0)}/MT</div>
        </div>
      </div>

      <div style={s.breakdown}>
        <div style={s.bItem}>
          <div style={s.bLabel}>Netback (CP - freight)</div>
          <div style={s.bVal}>${netback.toFixed(0)}/MT</div>
          <div style={s.bSub}>After ~${RIPET_FREIGHT_MT}/MT VLGC cost</div>
        </div>
        <div style={s.bItem}>
          <div style={s.bLabel}>USD/CAD rate</div>
          <div style={s.bVal}>{usdcad ? usdcad.toFixed(4) : 'N/A'}</div>
          <div style={s.bSub}>1 USD = {usdcad ? usdcad.toFixed(4) : 'N/A'} CAD</div>
        </div>
        <div style={s.bItem}>
          <div style={s.bLabel}>Propane in CAD/MT</div>
          <div style={s.bVal}>C${usdcad ? (propaneMT * usdcad).toFixed(0) : 'N/A'}/MT</div>
          <div style={s.bSub}>At current FX rate</div>
        </div>
        <div style={s.bItem}>
          <div style={s.bLabel}>Spread in CAD/MT</div>
          <div style={{ ...s.bVal, color: spreadColor }}>C${usdcad ? (spread * usdcad).toFixed(0) : 'N/A'}/MT</div>
          <div style={s.bSub}>AltaGas reporting currency</div>
        </div>
      </div>
    </div>
  );
}
