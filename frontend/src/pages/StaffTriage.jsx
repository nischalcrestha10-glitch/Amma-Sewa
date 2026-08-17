import { Badge, card, useApi } from './DashboardParts';

export default function StaffTriage() {
  const { data: checks } = useApi('/mothers/checkins/', []);
  const urgent = checks.filter((check) => check.risk_level === 'Urgent');
  const attention = checks.filter((check) => check.risk_level === 'Needs Attention');
  const normal = checks.filter((check) => check.risk_level === 'Normal');

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-950">Risk triage</h1>
        <p className="mt-1 text-sm text-slate-500">Review submitted check-ins by urgency for health-post coordination.</p>
      </div>
      <TriageGroup title="Urgent" rows={urgent} />
      <TriageGroup title="Needs Attention" rows={attention} />
      <TriageGroup title="Normal" rows={normal} />
    </section>
  );
}

function TriageGroup({ title, rows }) {
  return (
    <section className={card}>
      <h2 className="font-semibold text-slate-950">{title}</h2>
      <div className="mt-4 space-y-3">
        {rows.map((check) => (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-100 p-4" key={check.id}>
            <div>
              <strong className="text-slate-800">{check.mother_name || 'Mother'} - {check.date}</strong>
              <p className="mt-1 text-sm text-slate-500">{check.mood}{check.notes ? ` - ${check.notes}` : ''}</p>
            </div>
            <Badge value={check.risk_level} />
          </div>
        ))}
        {!rows.length && <p className="text-sm text-slate-500">No {title.toLowerCase()} check-ins.</p>}
      </div>
    </section>
  );
}
