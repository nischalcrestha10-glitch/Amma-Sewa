import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, dashboardPath } = useAuth();
  const links = [
    ['How it works', '/#how-it-works'],
    ['Services', '/#services'],
    ['Resources', '/resources'],
    ['About', '/about'],
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5">
        <Link to={user ? dashboardPath() : '/'} className="leading-tight">
          <span className="block text-xl font-semibold text-slate-900">Amma <span className="text-rose-600">Sewa</span></span>
          <span className="hidden text-[11px] font-medium text-slate-500 sm:block">Maternal care coordination</span>
        </Link>
        {!user && (
          <div className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex">
            <Link className="hover:text-rose-600" to="/">Home</Link>
            {links.map(([label, href]) => (
              <a className="hover:text-rose-600" href={href} key={label}>{label}</a>
            ))}
          </div>
        )}
      {user ? (
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden text-slate-500 sm:inline">{user.full_name} ({user.role})</span>
          <button className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50" onClick={logout}>
            Logout
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-3 text-sm font-semibold">
          <Link className="hidden text-slate-600 hover:text-rose-600 sm:inline" to="/login">Login</Link>
          <Link className="rounded-md bg-rose-600 px-4 py-2 text-white hover:bg-rose-700" to="/register">Register</Link>
        </div>
      )}
      </nav>
    </header>
  );
}
