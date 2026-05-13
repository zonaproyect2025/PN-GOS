'use client';

import { useState } from 'react';
import { getPendingOrdersByDni, processPayment } from './actions';

interface SetupData {
  company: any;
  serials: any[];
}

export default function CajaClient({ setupData }: { setupData: SetupData }) {
  
    // Validación inicial de datos
  if (!setupData) {
    return <div className="text-red-500 p-4">Error: No se pudo cargar la configuración de la empresa.</div>;
    }
    // Estados de búsqueda
  const [dni, setDni] = useState('');
  const [member, setMember] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  // Estados de Pago
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [voucherType, setVoucherType] = useState('Boleta'); // Default Boleta
  const [receiverDocType, setReceiverDocType] = useState('DNI');
  const [receiverDocNumber, setReceiverDocNumber] = useState('');

  // Cálculo de Totales
  const totalAmount = orders
    .filter(o => selectedOrders.includes(o.id))
    .reduce((sum, o) => sum + parseFloat(o.amount), 0);

  // Determinar Serie y Número automático según tipo
  const currentSerial = setupData.serials.find(s => s.voucher_type === voucherType);
  const displaySerial = currentSerial ? `${currentSerial.series}-${String(currentSerial.next_number).padStart(8, '0')}` : 'SIN SERIE';

  // Handlers
  const handleSearch = async () => {
    setMessage(null);
    setLoading(true);
    setMember(null);
    setOrders([]);
    setSelectedOrders([]);
    
    const res = await getPendingOrdersByDni(dni);
    setLoading(false);

    if (res.error) {
      setMessage({ type: 'error', text: res.error });
    } else {
      setMember(res.member);
      setOrders(res.orders);
      // Auto-llenar datos para Boleta
      if (res.member) {
        setReceiverDocNumber(res.member.dni);
      }
    }
  };

  const toggleOrder = (orderId: string) => {
    setSelectedOrders(prev => 
      prev.includes(orderId) ? prev.filter(id => id !== orderId) : [...prev, orderId]
    );
  };

  const handlePayment = async (formData: FormData) => {
    if (selectedOrders.length === 0) {
      setMessage({ type: 'error', text: "Seleccione al menos una orden." });
      return;
    }
    
    setLoading(true);
    setMessage(null);
    
    // Añadimos datos extra al formData
    formData.set('selected_orders', JSON.stringify(selectedOrders));
    formData.set('total_amount', totalAmount.toString());
    formData.set('voucher_type', voucherType);
    formData.set('receiver_doc_type', receiverDocType);
    formData.set('receiver_doc_number', receiverDocNumber);

    const res = await processPayment(formData);
    
    setLoading(false);

    if (res.success) {
      setMessage({ type: 'success', text: res.message || "Pago procesado." });
      // Resetear búsqueda
      setMember(null);
      setOrders([]);
      setSelectedOrders([]);
      setDni('');
    } else {
      setMessage({ type: 'error', text: res.error || "Error desconocido." });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Panel Izquierdo: Búsqueda y Órdenes */}
      <div className="lg:col-span-2 space-y-4">
        
        {/* Buscador */}
        <div className="bg-white p-4 rounded-lg shadow-sm border flex gap-2">
          <input 
            type="text" 
            value={dni}
            onChange={(e) => setDni(e.target.value)}
            placeholder="Ingrese DNI del miembro" 
            className="flex-1 border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <button 
            onClick={handleSearch} 
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2 rounded font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Buscando...' : 'Buscar'}
          </button>
        </div>

        {/* Mensajes */}
        {message && (
          <div className={`p-3 rounded text-sm ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {message.text}
          </div>
        )}

        {/* Resultados (Órdenes) */}
        {member && (
          <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
            <div className="bg-gray-50 p-3 border-b">
              <h3 className="font-bold text-gray-800">{member.first_name} {member.last_name}</h3>
              <p className="text-xs text-gray-500">DNI: {member.dni}</p>
            </div>
            
            {orders.length === 0 ? (
              <p className="p-6 text-center text-gray-400">Sin órdenes pendientes.</p>
            ) : (
              <form action={handlePayment}>
                <input type="hidden" name="member_id" value={member.id} />
                
                <ul className="divide-y">
                  {orders.map((order) => (
                    <li key={order.id} className="p-3 flex items-center justify-between hover:bg-gray-50">
                      <label className="flex items-center gap-3 cursor-pointer flex-1">
                        <input 
                          type="checkbox" 
                          checked={selectedOrders.includes(order.id)}
                          onChange={() => toggleOrder(order.id)}
                          className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                        />
                        <div>
                          <p className="font-medium text-sm text-gray-800">{order.description}</p>
                          <p className="text-xs text-gray-400">{new Date(order.created_at).toLocaleDateString()}</p>
                        </div>
                      </label>
                      <span className="font-bold text-gray-800">S/. {order.amount}</span>
                    </li>
                  ))}
                </ul>

                {/* Sección de Pago (Abajo) */}
                <div className="bg-gray-50 p-4 border-t mt-2">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      {/* Tipo Comprobante */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Tipo Comprobante</label>
                        <select 
                          value={voucherType} 
                          onChange={(e) => setVoucherType(e.target.value)}
                          name="voucher_type" // Se enviará en form, pero lo manejamos por state para calcular serie
                          className="w-full border p-2 rounded bg-white text-sm"
                        >
                          <option value="Boleta">Boleta</option>
                          <option value="Factura">Factura</option>
                        </select>
                      </div>

                      {/* Datos Cliente */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Doc. Receptor</label>
                        <div className="flex gap-2">
                          <select 
                            value={receiverDocType} 
                            onChange={(e) => setReceiverDocType(e.target.value)}
                            className="w-1/3 border p-2 rounded bg-white text-sm"
                          >
                            <option value="DNI">DNI</option>
                            <option value="RUC">RUC</option>
                          </select>
                          <input 
                            type="text" 
                            value={receiverDocNumber}
                            onChange={(e) => setReceiverDocNumber(e.target.value)}
                            name="receiver_doc_number"
                            className="flex-1 border p-2 rounded text-sm"
                            required
                          />
                        </div>
                      </div>
                   </div>

                   {/* Resumen Pago */}
                   <div className="flex items-end justify-between border-t pt-4">
                      <div className="text-xs text-gray-500">
                        <p>Emisor: <span className="font-medium">{setupData.company?.ruc}</span></p>
                        <p>Comprobante: <span className="font-bold text-blue-700">{displaySerial}</span></p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500 uppercase">Total a Pagar</p>
                        <p className="text-3xl font-bold text-gray-900">S/. {totalAmount.toFixed(2)}</p>
                      </div>
                   </div>

                   <button 
                      type="submit" 
                      disabled={loading || selectedOrders.length === 0}
                      className="mt-4 w-full bg-green-600 text-white py-3 rounded font-bold text-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                    >
                      {loading ? 'Procesando...' : 'Confirmar y Cobrar'}
                   </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Panel Derecho: Info Rápida (Opcional) */}
      <div className="space-y-4">
         <div className="bg-white p-4 rounded-lg shadow-sm border">
            <h4 className="font-semibold text-sm mb-2 text-gray-700">Instrucciones</h4>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>1. Buscar por DNI.</li>
              <li>2. Seleccionar órdenes a cobrar.</li>
              <li>3. Verificar tipo de comprobante.</li>
              <li>4. Confirmar pago.</li>
            </ul>
         </div>
      </div>
    </div>
  );
}