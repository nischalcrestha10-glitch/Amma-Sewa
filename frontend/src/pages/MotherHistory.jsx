import { Badge, card, useApi } from './DashboardParts';

export default function MotherHistory() {
  const { data: checks } = useApi('/mothers/checkins/history/', []);

  return (
    <section className={card}>
      <h1 className="text-xl font-semibold text-slate-950">Check-in history</h1>
      <p className="mt-1 text-sm text-slate-500">Your daily health check-ins and monitoring flags.</p>
      <div className="mt-5 space-y-3">
        {checks.map((check) => (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-100 p-4" key={check.id}>
            <div>
              <strong className="text-slate-800">{check.date} - {check.mood}</strong>
              <p className="mt-1 text-sm text-slate-500">{check.notes || 'No notes added.'}</p>
            </div>
            <Badge value={check.risk_level} />
          </div>
        ))}
        {!checks.length && <p className="text-sm text-slate-500">No check-ins submitted yet.</p>}
      </div>
    </section>
  );
}
