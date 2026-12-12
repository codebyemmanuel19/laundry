import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api, logout } from '../api.js';

const PAY = { bank: 'UBA', accName: 'EMMANUEL KENNETH', accNo: '2335820708', whatsapp: '2349042727249' };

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
  const [copied, setCopied] = useState(false);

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

  function copyNo() {
    try { navigator.clipboard.writeText(PAY.accNo); } catch (e) {}
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function signOut() {
    logout();
    nav('/login');
  }

  const waText = 'Hello, I have paid \u20A63,000 for ' + (name || 'my shop') + '. Sending the proof now.';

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

      {bill && (
        <div className="pay2">
          <div className="pay2-top">
            <span className="pay2-tag">Pay for your plan</span>
            <span className="pay2-amt">{'\u20A6'}3,000<small>/month</small></span>
          </div>
          <div className="pay2-bank">{PAY.bank}</div>
          <div className="pay2-no">{PAY.accNo}</div>
          <div className="pay2-name">{PAY.accName}</div>
          <button type="button" className="pay2-copy" onClick={copyNo}>
            {copied ? 'Copied \u2713' : 'Copy account number'}
          </button>
        </div>
      )}

      {bill && (
        <div className="block pay2-steps">
          <div className="pstep"><b>1</b><span>Transfer {'\u20A6'}3,000 to the account above</span></div>
          <div className="pstep"><b>2</b><span>Send the proof of payment on WhatsApp</span></div>
          <div className="pstep"><b>3</b><span>We add 30 days to your account</span></div>
          <a className="btn primary full mt pay2-wa" href={'https://wa.me/' + PAY.whatsapp + '?text=' + encodeURIComponent(waText)} target="_blank" rel="noreferrer">
            I have paid - send proof
          </a>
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
      <div className="legal-links"><Link to="/privacy">Privacy Policy</Link><span>{'\u00B7'}</span><Link to="/terms">Terms of Use</Link></div>
    </div>
  );
}