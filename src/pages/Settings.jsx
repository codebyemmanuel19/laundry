import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, logout } from '../api.js';

export default function Settings() {
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [bill, setBill] = useState(null);

  useEffect(() => {
    api('/api/business')
      .then((b) => { setName(b.name || ''); setAddress(b.address || ''); setPhone(b.phone || ''); setLoaded(true); })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    api('/api/billing').then(setBill).catch(() => {});
  }, []);

  async function save(e) {
    e.preventDefault();
    setError(''); setSaving(true);
    try {
      await api('/api/business', { method: 'PUT', body: { name, address, phone } });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function signOut() {
    logout();
    nav('/login');
  }

  return (
    <div className="page">
      {saved && <div className="toast">{'\u2713'} Saved. Your receipts now show these details.</div>}

      <header className="top"><h1>Settings</h1></header>

      {bill && (
        <div className={'block plan ' + bill.status}>
          <div className="label">Your plan</div>
          <div className="plan-title">
            {bill.status === 'trial' && 'Free trial'}
            {bill.status === 'paid' && 'Active'}
            {bill.status === 'expired' && 'Trial ended'}
          </div>
          <div className="muted small">
            {bill.status === 'expired'
              ? 'Subscribe for \u20A63,000/month to keep using the app.'
              : bill.days_left + ' day' + (bill.days_left === 1 ? '' : 's') + ' left. Then \u20A63,000/month.'}
          </div>
        </div>
      )}

      <form className="block form" onSubmit={save}>
        <div className="label">Shop details (shown on every receipt)</div>
        <label>Shop name
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Fresh Touch Dry Cleaners" />
        </label>
        <label>Address
          <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="e.g. 12 Aba Road, Port Harcourt" />
        </label>
        <label>Phone number
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 0803 000 0000" inputMode="tel" />
        </label>
        {error && <div className="error">{error}</div>}
        <button className={'btn primary full' + (saved ? ' saved' : '')} disabled={saving || !loaded}>
          {saving ? 'Saving...' : saved ? 'Saved \u2713' : 'Save details'}
        </button>
      </form>

      <button className="btn secondary full mt" onClick={signOut}>Sign out</button>
    </div>
  );
}