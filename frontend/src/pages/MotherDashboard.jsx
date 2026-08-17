import { useState } from 'react';
import { sendSOS } from '../services/api';
import { Badge, card, Stat, useApi } from './DashboardParts';

export default function MotherDashboard() {
  const { data, load } = useApi('/healthcare/dashboard/mother/', {});
  const { data: checks } = useApi('/mothers/checkins/history/', []);
  const [message, setMessage] = useState('');

  async function sendAlert() {
    if (!window.confirm('Are you sure you want to send an emergency alert?')) return;
    await sendSOS({ message: 'Emergency alert requested from mother dashboard.' });
    setMessage('SOS alert sent. Your assigned FCHV and Health Post have been notified.');
    load();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_.8fr]">
      <section className="space-y-6">
        <div className="rounded-lg border border-rose-100 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-rose-700">Mother dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-950">Welcome, {data.mother_name || 'Mother'}</h1>
          <p className="mt-2 text-slate-600">Use this page to keep your care team updated. Risk flags are only for monitoring, not diagnosis.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Stat label="Pregnancy Week" value={data.pregnancy_week || '-'} />
          <Stat label="Progress" value={`${data.pregnancy_progress || 0}%`} />
          <Stat label="Health Status" value={data.health_status || 'No check-in'} />
          <Stat label="Today's Check-in" value={data.today_checkin ? 'Completed' : 'Pending'} />
        </div>

        <div className={card}>
          <h2 className="text-base font-semibold text-slate-950">Care plan</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <Mini label="Next ANC Visit" value={data.next_anc ? `${data.next_anc.health_post_name}, ${data.next_anc.appointment_date}` : 'Not scheduled'} />
            <Mini label="FCHV" value={data.assigned_fchv || 'Unassigned'} />
            <Mini label="Upcoming" value="ANC appointment" />
          </div>
        </div>

        <div className={card}>
          <h2 className="text-base font-semibold text-slate-950">Recent check-ins</h2>
          <div className="mt-4 space-y-3">
            {checks.slice(0, 5).map((check) => (
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3" key={check.id}>
                <span className="text-sm text-slate-600">{check.date} - {check.mood}</span>
                <Badge value={check.risk_level} />
              </div>
            ))}
            {!checks.length && <p className="text-sm text-slate-500">No check-ins yet.</p>}
          </div>
        </div>
      </section>

      <aside className="space-y-6">
        <div className="rounded-lg bg-slate-950 p-6 text-center text-white shadow-sm">
          <p className="mb-5 text-sm leading-6 text-slate-300">Use SOS only for serious problems. It sends an alert to your care team for coordination.</p>
          <button className="sos-button mx-auto h-28 w-28 rounded-full bg-rose-600 text-lg font-semibold" onClick={sendAlert}>SOS</button>
          {data.active_sos > 0 && <p className="mt-4 text-xs font-bold uppercase tracking-wider text-rose-400">Emergency Active</p>}
          {message && <p className="mt-4 text-sm font-semibold text-rose-100">{message}</p>}
        </div>
      </aside>
    </div>
  );
}

function Mini({ label, value }) {
  return (
    <div className="rounded-md bg-slate-50 p-4">
      <span className="text-xs font-semibold uppercase text-slate-500">{label}</span>
      <strong className="mt-1 block text-sm font-semibold text-slate-950">{value}</strong>
    </div>
  );
}
