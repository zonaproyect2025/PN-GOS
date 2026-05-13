'use client';

import { useState, useEffect } from 'react';
import { ValidationResult } from '@/app/types';
import { validatePersonByDocument, registerNewLead, getAvailableFCs, reassignLead } from './actions';
import GuestPassCheck from './GuestPassCheck';

export default function CounterSearch() {
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [fcList, setFcList] = useState<{id: string, name: string}[]>([]); // Estado para lista de FCs

  // Cargar lista de FCs al montar el componente
  useEffect(() => {
    async function loadFCs() {
      const list = await getAvailableFCs();
      setFcList(list);
    }
    loadFCs();
  }, []);

  const handleSearch = async (formData: FormData) => {
    setLoading(true); setResult(null); setMessage(null);
    try {
      const res = await validatePersonByDocument(formData);
      setResult(res);
    } catch (e) { console.error(e); alert("Error"); } 
    finally { setLoading(false); }
  };

  const handleRegisterLead = async (formData: FormData) => {
    setLoading(true);
    try {
      const res = await registerNewLead(formData);
      if (res.success) {
        setMessage(res.message);
        setResult(null);
      } else { alert(res.error || "Error desconocido"); }
    } catch (e) { console.error(e); alert("Error inesperado"); } 
    finally { setLoading(false); }
  };
    const handleReassign = async (formData: FormData) => {
    setLoading(true);
    try {
      const res = await reassignLead(formData);
      if (res.success) {
        setMessage(res.message);
        setResult(null); // Limpiamos el resultado
      } else {
        alert(res.error || "No se pudo reasignar");
      }
    } catch (e) {
      console.error(e);
      alert("Error inesperado");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-center">Recepción / Triage</h2>
      
      {/* Buscador */}
      <form action={handleSearch} className="flex gap-2 mb-6">
        <input type="text" name="document" placeholder="Ingrese DNI" className="flex-1 border p-2 rounded" required />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded" disabled={loading}>
          {loading ? '...' : 'Validar'}
        </button>
      </form>

      {message && (<div className="bg-green-100 text-green-800 p-3 rounded mb-4 text-center">{message}</div>)}

      {result && (
        <div className="border-t pt-4 mt-4">
          
          {/* CASO NUEVO PROSPECTO */}
          {result.status === 'new_prospect' && (
            <div className="bg-gray-50 border p-4 rounded">
              <h3 className="font-bold text-lg mb-3">🆕 Registrar Nuevo Prospecto</h3>
              
              <form action={handleRegisterLead} className="space-y-3">
                
                {/* Doc Info */}
                <div className="flex gap-2">
                    <div className="w-1/3">
                        <label className="block text-xs font-medium text-gray-600">Tipo</label>
                        <select name="document_type" className="w-full border p-2 rounded mt-1 bg-white">
                            <option value="DNI">DNI</option>
                            <option value="CE">CE</option>
                        </select>
                    </div>
                    <div className="w-2/3">
                        <label className="block text-xs font-medium text-gray-600">Documento</label>
                        <input type="text" name="dni" value={result.data.document} readOnly className="w-full border p-2 rounded mt-1 bg-gray-100" />
                    </div>
                </div>

                {/* Nombres */}
                <div className="flex gap-2">
                    <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-600">Nombres *</label>
                        <input type="text" name="first_name" required className="w-full border p-2 rounded mt-1" />
                    </div>
                    <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-600">Apellidos *</label>
                        <input type="text" name="last_name" required className="w-full border p-2 rounded mt-1" />
                    </div>
                </div>

                {/* Contacto */}
                <div>
                    <label className="block text-xs font-medium text-gray-600">Teléfono</label>
                    <input type="text" name="phone" className="w-full border p-2 rounded mt-1" />
                </div>
                <div>
                    <label className="block text-xs font-medium text-gray-600">Email</label>
                    <input type="email" name="email" className="w-full border p-2 rounded mt-1" />
                </div>

                {/* Origen y FC (ACTUALIZADO) */}
                <div className="flex gap-2">
                    <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-600">Origen</label>
                        <select name="source" className="w-full border p-2 rounded mt-1 bg-white">
                            <option value="WI">Caminando (WI)</option>
                            <option value="TI">Teléfono (TI)</option>
                        </select>
                    </div>
                    <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-600">Asignar FC</label>
                        <select name="assigned_fc_id" className="w-full border p-2 rounded mt-1 bg-white">
                            <option value="">-- Sin Asignar --</option>
                            {fcList.map((fc) => (
                                <option key={fc.id} value={fc.id}>
                                    {fc.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Notas */}
                <div>
                    <label className="block text-xs font-medium text-gray-600">Notas</label>
                    <textarea name="notes" rows={2} className="w-full border p-2 rounded mt-1" placeholder="Interés principal..."></textarea>
                </div>

                <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded w-full" disabled={loading}>
                  Guardar Prospecto
                </button>
              </form>
            </div>
          )}

          {/* Casos Otros (Resumidos) */}
          {result.status === 'active_member' && (
             <div className="bg-green-50 border p-4 rounded text-green-800">
                <h3 className="font-bold text-lg">✅ Miembro Activo</h3>
                <p className="font-semibold">{result.data.full_name}</p>
                <p className="text-sm">{result.data.message}</p>
             </div>
          )}
          {result.status === 'inactive_member' && (
             <div className="bg-yellow-50 border p-4 rounded text-yellow-800">
                <h3 className="font-bold text-lg">⚠️ Ex-Miembro</h3>
                <p className="font-semibold">{result.data.full_name}</p>
                <p className="text-sm">{result.data.message}</p>
             </div>
          )}
          {/* CASO C: Lead Existente (ACTUALIZADO) */}
          {result.status === 'existing_lead' && (
            <div className="bg-blue-50 border border-blue-200 p-4 rounded text-blue-800">
              <h3 className="font-bold text-lg">ℹ️ Prospecto Existente</h3>
              <p className="font-semibold">{result.data.full_name}</p>
              <p className="text-sm mb-2">
                FC Actual: <span className="font-medium">{result.data.current_fc_name}</span>
              </p>
              
              <div className="border-t border-blue-200 pt-3 mt-3">
                <p className="text-xs font-medium mb-2">¿Desea atenderse en esta sede?</p>
                
                <form action={handleReassign} className="space-y-2">
                  {/* Enviamos el ID del lead oculto */}
                  <input type="hidden" name="lead_id" value={result.data.id} />
                  
                  <div>
                    <label className="block text-xs font-medium text-blue-700">Asignar a FC de esta sede:</label>
                    <select name="new_fc_id" className="w-full border p-2 rounded mt-1 bg-white text-gray-800 text-sm" required>
                        <option value="">-- Seleccionar FC --</option>
                        {fcList.map((fc) => (
                            <option key={fc.id} value={fc.id}>
                                {fc.name}
                            </option>
                        ))}
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <button 
                      type="submit"
                      className="flex-1 bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700"
                    >
                      Sí, Reasignar
                    </button>
                    <button 
                      type="button"
                      onClick={() => setResult(null)} // Simplemente cierra la tarjeta
                      className="flex-1 bg-gray-200 px-3 py-2 rounded text-sm hover:bg-gray-300"
                    >
                      No / Cancelar
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      )}
            {message && (<div className="bg-green-100 text-green-800 p-3 rounded mb-4 text-center">{message}</div>)}

      {result && (
        <div className="border-t pt-4 mt-4">
           {/* ... (casos new_prospect, active_member, etc.) ... */}
        </div>
      )}

      {/* SECCIÓN NUEVA: CHECK-IN DE INVITADOS */}
      <GuestPassCheck />
    </div>
  );
}