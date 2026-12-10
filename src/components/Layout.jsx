import { Outlet, NavLink } from 'react-router-dom';

const cls = ({ isActive }) => 'nav-item' + (isActive ? ' active' : '');

export default function Layout() {
  return (
    <>
      <Outlet />
      <nav className="bottom-nav no-print">
        <NavLink to="/" end className={cls}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
          </svg>
          Home
        </NavLink>
        <NavLink to="/new" className={cls}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New order
        </NavLink>
      </nav>
    </>
  );
}