import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import Icon from '../components/Icon.jsx';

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
      <header className="top">
        <div>
          <h1>Customers</h1>
          <div className="muted small">Everyone who has brought clothes</div>
        </div>
      </header>

      <label className="searchbox">
        <Icon name="search" size={20} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or phone" />
      </label>

      {error && <div className="error">{error}</div>}
      {!list && !error && <p className="muted mt">Loading...</p>}
      {list && list.length === 0 && <p className="muted mt">No customers yet. They are added when you create an order.</p>}

      <div className="olist">
        {(list || []).map((c) => (
          <Link key={c.id} to={'/customers/' + c.id} className="orow">
            <div className="av-circle"><Icon name="user" /></div>
            <div className="om">
              <b>{c.name}</b>
              <span>{c.phone || 'No phone saved'}</span>
            </div>
            <span className="link-arrow">&rsaquo;</span>
          </Link>
        ))}
      </div>
    </div>
  );
}