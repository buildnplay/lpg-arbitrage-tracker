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
