import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function Customers() {
  const [q, setQ] = useState('');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      api('/api/customers?q=' + encodeURIComponent(q.trim()))
        .then((r) => { setError(''); setList(Array.isArray(r) ? r : r.customers || []); })
        .catch((e) => setError(e.message));
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="page">
      <header className="top"><h1>Customers</h1></header>
      <input className="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or phone" />

      {error && <div className="error">{error}</div>}
      {!list && !error && <p className="muted mt">Loading...</p>}
      {list && list.length === 0 && <p className="muted mt">No customers yet. They are added when you create an order.</p>}

      <div className="list">
        {(list || []).map((c) => (
          <Link key={c.id} to={'/customers/' + c.id} className="list-row">
            <div className="lr-main">
              <strong>{c.name}</strong>
              <span className="muted small">{c.phone || 'No phone saved'}</span>
            </div>
            <div className="lr-side"><span className="link-arrow">&rsaquo;</span></div>
          </Link>
        ))}
      </div>
    </div>
  );
}