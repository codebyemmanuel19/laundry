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

export default function Receipt() {
  const { id } = useParams();
  const [o, setO] = useState(null);
  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('cash');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  function load() {
    api('/api/orders/' + id).then(setO).catch((e) => setError(e.message));
  }
  useEffect(load, [id]);

  useEffect(() => {
    api('/api/orders/' + id + '/link')
      .then((r) => setLink(window.location.origin + '/r/' + r.token))
      .catch(() => {});
  }, [id]);

  async function addPayment() {
    setMsg('');
    setBusy(true);
    try {
      await api('/api/orders/' + id + '/payments', { method: 'POST', body: { amount: Number(amount), method } });
      setAmount('');
      load();
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(status) {
    setMsg('');
    try {
      await api('/api/orders/' + id + '/status', { method: 'PATCH', body: { status } });
      load();
    } catch (e) {
      setMsg(e.message);
    }
  }

  if (error) {
    return (
      <div className="page">
        <div className="error">{error}</div>
        <Link to="/" className="link">Back home</Link>
      </div>
    );
  }
  if (!o) return <div className="page"><p className="muted">Loading...</p></div>;

  const when = new Date(o.created_at).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' });
  const num = waNumber(o.customer_phone);

  const receiptLines = [
    '*' + o.business_name + '*',
    'Receipt ' + o.receipt_no,
    when,
    '',
    ...o.items.map((i) => i.item_name + ' x' + i.quantity + ' - ' + naira(i.quantity * i.unit_price)),
    '',
    'Total: ' + naira(o.total),
    'Paid: ' + naira(o.amount_paid),
    o.balance > 0 ? 'Balance due: ' + naira(o.balance) : 'Fully paid. Thank you!',
  ];
  if (link) receiptLines.push('', 'View your receipt and track your clothes:', link);
  const waReceipt = 'https://wa.me/' + num + '?text=' + encodeURIComponent(receiptLines.join('\n'));

  const readyLines = [
    'Hello ' + o.customer_name + ',',
    'Your clothes (receipt ' + o.receipt_no + ') are ready for collection at ' + o.business_name + '.',
    o.balance > 0 ? 'Balance to pay: ' + naira(o.balance) : 'Your order is fully paid.',
  ];
  if (link) readyLines.push('', link);
  const waReady = 'https://wa.me/' + num + '?text=' + encodeURIComponent(readyLines.join('\n'));

  return (
    <div className="page">
      <header className="top no-print">
        <Link to="/" className="link">&larr; Home</Link>
        <span className={'status ' + o.status}>{STATUS[o.status]}</span>
      </header>

      <div className="receipt">
        <div className="receipt-head">
          <div className="biz">{o.business_name}</div>
          {o.business_address && <div className="muted small">{o.business_address}</div>}
          {o.business_phone && <div className="muted small">{o.business_phone}</div>}
        </div>
        <div className="dash" />
        <div className="row"><span className="muted">Receipt no.</span><strong>{o.receipt_no}</strong></div>
        <div className="row"><span className="muted">Date</span><strong>{when}</strong></div>
        <div className="row"><span className="muted">Customer</span><strong>{o.customer_name}</strong></div>
        <div className="dash" />
        {o.items.map((i) => (
          <div className="row" key={i.id}>
            <span>{i.item_name} &times; {i.quantity}</span>
            <strong>{naira(i.quantity * i.unit_price)}</strong>
          </div>
        ))}
        <div className="dash" />
        <div className="row"><span className="muted">Subtotal</span><strong>{naira(o.subtotal)}</strong></div>
        {o.discount > 0 && <div className="row"><span className="muted">Discount</span><strong>-{naira(o.discount)}</strong></div>}
        <div className="row total-row"><span>Total</span><span>{naira(o.total)}</span></div>
        <div className="row"><span className="muted">Paid</span><strong>{naira(o.amount_paid)}</strong></div>
        {o.balance > 0 && <div className="row red"><strong>Balance due</strong><strong>{naira(o.balance)}</strong></div>}
      </div>

      <div className="actions no-print">
        <a className="btn primary" href={waReceipt} target="_blank" rel="noreferrer">Send receipt on WhatsApp</a>
        {o.status === 'ready' && (
          <a className="btn ready-btn" href={waReady} target="_blank" rel="noreferrer">Tell customer it is ready (WhatsApp)</a>
        )}
        <button className="btn secondary" onClick={() => window.print()}>Print / Save as PDF</button>
      </div>

      {o.balance > 0 && o.status !== 'cancelled' && (
        <div className="block no-print">
          <div className="label">Record a payment</div>
          <div className="pay-row">
            <input type="number" inputMode="numeric" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={'Up to ' + naira(o.balance)} />
            <select value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="cash">Cash</option>
              <option value="transfer">Transfer</option>
              <option value="pos">POS</option>
            </select>
          </div>
          <button className="btn primary full mt" onClick={addPayment} disabled={busy || !(Number(amount) > 0)}>
            {busy ? 'Saving...' : 'Record payment'}
          </button>
        </div>
      )}

      <div className="block no-print">
        <div className="label">Order status</div>
        <div className="chips">
          {['received', 'ready', 'collected'].map((s) => (
            <button key={s} type="button" className={'chip' + (o.status === s ? ' on' : '')} onClick={() => setStatus(s)}>
              {STATUS[s]}
            </button>
          ))}
        </div>
      </div>

      {msg && <div className="error no-print">{msg}</div>}
    </div>
  );
}