import { Link } from 'react-router-dom';

const services = [
  ['Daily check-ins', 'Mothers can share symptoms, mood, and notes before small concerns are missed.'],
  ['FCHV follow-up', 'Volunteers see assigned mothers, risk flags, and planned visits in one place.'],
  ['ANC planning', 'Health posts can keep appointments and follow-up work visible for the team.'],
  ['SOS alerts', 'Emergency requests reach the connected FCHV and health post for quick coordination.'],
];

const roles = [
  ['Mother', 'Track pregnancy dates, submit a daily check-in, view ANC visits, and send SOS when needed.'],
  ['FCHV', 'Review assigned mothers, add follow-up notes, and respond to emergency alerts.'],
  ['Health post staff', 'Monitor urgent cases, ANC activity, SOS alerts, and follow-up records.'],
];

const resources = ['Pregnancy nutrition', 'Warning signs', 'ANC visits', 'Birth preparation', 'Newborn care', 'Postnatal care'];

export default function Landing() {
  return (
    <div className="bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid min-h-[calc(100vh-65px)] max-w-7xl items-center gap-10 px-6 py-10 lg:grid-cols-[1fr_.9fr]">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-rose-700">Built for mothers, FCHVs, and local health posts</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Maternal care records that a small team can actually use.
            </h1>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              Amma Sewa helps pregnant mothers share daily updates, while FCHV volunteers and health post staff keep follow-up, ANC visits, and SOS alerts organized.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link className="rounded-md bg-rose-600 px-5 py-3 text-center text-sm font-semibold text-white hover:bg-rose-700" to="/register">Create an account</Link>
              <Link className="rounded-md border border-slate-300 bg-white px-5 py-3 text-center text-sm font-semibold text-slate-800 hover:bg-slate-50" to="/login">Open portal</Link>
            </div>
            <p className="mt-5 text-sm text-slate-500">For coordination and education. It does not replace professional medical care.</p>
          </div>
          <CareSnapshot />
        </div>
      </section>

      <Section id="services" title="What the system handles">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {services.map(([title, text]) => <PlainCard key={title} title={title} text={text} />)}
        </div>
      </Section>

      <section className="border-y border-slate-200 bg-white" id="how-it-works">
        <div className="mx-auto max-w-7xl px-6 py-14">
          <h2 className="text-3xl font-semibold text-slate-950">How care moves through the app</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {['Register', 'Check in', 'Follow up', 'Respond'].map((title, index) => (
              <div className="rounded-lg border border-slate-200 bg-white p-5" key={title}>
                <span className="text-sm font-semibold text-rose-700">Step {index + 1}</span>
                <h3 className="mt-3 text-lg font-semibold text-slate-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {[
                    'A mother creates a profile and adds basic pregnancy information.',
                    'She records symptoms, temperature, mood, and notes for the day.',
                    'The assigned FCHV reviews risk flags and adds follow-up work.',
                    'Health post staff can see urgent cases and coordinate SOS response.',
                  ][index]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Section title="Three views, one shared record">
        <div className="grid gap-5 lg:grid-cols-3">
          {roles.map(([title, text]) => (
            <article className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm" key={title}>
              <h3 className="text-xl font-semibold text-slate-950">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
              <Link className="mt-5 inline-block text-sm font-semibold text-rose-700 hover:text-rose-800" to="/login">Go to {title} portal</Link>
            </article>
          ))}
        </div>
      </Section>

      <section className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-14 lg:grid-cols-[.85fr_1.15fr]">
          <div>
            <p className="text-sm font-semibold text-rose-300">SOS coordination</p>
            <h2 className="mt-3 text-3xl font-semibold">When something feels urgent, the alert is visible right away.</h2>
            <p className="mt-4 leading-7 text-slate-300">
              A mother can send an SOS from her dashboard. The alert appears for the assigned FCHV and health post staff, with status updates as the case is handled.
            </p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <Status label="Alert" value="Active SOS" urgent />
              <Status label="Mother" value="Maya Tamang" />
              <Status label="FCHV" value="Sita assigned" />
              <Status label="Health post" value="Trishuli Health Post" />
            </div>
          </div>
        </div>
      </section>

      <Section id="about" title="Designed around the real workflow">
        <div className="grid gap-8 lg:grid-cols-[1fr_.8fr]">
          <p className="text-lg leading-8 text-slate-600">
            The app keeps the workflow simple: mothers submit updates, FCHVs review the mothers assigned to them, and health post staff watch the cases that need attention. The goal is a clean record that helps people talk to each other sooner.
          </p>
          <div className="grid gap-3">
            {['Clear role-based dashboards', 'Daily check-in history', 'Follow-up records', 'Emergency alert status'].map((item) => (
              <span className="rounded-md border border-slate-200 bg-white p-4 text-sm font-medium text-slate-700" key={item}>{item}</span>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Health resources">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {resources.map((item) => (
            <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm" key={item}>
              <h3 className="font-semibold text-slate-950">{item}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">Short guidance mothers and families can revisit during care.</p>
              <Link className="mt-4 inline-block text-sm font-semibold text-rose-700" to="/resources">Read resource</Link>
            </article>
          ))}
        </div>
      </Section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-8 sm:flex-row">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Amma <span className="text-rose-600">Sewa</span></h2>
            <p className="mt-1 text-sm text-slate-500">A practical maternal care coordination app.</p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-slate-500">
            <a href="/">Home</a>
            <a href="/about">About</a>
            <a href="/resources">Resources</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function CareSnapshot() {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-xl">
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <p className="text-sm text-slate-500">Mother profile</p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-950">Week 28</h2>
        </div>
        <span className="rounded-full bg-sage-100 px-3 py-1 text-xs font-semibold text-sage-700">Normal</span>
      </div>
      <div className="mt-5 space-y-3">
        <SnapshotRow label="Next ANC visit" value="5 days" />
        <SnapshotRow label="Daily check-in" value="Completed today" />
        <SnapshotRow label="Assigned FCHV" value="Sita" />
        <SnapshotRow label="Emergency status" value="No active SOS" />
      </div>
      <div className="mt-5 rounded-lg bg-rose-50 p-4">
        <p className="text-sm font-semibold text-rose-800">Needs attention?</p>
        <p className="mt-1 text-sm leading-6 text-rose-700">Bleeding, severe pain, dizziness, or other danger signs should be reported to a health worker immediately.</p>
      </div>
    </div>
  );
}

function SnapshotRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-md bg-slate-50 px-4 py-3">
      <span className="text-sm text-slate-500">{label}</span>
      <strong className="text-sm font-semibold text-slate-900">{value}</strong>
    </div>
  );
}

function Section({ id, title, children }) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-14" id={id}>
      <h2 className="text-3xl font-semibold text-slate-950">{title}</h2>
      <div className="mt-7">{children}</div>
    </section>
  );
}

function PlainCard({ title, text }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="font-semibold text-slate-950">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
    </article>
  );
}

function Status({ label, value, urgent = false }) {
  return (
    <div className="rounded-md bg-white/10 p-4">
      <span className="text-sm text-slate-300">{label}</span>
      <strong className={`mt-1 block text-lg font-semibold ${urgent ? 'text-rose-200' : 'text-white'}`}>{value}</strong>
    </div>
  );
}
