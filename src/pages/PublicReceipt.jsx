import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ReceiptCard from '../components/ReceiptCard.jsx';

const API = import.meta.env.VITE_API_URL;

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
  return <div className="pub"><ReceiptCard o={o} /></div>;
}