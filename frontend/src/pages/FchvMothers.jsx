import { Badge, card, useApi } from './DashboardParts';

export default function FchvMothers() {
  const { data: mothers } = useApi('/healthcare/fchv/mothers/', []);

  return (
    <section className={`${card} overflow-hidden p-0`}>
      <div className="border-b border-slate-100 p-5">
        <h1 className="text-xl font-semibold text-slate-950">Assigned mothers</h1>
        <p className="mt-1 text-sm text-slate-500">Mothers assigned to your FCHV profile with latest risk and ANC status.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-400">
            <tr><th className="p-4 pl-6">Mother</th><th className="p-4">Week</th><th className="p-4">Last Check-in</th><th className="p-4">Risk</th><th className="p-4 pr-6">Upcoming ANC</th></tr>
          </thead>
          <tbody>
            {mothers.map((mother) => (
              <tr className="border-b border-slate-100" key={mother.id}>
                <td className="p-4 pl-6 font-semibold text-slate-800">{mother.mother_name || 'Unnamed mother'}</td>
                <td className="p-4 text-slate-500">{mother.pregnancy_week || '-'}</td>
                <td className="p-4 text-slate-500">{mother.last_check_in || 'Pending'}</td>
                <td className="p-4"><Badge value={mother.risk_level} /></td>
                <td className="p-4 pr-6 text-slate-500">{mother.upcoming_anc || 'Not scheduled'}</td>
              </tr>
            ))}
            {!mothers.length && <tr><td className="p-6 text-slate-500" colSpan="5">No mothers assigned yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
