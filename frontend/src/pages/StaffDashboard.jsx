import { Badge, card, Stat, useApi } from './DashboardParts';

export default function StaffDashboard() {
  const { data: stats } = useApi('/healthcare/dashboard/health-post/', {});

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold text-slate-500">Health post dashboard</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950">Care team overview</h1>
        <p className="mt-2 text-slate-600">A quick view of urgent cases, ANC activity, follow-ups, and active SOS alerts.</p>
      </section>

      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        <Stat label="Registered Mothers" value={stats.registered_mothers} />
        <Stat label="Active Pregnancies" value={stats.active_pregnancies} />
        <Stat label="Upcoming ANC Visits" value={stats.upcoming_anc_visits} />
        <Stat label="Pending Follow-ups" value={stats.pending_followups} />
        <Stat label="Urgent Cases" value={stats.urgent_cases} />
        <Stat label="Active SOS" value={stats.active_sos} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Recent Alerts" rows={stats.recent_alerts || []} />
        <Panel title="Recent Urgent Check-ins" rows={stats.recent_checkins || []} />
      </div>
    </div>
  );
}

function Panel({ title, rows }) {
  return (
    <section className={card}>
      <h2 className="font-semibold text-slate-950">{title}</h2>
      <div className="mt-4 space-y-3">
        {rows.map((row) => (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-100 p-4" key={row.id || `${row.created_at}-${row.date}`}>
            <span className="text-sm text-slate-600">{row.message || row.date || 'Recent activity'}</span>
            <Badge value={row.status || row.risk_level} />
          </div>
        ))}
        {!rows.length && <p className="text-sm text-slate-500">No recent records.</p>}
      </div>
    </section>
  );
}
