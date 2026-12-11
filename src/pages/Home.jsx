import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, logout } from '../api.js';
import { naira } from '../format.js';

export default function Home() {
  const nav = useNavigate();
  const [d, setD] = useState(null);
  const [shop, setShop] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/dashboard').then(setD).catch((e) => setError(e.message));
    api('/api/business').then((b) => setShop(b.name || '')).catch(() => {});
  }, []);

  function signOut() {
    logout();
    nav('/login');
  }

  return (
    <div className="page">
      <header className="top">
        <div>
          <div className="muted small">{shop || ' '}</div>
          <h1>Today</h1>
        </div>
        <button className="link" onClick={signOut}>Log out</button>
      </header>

      {error && <div className="error">{error}</div>}
      {!d && !error && <p className="muted">Loading...</p>}

      {d && (
        <>
          <div className="hero-card">
            <div className="small">This month</div>
            <div className="big">{naira(d.income_month)}</div>
            <div className="small">{d.orders_month} orders received</div>
          </div>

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
        </>
      )}
    </div>
  );
}