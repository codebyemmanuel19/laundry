import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { naira } from '../format.js';

const API = import.meta.env.VITE_API_URL;
const STEPS = [
  { key: 'received', label: 'Received' },
  { key: 'ready', label: 'Ready for collection' },
  { key: 'collected', label: 'Collected' },
];

export default function PublicReceipt() {
  const { token } = useParams();
  const [o, setO] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    function load() {
      fetch(API + '/api/public/receipt/' + token)
        .then(async (r) => {
          const d = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(d.error || 'Receipt not found');
          return d;
        })
        .then((d) => alive && setO(d))
        .catch((e) => alive && setError(e.message));
    }
    load();
    const t = setInterval(load, 30000);
    return () => { alive = false; clearInterval(t); };
  }, [token]);

  if (error) return <div className="pub"><div className="pub-card"><p className="center muted">{error}</p></div></div>;
  if (!o) return <div className="pub"><div className="pub-card"><p className="center muted">Loading your receipt...</p></div></div>;

  const when = new Date(o.created_at).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' });
  const idx = STEPS.findIndex((s) => s.key === o.status);

  return (
    <div className="pub">
      <div className="pub-card">
        <div className="pub-head">
          <div className="pub-biz">{o.business_name}</div>
          {o.business_address && <div className="pub-sub">{o.business_address}</div>}
          {o.business_phone && <div className="pub-sub">{o.business_phone}</div>}
        </div>

        {o.status === 'cancelled' ? (
          <div className="pub-banner cancelled">This order was cancelled</div>
        ) : o.status === 'ready' ? (
          <div className="pub-banner ready">
            Your clothes are ready for collection
            {o.balance > 0 && <div className="pub-small">Balance to pay: {naira(o.balance)}</div>}
          </div>
        ) : o.status === 'collected' ? (
          <div className="pub-banner done">Collected. Thank you!</div>
        ) : (
          <div className="pub-banner">We have received your clothes</div>
        )}

        {o.status !== 'cancelled' && (
          <div className="tracker">
            {STEPS.map((s, i) => (
              <div key={s.key} className={'step' + (i <= idx ? ' on' : '')}>
                <div className="dot">{i <= idx ? '\u2713' : ''}</div>
                <div className="step-label">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="pub-body">
          <div className="row"><span className="muted">Receipt no.</span><strong>{o.receipt_no}</strong></div>
          <div className="row"><span className="muted">Date</span><strong>{when}</strong></div>
          <div className="row"><span className="muted">Customer</span><strong>{o.customer_name}</strong></div>
          <div className="dash" />
          {o.items.map((i) => (
            <div className="row" key={i.id}>
              <span>{i.item_name} x {i.quantity}</span>
              <strong>{naira(i.quantity * i.unit_price)}</strong>
            </div>
          ))}
          <div className="dash" />
          <div className="row"><span className="muted">Subtotal</span><strong>{naira(o.subtotal)}</strong></div>
          {o.discount > 0 && <div className="row"><span className="muted">Discount</span><strong>-{naira(o.discount)}</strong></div>}
          <div className="row total-row"><span>Total</span><span>{naira(o.total)}</span></div>
          <div className="row"><span className="muted">Paid</span><strong>{naira(o.amount_paid)}</strong></div>
          {o.balance > 0
            ? <div className="row red"><strong>Balance due</strong><strong>{naira(o.balance)}</strong></div>
            : <div className="row teal"><strong>Fully paid</strong><strong>{'\u2713'}</strong></div>}
        </div>
        <div className="pub-foot">Powered by CleanDesk</div>
      </div>
    </div>
  );
}