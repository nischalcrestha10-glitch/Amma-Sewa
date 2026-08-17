import { useState } from 'react';
import { sendSOS } from '../services/api';

export default function SOSButton({ onCreated }) {
  const [loading, setLoading] = useState(false);

  async function triggerSos() {
    const confirmed = window.confirm('Create an emergency SOS alert?');
    if (!confirmed) return;

    setLoading(true);
    try {
      const response = await sendSOS({ message: 'Emergency help requested by mother.' });
      onCreated?.(response);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button className="sos-button" onClick={triggerSos} disabled={loading}>
      {loading ? 'Sending...' : 'SOS'}
    </button>
  );
}
