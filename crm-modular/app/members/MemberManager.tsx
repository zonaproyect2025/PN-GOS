'use client';

import { useState, useEffect } from 'react';
import { 
  searchMembers, 
  getMemberContext, 
  updateMemberProfile, 
  addMemberLog, 
  getMemberContracts, 
  freezeMembership 
} from './actions';
import MemberSaleModal from './MemberSaleModal';

// Helper para mostrar campos con estilo
const InfoField = ({ label, value, icon }: { label: string; value?: string | null; icon?: string }) => (
  <div className="py-1">
    <span className="text-[10px] uppercase text-gray-400 font-bold block">{label}</span>
    <span className="text-sm text-gray-800 flex items-center gap-1">
      {icon && <span>{icon}</span>} 
      {value || <span className="text-gray-300 italic">No registrado</span>}
    </span>
  </div>
);

export default function MemberManager() {
  // --- Estados ---
  const [members, setMembers] = useState<any[]>([]);
  const [selectedMember, setSelectedMember] = useState<any | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [contracts, setContracts] = useState<any[]>([]);
  const [searchType, setSearchType] = useState<'dni' | 'name'>('dni');
  const [searchQuery, setSearchQuery] = useState('');
  const [mode, setMode] = useState<'view' | 'edit'>('view');
  const [activeTab, setActiveTab] = useState<'memberships' | 'services'>('memberships');
  
  const [showSaleModal, setShowSaleModal] = useState(false);
  const [saleType, setSaleType] = useState<'membership' | 'service'>('membership');
  const [showFreezeModal, setShowFreezeModal] = useState(false);
  const [selectedContractId, setSelectedContractId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // --- Funciones (Sin cambios lógicos, solo incluidas por contexto) ---
  useEffect(() => { loadInitialMembers(); }, []);
  
  const loadInitialMembers = async () => {
    const data = await searchMembers('', 'dni');
    setMembers(data);
  };

  const handleSearch = async () => {
    setLoading(true);
    const data = await searchMembers(searchQuery, searchType);
    setMembers(data);
    setLoading(false);
  };

  const handleSelectMember = async (m: any) => {
    setSelectedMember(m);
    setMode('view');
    setActiveTab('memberships');
    
    const data = await getMemberContext(m.id);
    if (data.member) setSelectedMember(data.member);
    setLogs(data.logs);
    
    const conData = await getMemberContracts(m.id);
    setContracts(conData);
  };

  const handleSave = async (formData: FormData) => {
    setLoading(true);
    const res = await updateMemberProfile(formData);
    setLoading(false);
    if (res.success) {
      alert("Datos actualizados");
      setMode('view');
      if(selectedMember) handleSelectMember(selectedMember);
    } else {
      alert(res.error);
    }
  };

  const handleAddNote = async (formData: FormData) => {
    const res = await addMemberLog(formData);
    if (res.success) {
      if(selectedMember) handleSelectMember(selectedMember);
      const form = document.getElementById('log-form') as HTMLFormElement;
      if(form) form.reset();
    } else {
      alert(res.error);
    }
  };

  const getStatusStyle = (status: string, isFrozen: boolean) => {
    if (isFrozen) return 'bg-blue-100 border-blue-400 text-blue-800';
    switch (status) {
      case 'pending_payment': return 'bg-cyan-100 border-cyan-400 text-cyan-800';
      case 'pending_activation': return 'bg-yellow-100 border-yellow-400 text-yellow-800';
      case 'active': return 'bg-green-100 border-green-400 text-green-800';
      case 'expired': return 'bg-red-100 border-red-400 text-red-800';
      default: return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const filteredContracts = contracts.filter(c => {
    const type = c.plan_snapshot?.service_type || c.service_type;
    const typeLower = type?.toLowerCase();
    const isMB = typeLower === 'srv-mb' || typeLower === 'mb' || typeLower === 'membership';
    return activeTab === 'memberships' ? isMB : !isMB;
  });

  const openSaleModal = (type: 'membership' | 'service') => {
    setSaleType(type);
    setShowSaleModal(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-150px)]">
      
      {/* COLUMNA IZQUIERDA: LISTA */}
      <div className="lg:col-span-1 bg-white rounded-lg shadow flex flex-col overflow-hidden">
        {/* ... (Código de búsqueda sin cambios) ... */}
        <div className="p-4 border-b bg-gray-50 space-y-2">
            <div className="flex gap-2">
                <select 
                    value={searchType} 
                    onChange={(e) => setSearchType(e.target.value as any)} 
                    className="border p-2 rounded text-xs bg-white"
                >
                    <option value="dni">DNI</option>
                    <option value="name">Nombre</option>
                </select>
                <input 
                    type="text" 
                    value={searchQuery} 
                    onChange={(e) => setSearchQuery(e.target.value)} 
                    className="flex-1 border p-2 rounded text-sm" 
                    placeholder="Buscar..."
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <button onClick={handleSearch} className="bg-gray-200 px-3 rounded font-bold">🔍</button>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto">
            {members.map((m) => (
                <div 
                    key={m.id} 
                    onClick={() => handleSelectMember(m)}
                    className={`p-3 border-b cursor-pointer hover:bg-blue-50 transition-colors ${selectedMember?.id === m.id ? 'bg-blue-100 border-l-4 border-blue-600' : ''}`}
                >
                    <div className="flex justify-between items-center">
                        <p className="font-semibold text-sm">{m.first_name} {m.last_name}</p>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded ${m.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                            {m.status}
                        </span>
                    </div>
                    <p className="text-xs text-gray-500">{m.dni}</p>
                </div>
            ))}
            {members.length === 0 && !loading && <p className="p-4 text-center text-gray-400 text-sm">No se encontraron miembros.</p>}
        </div>
      </div>

      {/* COLUMNA DERECHA: DETALLE */}
      <div className="lg:col-span-2 bg-white rounded-lg shadow flex flex-col overflow-hidden">
        
        {!selectedMember ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">
                Seleccione un miembro para ver detalles.
            </div>
        ) : (
            <>
                {/* ENCABEZADO */}
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-blue-200 flex items-center justify-center text-blue-800 font-bold text-xl border-2 border-white shadow overflow-hidden">
                            {selectedMember.photo_url ? (
                                <img src={selectedMember.photo_url} className="w-full h-full object-cover" alt="Foto" />
                            ) : (
                                <span>{selectedMember.first_name?.[0]}{selectedMember.last_name?.[0]}</span>
                            )}
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-gray-800">{selectedMember.first_name} {selectedMember.last_name}</h3>
                            <p className="text-xs text-gray-500">{selectedMember.document_type}: {selectedMember.dni} | <span className="font-mono text-blue-600">{selectedMember.member_code}</span></p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setMode(mode === 'view' ? 'edit' : 'view')} 
                            className={`text-sm px-3 py-1 rounded font-medium ${mode === 'edit' ? 'bg-red-500 text-white' : 'bg-blue-500 text-white'}`}
                        >
                            {mode === 'view' ? 'Editar' : 'Cancelar'}
                        </button>
                    </div>
                </div>

                {/* CUERPO */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">

                    {/* --- MODO VISTA: INFORMACIÓN COMPLETA --- */}
                    {mode === 'view' && (
                      <div className="bg-white border rounded-lg p-4 shadow-sm">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          
                          {/* Columna 1: Personal */}
                          <div className="space-y-2 border-r pr-4">
                            <h4 className="font-bold text-gray-700 border-b pb-1 mb-2 text-xs uppercase">Datos Personales</h4>
                            <InfoField label="Género" value={selectedMember.gender === 'male' ? 'Masculino' : selectedMember.gender === 'female' ? 'Femenino' : selectedMember.gender} />
                            <InfoField label="Fec. Nacimiento" value={selectedMember.date_of_birth} />
                            <InfoField label="Nacionalidad" value={selectedMember.nationality} />
                            <InfoField label="Email" value={selectedMember.email} icon="📧" />
                            <InfoField label="Teléfono 1" value={selectedMember.phone_1} icon="📱" />
                            <InfoField label="Teléfono 2" value={selectedMember.phone_2} icon="📱" />
                          </div>

                          {/* Columna 2: Ubicación */}
                          <div className="space-y-2 border-r pr-4">
                            <h4 className="font-bold text-gray-700 border-b pb-1 mb-2 text-xs uppercase">Ubicación</h4>
                            <InfoField label="Dirección" value={selectedMember.address} />
                            <InfoField label="Distrito" value={selectedMember.district} />
                            
                            <h4 className="font-bold text-gray-700 border-b pb-1 mb-2 text-xs uppercase mt-4">Contacto Emergencia</h4>
                            <InfoField label="Nombre" value={selectedMember.emergency_contact_name} />
                            <InfoField label="Teléfono" value={selectedMember.emergency_contact_phone} />
                          </div>

                          {/* Columna 3: Corp y Sistema */}
                          <div className="space-y-2">
                            <h4 className="font-bold text-gray-700 border-b pb-1 mb-2 text-xs uppercase">Corporativo</h4>
                            {selectedMember.is_corporate ? (
                              <>
                                <InfoField label="Empresa" value={selectedMember.company_name} />
                                <InfoField label="RUC" value={selectedMember.ruc} />
                              </>
                            ) : (
                              <p className="text-xs text-gray-400 italic">No corporativo</p>
                            )}

                            <h4 className="font-bold text-gray-700 border-b pb-1 mb-2 text-xs uppercase mt-4">Sistema</h4>
                            <InfoField label="Estado" value={selectedMember.status} />
                            <div>
                              <span className="text-[10px] uppercase text-gray-400 font-bold block">Tags</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {selectedMember.tags?.length > 0 ? selectedMember.tags.map((t: string) => (
                                  <span key={t} className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">{t}</span>
                                )) : <span className="text-gray-300 italic text-xs">Sin tags</span>}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* --- MODO EDICIÓN --- */}
                    {mode === 'edit' && (
                       <form action={handleSave} className="space-y-3 bg-yellow-50 p-4 rounded border text-xs">
                          <input type="hidden" name="id" value={selectedMember.id} />
                          
                          {/* Fila 1: Identificación */}
                          <div className="grid grid-cols-3 gap-2">
                             <div>
                                 <label className="block text-gray-600">Tipo Doc</label>
                                 <select name="document_type" defaultValue={selectedMember.document_type} className="w-full border p-1.5 rounded bg-white">
                                     <option value="DNI">DNI</option>
                                     <option value="CE">CE</option>
                                     <option value="PASS">Pasaporte</option>
                                </select>
                             </div>
                             <div className="col-span-2">
                                 <label className="block text-gray-600">Nro. Documento</label>
                                 <input name="dni" value={selectedMember.dni} readOnly className="w-full border p-1.5 rounded bg-gray-100 cursor-not-allowed text-gray-500" />
                              </div>
                          </div>

                          {/* Fila 2: Nombres */}
                          <div className="grid grid-cols-2 gap-2">
                             <div>
                                 <label className="block text-gray-600">Nombres</label>
                                 <input name="first_name" defaultValue={selectedMember.first_name} className="w-full border p-1.5 rounded" required />
                             </div>
                             <div>
                                 <label className="block text-gray-600">Apellidos</label>
                                 <input name="last_name" defaultValue={selectedMember.last_name} className="w-full border p-1.5 rounded" required />
                             </div>
                          </div>

                          {/* Fila 3: Nacimiento y Género */}
                          <div className="grid grid-cols-2 gap-2">
                             <div>
                                 <label className="block text-gray-600">Fec. Nacimiento</label>
                                 <input type="date" name="date_of_birth" defaultValue={selectedMember.date_of_birth} className="w-full border p-1.5 rounded" />
                             </div>
                             <div>
                                 <label className="block text-gray-600">Género</label>
                                 <select name="gender" defaultValue={selectedMember.gender} className="w-full border p-1.5 rounded bg-white">
                                     <option value="male">Masculino</option>
                                     <option value="female">Femenino</option>
                                     <option value="other">Otro</option>
                                 </select>
                             </div>
                          </div>

                          {/* Fila 4: Nacionalidad */}
                          <div>
                             <label className="block text-gray-600">Nacionalidad</label>
                             <input name="nationality" defaultValue={selectedMember.nationality || 'PERUANA'} className="w-full border p-1.5 rounded" />
                          </div>

                          {/* Fila 5: Contacto */}
                          <div className="grid grid-cols-2 gap-2">
                             <div>
                                 <label className="block text-gray-600">Teléfono 1</label>
                                 <input name="phone_1" defaultValue={selectedMember.phone_1} className="w-full border p-1.5 rounded" />
                             </div>
                             <div>
                                 <label className="block text-gray-600">Teléfono 2</label>
                                 <input name="phone_2" defaultValue={selectedMember.phone_2} className="w-full border p-1.5 rounded" />
                             </div>
                          </div>
                          <div>
                              <label className="block text-gray-600">Email</label>
                              <input name="email" type="email" defaultValue={selectedMember.email} className="w-full border p-1.5 rounded" />
                          </div>

                          {/* Fila 6: Ubicación */}
                          <div className="grid grid-cols-2 gap-2">
                             <div>
                                 <label className="block text-gray-600">Dirección</label>
                                 <input name="address" defaultValue={selectedMember.address} className="w-full border p-1.5 rounded" />
                             </div>
                             <div>
                                 <label className="block text-gray-600">Distrito</label>
                                 <input name="district" defaultValue={selectedMember.district} className="w-full border p-1.5 rounded" />
                             </div>
                          </div>

                          {/* Fila 7: Emergencia */}
                          <div className="border-t pt-2 mt-2">
                              <h4 className="font-bold text-gray-700 mb-1">Contacto Emergencia</h4>
                              <div className="grid grid-cols-2 gap-2">
                                 <div>
                                     <label className="block text-gray-600">Nombre</label>
                                     <input name="emergency_contact_name" defaultValue={selectedMember.emergency_contact_name} className="w-full border p-1.5 rounded" />
                                 </div>
                                 <div>
                                     <label className="block text-gray-600">Teléfono</label>
                                     <input name="emergency_contact_phone" defaultValue={selectedMember.emergency_contact_phone} className="w-full border p-1.5 rounded" />
                                 </div>
                              </div>
                          </div>

                          {/* Fila 8: Corporativo */}
                          <div className="border-t pt-2 mt-2">
                              <div className="flex items-center gap-2">
                                 <input type="checkbox" name="is_corporate" defaultChecked={selectedMember.is_corporate} className="h-4 w-4" id="corp_check" />
                                 <label htmlFor="corp_check" className="font-bold text-gray-700">Cliente Corporativo</label>
                              </div>
                              {selectedMember.is_corporate && (
                                 <div className="grid grid-cols-2 gap-2 mt-2">
                                     <div>
                                         <label className="block text-gray-600">Empresa</label>
                                         <input name="company_name" defaultValue={selectedMember.company_name} className="w-full border p-1.5 rounded" />
                                     </div>
                                     <div>
                                         <label className="block text-gray-600">RUC</label>
                                         <input name="ruc" defaultValue={selectedMember.ruc} className="w-full border p-1.5 rounded" />
                                     </div>
                                 </div>
                              )}
                          </div>

                          <button type="submit" className="w-full bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700 mt-2">
                              Guardar Cambios
                          </button>
                       </form>
                    )}
                    
                    {/* PESTAÑAS DE CONTRATOS (Sin cambios) */}
                    <div className="border rounded shadow-sm bg-white">
                       {/* ... (Código de pestañas existente) ... */}
                       <div className="flex border-b">
                        <button onClick={() => setActiveTab('memberships')} className={`flex-1 py-2 text-sm font-medium ${activeTab === 'memberships' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}>
                          Membresías
                        </button>
                        <button onClick={() => setActiveTab('services')} className={`flex-1 py-2 text-sm font-medium ${activeTab === 'services' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}>
                          Servicios
                        </button>
                      </div>

                      <div className="p-3 space-y-2">
                        <div className="mb-2">
                            {activeTab === 'memberships' ? (
                                <button onClick={() => openSaleModal('membership')} className="w-full bg-green-600 text-white text-sm py-2 rounded font-semibold hover:bg-green-700">
                                    + Comprar Membresía
                                </button>
                            ) : (
                                <button onClick={() => openSaleModal('service')} className="w-full bg-green-600 text-white text-sm py-2 rounded font-semibold hover:bg-green-700">
                                    + Comprar PT / Nutrición
                                </button>
                            )}
                        </div>

                        {filteredContracts.length === 0 && <p className="text-center text-gray-400 text-xs py-4">No hay registros.</p>}

                        {filteredContracts.map(contract => {
                           const colors = getStatusStyle(contract.status, contract.is_frozen);
                           const pName = contract.plan_snapshot?.name || 'Plan Desconocido';
                           return (
                            <div key={contract.id} className={`p-3 rounded border-l-4 ${colors} flex justify-between items-center`}>
                              <div>
                                <span className="font-bold text-sm">{pName}</span>
                                <span className="text-[10px] px-1.5 py-0.5 rounded ml-2 bg-white/50">{contract.is_frozen ? 'FROZEN' : contract.status}</span>
                                <div className="text-xs mt-1 text-gray-600 flex gap-4">
                                  <span>Ini: {contract.start_date?.split('T')[0]}</span>
                                  <span>Fin: {contract.end_date?.split('T')[0]}</span>
                                </div>
                              </div>
                              {contract.status === 'active' && !contract.is_frozen && activeTab === 'memberships' && (
                                <button onClick={() => { setSelectedContractId(contract.id); setShowFreezeModal(true); }} className="text-xs bg-white px-2 py-1 rounded border border-blue-300 text-blue-700">
                                  🧊 Congelar
                                </button>
                              )}
                            </div>
                           );
                        })}
                      </div>
                    </div>

                    {/* LOGS */}
                    <div className="border-t pt-4">
                        {/* ... (Código de logs existente) ... */}
                        <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Bitácora</h4>
                        <div className="space-y-1 text-xs max-h-32 overflow-y-auto">
                            {logs.map(l => (
                                <div key={l.id} className="p-2 bg-gray-50 rounded border-l-2 border-blue-400 shadow-sm">
                                    <p>{l.content}</p>
                                    <span className="text-gray-400 block text-right mt-1">{new Date(l.created_at).toLocaleString()}</span>
                                </div>
                            ))}
                        </div>
                         <form id="log-form" action={handleAddNote} className="flex gap-2 mt-2">
                            <input type="hidden" name="member_id" value={selectedMember.id} />
                            <input name="content" placeholder="Agregar nota..." className="flex-1 border p-2 rounded text-sm" required />
                            <button className="bg-gray-800 text-white px-4 rounded text-sm">Add</button>
                         </form>
                    </div>
                </div>
            </>
        )}
      </div>
      
      {/* MODALS */}
      {showSaleModal && <MemberSaleModal member={selectedMember} type={saleType} onClose={() => setShowSaleModal(false)} />}
      
      {showFreezeModal && selectedContractId && (
         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow w-96">
                <h3 className="font-bold mb-4 text-lg">Congelar Membresía</h3>
                <form action={freezeMembership} className="space-y-3">
                    <input type="hidden" name="contract_id" value={selectedContractId} />
                    <input type="hidden" name="member_id" value={selectedMember?.id} />
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Inicio</label>
                        <input type="date" name="start_date" required className="w-full border p-2 rounded mt-1 text-sm" defaultValue={new Date().toISOString().split('T')[0]} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Fin</label>
                        <input type="date" name="end_date" required className="w-full border p-2 rounded mt-1 text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Motivo</label>
                        <input type="text" name="reason" className="w-full border p-2 rounded mt-1 text-sm" />
                    </div>
                    <div className="flex gap-2 pt-2">
                        <button type="button" onClick={() => setShowFreezeModal(false)} className="flex-1 border p-2 rounded text-sm">Cancelar</button>
                        <button type="submit" className="flex-1 bg-blue-600 text-white p-2 rounded text-sm">Confirmar</button>
                    </div>
                </form>
            </div>
         </div>
      )}
    </div>
  );
}