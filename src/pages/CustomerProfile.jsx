import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api.js';
import { naira } from '../format.js';

const STATUS = { received: 'Received', ready: 'Ready', collected: 'Collected', cancelled: 'Cancelled' };

function waNumber(phone) {
  const d = String(phone || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('234')) return d;
  if (d.startsWith('0')) return '234' + d.slice(1);
  return d;
}

export default function CustomerProfile() {
  const { id } = useParams();
  const [c, setC] = useState(null);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/customers/' + id)
      .then(async (r) => {
        const cust = r.customer || r;
        setC(cust);
        let list = r.orders || cust.orders;
        if (!Array.isArray(list)) {
          const res = await api('/api/orders?limit=100&q=' + encodeURIComponent(cust.phone || cust.name));
          const all = Array.isArray(res) ? res : res.orders || [];
          list = all.filter((o) => (o.customer_id ? String(o.customer_id) === String(cust.id) : o.customer_name === cust.name));
        }
        setOrders(list);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="page"><div className="error">{error}</div><Link to="/customers" className="link">Back</Link></div>;
  if (!c) return <div className="page"><p className="muted">Loading...</p></div>;

  const live = orders.filter((o) => o.status !== 'cancelled');
  const spent = live.reduce((s, o) => s + Number(o.total || 0), 0);
  const owing = live.reduce((s, o) => s + Number(o.balance || 0), 0);

  return (
    <div className="page">
      <header className="top">
        <Link to="/customers" className="link">&larr; Customers</Link>
      </header>

      <h1>{c.name}</h1>
      <div className="muted">{c.phone || 'No phone saved'}</div>

      <div className="grid">
        <div className="card"><div className="muted small">Orders</div><div className="num">{live.length}</div></div>
        <div className="card"><div className="muted small">Total spent</div><div className="num">{naira(spent)}</div></div>
      </div>
      <div className={'card mt' + (owing > 0 ? ' owing' : '')}>
        <div className="muted small">Owing</div>
        <div className={'num' + (owing > 0 ? ' red' : '')}>{naira(owing)}</div>
      </div>

      {c.phone && (
        <a className="btn secondary mt" href={'https://wa.me/' + waNumber(c.phone)} target="_blank" rel="noreferrer">Message on WhatsApp</a>
      )}

      <div className="label mt" style={{ marginTop: 20 }}>History</div>
      {orders.length === 0 && <p className="muted">No orders yet.</p>}
      <div className="list">
        {orders.map((o) => (
          <Link key={o.id} to={'/orders/' + o.id} className="list-row">
            <div className="lr-main">
              <strong>{o.receipt_no}</strong>
              <span className="muted small">{new Date(o.created_at).toLocaleDateString('en-NG', { dateStyle: 'medium' })}</span>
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