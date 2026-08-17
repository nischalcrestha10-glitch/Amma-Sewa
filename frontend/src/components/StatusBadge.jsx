export default function StatusBadge({ status }) {
  const text = status || 'No check-in yet';
  let className = 'badge normal';

  if (text.includes('Critical') || text === 'ACTIVE') className = 'badge critical';
  else if (text !== 'Normal' && text !== 'RESOLVED' && text !== 'No check-in yet') className = 'badge warning';

  return <span className={className}>{text}</span>;
}
