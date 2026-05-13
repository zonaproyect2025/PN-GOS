'use client';

import { useState, useEffect } from 'react';
import { getMemberDetails, updateMemberProfile, getMemberLogs, addMemberLog } from '@/app/crm/leads/actions';

export default function MemberProfile({ memberId }: { memberId: string }) {
  const [member, setMember] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [mode, setMode] = useState<'view' | 'edit'>('view');

  useEffect(() => {
    loadData();
  }, [memberId]);

  const loadData = async () => {
    const data = await getMemberDetails(memberId);
    setMember(data);
    const history = await getMemberLogs(memberId);
    setLogs(history);
  };

  const handleSave = async (formData: FormData) => {
    const res = await updateMemberProfile(formData);
    if (res.success) {
      alert("Datos actualizados");
      setMode('view');
      loadData();
    } else {
      alert(res.error);
    }
  };

  const handleAddLog = async (formData: FormData) => {
    const res = await addMemberLog(formData);
    if(res.success) {
        loadData();
        const form = document.getElementById('log-form') as HTMLFormElement;
        if(form) form.reset();
    }
  };

  if (!member) return <div className="p-4 text-gray-500">Cargando miembro...</div>;

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex justify-between items-center border-b pb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">{member.first_name} {member.last_name}</h2>
          <p className="text-sm text-gray-500">DNI: {member.dni} | Código: {member.member_code}</p>
        </div>
        <button 
          onClick={() => setMode(mode === 'view' ? 'edit' : 'view')}
          className={`px-4 py-1 rounded text-sm font-medium ${mode === 'view' ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-800'}`}
        >
          {mode === 'view' ? 'Editar Perfil' : 'Cancelar Edición'}
        </button>
      </div>

      {/* Formulario de Datos */}
      <form action={handleSave} className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-lg">
        <input type="hidden" name="id" value={member.id} />
        
        {/* Columna 1: Datos Básicos */}
        <div className="space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">Personales</h3>
            <div>
                <label className="text-xs text-gray-500">Teléfono 1</label>
                <input name="phone_1" defaultValue={member.phone_1} readOnly={mode === 'view'} className="input-style" />
            </div>
            <div>
                <label className="text-xs text-gray-500">Teléfono 2</label>
                <input name="phone_2" defaultValue={member.phone_2} readOnly={mode === 'view'} className="input-style" />
            </div>
            <div>
                <label className="text-xs text-gray-500">Email</label>
                <input name="email" defaultValue={member.email} readOnly={mode === 'view'} className="input-style" />
            </div>
            <div>
                <label className="text-xs text-gray-500">Fec. Nacimiento</label>
                <input name="date_of_birth" type="date" defaultValue={member.date_of_birth} readOnly={mode === 'view'} className="input-style" />
            </div>
        </div>

        {/* Columna 2: Ubigeo */}
        <div className="space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">Ubicación</h3>
            <div>
                <label className="text-xs text-gray-500">Dirección</label>
                <input name="address" defaultValue={member.address} readOnly={mode === 'view'} className="input-style" />
            </div>
            <div>
                <label className="text-xs text-gray-500">Distrito</label>
                <input name="district" defaultValue={member.district} readOnly={mode === 'view'} className="input-style" />
            </div>
             {/* Agregar Provincia/Dep si están en la tabla o usar metadata */}
        </div>

        {/* Columna 3: Emergencia */}
        <div className="space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">Emergencia</h3>
            <div>
                <label className="text-xs text-gray-500">Contacto</label>
                <input name="emergency_contact_name" defaultValue={member.emergency_contact_name} readOnly={mode === 'view'} className="input-style" />
            </div>
            <div>
                <label className="text-xs text-gray-500">Teléfono Emergencia</label>
                <input name="emergency_contact_phone" defaultValue={member.emergency_contact_phone} readOnly={mode === 'view'} className="input-style" />
            </div>
        </div>

        {mode === 'edit' && (
            <div className="md:col-span-3 text-right">
                <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded shadow hover:bg-green-700">
                    Guardar Cambios
                </button>
            </div>
        )}
      </form>
      
      {/* Estilos rápidos para inputs (puedes moverlo a Tailwind global) */}
      <style jsx>{`
        .input-style { width: 100%; border: 1px solid #e5e7eb; padding: 0.5rem; border-radius: 0.375rem; background: white; }
        .input-style:read-only { background-color: #f9fafb; color: #6b7280; }
      `}</style>

      {/* Sección de Logs */}
      <div className="bg-white border rounded-lg p-4">
        <h3 className="font-bold mb-3 text-gray-700">Historial del Miembro</h3>
        
        <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
            {logs.map(log => (
                <div key={log.id} className="border-l-2 border-green-400 pl-3 py-1 bg-gray-50 rounded-r text-sm">
                    <p>{log.content}</p>
                    <span className="text-xs text-gray-400">{new Date(log.created_at).toLocaleString()} - {log.log_type}</span>
                </div>
            ))}
        </div>

        <form id="log-form" action={handleAddLog} className="flex gap-2">
            <input type="hidden" name="member_id" value={member.id} />
            <input name="content" placeholder="Agregar nota sobre el miembro..." className="flex-1 border p-2 rounded text-sm" required />
            <button className="bg-gray-800 text-white px-4 rounded text-sm">Guardar</button>
        </form>
      </div>
    </div>
  );
}