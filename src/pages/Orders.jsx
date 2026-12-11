import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { naira } from '../format.js';

const FILTERS = [
  { key: 'all', label: 'All', qs: '' },
  { key: 'received', label: 'Received', qs: '&status=received' },
  { key: 'ready', label: 'Ready', qs: '&status=ready' },
  { key: 'collected', label: 'Collected', qs: '&status=collected' },
  { key: 'owing', label: 'Owing', qs: '&owing=1' },
];
const STATUS = { received: 'Received', ready: 'Ready', collected: 'Collected', cancelled: 'Cancelled' };

export default function Orders() {
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const f = FILTERS.find((x) => x.key === filter);
    const t = setTimeout(() => {
      api('/api/orders?limit=100&q=' + encodeURIComponent(q.trim()) + f.qs)
        .then((r) => { setError(''); setList(Array.isArray(r) ? r : r.orders || []); })
        .catch((e) => setError(e.message));
    }, 300);
    return () => clearTimeout(t);
  }, [q, filter]);

  return (
    <div className="page">
      <header className="top"><h1>Orders</h1></header>

      <input className="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone or receipt no." />

      <div className="chips mt">
        {FILTERS.map((f) => (
          <button key={f.key} type="button" className={'chip' + (filter === f.key ? ' on' : '')} onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      {error && <div className="error">{error}</div>}
      {!list && !error && <p className="muted mt">Loading...</p>}
      {list && list.length === 0 && <p className="muted mt">No orders found.</p>}

      <div className="list">
        {(list || []).map((o) => (
          <Link key={o.id} to={'/orders/' + o.id} className="list-row">
            <div className="lr-main">
              <strong>{o.customer_name}</strong>
              <span className="muted small">{o.receipt_no} &middot; {new Date(o.created_at).toLocaleDateString('en-NG', { dateStyle: 'medium' })}</span>
            </div>
            <div className="lr-side">
              <strong>{naira(o.total)}</strong>
              <span className={'status ' + o.status}>{STATUS[o.status] || o.status}</span>
              {Number(o.balance) > 0 && <span className="red small">Owes {naira(o.balance)}</span>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}