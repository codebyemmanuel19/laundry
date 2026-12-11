import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { naira } from '../format.js';

const PERIODS = [
  { key: 'today', label: 'Today', title: 'Today' },
  { key: 'week', label: '7 days', title: 'Last 7 days' },
  { key: 'month', label: 'This month', title: 'This month' },
  { key: 'last_month', label: 'Last month', title: 'Last month' },
  { key: 'year', label: '12 months', title: 'Last 12 months' },
];

export default function Home() {
  const [d, setD] = useState(null);
  const [shop, setShop] = useState('');
  const [period, setPeriod] = useState('month');
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/dashboard').then(setD).catch((e) => setError(e.message));
    api('/api/business').then((b) => setShop(b.name || '')).catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;
    api('/api/stats?period=' + period)
      .then((s) => alive && setStats(s))
      .catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [period]);

  const current = PERIODS.find((p) => p.key === period);
  const fresh = stats && stats.period === period;

  return (
    <div className="page">
      <header className="top">
        <div>
          <div className="muted small">{shop || ' '}</div>
          <h1>Overview</h1>
        </div>
      </header>

      {error && <div className="error">{error}</div>}

      <div className="scroll-chips">
        {PERIODS.map((p) => (
          <button key={p.key} type="button" className={'chip' + (period === p.key ? ' on' : '')} onClick={() => setPeriod(p.key)}>
            {p.label}
          </button>
        ))}
      </div>

      <div className="hero-card" style={{ opacity: fresh ? 1 : 0.6 }}>
        <div className="small">{current.title}</div>
        <div className="big">{stats ? naira(stats.income) : '...'}</div>
        <div className="small">{stats ? stats.orders + ' orders received' : 'Loading...'}</div>
      </div>

      {d && (
        <div className="grid">
          <div className="card">
            <div className="muted small">Income today</div>
            <div className="num">{naira(d.income_today)}</div>
          </div>
          <div className="card">
            <div className="muted small">Still owing</div>
            <div className="num red">{naira(d.owing)}</div>
          </div>
          <div className="card">
            <div className="muted small">Pending orders</div>
            <div className="num">{d.pending}</div>
          </div>
          <div className="card">
            <div className="muted small">Ready to collect</div>
            <div className="num teal">{d.ready}</div>
          </div>
        </div>
      )}
    </div>
  );
}