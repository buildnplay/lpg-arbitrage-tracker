# LPG Export Arbitrage Tracker

Tracks the export arbitrage spread between North American propane (Mont Belvieu)
and the Asian benchmark (Saudi Aramco CP), relevant to AltaGas's RIPET and
Ferndale LPG export terminals.

## Data sources

| Data | Source | API |
|------|--------|-----|
| Mont Belvieu propane price | EIA via FRED | DPROPANEMBTX |
| Henry Hub natural gas | EIA via FRED | DHHNGSP |
| USD/CAD exchange rate | Federal Reserve via FRED | DEXCAUS |
| Saudi Aramco CP | Public monthly announcements | Hardcoded in src/data/cpData.js |

## Setup

1. Get a free FRED API key at https://fredaccount.stlouisfed.org/apikeys
2. Copy `.env.example` to `.env` and add your key
3. Install and run:

```bash
npm install
npm start
```

App runs at http://localhost:5173

## Updating the Saudi Aramco CP

Saudi Aramco announces CP prices at the start of each month.
Add the new entry to `src/data/cpData.jsx`:

```js
{ date: '2026-05-01', value: 515 },  // May 2026 CP
```

## How the arbitrage spread is calculated

```
Spread ($/MT) = Saudi CP - RIPET freight (~$47/MT) - [Mont Belvieu $/gal x 507.4 gal/MT]
```

A positive spread means it is economically viable to export propane from RIPET
to Asian markets. The higher the spread, the stronger the export margin.

## Next steps to extend

- Add AECO gas price (Canadian natural gas benchmark) from FRED: AECOB
- Add butane spread alongside propane
- Add Baltic Handy freight index as a live freight cost proxy
- Connect Saudi CP to a scraper or paid data feed for automatic monthly updates
