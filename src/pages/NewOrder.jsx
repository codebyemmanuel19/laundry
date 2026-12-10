import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { naira } from '../format.js';

const QUICK = [
  { name: 'Shirt', price: 500 },
  { name: 'Trouser', price: 600 },
  { name: 'Suit (2-piece)', price: 2500 },
  { name: 'Native wear', price: 1500 },
  { name: 'Gown', price: 2000 },
  { name: 'Bedsheet', price: 1200 },
];

export default function NewOrder() {
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [customerId, setCustomerId] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [items, setItems] = useState([]);
  const [discount, setDiscount] = useState('');
  const [paid, setPaid] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // search existing customers while typing a name
  useEffect(() => {
    if (customerId || name.trim().length < 2) { setSuggestions([]); return; }
    const t = setTimeout(() => {
      api('/api/customers?q=' + encodeURIComponent(name.trim()))
        .then((r) => setSuggestions(r.slice(0, 5)))
        .catch(() => {});
    }, 300);
    return () => clearTimeout(t);
  }, [name, customerId]);

  function pickCustomer(c) {
    setCustomerId(c.id); setName(c.name); setPhone(c.phone || ''); setSuggestions([]);
  }
  function clearCustomer() { setCustomerId(null); setName(''); setPhone(''); }

  function addQuick(q) {
    setItems((prev) => {
      const i = prev.findIndex((x) => x.name === q.name);
      if (i >= 0) return prev.map((x, k) => (k === i ? { ...x, quantity: x.quantity + 1 } : x));
      return [...prev, { name: q.name, quantity: 1, unitPrice: q.price }];
    });
  }
  function addCustom() { setItems((prev) => [...prev, { name: '', quantity: 1, unitPrice: '' }]); }
  function update(i, patch) { setItems((prev) => prev.map((x, k) => (k === i ? { ...x, ...patch } : x))); }
  function changeQty(i, d) {
    setItems((prev) =>
      prev.flatMap((x, k) => {
        if (k !== i) return [x];
        const q = x.quantity + d;
        return q < 1 ? [] : [{ ...x, quantity: q }];
      })
    );
  }

  const subtotal = items.reduce((s, i) => s + i.quantity * (Number(i.unitPrice) || 0), 0);
  const disc = Math.min(Math.max(Number(discount) || 0, 0), subtotal);
  const total = subtotal - disc;
  const paidNum = Math.min(Math.max(Number(paid) || 0, 0), total);
  const balance = total - paidNum;

  async function save() {
    setError('');
    if (!name.trim()) return setError('Enter the customer name');
    if (items.length === 0) return setError('Add at least one item');
    if (items.some((i) => !i.name.trim())) return setError('Every item needs a name');
    setSaving(true);
    try {
      const body = {
        items: items.map((i) => ({ name: i.name.trim(), quantity: i.quantity, unitPrice: Number(i.unitPrice) || 0 })),
        discount: disc,
        amountPaid: paidNum,
      };
      if (customerId) body.customerId = customerId;
      else body.customer = { name: name.trim(), phone: phone.trim() };
      const r = await api('/api/orders', { method: 'POST', body });
      nav('/orders/' + r.id);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <header className="top">
        <div>
          <div className="muted small">New order</div>
          <h1>Add clothes</h1>
        </div>
      </header>

      <div className="block">
        <div className="label">Customer</div>
        {customerId ? (
          <div className="cust-box">
            <div>
              <strong>{name}</strong>
              <div className="muted small">{phone || 'No phone saved'}</div>
            </div>
            <button className="link" onClick={clearCustomer}>Change</button>
          </div>
        ) : (
          <>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Customer name" />
            {suggestions.length > 0 && (
              <div className="suggest">
                {suggestions.map((c) => (
                  <button key={c.id} type="button" onClick={() => pickCustomer(c)}>
                    <strong>{c.name}</strong>
                    <span className="muted small">{c.phone || ''}</span>
                  </button>
                ))}
              </div>
            )}
            <input className="mt" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number (for WhatsApp)" inputMode="tel" />
          </>
        )}
      </div>

      <div className="block">
        <div className="label">Clothes</div>
        <div className="chips">
          {QUICK.map((q) => (
            <button key={q.name} type="button" className="chip" onClick={() => addQuick(q)}>+ {q.name}</button>
          ))}
        </div>

        {items.map((it, i) => (
          <div className="item" key={i}>
            <input value={it.name} onChange={(e) => update(i, { name: e.target.value })} placeholder="Item name" />
            <div className="item-row">
              <label className="price">
                <span className="muted small">Price</span>
                <input type="number" inputMode="numeric" min="0" value={it.unitPrice} onChange={(e) => update(i, { unitPrice: e.target.value })} placeholder="0" />
              </label>
              <div className="stepper">
                <button type="button" aria-label="Fewer" onClick={() => changeQty(i, -1)}>−</button>
                <span>{it.quantity}</span>
                <button type="button" aria-label="More" onClick={() => changeQty(i, 1)}>+</button>
              </div>
              <div className="line-total">{naira(it.quantity * (Number(it.unitPrice) || 0))}</div>
            </div>
          </div>
        ))}

        <button type="button" className="add" onClick={addCustom}>+ Add another item</button>
      </div>

      <div className="block">
        <div className="sum-row"><span className="muted">Subtotal</span><strong>{naira(subtotal)}</strong></div>
        <div className="field-row">
          <span className="muted">Discount</span>
          <input type="number" inputMode="numeric" min="0" value={discount} onChange={(e) => setDiscount(e.target.value)} placeholder="0" />
        </div>
        <div className="sum-row total-row"><span>Total</span><span>{naira(total)}</span></div>
        <div className="field-row">
          <span className="muted">Amount paid now</span>
          <input type="number" inputMode="numeric" min="0" value={paid} onChange={(e) => setPaid(e.target.value)} placeholder="0" />
        </div>
        <div className="sum-row"><span className="muted">Balance</span><strong className={balance > 0 ? 'red' : ''}>{naira(balance)}</strong></div>
      </div>

      {error && <div className="error">{error}</div>}
      <button className="btn primary full" onClick={save} disabled={saving}>
        {saving ? 'Saving...' : 'Save order & view receipt'}
      </button>
    </div>
  );
}