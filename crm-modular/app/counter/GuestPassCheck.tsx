'use client';

import { useState } from 'react';
import { previewGuestPass, confirmLeadCheckIn } from './actions';

export default function GuestPassCheck() {
  const [step, setStep] = useState<'search' | 'preview' | 'done'>('search');
  const [previewData, setPreviewData] = useState<any>(null);
  const [message, setMessage] = useState<{type: 'error' | 'success', text: string} | null>(null);

  // Fase 1: Consultar
  const handleSearch = async (formData: FormData) => {
    setMessage(null);
    const code = formData.get('pass_code') as string;
    const res = await previewGuestPass(code);

    if (res.error) {
      setMessage({ type: 'error', text: res.error });
      setStep('search');
      // Si ya fue usado, mostramos datos igual quizás
      if(res.pass) setPreviewData(res.pass);
    } else {
      setPreviewData(res);
      setStep('preview');
    }
  };

  // Fase 2: Confirmar
  const handleConfirm = async () => {
    if (!previewData?.pass || !previewData?.leadInfo) return;
    
    setMessage(null);
    const res = await confirmLeadCheckIn(previewData.pass.id, previewData.leadInfo.id);

    if (res.success) {
      setMessage({ type: 'success', text: '¡Ingreso registrado exitosamente!' });
      setStep('done');
      // Resetear después de 3 seg
      setTimeout(() => {
        setStep('search');
        setPreviewData(null);
        setMessage(null);
      }, 3000);
    } else {
      setMessage({ type: 'error', text: res.error || 'Error al confirmar' });
    }
  };

  const handleCancel = () => {
    setStep('search');
    setPreviewData(null);
    setMessage(null);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow border border-gray-200 mt-6">
      <h3 className="font-bold text-gray-800 mb-4 text-lg border-b pb-2">Check-in Invitados (Pases)</h3>
      
      {/* Estado Inicial: Buscador */}
      {step === 'search' && (
        <form action={handleSearch} className="space-y-3">
          <div className="flex gap-2">
            <input 
              name="pass_code" 
              placeholder="Ingrese Código Pase" 
              className="flex-1 border p-2 rounded uppercase font-mono tracking-wider focus:ring-2 focus:ring-purple-500 outline-none" 
              required 
            />
            <button className="bg-purple-600 text-white px-6 py-2 rounded font-semibold hover:bg-purple-700">
              Buscar
            </button>
          </div>
          {message && (
            <p className={`text-sm p-2 rounded ${message.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              {message.text}
            </p>
          )}
        </form>
      )}

      {/* Estado Preview: Datos y Confirmación */}
      {step === 'preview' && previewData && (
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 p-4 rounded">
            <h4 className="font-bold text-blue-800 mb-2">Datos del Invitado</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="font-semibold">Nombre:</span> {previewData.pass.guest_name}</div>
              <div><span className="font-semibold">DNI:</span> {previewData.pass.guest_dni}</div>
              <div><span className="font-semibold">Pase:</span> {previewData.pass.pass_code}</div>
              <div><span className="font-semibold">Estado:</span> 
                 <span className="bg-green-200 text-green-800 px-2 py-0.5 rounded text-xs ml-1">Válido</span>
              </div>
            </div>
            
            {previewData.leadInfo && (
              <div className="mt-3 pt-3 border-t border-blue-200">
                <p className="text-xs text-blue-600"><strong>Teléfono:</strong> {previewData.leadInfo.phone || 'N/A'}</p>
                <p className="text-xs text-blue-600"><strong>Notas FC:</strong> {previewData.leadInfo.notes || 'Sin notas'}</p>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button 
              onClick={handleConfirm}
              className="flex-1 bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700"
            >
              ✅ Confirmar Ingreso
            </button>
            <button 
              onClick={handleCancel}
              className="flex-1 bg-gray-300 text-gray-700 py-2 rounded font-bold hover:bg-gray-400"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Estado Final: Éxito */}
      {step === 'done' && (
        <div className="text-center p-6 bg-green-100 rounded border border-green-200">
          <h4 className="text-xl font-bold text-green-700 mb-2">Acceso Autorizado</h4>
          <p className="text-green-600">{previewData?.pass?.guest_name} ingresó correctamente.</p>
          <p className="text-sm text-gray-500 mt-2">Notificación enviada al FC.</p>
        </div>
      )}
    </div>
  );
}