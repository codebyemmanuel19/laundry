import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { naira } from '../format.js';
import Icon from '../components/Icon.jsx';
import OrderRow from '../components/OrderRow.jsx';

const PERIODS = [
  { key: 'today', label: 'Today', title: 'Today' },
  { key: 'week', label: '7 days', title: 'Last 7 days' },
  { key: 'days28', label: '28 days', title: 'Last 28 days' },
  { key: 'month', label: 'This month', title: 'This month' },
  { key: 'last_month', label: 'Last month', title: 'Last month' },
  { key: 'year', label: '365 days', title: 'Last 365 days' },
  { key: 'custom', label: 'Custom', title: 'Custom range' },
];

function localYmd(d) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export default function Home() {
  const [d, setD] = useState(null);
  const [shop, setShop] = useState('');
  const [recent, setRecent] = useState([]);
  const [period, setPeriod] = useState('month');
  const [from, setFrom] = useState(localYmd(new Date(Date.now() - 29 * 86400000)));
  const [to, setTo] = useState(localYmd(new Date()));
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/dashboard').then(setD).catch((e) => setError(e.message));
    api('/api/business').then((b) => setShop(b.name || '')).catch(() => {});
    api('/api/orders?limit=2').then((r) => setRecent(Array.isArray(r) ? r : r.orders || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (period === 'custom' && (!from || !to || from > to)) return undefined;
    let alive = true;
    setLoading(true);
    const qs = period === 'custom' ? '&from=' + from + '&to=' + to : '';
    api('/api/stats?period=' + period + qs)
      .then((s) => { if (alive) { setStats(s); setError(''); } })
      .catch((e) => { if (alive) setError(e.message); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [period, from, to]);

  const current = PERIODS.find((p) => p.key === period);
  const title = period === 'custom' ? from + '  to  ' + to : current.title;

  return (
    <div className="page flush">
      <div className="hd">
        <div className="hd-top">
          <div className="av">{(shop || '?').charAt(0).toUpperCase()}</div>
          <div>
            <div className="shop">{shop || ' '}</div>
            <div className="hd-sub">Overview</div>
          </div>
        </div>
        <h2>Hello {'\u{1F44B}'}</h2>
        <p>Here is how your business is doing</p>

        <div className="scroll-chips">
          {PERIODS.map((p) => (
            <button key={p.key} type="button" className={'chip' + (period === p.key ? ' on' : '')} onClick={() => setPeriod(p.key)}>
              {p.label}
            </button>
          ))}
        </div>

        {period === 'custom' && (
          <div className="dates">
            <label>From<input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></label>
            <label>To<input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></label>
          </div>
        )}
      </div>

      {error && <div className="error" style={{ margin: '14px 16px 0' }}>{error}</div>}

      <div className="hero-card" style={{ opacity: loading ? 0.65 : 1 }}>
        <div className="small">{title}</div>
        <div className="big">{stats ? naira(stats.income) : '...'}</div>
        <div className="small">{stats ? stats.orders + ' orders received' : 'Loading...'}</div>
        <div className="bars" aria-hidden="true">
          <i style={{ height: 18 }} /><i style={{ height: 30 }} /><i style={{ height: 44 }} /><i style={{ height: 58 }} /><i style={{ height: 74 }} />
        </div>
      </div>

      {d && (
        <div className="stats-grid">
          <div className="stat c-blue">
            <div className="ico"><Icon name="wallet" /></div>
            <div><div className="t">Income today</div><div className="n">{naira(d.income_today)}</div></div>
          </div>
          <div className="stat c-red">
            <div className="ico"><Icon name="alert" /></div>
            <div><div className="t">Still owing</div><div className="n">{naira(d.owing)}</div></div>
          </div>
          <div className="stat c-green">
            <div className="ico"><Icon name="bag" /></div>
            <div><div className="t">Pending orders</div><div className="n">{d.pending}</div></div>
          </div>
          <div className="stat c-pur">
            <div className="ico"><Icon name="check" /></div>
            <div><div className="t">Ready to collect</div><div className="n">{d.ready}</div></div>
          </div>
        </div>
      )}

      <div className="sec"><span>Recent orders</span><Link to="/orders">View all</Link></div>
      {recent.length === 0 && <p className="muted" style={{ margin: '0 16px' }}>No orders yet. Tap New to add one.</p>}
      {recent.map((o) => <OrderRow key={o.id} o={o} />)}
    </div>
  );
}