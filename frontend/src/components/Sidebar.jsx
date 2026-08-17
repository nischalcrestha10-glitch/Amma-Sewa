import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = {
  Mother: [
    ['/mother/dashboard', 'Dashboard'],
    ['/mother/profile', 'Profile'],
    ['/mother/pregnancy', 'Pregnancy'],
    ['/mother/checkin', 'Daily Check-in'],
    ['/mother/anc', 'ANC'],
    ['/mother/sos', 'SOS'],
    ['/notifications', 'Notifications'],
  ],
  FCHV: [
    ['/fchv/dashboard', 'Dashboard'],
    ['/fchv/mothers', 'Assigned Mothers'],
    ['/followups', 'Follow-ups'],
    ['/fchv/sos', 'SOS Alerts'],
    ['/notifications', 'Notifications'],
  ],
  'Health Post Staff': [
    ['/staff/dashboard', 'Dashboard'],
    ['/staff/fchv-access', 'FCHV Access'],
    ['/staff/triage', 'Triage List'],
    ['/staff/anc', 'ANC'],
    ['/followups', 'Follow-ups'],
    ['/staff/sos', 'SOS Alerts'],
    ['/notifications', 'Notifications'],
  ],
};

export default function Sidebar() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <aside className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-5 py-3 lg:w-64 lg:flex-col lg:border-b-0 lg:border-r lg:p-4">
      <div className="hidden px-3 pb-3 text-xs font-semibold uppercase text-slate-400 lg:block">{user.role}</div>
      {(links[user.role] || []).map(([to, label]) => (
        <NavLink
          className={({ isActive }) =>
            `whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-rose-50 text-rose-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'}`
          }
          key={to}
          to={to}
        >
          {label}
        </NavLink>
      ))}
    </aside>
  );
}
