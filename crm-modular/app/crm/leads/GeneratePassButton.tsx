'use client';

import { useState } from 'react';
import { generateGuestPass } from './actions';

export default function GeneratePassButton({ leadId }: { leadId: string }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleClick = async () => {
    setLoading(true);
    setMessage(null);
    const res = await generateGuestPass(leadId);
    setLoading(false);

    if (res.success) {
      setMessage(`Pase generado: ${res.passCode}`);
      // Aquí podrías abrir un modal o alert
      alert(`PASE GENERADO:\nCódigo: ${res.passCode}\nInvitado: ${res.guestName}`);
    } else {
      alert(res.error || "Error");
    }
  };

  return (
    <div>
      <button 
        onClick={handleClick}
        disabled={loading}
        className="text-xs bg-purple-600 text-white px-2 py-1 rounded hover:bg-purple-700 disabled:opacity-50"
      >
        {loading ? '...' : 'Generar Pase'}
      </button>
      {message && <span className="ml-2 text-green-600 text-xs">{message}</span>}
    </div>
  );
}