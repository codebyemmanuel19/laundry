import { Link } from 'react-router-dom';
import { naira } from '../format.js';
import Icon from './Icon.jsx';

const STATUS = { received: 'Received', ready: 'Ready', collected: 'Collected', cancelled: 'Cancelled' };

export default function OrderRow({ o }) {
  return (
    <Link to={'/orders/' + o.id} className="orow">
      <div className="av-circle"><Icon name="user" /></div>
      <div className="om">
        <b>{o.customer_name}</b>
        <span>{o.receipt_no} &middot; {new Date(o.created_at).toLocaleDateString('en-NG', { dateStyle: 'medium' })}</span>
      </div>
      <div className="or">
        <b>{naira(o.total)}</b>
        <span className={'pill ' + o.status}>{STATUS[o.status] || o.status}</span>
        {Number(o.balance) > 0 && o.status !== 'cancelled' && <span className="pill owe">Owes {naira(o.balance)}</span>}
      </div>
    </Link>
  );
}