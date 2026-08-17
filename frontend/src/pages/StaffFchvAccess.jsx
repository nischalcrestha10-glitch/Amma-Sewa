import { useEffect, useState } from 'react';
import { getFCHVAccess, updateFCHVAccess } from '../services/api';
import { Badge, btn, card } from './DashboardParts';

export default function StaffFchvAccess() {
  const [mothers, setMothers] = useState([]);
  const [fchvs, setFchvs] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await getFCHVAccess();
      setMothers(data.mothers || []);
      setFchvs(data.fchvs || []);
      setDrafts(
        Object.fromEntries((data.mothers || []).map((mother) => [mother.id, mother.assigned_fchv || '']))
      );
    } catch {
      setError('Unable to load FCHV access records.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function saveAccess(motherProfileId) {
    setMessage('');
    setError('');
    try {
      const assignedFchv = drafts[motherProfileId] || null;
      const updated = await updateFCHVAccess({
        mother_profile: motherProfileId,
        assigned_fchv: assignedFchv,
      });
      setMothers((current) => current.map((mother) => (mother.id === updated.id ? updated : mother)));
      setMessage(assignedFchv ? 'FCHV access updated.' : 'FCHV access removed.');
    } catch {
      setError('Could not update access. Please try again.');
    }
  }

  return (
    <section className={`${card} overflow-hidden p-0`}>
      <div className="border-b border-slate-100 p-5">
        <h1 className="text-xl font-semibold text-slate-950">FCHV patient access</h1>
        <p className="mt-1 text-sm text-slate-500">Assign a mother to an FCHV so that volunteer can see her details and follow-up records.</p>
      </div>

      {(message || error) && (
        <div className="border-b border-slate-100 px-5 py-3">
          {message && <p className="text-sm font-medium text-sage-700">{message}</p>}
          {error && <p className="text-sm font-medium text-red-700">{error}</p>}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-400">
            <tr>
              <th className="p-4 pl-6">Mother</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Pregnancy week</th>
              <th className="p-4">Current FCHV</th>
              <th className="p-4 pr-6">Give access to</th>
            </tr>
          </thead>
          <tbody>
            {mothers.map((mother) => (
              <tr className="border-b border-slate-100" key={mother.id}>
                <td className="p-4 pl-6">
                  <strong className="block font-semibold text-slate-800">{mother.mother_name || 'Unnamed mother'}</strong>
                  <span className="text-xs text-slate-500">{mother.address || 'No address saved'}</span>
                </td>
                <td className="p-4 text-slate-500">{mother.phone || 'No phone'}</td>
                <td className="p-4 text-slate-500">{mother.pregnancy_week || '-'}</td>
                <td className="p-4"><Badge value={mother.assigned_fchv_name || 'Unassigned'} /></td>
                <td className="p-4 pr-6">
                  <div className="flex min-w-64 gap-2">
                    <select
                      className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                      onChange={(event) => setDrafts({ ...drafts, [mother.id]: event.target.value })}
                      value={drafts[mother.id] || ''}
                    >
                      <option value="">No FCHV assigned</option>
                      {fchvs.map((fchv) => (
                        <option key={fchv.id} value={fchv.id}>
                          {fchv.full_name || fchv.email}
                        </option>
                      ))}
                    </select>
                    <button className={`${btn} bg-slate-950 text-white`} onClick={() => saveAccess(mother.id)}>
                      Save
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!loading && !mothers.length && (
              <tr>
                <td className="p-6 text-slate-500" colSpan="5">No mother profiles are available for assignment yet.</td>
              </tr>
            )}
            {loading && (
              <tr>
                <td className="p-6 text-slate-500" colSpan="5">Loading access records...</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
