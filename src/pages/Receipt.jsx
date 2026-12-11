import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toPng } from 'html-to-image';
import { api } from '../api.js';
import { naira } from '../format.js';
import ReceiptCard from '../components/ReceiptCard.jsx';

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
  const cardRef = useRef(null);
  const [o, setO] = useState(null);
  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('cash');
  const [busy, setBusy] = useState(false);
  const [sharing, setSharing] = useState(false);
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

  async function cancelOrder(restore) {
    if (!restore && !window.confirm('Cancel this order? It will be removed from income and owing.')) return;
    await setStatus(restore ? 'received' : 'cancelled');
  }

  async function shareImage() {
    setMsg('');
    setSharing(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        style: { boxShadow: 'none', borderRadius: '0' },
      });
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], o.receipt_no + '.png', { type: 'image/png' });
      const text = o.status === 'ready'
        ? 'Hello ' + o.customer_name + ', your clothes are ready for collection at ' + o.business_name + '.'
        : 'Hello ' + o.customer_name + ', here is your receipt from ' + o.business_name + '.';
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text });
      } else {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = o.receipt_no + '.png';
        a.click();
        setMsg('Image saved. Open WhatsApp and attach it.');
      }
    } catch (e) {
      if (e.name !== 'AbortError') setMsg('Could not create the image. Try again.');
    } finally {
      setSharing(false);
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

  const linkLines = [
    'Hello ' + o.customer_name + ',',
    'View your receipt and track your clothes from ' + o.business_name + ':',
    link,
  ];
  const waLink = 'https://wa.me/' + waNumber(o.customer_phone) + '?text=' + encodeURIComponent(linkLines.join('\n'));

  return (
    <div className="page">
      <header className="top no-print">
        <Link to="/" className="link">&larr; Home</Link>
        <span className={'status ' + o.status}>{STATUS[o.status]}</span>
      </header>

      <ReceiptCard o={o} ref={cardRef} />

      <div className="actions no-print">
        <button className="btn primary" onClick={shareImage} disabled={sharing}>
          {sharing ? 'Preparing image...' : o.status === 'ready' ? 'Share "ready" receipt (image)' : 'Share receipt (image)'}
        </button>
        <div className="muted small center">Pick WhatsApp, then the customer&apos;s chat.</div>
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

      <div className="block no-print">
        {o.status === 'cancelled' ? (
          <button type="button" className="btn full" onClick={() => cancelOrder(true)}>Restore order</button>
        ) : (
          <button type="button" className="btn danger full" onClick={() => cancelOrder(false)}>Cancel order</button>
        )}
      </div>

      {msg && <div className="error no-print">{msg}</div>}
    </div>
  );
}