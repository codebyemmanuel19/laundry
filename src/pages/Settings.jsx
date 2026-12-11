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
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/business')
      .then((b) => { setName(b.name || ''); setAddress(b.address || ''); setPhone(b.phone || ''); setLoaded(true); })
      .catch((e) => setError(e.message));
  }, []);

  async function save(e) {
    e.preventDefault();
    setMsg(''); setError(''); setSaving(true);
    try {
      await api('/api/business', { method: 'PUT', body: { name, address, phone } });
      setMsg('Saved. Your receipts now show these details.');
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
      <header className="top"><h1>Settings</h1></header>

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
        {msg && <div className="ok">{msg}</div>}
        <button className="btn primary full" disabled={saving || !loaded}>{saving ? 'Saving...' : 'Save details'}</button>
      </form>

      <button className="btn secondary full mt" onClick={signOut}>Sign out</button>
    </div>
  );
}