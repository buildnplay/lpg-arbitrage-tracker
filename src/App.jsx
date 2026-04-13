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
          Mont Belvieu propane vs Saudi Aramco CP RIPET (Prince Rupert) and Ferndale export spread analysis
        </div>

        <div style={s.metricsRow}>
          <MetricCard
            label="Mont Belvieu propane"
            value={latestPropane ? `$${latestPropane.value.toFixed(3)}` : '--'}
            unit="/gal"
            change={propaneChange}
            sub="US benchmark EIA via FRED"
            accentColor="var(--amber)"
            loading={loading}
          />
          <MetricCard
            label="Saudi Aramco CP (propane)"
            value={latestCP ? `$${latestCP.value}` : '--'}
            unit="/MT"
            sub={`${new Date(latestCP?.date).toLocaleDateString('en-CA', { month: 'short', year: 'numeric' })} Asian benchmark`}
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
              This dashboard is for illustrative purposes  not for trading decisions.
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
