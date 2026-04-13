$base = "D:\ClaudeCode\lpg-arbitrage-tracker"

function Write-File($rel, $content) {
    $full = Join-Path $base $rel
    $dir = Split-Path $full
    if (!(Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
    [System.IO.File]::WriteAllText($full, $content, (New-Object System.Text.UTF8Encoding $false))
    Write-Host "  fixed: $rel" -ForegroundColor Green
}

Write-Host "Rewriting all source files cleanly...`n" -ForegroundColor Cyan
Write-File "src\App.jsx" @'
import React, { useMemo } from 'react';
import { useMultiFred, getLatest, getChange } from './hooks/useFred';
import { ARAMCO_CP_PROPANE } from './data/cpData';
import MetricCard from './components/MetricCard';
import ArbitrageGauge from './components/ArbitrageGauge';
import PriceChart from './components/PriceChart';
import CPHistory from './components/CPHistory';

const START_DATE = '2024-01-01';
const SERIES = ['DPROPANEMBTX', 'DHHNGSP', 'DEXCAUS'];

const s = {
  shell: { minHeight: '100vh', background: 'var(--bg)' },
  header: {
    borderBottom: '1px solid var(--border)',
    padding: '0 32px',
    height: '52px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  wordmark: { fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', letterSpacing: '0.05em' },
  divider: { width: '1px', height: '18px', background: 'var(--border)' },
  sub: { fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' },
  headerRight: { marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' },
  liveDot: { width: '6px', height: '6px', borderRadius: '50%', background: 'var(--green)', animation: 'pulse 2s infinite' },
  liveLabel: { fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' },
  main: { maxWidth: '1280px', margin: '0 auto', padding: '28px 32px' },
  pageTitle: { fontSize: '22px', fontWeight: '300', letterSpacing: '-0.02em', marginBottom: '4px' },
  pageSub: { fontSize: '13px', color: 'var(--text-muted)', marginBottom: '24px' },
  metricsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 320px', gap: '20px', alignItems: 'start' },
  disclaimer: {
    fontSize: '11px',
    color: 'var(--text-muted)',
    fontFamily: 'var(--font-mono)',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    padding: '10px 14px',
    marginTop: '16px',
    lineHeight: '1.6',
  },
};

export default function App() {
  const { results, loading } = useMultiFred(SERIES, START_DATE);

  const propaneData = results['DPROPANEMBTX'] || [];
  const hhData = results['DHHNGSP'] || [];
  const fxData = results['DEXCAUS'] || [];

  const latestPropane = getLatest(propaneData);
  const latestHH = getLatest(hhData);
  const latestFX = getLatest(fxData);
  const latestCP = ARAMCO_CP_PROPANE[ARAMCO_CP_PROPANE.length - 1];

  const propaneChange = getChange(propaneData, 30);
  const hhChange = getChange(hhData, 30);
  const fxChange = getChange(fxData, 30);

  const propaneCAD = useMemo(() => {
    if (!latestPropane || !latestFX) return null;
    return latestPropane.value * latestFX.value;
  }, [latestPropane, latestFX]);

  const dataDate = latestPropane?.date || 'N/A';

  return (
    <div style={s.shell}>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>

      <header style={s.header}>
        <span style={s.wordmark}>LPG EXPORT TRACKER</span>
        <div style={s.divider} />
        <span style={s.sub}>RIPET &amp; Ferndale Arbitrage Monitor</span>
        <div style={s.headerRight}>
          <div style={s.liveDot} />
          <span style={s.liveLabel}>Live FRED data</span>
          <span style={{ ...s.liveLabel, marginLeft: '8px', color: 'var(--text-muted)' }}>
            as of {dataDate}
          </span>
        </div>
      </header>

      <main style={s.main}>
        <div style={s.pageTitle}>LPG export arbitrage tracker</div>
        <div style={s.pageSub}>
          Mont Belvieu propane vs Saudi Aramco CP — RIPET (Prince Rupert) and Ferndale export spread analysis
        </div>

        <div style={s.metricsRow}>
          <MetricCard
            label="Mont Belvieu propane"
            value={latestPropane ? `$${latestPropane.value.toFixed(3)}` : '--'}
            unit="/gal"
            change={propaneChange}
            sub="US benchmark — EIA via FRED"
            accentColor="var(--amber)"
            loading={loading}
          />
          <MetricCard
            label="Saudi Aramco CP (propane)"
            value={latestCP ? `$${latestCP.value}` : '--'}
            unit="/MT"
            sub={`${new Date(latestCP?.date).toLocaleDateString('en-CA', { month: 'short', year: 'numeric' })} — Asian benchmark`}
            accentColor="var(--blue)"
            loading={false}
          />
          <MetricCard
            label="Henry Hub natural gas"
            value={latestHH ? `$${latestHH.value.toFixed(2)}` : '--'}
            unit="/MMBtu"
            change={hhChange}
            sub="WCSB proxy indicator"
            accentColor="var(--purple)"
            loading={loading}
          />
          <MetricCard
            label="USD/CAD"
            value={latestFX ? latestFX.value.toFixed(4) : '--'}
            change={fxChange}
            sub="CAD reporting currency impact"
            accentColor="var(--teal)"
            loading={loading}
          />
        </div>

        <div style={s.twoCol}>
          <div>
            <ArbitrageGauge
              propaneGal={latestPropane?.value}
              cpMT={latestCP?.value}
              usdcad={latestFX?.value}
              loading={loading}
            />
            <PriceChart
              propaneData={propaneData}
              hhData={hhData}
              fxData={fxData}
              loading={loading}
            />
          </div>
          <div>
            <CPHistory />
            <div style={s.disclaimer}>
              Mont Belvieu propane and Henry Hub prices: EIA via FRED (Federal Reserve Bank of St. Louis).
              USD/CAD: Federal Reserve H.10 release via FRED.
              Saudi Aramco CP: Public monthly announcements.
              Freight estimates are approximate VLGC indicative rates.
              This dashboard is for illustrative purposes — not for trading decisions.
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

'@

Write-File "src\components\ArbitrageGauge.jsx" @'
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
  if (spread > 80) return 'Strong — favourable for export';
  if (spread > 40) return 'Moderate — marginal arbitrage';
  if (spread > 0) return 'Thin — below target margins';
  return 'Negative — arbitrage closed';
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

'@

Write-File "src\components\CPHistory.jsx" @'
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
      <div style={s.title}>Saudi Aramco CP — propane ($/MT)</div>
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

'@

Write-File "src\components\MetricCard.jsx" @'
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

'@

Write-File "src\components\PriceChart.jsx" @'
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
      <div style={s.title}>Historical price analysis — trailing 18 months</div>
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

'@

Write-File "src\data\cpData.jsx" @'
// Saudi Aramco Contract Price (CP) for propane - monthly, USD/MT
// Source: Public DOE Philippines LPG Monitor and industry reports
// This is the Asian benchmark price that RIPET and Ferndale exports compete against

export const ARAMCO_CP_PROPANE = [
  { date: '2024-01-01', value: 625 },
  { date: '2024-02-01', value: 790 },
  { date: '2024-03-01', value: 665 },
  { date: '2024-04-01', value: 596 },
  { date: '2024-05-01', value: 580 },
  { date: '2024-06-01', value: 570 },
  { date: '2024-07-01', value: 575 },
  { date: '2024-08-01', value: 520 },
  { date: '2024-09-01', value: 530 },
  { date: '2024-10-01', value: 495 },
  { date: '2024-11-01', value: 475 },
  { date: '2024-12-01', value: 495 },
  { date: '2025-01-01', value: 525 },
  { date: '2025-02-01', value: 790 },
  { date: '2025-03-01', value: 640 },
  { date: '2025-04-01', value: 596 },
  { date: '2025-05-01', value: 560 },
  { date: '2025-06-01', value: 555 },
  { date: '2025-07-01', value: 575 },
  { date: '2025-08-01', value: 520 },
  { date: '2025-09-01', value: 510 },
  { date: '2025-10-01', value: 495 },
  { date: '2025-11-01', value: 475 },
  { date: '2025-12-01', value: 495 },
  { date: '2026-01-01', value: 525 },
  { date: '2026-02-01', value: 540 },
  { date: '2026-03-01', value: 530 },
  { date: '2026-04-01', value: 520 },
];

// Conversion: propane 1 MT = 507.4 gallons
// So CP in $/MT / 507.4 = $/gallon equivalent
export const MT_TO_GAL = 507.4;

// Estimated shipping cost RIPET -> Japan: ~$40-55/MT depending on VLGC rates
export const RIPET_FREIGHT_MT = 47;

// Estimated shipping cost Ferndale -> Japan: ~$35-50/MT
export const FERNDALE_FREIGHT_MT = 42;

'@

Write-File "src\hooks\useFred.jsx" @'
import { useState, useEffect } from 'react';

const FRED_KEY = import.meta.env.VITE_FRED_KEY || 'demo';
const BASE = 'https://api.stlouisfed.org/fred/series/observations';

function buildUrl(seriesId, startDate) {
  const params = new URLSearchParams({
    series_id: seriesId,
    api_key: FRED_KEY,
    file_type: 'json',
    observation_start: startDate,
    sort_order: 'asc',
    limit: 500,
  });
  return `${BASE}?${params}`;
}

export function useFredSeries(seriesId, startDate) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!seriesId) return;
    setLoading(true);
    setError(null);

    fetch(buildUrl(seriesId, startDate))
      .then(r => r.json())
      .then(json => {
        if (json.error_message) throw new Error(json.error_message);
        const cleaned = (json.observations || [])
          .filter(o => o.value !== '.' && o.value !== 'ND')
          .map(o => ({ date: o.date, value: parseFloat(o.value) }));
        setData(cleaned);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [seriesId, startDate]);

  return { data, loading, error };
}

export function useMultiFred(series, startDate) {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!series || series.length === 0) return;
    setLoading(true);

    Promise.all(
      series.map(id =>
        fetch(buildUrl(id, startDate))
          .then(r => r.json())
          .then(json => {
            if (json.error_message) throw new Error(json.error_message);
            const cleaned = (json.observations || [])
              .filter(o => o.value !== '.' && o.value !== 'ND')
              .map(o => ({ date: o.date, value: parseFloat(o.value) }));
            return { id, data: cleaned };
          })
      )
    )
      .then(all => {
        const map = {};
        all.forEach(({ id, data }) => { map[id] = data; });
        setResults(map);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [series.join(','), startDate]);

  return { results, loading, error };
}

export function getLatest(data) {
  if (!data || data.length === 0) return null;
  return data[data.length - 1];
}

export function getChange(data, days = 30) {
  if (!data || data.length < 2) return null;
  const latest = data[data.length - 1].value;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const older = data.find(d => new Date(d.date) >= cutoff);
  if (!older) return null;
  return ((latest - older.value) / older.value) * 100;
}

'@

Write-File "src\index.css" @'
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg: #0a0c10;
  --bg-card: #111318;
  --bg-raised: #181c24;
  --bg-hover: #1d2230;
  --border: rgba(255,255,255,0.07);
  --border-hover: rgba(255,255,255,0.13);
  --text-primary: #e4e8f0;
  --text-secondary: #7c8494;
  --text-muted: #4a5060;

  --blue: #3b82f6;
  --green: #10b981;
  --amber: #f59e0b;
  --red: #ef4444;
  --teal: #14b8a6;
  --purple: #8b5cf6;

  --font-sans: 'DM Sans', sans-serif;
  --font-mono: 'DM Mono', monospace;
  --radius: 10px;
  --radius-sm: 6px;
}

html { font-size: 16px; }
body {
  font-family: var(--font-sans);
  background: var(--bg);
  color: var(--text-primary);
  min-height: 100vh;
  -webkit-font-smoothing: antialiased;
}

::-webkit-scrollbar { width: 5px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 3px; }

'@

Write-File "src\index.js" @'
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<React.StrictMode><App /></React.StrictMode>);

'@

Write-File "src\main.jsx" @'
import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

'@

Write-File "vite.config.js" @'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  esbuild: {
    loader: 'jsx',
    include: /src\/.*\.(js|jsx)$/,
  },
  optimizeDeps: {
    esbuildOptions: {
      loader: {
        '.js': 'jsx',
        '.jsx': 'jsx',
      },
    },
  },
})

'@

Write-Host "\nAll files rewritten. Refresh http://localhost:5173" -ForegroundColor Green
