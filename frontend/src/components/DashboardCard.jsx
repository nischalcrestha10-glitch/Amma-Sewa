export default function DashboardCard({ title, value, tone = '' }) {
  return (
    <div className={`dashboard-card ${tone}`}>
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
}
