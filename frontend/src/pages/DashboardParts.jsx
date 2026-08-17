import { useEffect, useState } from 'react';
import api from '../services/api';

export const card = 'rounded-lg border border-slate-200 bg-white p-5 shadow-sm';
export const btn = 'rounded-md px-4 py-2.5 text-sm font-semibold transition-colors';

export function Badge({ value }) {
  const text = value || 'No check-in';
  const color = text.includes('Critical') || text.includes('Urgent') || text.includes('SOS')
    ? 'bg-red-100 text-red-700'
    : text.includes('Normal')
      ? 'bg-sage-100 text-sage-700'
      : 'bg-amber-100 text-amber-700';
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}>{text}</span>;
}

export function Stat({ label, value }) {
  return (
    <div className={card}>
      <strong className="block text-2xl font-semibold text-slate-950">{value ?? 0}</strong>
      <span className="mt-1 block text-sm text-slate-500">{label}</span>
    </div>
  );
}

export function useApi(path, fallback) {
  const [data, setData] = useState(fallback);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const response = await api.get(path);
    setData(response.data);
    setLoading(false);
  }

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, [path]);

  return { data, loading, load };
}
