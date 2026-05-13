'use client';

import { useState, useRef, useEffect } from 'react';
import { previewCheckin, confirmCheckin } from './actions';

export default function CheckinForm() {
  const [view, setView] = useState<'scan' | 'preview' | 'success'>('scan');
  const [data, setData] = useState<any>(null);
  const [inputVal, setInputVal] = useState('');
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus en el botón confirmar cuando estamos en preview
  useEffect(() => {
    if (view === 'preview' && confirmButtonRef.current) {
      confirmButtonRef.current.focus();
    }
    if (view === 'scan' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [view]);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal) return;
    
    const res = await previewCheckin(inputVal);
    setData(res);
    setView('preview');
  };

  const handleConfirm = async (formData: FormData) => {
    await confirmCheckin(formData);
    setView('success');
    // Resetear después de 2 segundos
    setTimeout(() => {
      setView('scan');
      setData(null);
      setInputVal('');
    }, 2000);
  };

  const handleCancel = () => {
    setView('scan');
    setData(null);
    setInputVal('');
  };

  // Colores
  const colors = {
    green: 'bg-green-500 border-green-600 text-white',
    orange: 'bg-orange-500 border-orange-600 text-white',
    yellow: 'bg-yellow-400 border-yellow-500 text-gray-800',
    red: 'bg-red-600 border-red-700 text-white',
    not_found: 'bg-gray-100 border-gray-300 text-gray-800'
  };
  const currentColor = colors[data?.status || 'not_found'] || colors.not_found;

  return (
    <div className="w-full max-w-md mx-auto space-y-4">
        
      {/* VISTA 1: ESCANEAR / INPUT */}
      {view === 'scan' && (
        <form onSubmit={handleScan} className="space-y-4">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-gray-700">Control de Acceso</h2>
            <p className="text-sm text-gray-500">Escanea QR o ingresa código manual</p>
          </div>
          
          <div className="relative">
            <input 
              ref={inputRef}
              type="text" 
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="DNI o Código Tarjeta..."
              className="w-full border-2 border-gray-300 p-4 rounded-lg text-xl text-center font-mono tracking-widest focus:ring-2 focus:ring-blue-500 outline-none"
              autoFocus
            />
          </div>
          
          <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold text-lg hover:bg-blue-700">
            Buscar (Enter)
          </button>
        </form>
      )}

      {/* VISTA 2: PREVISUALIZACIÓN Y CONFIRMACIÓN */}
      {view === 'preview' && data && (
        <div className="space-y-4">
          {/* Cabecera de Estado */}
          <div className={`${currentColor} rounded-t-xl p-6 text-center relative overflow-hidden`}>
            {data.member?.isBirthday && (
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-pink-400/30 to-transparent pointer-events-none"></div>
            )}
            
            <div className="relative z-10">
              <div className="w-24 h-24 mx-auto rounded-full bg-white/20 border-4 border-white/50 overflow-hidden mb-3 shadow-lg">
                {data.member?.photo_url ? (
                  <img src={data.member.photo_url} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-white/80">
                    {data.member?.first_name?.[0]}{data.member?.last_name?.[0]}
                  </div>
                )}
              </div>
              <h3 className="text-2xl font-bold">{data.member?.first_name} {data.member?.last_name}</h3>
              <p className="text-sm opacity-80">{data.member?.dni}</p>
            </div>
          </div>

          {/* Detalles y Alertas */}
          <div className="bg-white border rounded-b-xl shadow-sm p-4 space-y-3">
            
            {/* Mensajes Especiales */}
            {data.contract?.is_first_time && (
              <div className="bg-blue-50 border border-blue-200 text-blue-700 p-3 rounded text-center text-sm font-medium">
                🌟 ¡PRIMERA VEZ! Dar la bienvenida al nuevo miembro.
              </div>
            )}

            {data.member?.isBirthday && (
              <div className="bg-pink-50 border border-pink-200 text-pink-700 p-3 rounded text-center text-sm font-medium animate-pulse">
                🎂 ¡FELIZ CUMPLEAÑOS! Saludar y felicitar.
              </div>
            )}

            {data.status === 'orange' && (
              <div className="bg-orange-50 border text-orange-700 p-3 rounded text-center text-xs">
                ⚠️ Plan vence en {data.remainingDays} días. Ofrecer renovación.
              </div>
            )}

            {data.status === 'yellow' && (
              <div className="bg-yellow-50 border text-yellow-700 p-3 rounded text-center text-xs">
                ⚠️ ¡URGENTE! Plan vence en {data.remainingDays} días. Derivar a ventas.
              </div>
            )}

            {data.status === 'red' && (
              <div className="bg-red-50 border text-red-700 p-3 rounded text-center text-xs">
                🚫 BLOQUEADO. {data.reason}
              </div>
            )}

            {/* Info Contrato */}
            <div className="text-xs text-gray-500 border-t pt-2 mt-2">
              <div className="flex justify-between">
                <span>Plan:</span>
                <span className="font-semibold">{data.contract?.plan_name}</span>
              </div>
              <div className="flex justify-between">
                <span>Vence:</span>
                <span className="font-semibold">{data.contract?.end_date}</span>
              </div>
              {data.sessionInfo && (
                <div className="flex justify-between">
                  <span>Sesiones:</span>
                  <span className="font-semibold">{data.sessionInfo.current}</span>
                </div>
              )}
            </div>

            {/* Botones de Acción */}
            {data.status !== 'red' ? (
              <form action={handleConfirm}>
                <input type="hidden" name="member_id" value={data.member?.id} />
                <input type="hidden" name="contract_id" value={data.contract?.id} />
                <input type="hidden" name="is_birthday" value={data.member?.isBirthday ? 'true' : 'false'} />
                <input type="hidden" name="is_first_time" value={data.contract?.is_first_time ? 'true' : 'false'} />
                <input type="hidden" name="session_remaining" value={data.sessionInfo?.current || ''} />
                <input type="hidden" name="current_status" value={data.contract?.status} />
                <button 
                  ref={confirmButtonRef} // Focus automático aquí
                  type="submit" 
                  className="w-full bg-green-600 text-white py-4 rounded-lg font-bold text-xl hover:bg-green-700 shadow-lg ring-2 ring-green-400 ring-offset-2"
                >
                  CONFIRMAR INGRESO (ENTER)
                </button>
              </form>
            ) : (
              <button 
                onClick={handleCancel}
                className="w-full bg-gray-600 text-white py-4 rounded-lg font-bold text-xl hover:bg-gray-700"
              >
                CANCELAR
              </button>
            )}
            
            <button onClick={handleCancel} className="w-full text-gray-500 text-sm hover:underline mt-2">
              Cancelar y volver a escanear
            </button>
          </div>
        </div>
      )}

      {/* VISTA 3: ÉXITO */}
      {view === 'success' && (
        <div className="text-center p-10 bg-green-500 rounded-xl text-white shadow-lg animate-pulse">
          <div className="text-6xl mb-4">✓</div>
          <h3 className="text-2xl font-bold">INGRESO REGISTRADO</h3>
          <p className="text-sm opacity-80 mt-2">Listo para el siguiente...</p>
        </div>
      )}
    </div>
  );
}