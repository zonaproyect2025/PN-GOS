'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  getMyAssignedLeads, 
  searchLeads, 
  validateDniForFC, 
  createLeadByFC, 
  updateLeadInfo, 
  generateGuestPass,
  addFollowUp,
  getLeadLogs,
  getAvailablePlans,
  closeSale
} from './actions';
import MemberProfile from '@/app/components/MemberProfile'; 

// Opciones para el dropdown de Source
const SOURCES = [
  { value: 'fc_capture', label: 'Captura FC' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'walk_in', label: 'Puerta Fría' },
  { value: 'referido', label: 'Referido' },
  { value: 'others', label: 'Otros' }
];

// Helper visual
const InfoTag = ({ label, value, icon }: { label: string; value?: string | null; icon?: string }) => (
  <div className="bg-gray-50 p-2 rounded border border-gray-100">
    <span className="text-[10px] text-gray-400 uppercase font-bold block">{label}</span>
    <span className="text-sm text-gray-800 font-medium flex items-center gap-1">
      {icon && <span>{icon}</span>}
      {value || <span className="text-gray-300 italic text-xs">No registrado</span>}
    </span>
  </div>
);

export default function LeadManager() {
  // --- Estados (Sin cambios) ---
  const [leads, setLeads] = useState<any[]>([]);
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [searchType, setSearchType] = useState<'dni' | 'name'>('dni');
  const [searchQuery, setSearchQuery] = useState('');
  const [mode, setMode] = useState<'view' | 'edit' | 'new'>('view');
  
  const [plans, setPlans] = useState<any[]>([]);
  const [showSaleModal, setShowSaleModal] = useState(false);
  const [viewingMemberId, setViewingMemberId] = useState<string | null>(null);

  const [newDni, setNewDni] = useState('');
  const [validationStatus, setValidationStatus] = useState<'idle' | 'checking' | 'found_member' | 'found_lead' | 'available'>('idle');
  const [message, setMessage] = useState('');

  const chatEndRef = useRef<HTMLDivElement>(null);

  // --- Efectos y Funciones de Datos (Sin cambios lógicos) ---
  useEffect(() => { loadLeads(); loadPlans(); }, []);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [logs]);

  const loadLeads = async () => { const data = await getMyAssignedLeads(); setLeads(data); };
  const loadPlans = async () => { const data = await getAvailablePlans(); setPlans(data); };
  const loadLogs = async (leadId: string) => { const data = await getLeadLogs(leadId); setLogs(data); };
  
  const handleSearch = async () => {
    if (!searchQuery) return loadLeads();
    const data = await searchLeads(searchQuery, searchType);
    setLeads(data);
  };

  const handleSelectLead = async (lead: any) => {
    setSelectedLead(lead);
    setMode('view');
    setMessage('');
    setLogs([]);
    if (lead && lead.id) {
        const history = await getLeadLogs(lead.id);
        setLogs(history);
    }
  };

  const handleCheckDni = async () => {
    if (!newDni) return;
    setValidationStatus('checking');
    const res = await validateDniForFC(newDni);
    if (res.status === 'is_member') {
      setValidationStatus('found_member');
      setMessage(`Ya es miembro: ${res.data.first_name}. No se puede crear.`);
    } else if (res.status === 'is_lead') {
      setValidationStatus('found_lead');
      setMessage('Ya existe. Cargando datos...');
      handleSelectLead(res.data);
      setMode('view');
      setValidationStatus('idle');
    } else {
      setValidationStatus('available');
      setMessage('DNI disponible. Complete los datos.');
      setSelectedLead({ dni: newDni, first_name: '', last_name: '', phone: '', email: '', notes: '', source: 'fc_capture' });
    }
  };

  const handleSave = async (formData: FormData) => {
    setMessage('');
    let res;
    if (mode === 'new') {
      res = await createLeadByFC(formData);
      if (res.success) { setMessage('Prospecto creado.'); loadLeads(); setMode('view'); } 
      else setMessage(res.error || 'Error');
    } else if (mode === 'edit') {
      res = await updateLeadInfo(formData);
      if (res.success) { setMessage('Actualizado.'); loadLeads(); handleSelectLead({ ...selectedLead, ...Object.fromEntries(formData) }); } 
      else setMessage(res.error || 'Error');
    }
  };

  const handleGeneratePass = async () => {
    if (!selectedLead) return;
    const res = await generateGuestPass(selectedLead.id);
    if (res.success) {
      alert(`PASE GENERADO: ${res.passCode}`);
      await loadLogs(selectedLead.id);
    } else { alert(res.error); }
  };

  const handleAddNote = async (formData: FormData) => {
    const currentLeadId = formData.get('lead_id') as string;
    const res = await addFollowUp(formData);
    if (res.success) {
        await loadLogs(currentLeadId);
        const form = document.getElementById('chat-form') as HTMLFormElement;
        if(form) form.reset();
    } else { alert(res.error); }
  };

  const handleSaleSubmit = async (formData: FormData) => {
    const res = await closeSale(formData);
    if (res.success && res.memberId) {
        alert("¡Venta realizada con éxito!");
        setShowSaleModal(false);
        setViewingMemberId(res.memberId);
        loadLeads();
    } else { alert(res.error || "Error al procesar la venta."); }
  };

  // --- RENDERIZADO DE MIEMBRO (Si aplica) ---
  if (viewingMemberId) {
    return (
      <div className="bg-white rounded-lg shadow p-4">
         <button onClick={() => setViewingMemberId(null)} className="mb-4 text-blue-600 hover:underline text-sm font-medium">
            ← Volver a Prospectos
         </button>
         <MemberProfile memberId={viewingMemberId} />
      </div>
    );
  }

  // --- RENDERIZADO PRINCIPAL ---
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-150px)]">
      
      {/* COLUMNA IZQUIERDA: LISTA */}
      <div className="lg:col-span-1 bg-white rounded-lg shadow flex flex-col overflow-hidden">
        <div className="p-4 border-b bg-gray-50 space-y-2">
            <div className="flex gap-2">
                <select value={searchType} onChange={(e) => setSearchType(e.target.value as any)} className="border p-2 rounded text-xs bg-white">
                    <option value="dni">DNI</option>
                    <option value="name">Nombre</option>
                </select>
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="flex-1 border p-2 rounded text-sm" />
                <button onClick={handleSearch} className="bg-gray-200 px-3 rounded">🔍</button>
            </div>
            <button onClick={() => { setSelectedLead(null); setMode('new'); setValidationStatus('idle'); setMessage(''); setLogs([]); }} className="w-full bg-green-600 text-white py-2 rounded text-sm font-semibold">
                + Nuevo Prospecto
            </button>
        </div>

        <div className="flex-1 overflow-y-auto">
            {leads.map((lead) => (
                <div key={lead.id} onClick={() => handleSelectLead(lead)} className={`p-3 border-b cursor-pointer hover:bg-blue-50 ${selectedLead?.id === lead.id ? 'bg-blue-100 border-l-4 border-blue-600' : ''}`}>
                    <div className="flex justify-between items-center">
                        <p className="font-semibold text-sm">{lead.first_name} {lead.last_name}</p>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${lead.status === 'new' ? 'bg-blue-100 text-blue-700' : lead.status === 'contacted' ? 'bg-yellow-100 text-yellow-700' : lead.status === 'lost' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                            {lead.status}
                        </span>
                    </div>
                    <p className="text-xs text-gray-500">{lead.dni} | <span className="text-gray-400">{lead.source}</span></p>
                </div>
            ))}
            {leads.length === 0 && <p className="p-4 text-center text-gray-400 text-sm">No hay leads asignados.</p>}
        </div>
      </div>

      {/* COLUMNA DERECHA: DETALLE + CHAT */}
      <div className="lg:col-span-2 bg-white rounded-lg shadow flex flex-col overflow-hidden">
        
        {!selectedLead && mode !== 'new' ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">
                Seleccione un prospecto o cree uno nuevo.
            </div>
        ) : (
            <>
                {/* ENCABEZADO */}
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg text-gray-800">
                            {mode === 'new' ? '📝 Nuevo Prospecto' : `${selectedLead?.first_name} ${selectedLead?.last_name}`}
                        </h3>
                        <p className="text-xs text-gray-500">{selectedLead?.dni} | Creado: {selectedLead?.created_at ? new Date(selectedLead.created_at).toLocaleDateString() : 'N/A'}</p>
                    </div>
                    <div className="flex gap-2">
                        {mode === 'view' && selectedLead?.status !== 'converted' && (
                            <>
                            <button onClick={() => setMode('edit')} className="text-sm bg-blue-500 text-white px-3 py-1 rounded">Editar</button>
                            <button onClick={handleGeneratePass} className="text-sm bg-purple-600 text-white px-3 py-1 rounded">Pase</button>
                            <button onClick={() => setShowSaleModal(true)} className="text-sm bg-green-600 text-white px-3 py-1 rounded font-bold">💰 Venta</button>
                            </>
                        )}
                        {mode === 'edit' && (
                            <button onClick={() => setMode('view')} className="text-sm bg-gray-400 text-white px-3 py-1 rounded">Cancelar</button>
                        )}
                    </div>
                </div>

                {/* CUERPO SCROLLABLE */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    
                    {/* LÓGICA NUEVO / VALIDACIÓN */}
                    {mode === 'new' && (
                        <div className="bg-yellow-50 p-3 rounded border flex gap-2">
                            <input value={newDni} onChange={(e) => setNewDni(e.target.value)} placeholder="DNI para validar" className="flex-1 border p-2 rounded" />
                            <button onClick={handleCheckDni} className="bg-orange-500 text-white px-4 rounded">Validar</button>
                        </div>
                    )}
                    {message && <div className="bg-blue-100 text-blue-800 p-2 rounded text-sm text-center">{message}</div>}

                    {/* --- SECCIÓN INFORMATIVA (MODO VISTA) --- */}
                    {mode === 'view' && selectedLead && (
                      <div className="grid grid-cols-2 gap-2 text-sm">
                         <InfoTag label="Teléfono" value={selectedLead.phone} icon="📱" />
                         <InfoTag label="Email" value={selectedLead.email} icon="📧" />
                         <InfoTag label="Origen" value={selectedLead.source} />
                         <InfoTag label="Estado" value={selectedLead.status} />
                         
                         {selectedLead.status === 'lost' && (
                           <div className="col-span-2 bg-red-50 p-2 rounded border border-red-100">
                             <span className="text-[10px] text-red-400 uppercase font-bold block">Motivo de Pérdida</span>
                             <p className="text-red-800 font-medium">{selectedLead.lost_reason || 'No especificado'}</p>
                           </div>
                         )}

                         {selectedLead.notes && (
                           <div className="col-span-2 bg-white p-2 rounded border mt-2">
                             <span className="text-[10px] text-gray-400 uppercase font-bold block">Notas Iniciales</span>
                             <p className="text-gray-700 mt-1">{selectedLead.notes}</p>
                           </div>
                         )}
                      </div>
                    )}

                    {/* --- FORMULARIO (MODO EDICIÓN / NUEVO) --- */}
                    {(mode === 'new' || mode === 'edit') && validationStatus !== 'found_member' && (
                        <form action={handleSave} className="space-y-3 bg-gray-50 p-4 rounded border">
                            <input type="hidden" name="id" value={selectedLead?.id || ''} />
                            
                            <div className="flex gap-3">
                                <div className="w-1/3">
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Tipo Doc.</label>
                                    <select name="document_type" defaultValue={selectedLead?.document_type || 'DNI'} className="w-full border p-2 rounded bg-white">
                                        <option value="DNI">DNI</option>
                                        <option value="CE">CE</option>
                                    </select>
                                </div>
                                <div className="flex-1">
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Nro. Documento</label>
                                    <input name="dni" defaultValue={selectedLead?.dni || ''} className="w-full border p-2 rounded bg-gray-100" required />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <input name="first_name" defaultValue={selectedLead?.first_name || ''} placeholder="Nombres" className="border p-2 rounded" required />
                                <input name="last_name" defaultValue={selectedLead?.last_name || ''} placeholder="Apellidos" className="border p-2 rounded" required />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3">
                                <input name="phone" defaultValue={selectedLead?.phone || ''} placeholder="Teléfono" className="border p-2 rounded" />
                                <input name="email" defaultValue={selectedLead?.email || ''} placeholder="Email" className="border p-2 rounded" />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Origen</label>
                                    <select name="source" defaultValue={selectedLead?.source || 'fc_capture'} className="w-full border p-2 rounded bg-white">
                                        {SOURCES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                                    </select>
                                </div>
                                {/* Solo mostrar campo de motivo si está perdido o estamos editando uno perdido */}
                                {mode === 'edit' && (
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">Motivo Pérdida (Si aplica)</label>
                                        <input name="lost_reason" defaultValue={selectedLead?.lost_reason || ''} placeholder="Ej: Muy caro" className="w-full border p-2 rounded" />
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Notas Generales</label>
                                <textarea name="notes" defaultValue={selectedLead?.notes || ''} placeholder="Comentario inicial..." className="w-full border p-2 rounded"></textarea>
                            </div>
                            
                            <button type="submit" className="w-full bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700">
                                {mode === 'new' ? 'Crear Prospecto' : 'Guardar Cambios'}
                            </button>
                        </form>
                    )}

                    {/* --- HISTORIAL (CHAT) --- */}
                    {mode === 'view' && selectedLead?.id && (
                        <div className="mt-4 border-t pt-4">
                            <h4 className="text-xs font-bold text-gray-500 uppercase mb-3">Historial de Seguimiento</h4>
                            <div className="space-y-2 min-h-[100px]">
                                {logs.length === 0 && <p className="text-gray-400 text-sm text-center py-4">Sin actividad.</p>}
                                
                                {logs.map((log: any) => (
                                    <div key={log.id} className={`p-3 rounded-lg max-w-[85%] ${log.task_type === 'comentario' ? 'bg-gray-100' : 'bg-blue-50 border border-blue-100'}`}>
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-[10px] font-bold uppercase text-gray-400">{log.task_type}</span>
                                            <span className="text-[10px] text-gray-400">{new Date(log.completed_at || log.due_date).toLocaleString()}</span>
                                        </div>
                                        <p className="text-sm text-gray-800">{log.notes}</p>
                                    </div>
                                ))}
                                <div ref={chatEndRef} />
                            </div>
                        </div>
                    )}
                </div>

                {/* FOOTER (INPUT DE CHAT) */}
                {mode === 'view' && selectedLead?.id && (
                    <div className="p-4 border-t bg-gray-50">
                        <form id="chat-form" action={handleAddNote} className="flex gap-2">
                            <input type="hidden" name="lead_id" value={selectedLead.id} />
                            <input name="note" placeholder="Agregar comentario de seguimiento..." className="flex-1 border p-3 rounded-full bg-white text-sm" required />
                            <button type="submit" className="bg-blue-600 text-white px-6 rounded-full font-semibold text-sm">Enviar</button>
                        </form>
                    </div>
                )}
            </>
        )}
      </div>

      {/* MODAL DE VENTA (Sin cambios relevantes, se mantiene igual) */}
      {showSaleModal && selectedLead && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
           {/* ... contenido del modal sin cambios ... */}
           <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">Registrar Venta - {selectedLead.first_name}</h3>
            <form action={handleSaleSubmit} className="space-y-4">
              <input type="hidden" name="lead_id" value={selectedLead.id} />
              <div>
                <label className="block text-sm font-medium text-gray-700">Plan a Contratar</label>
                <select name="plan_id" className="mt-1 block w-full border p-2 rounded" required>
                  <option value="">Seleccione...</option>
                  {plans.map(p => (<option key={p.id} value={p.id}>{p.name} - S/. {p.price}</option>))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Fecha Inicio</label>
                <input type="date" name="start_date" defaultValue={new Date().toISOString().split('T')[0]} className="mt-1 block w-full border p-2 rounded" />
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowSaleModal(false)} className="flex-1 py-2 border rounded hover:bg-gray-50">Cancelar</button>
                <button type="submit" className="flex-1 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-semibold">Confirmar</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}