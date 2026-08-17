import { useEffect, useState } from 'react';
import { getFchvDashboard, getFCHVMothers } from '../services/api';
import { Badge, btn, card, Stat } from './DashboardParts';

export default function FchvDashboard() {
  const [stats, setStats] = useState({});
  const [mothers, setMothers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [dashboardData, motherData] = await Promise.all([
        getFchvDashboard(),
        getFCHVMothers(),
      ]);
      setStats(dashboardData);
      setMothers(motherData);
    } catch {
      setError('Unable to load FCHV dashboard. Please check your login and try again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-sage-700">FCHV dashboard</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">Welcome, {stats.fchv_name || 'FCHV'}</h1>
            <p className="mt-2 text-slate-600">Review assigned mothers, follow-ups due today, and alerts that need attention.</p>
          </div>
          <button className={`${btn} bg-slate-950 text-white`} onClick={load} disabled={loading}>
            {loading ? 'Syncing...' : 'Sync records'}
          </button>
        </div>
        {error && <p className="mt-4 rounded-md bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}
      </section>

      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Assigned Mothers" value={stats.assigned_mothers} />
        <Stat label="Today's Follow-ups" value={stats.todays_followups} />
        <Stat label="Needs Attention" value={stats.needs_attention} />
        <Stat label="Active SOS" value={stats.active_sos} />
      </div>

      <section className={`${card} overflow-hidden p-0`}>
        <div className="border-b border-slate-100 p-5">
          <h2 className="font-semibold text-slate-950">Assigned mothers</h2>
          <p className="text-xs text-slate-500">Mother details become visible here after Health Post Staff gives this FCHV access.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="p-4 pl-6">Mother</th>
                <th className="p-4">Contact</th>
                <th className="p-4">Week</th>
                <th className="p-4">Last check-in</th>
                <th className="p-4">Risk</th>
                <th className="p-4">ANC</th>
                <th className="p-4 pr-6">Follow-up</th>
              </tr>
            </thead>
            <tbody>
              {mothers.map((mother) => (
                <tr className="border-b border-slate-100" key={mother.id}>
                  <td className="p-4 pl-6">
                    <strong className="block font-semibold text-slate-800">{mother.mother_name || 'Unnamed mother'}</strong>
                    <span className="text-xs text-slate-500">{mother.address || mother.health_post_name || 'No address saved'}</span>
                  </td>
                  <td className="p-4 text-slate-500">
                    <span className="block">{mother.phone || 'No phone saved'}</span>
                    <span className="text-xs">{mother.emergency_contact ? `Emergency: ${mother.emergency_contact}` : 'No emergency contact'}</span>
                  </td>
                  <td className="p-4 text-slate-500">{mother.pregnancy_week || '-'}</td>
                  <td className="p-4 text-slate-500">{mother.last_check_in || 'Pending'}</td>
                  <td className="p-4"><Badge value={mother.risk_level} /></td>
                  <td className="p-4 text-slate-500">{mother.upcoming_anc || 'Not scheduled'}</td>
                  <td className="p-4 pr-6"><Badge value={mother.follow_up_status} /></td>
                </tr>
              ))}
              {!loading && !mothers.length && (
                <tr>
                  <td className="p-6 text-slate-500" colSpan="7">
                    No mothers assigned yet. Ask Health Post Staff to open FCHV Access and assign mothers to this FCHV account.
                  </td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td className="p-6 text-slate-500" colSpan="7">Loading assigned mothers...</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
