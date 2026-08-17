import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roles = [
  ['Mother', 'Mother'],
  ['FCHV', 'FCHV'],
  ['Health Post Staff', 'Health Post'],
];

const inputClass = 'mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-3 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100';

const extraFields = {
  Mother: [
    { label: 'Phone', name: 'phone', type: 'text' },
    { label: 'Address', name: 'address', type: 'text' },
  ],
  FCHV: [
    { label: 'Phone', name: 'phone', type: 'text' },
    { label: 'Assigned area', name: 'assigned_area', type: 'text' },
  ],
  'Health Post Staff': [
    { label: 'Phone', name: 'phone', type: 'text' },
    { label: 'Health post address', name: 'address', type: 'text' },
  ],
};

export default function Login({ startMode = 'login' }) {
  const { login, register, logout, dashboardPath } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('Mother');
  const [mode, setMode] = useState(startMode);
  const [form, setForm] = useState({ full_name: '', email: '', password: '', confirm_password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function setField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = mode === 'login'
        ? await login(form.email, form.password, role)
        : await register({ ...form, role, confirm_password: form.confirm_password || form.password });
      if (user.role !== role) {
        logout();
        throw new Error(`This account is registered as ${user.role}.`);
      }
      navigate(dashboardPath(user.role));
    } catch (err) {
      console.error('Register/login error:', err);
      const serverData = err.response?.data;
      if (serverData) {
        if (typeof serverData === 'string') setError(serverData);
        else if (serverData.detail) setError(serverData.detail);
        else if (serverData.non_field_errors) setError(serverData.non_field_errors[0]);
        else setError(JSON.stringify(serverData));
      } else {
        setError(err.message || 'Please check your details.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="grid min-h-[calc(100vh-65px)] bg-white md:grid-cols-[.9fr_1.1fr]">
      <div className="hidden flex-col justify-between border-r border-slate-200 bg-slate-50 p-12 md:flex">
        <Link to="/" className="text-sm font-semibold text-rose-700">Back to home</Link>
        <div className="max-w-lg space-y-5">
          <h1 className="text-4xl font-semibold leading-tight text-slate-950">Sign in to the right care workspace.</h1>
          <p className="leading-7 text-slate-600">Choose your role first so the app opens the dashboard that matches your work.</p>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <Metric value="3" label="Role-based portals" />
          <Metric value="SOS" label="Emergency workflow" />
        </div>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-semibold text-slate-950">{mode === 'login' ? 'Sign in' : 'Create account'}</h2>
          <p className="mt-2 text-sm text-slate-500">
            {mode === 'login' ? 'Use the same role you registered with.' : 'Add the basic details your care team will use.'}
          </p>

          <div className={mode === 'register' ? 'mt-8 grid gap-3 sm:grid-cols-3' : 'mt-8 flex rounded-md bg-slate-100 p-1'}>
            {roles.map(([value, label]) => (
              <button
                className={mode === 'register'
                  ? `rounded-md border p-4 text-left text-sm font-semibold ${role === value ? 'border-rose-300 bg-rose-50 text-rose-700' : 'border-slate-200 bg-white text-slate-600'}`
                  : `flex-1 rounded py-2.5 text-sm font-semibold ${role === value ? 'bg-white text-rose-700 shadow-sm' : 'text-slate-500'}`
                }
                key={value}
                onClick={() => setRole(value)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>

          <form className="mt-8 space-y-4" onSubmit={submit}>
            {mode === 'register' && (
              <label className="block text-sm font-medium text-slate-700">
                Full name
                <input className={inputClass} name="full_name" onChange={setField} required value={form.full_name} />
              </label>
            )}
            {mode === 'register' && extraFields[role].map(({ label, name, type }) => (
              <label className="block text-sm font-medium text-slate-700" key={name}>
                {label}
                <input className={inputClass} name={name} type={type} onChange={setField} value={form[name] || ''} />
              </label>
            ))}
            <label className="block text-sm font-medium text-slate-700">
              Email
              <input className={inputClass} name="email" onChange={setField} required type="email" value={form.email} />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Password
              <input className={inputClass} minLength="6" name="password" onChange={setField} required type="password" value={form.password} />
            </label>
            {mode === 'register' && (
              <label className="block text-sm font-medium text-slate-700">
                Confirm password
                <input className={inputClass} minLength="6" name="confirm_password" onChange={setField} required type="password" value={form.confirm_password} />
              </label>
            )}
            {error && <p className="rounded-md bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}
            <button disabled={loading} className="w-full rounded-md bg-rose-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-60">
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create profile'}
            </button>
          </form>

          <button className="mt-5 w-full text-center text-sm font-semibold text-rose-700" onClick={() => setMode(mode === 'login' ? 'register' : 'login')} type="button">
            {mode === 'login' ? 'Need an account? Register' : 'Already registered? Sign in'}
          </button>
        </div>
      </div>
    </section>
  );
}

function Metric({ value, label }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <strong className="block text-2xl font-semibold text-rose-700">{value}</strong>
      <span className="text-slate-500">{label}</span>
    </div>
  );
}
