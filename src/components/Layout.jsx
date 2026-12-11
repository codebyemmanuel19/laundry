import { useEffect, useRef } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';

const cls = ({ isActive }) => 'nav-item' + (isActive ? ' active' : '');
const svg = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export default function Layout() {
  const ref = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (ref.current) ref.current.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="shell">
      <main className="shell-main" ref={ref}>
        <Outlet />
      </main>
      <nav className="bottom-nav no-print">
        <NavLink to="/" end className={cls}>
          <svg {...svg}><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" /></svg>
          Home
        </NavLink>
        <NavLink to="/orders" className={cls}>
          <svg {...svg}><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" /></svg>
          Orders
        </NavLink>
        <NavLink to="/new" className={cls}>
          <svg {...svg}><path d="M12 5v14M5 12h14" /></svg>
          New
        </NavLink>
        <NavLink to="/customers" className={cls}>
          <svg {...svg}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14.3c2 .7 3.5 2.5 3.5 5.7" /></svg>
          Customers
        </NavLink>
        <NavLink to="/settings" className={cls}>
          <svg {...svg}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" /></svg>
          Settings
        </NavLink>
      </nav>
    </div>
  );
}