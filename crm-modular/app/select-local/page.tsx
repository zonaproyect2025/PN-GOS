'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client'; // Usamos el cliente del navegador
import { setCurrentLocal } from '@/app/actions';
import { useRouter } from 'next/navigation';

export default function SelectLocalPage() {
  const [locals, setLocals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchLocals() {
      const supabase = createClient();
      const { data } = await supabase.schema('core').from('locations').select('id, name');
      if (data) setLocals(data);
      setLoading(false);
    }
    fetchLocals();
  }, []);

  const handleSelect = async (localId: number) => {
    await setCurrentLocal(localId);
    router.push('/'); // Redirigir al home
    router.refresh(); // Forzar actualización del layout
  };

  if (loading) return <p className="text-center mt-10">Cargando sedes...</p>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded shadow-md w-full max-w-md text-center">
        <h1 className="text-2xl font-bold mb-6">Selecciona tu Sede</h1>
        <div className="space-y-3">
          {locals.map((local) => (
            <button
              key={local.id}
              onClick={() => handleSelect(local.id)}
              className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 transition"
            >
              {local.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
