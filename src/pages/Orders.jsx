import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Icon from '../components/Icon.jsx';
import OrderRow from '../components/OrderRow.jsx';

const FILTERS = [
  { key: 'all', label: 'All', qs: '' },
  { key: 'received', label: 'Received', qs: '&status=received' },
  { key: 'ready', label: 'Ready', qs: '&status=ready' },
  { key: 'collected', label: 'Collected', qs: '&status=collected' },
  { key: 'owing', label: 'Owing', qs: '&owing=1' },
];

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
      <header className="top">
        <div>
          <h1>Orders</h1>
          <div className="muted small">Track and manage your orders</div>
        </div>
      </header>

      <label className="searchbox">
        <Icon name="search" size={20} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone or receipt no." />
      </label>

      <div className="scroll-chips">
        {FILTERS.map((f) => (
          <button key={f.key} type="button" className={'chip' + (filter === f.key ? ' on' : '')} onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      {error && <div className="error">{error}</div>}
      {!list && !error && <p className="muted mt">Loading...</p>}
      {list && list.length === 0 && <p className="muted mt">No orders found.</p>}

      <div className="olist">
        {(list || []).map((o) => <OrderRow key={o.id} o={o} />)}
      </div>
    </div>
  );
}