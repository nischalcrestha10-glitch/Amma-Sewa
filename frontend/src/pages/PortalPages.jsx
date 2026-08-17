import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  acknowledgeSOS,
  createFollowUp,
  getANCVisits,
  getActiveSOS,
  getHealthResource,
  getCheckIns,
  getFollowUps,
  getHealthResources,
  getMotherProfile,
  getNotifications,
  getPregnancy,
  getSOSAlerts,
  markNotificationRead,
  resolveSOS,
  sendSOS,
  submitCheckIn,
  updateMotherProfile,
  updatePregnancy,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge, btn, card } from './DashboardParts';

function useLoad(loader, fallback) {
  const [data, setData] = useState(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      setData(await loader());
    } catch {
      setError('Unable to load your information. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return { data, setData, loading, error, load };
}

export default function PortalPages({ page }) {
  if (page === 'how') {
    return <StaticPage title="How Amma Sewa works" items={['Register', 'Check in', 'Follow up', 'Respond']} />;
  }
  return <StaticPage title="About Amma Sewa" items={['Mothers enter pregnancy and check-in information.', 'FCHV volunteers monitor assigned mothers.', 'Health posts coordinate ANC visits, follow-ups, and SOS alerts.']} />;
}

function StaticPage({ title, items }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-14">
      <h1 className="text-4xl font-semibold text-slate-950">{title}</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {items.map((item, index) => (
          <div className={card} key={item}>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-600 text-sm font-semibold text-white">{index + 1}</span>
            <h2 className="mt-4 text-xl font-semibold text-slate-950">{item}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Simple coordination support for maternal healthcare. It does not replace professional medical advice.</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function MotherProfile() {
  const { data, setData, error } = useLoad(getMotherProfile, {});
  const [message, setMessage] = useState('');

  async function save(event) {
    event.preventDefault();
    const updated = await updateMotherProfile(data);
    setData(updated);
    setMessage('Profile updated successfully.');
  }

  return (
    <form className={`${card} mx-auto max-w-3xl space-y-4`} onSubmit={save}>
      <PageTitle title="Mother Profile" subtitle="Pregnancy and contact details used by your care team." />
      {error && <p className="text-sm font-bold text-red-600">{error}</p>}
      <Field label="Date of birth" name="date_of_birth" type="date" value={data.date_of_birth || ''} onChange={setData} data={data} />
      <Field label="Blood group" name="blood_group" value={data.blood_group || ''} onChange={setData} data={data} />
      <Field label="Emergency contact" name="emergency_contact" value={data.emergency_contact || ''} onChange={setData} data={data} />
      <button className={`${btn} bg-slate-950 text-white`}>Save Profile</button>
      {message && <p className="text-sm font-bold text-sage-700">{message}</p>}
    </form>
  );
}

export function PregnancyTracker() {
  const { data, setData } = useLoad(getPregnancy, {});
  const [message, setMessage] = useState('');
  const week = data.current_week || 0;

  async function save(event) {
    event.preventDefault();
    setData(await updatePregnancy(data));
    setMessage('Pregnancy information updated.');
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_.9fr]">
      <div className={card}>
        <PageTitle title={`Week ${week || '-'} of 40`} subtitle="Pregnancy progress is calculated from the pregnancy start date." />
        <div className="mt-6 h-4 rounded-full bg-rose-100">
          <span className="block h-full rounded-full bg-rose-600" style={{ width: `${Math.min(100, (week / 40) * 100)}%` }} />
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Info label="Estimated Due Date" value={data.expected_delivery_date || 'Not set'} />
          <Info label="Weeks Remaining" value={data.weeks_remaining ?? '-'} />
          <Info label="Upcoming ANC" value={data.upcoming_anc?.appointment_date || 'Not scheduled'} />
        </div>
        <p className="mt-5 text-sm text-slate-500">This information is for care coordination and education. It is not a medical diagnosis.</p>
      </div>
      <form className={card} onSubmit={save}>
        <PageTitle title="Update Pregnancy" subtitle="Keep dates accurate for ANC reminders." />
        <Field label="Pregnancy start date" name="pregnancy_start_date" type="date" value={data.pregnancy_start_date || ''} onChange={setData} data={data} />
        <Field label="Expected delivery date" name="expected_delivery_date" type="date" value={data.expected_delivery_date || ''} onChange={setData} data={data} />
        <button className={`${btn} mt-4 bg-slate-950 text-white`}>Save Pregnancy</button>
        {message && <p className="mt-3 text-sm font-bold text-sage-700">{message}</p>}
      </form>
    </section>
  );
}

export function DailyCheckIn() {
  const [form, setForm] = useState({ mood: 'Good', temperature: '', notes: '' });
  const [result, setResult] = useState(null);

  async function submit(event) {
    event.preventDefault();
    setResult(await submitCheckIn(form));
  }

  return (
    <section className="mx-auto max-w-3xl">
      <form className={`${card} space-y-4`} onSubmit={submit}>
        <PageTitle title="Daily Health Check-In" subtitle="Automated risk flags are for monitoring only, not medical diagnosis." />
        <Field label="How are you feeling today?" name="mood" value={form.mood} onChange={setForm} data={form} />
        <Field label="Temperature" name="temperature" type="number" value={form.temperature} onChange={setForm} data={form} />
        {[
          ['has_headache', 'Do you have a headache?'],
          ['has_bleeding', 'Do you have bleeding?'],
          ['has_abdominal_pain', 'Do you have abdominal pain?'],
          ['has_swelling', 'Do you have swelling?'],
          ['has_dizziness', 'Do you have dizziness?'],
          ['has_vomiting', 'Do you have vomiting?'],
        ].map(([name, label]) => (
          <label className="flex items-center gap-3 rounded-md border border-slate-100 p-3 text-sm font-medium text-slate-700" key={name}>
            <input checked={Boolean(form[name])} onChange={(event) => setForm({ ...form, [name]: event.target.checked })} type="checkbox" />
            {label}
          </label>
        ))}
        <textarea className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" placeholder="Additional notes" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
        <button className={`${btn} w-full bg-rose-600 text-white`}>Submit Check-in</button>
      </form>
      {result && (
        <div className={`${card} mt-5`}>
          <p className="font-semibold text-slate-950">Check-in submitted successfully.</p>
          <p className="mt-2">Status: <Badge value={result.risk_level} /></p>
          <p className="mt-3 text-sm text-slate-500">{result.safety_note}</p>
        </div>
      )}
    </section>
  );
}

export function ANCAppointments() {
  const { data } = useLoad(getANCVisits, []);
  const upcoming = data.filter((visit) => visit.status === 'Scheduled');
  const history = data.filter((visit) => visit.status !== 'Scheduled');
  return (
    <section className="space-y-6">
      <PageTitle title="ANC Appointments" subtitle="Upcoming visits and appointment history." />
      <AppointmentList title="Upcoming ANC Visit" visits={upcoming} />
      <AppointmentList title="Appointment History" visits={history} />
    </section>
  );
}

export function FollowUps() {
  const { user } = useAuth();
  const { data, load } = useLoad(getFollowUps, []);
  const [form, setForm] = useState({ mother: '', date: new Date().toISOString().slice(0, 10), follow_up_type: 'Home visit', notes: '', status: 'Pending' });
  const canCreate = user?.role === 'FCHV';

  async function submit(event) {
    event.preventDefault();
    await createFollowUp(form);
    setForm({ ...form, notes: '' });
    load();
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
      {canCreate && (
        <form className={card} onSubmit={submit}>
          <PageTitle title="Add Follow-up" subtitle="Record FCHV contact or home visit." />
          <Field label="Mother user ID" name="mother" value={form.mother} onChange={setForm} data={form} />
          <Field label="Date" name="date" type="date" value={form.date} onChange={setForm} data={form} />
          <Field label="Follow-up type" name="follow_up_type" value={form.follow_up_type} onChange={setForm} data={form} />
          <textarea className="mt-3 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" placeholder="Notes" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
          <button className={`${btn} mt-4 bg-slate-950 text-white`}>Save Follow-up</button>
        </form>
      )}
      <div className={card}>
        <PageTitle title="Follow-up Records" subtitle="Pending and completed coordination tasks." />
        <div className="mt-4 space-y-3">
          {data.map((item) => <Row key={item.id} title={item.mother_name} meta={`${item.date} - ${item.follow_up_type}`} badge={item.status} />)}
          {!data.length && <p className="text-sm text-slate-500">No follow-ups yet.</p>}
        </div>
      </div>
    </section>
  );
}

export function EmergencySOS() {
  const { data, load } = useLoad(getSOSAlerts, []);
  const [sent, setSent] = useState(null);

  async function submit() {
    if (!window.confirm('Are you sure you want to send an emergency alert?')) return;
    setSent(await sendSOS({ message: 'Emergency alert requested from Amma Sewa.' }));
    load();
  }

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-lg bg-slate-950 p-8 text-center text-white">
        <PageTitle title="Emergency Assistance" subtitle="Use SOS to notify your assigned FCHV and Health Post. This does not automatically dispatch an ambulance." light />
        <button className="sos-button mt-6 h-32 w-32 rounded-full bg-rose-600 text-2xl font-semibold" onClick={submit}>SEND SOS</button>
      </div>
      {sent && <div className={card}><h2 className="font-semibold">SOS alert sent</h2><p className="mt-2 text-sm text-slate-500">Your assigned FCHV and Health Post have been notified.</p><Badge value={sent.status} /></div>}
      <div className={card}>
        <PageTitle title="Alert Status" subtitle="Recent SOS alerts." />
        {data.map((alert) => <Row key={alert.id} title={alert.message} meta={`${alert.created_at} - ${alert.fchv_name || 'FCHV unassigned'} - ${alert.health_post_name || 'Health post unassigned'}`} badge={alert.status} />)}
      </div>
    </section>
  );
}

export function Notifications() {
  const { data, load } = useLoad(getNotifications, []);
  async function read(id) {
    await markNotificationRead(id);
    load();
  }
  return (
    <section className={card}>
      <PageTitle title="Notifications" subtitle="ANC reminders, follow-ups, SOS updates, and system messages." />
      <div className="mt-4 space-y-3">
        {data.map((item) => (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-100 p-4" key={item.id}>
            <div><strong>{item.title}</strong><p className="text-sm text-slate-500">{item.message}</p></div>
            <button className={`${btn} ${item.is_read ? 'bg-slate-100 text-slate-500' : 'bg-rose-600 text-white'}`} onClick={() => read(item.id)}>{item.is_read ? 'Read' : 'Mark read'}</button>
          </div>
        ))}
        {!data.length && <p className="text-sm text-slate-500">No notifications yet.</p>}
      </div>
    </section>
  );
}

export function HealthResources() {
  const { id } = useParams();
  const fallback = [
    ['Pregnancy Nutrition', 'Food variety, hydration, iron-rich foods, and regular ANC guidance.'],
    ['ANC Information', 'Why antenatal visits matter and what to prepare.'],
    ['Warning Signs', 'Bleeding, severe pain, dizziness, and other signs needing attention.'],
    ['Birth Preparation', 'Plan transport, documents, contacts, and health post details.'],
    ['Newborn Care', 'Warmth, feeding support, and early check-ups.'],
    ['Postnatal Care', 'Mother and baby follow-up after delivery.'],
  ].map(([title, description], id) => ({ id, title, description, category: title, content: description }));
  const { data } = useLoad(id ? () => getHealthResource(id) : getHealthResources, id ? null : fallback);
  if (id) {
    const resource = data;
    return (
      <section className="mx-auto max-w-3xl px-6 py-12">
        <Link className="text-sm font-semibold text-rose-700" to="/resources">Back to resources</Link>
        {resource ? (
          <article className={`${card} mt-5`}>
            <span className="text-xs font-bold uppercase text-rose-500">{resource.category}</span>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">{resource.title}</h1>
            <p className="mt-4 text-base leading-7 text-slate-600">{resource.content || resource.description}</p>
          </article>
        ) : (
          <div className={`${card} mt-5 text-sm text-slate-500`}>Loading resource...</div>
        )}
      </section>
    );
  }
  const resources = data.length ? data : fallback;
  return (
    <section className="mx-auto max-w-7xl px-6 py-12">
      <PageTitle title="Health Resources" subtitle="Educational information. These resources do not replace professional medical advice." />
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {resources.map((item) => (
          <article className={card} key={item.id}>
            <h2 className="text-lg font-semibold text-slate-950">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">{item.description}</p>
            <Link className="mt-4 inline-block text-sm font-semibold text-rose-700" to={`/resources/${item.id}`}>Read more</Link>
          </article>
        ))}
      </div>
    </section>
  );
}

export function SosManagement() {
  const { data, load } = useLoad(getActiveSOS, []);
  async function patch(id, action) {
    if (action === 'acknowledge') await acknowledgeSOS(id);
    if (action === 'resolve') await resolveSOS(id);
    load();
  }
  return (
    <section className={card}>
      <PageTitle title="Active SOS Alerts" subtitle="Acknowledge or resolve emergency coordination alerts." />
      <div className="mt-4 space-y-3">
        {data.map((alert) => (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-100 bg-red-50 p-4" key={alert.id}>
            <div><strong>{alert.mother_name}</strong><p className="text-sm text-slate-600">{alert.message}</p></div>
            <Badge value={alert.status} />
            <div className="flex gap-2">
              <button className={`${btn} bg-amber-500 text-white`} onClick={() => patch(alert.id, 'acknowledge')}>Acknowledge</button>
              <button className={`${btn} bg-slate-950 text-white`} onClick={() => patch(alert.id, 'resolve')}>Resolve</button>
            </div>
          </div>
        ))}
        {!data.length && <p className="text-sm text-slate-500">No active SOS alerts.</p>}
      </div>
    </section>
  );
}

function AppointmentList({ title, visits }) {
  return (
    <div className={card}>
      <h2 className="font-semibold text-slate-950">{title}</h2>
      <div className="mt-4 space-y-3">
        {visits.map((visit) => <Row key={visit.id} title={visit.health_post_name} meta={`${visit.appointment_date} - Visit ${visit.visit_number}`} badge={visit.status} />)}
        {!visits.length && <p className="text-sm text-slate-500">No appointments found.</p>}
      </div>
    </div>
  );
}

function PageTitle({ title, subtitle, light = false }) {
  return (
    <div>
      <h1 className={`text-2xl font-semibold ${light ? 'text-white' : 'text-slate-950'}`}>{title}</h1>
      <p className={`mt-2 text-sm leading-6 ${light ? 'text-slate-300' : 'text-slate-500'}`}>{subtitle}</p>
    </div>
  );
}

function Field({ label, name, value, type = 'text', data, onChange }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input className="mt-2 w-full rounded-md border border-slate-300 px-4 py-3 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100" name={name} type={type} value={value} onChange={(event) => onChange({ ...data, [name]: event.target.value })} />
    </label>
  );
}

function Info({ label, value }) {
  return <div className="rounded-md bg-slate-50 p-4"><span className="text-xs font-semibold uppercase text-slate-500">{label}</span><strong className="mt-1 block text-slate-950">{value}</strong></div>;
}

function Row({ title, meta, badge }) {
  return <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-100 p-4"><div><strong>{title}</strong><p className="text-sm text-slate-500">{meta}</p></div><Badge value={badge} /></div>;
}
