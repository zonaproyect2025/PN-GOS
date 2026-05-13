'use client';

import { useState, useEffect } from 'react';
// CORRECCIÓN: Importar desde la ruta correcta (sales/actions)
import { getAvailableProducts, executeMemberSale } from '@/app/sales/actions';

export default function MemberSaleModal({ member, type, onClose }: { member: any, type: 'membership' | 'service', onClose: () => void }) {
  const [plans, setPlans] = useState<any[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
        setError(null);
        // Llamamos a la función pasando el tipo
        const data = await getAvailableProducts(member.id, type);
        console.log("Planes cargados:", data);
        setPlans(data);
        if(data.length === 0) setError("No hay planes disponibles.");
    }
    load();
  }, [member.id, type]);

  const handlePlanChange = (planId: string) => {
    const plan = plans.find(p => p.id === planId);
    setSelectedPlan(plan);
  };

  const handleSubmit = async (formData: FormData) => {
    setLoading(true);
    formData.set('member_id', member.id);
    formData.set('plan_id', selectedPlan.id);
    formData.set('action_type', selectedPlan.action);
    
    const res = await executeMemberSale(formData);
    setLoading(false);
    
    if (res.success) {
      alert(res.message);
      onClose();
    } else {
      alert(res.error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6">
        <div className="flex justify-between mb-4">
          <h2 className="text-xl font-bold">Nueva Venta para {member.first_name}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
        </div>

        {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

        <form action={handleSubmit} className="space-y-4">
          
          {/* Selector de Plan */}
          <div>
            <label className="block text-sm font-medium mb-1">Seleccionar Plan</label>
            <select 
              onChange={(e) => handlePlanChange(e.target.value)}
              className="w-full border p-2 rounded"
              required
            >
              <option value="">-- Seleccione --</option>
              {plans.map(p => (
                <option key={p.id} value={p.id} disabled={p.action === 'locked'}>
                  {p.name} ({p.action.toUpperCase()}) {p.action === 'locked' ? '- (No disponible)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Info Dinámica */}
          {selectedPlan && (
            <div className="bg-gray-50 p-4 rounded border space-y-3">
              
              {/* Badge Tipo Venta */}
              <div className="flex gap-2 items-center">
                <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                  selectedPlan.action === 'upgrade' ? 'bg-purple-100 text-purple-700' :
                  selectedPlan.action === 'renewal' ? 'bg-blue-100 text-blue-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {selectedPlan.action}
                </span>
              </div>

              {/* Precio */}
              <div>
                <label className="text-xs text-gray-500 block">Monto a Pagar</label>
                <div className="text-2xl font-bold text-green-600">
                  S/. {selectedPlan.displayPrice?.toFixed(2) || '0.00'}
                </div>
              </div>

              {/* Advertencia Servicios */}
              {selectedPlan.action === 'service' && selectedPlan.requires_base_membership && (
                 <div className="bg-orange-50 border-l-4 border-orange-400 p-3 text-orange-700 text-xs">
                   <p className="font-bold">Requiere Membresía Activa</p>
                   <p>Este servicio adicional solo puede venderse si el miembro tiene una membresía vigente.</p>
                 </div>
              )}

              <button 
                type="submit" 
                disabled={!selectedPlan || loading || selectedPlan.action === 'locked'}
                className="w-full bg-gray-800 text-white py-2 rounded font-semibold hover:bg-gray-900 disabled:opacity-50 mt-4"
              >
                {loading ? 'Procesando...' : 'Generar Orden de Pago'}
              </button>

            </div>
          )}
        </form>
      </div>
    </div>
  );
}