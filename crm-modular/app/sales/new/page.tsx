import { createClient } from "@/utils/supabase/server"
import { createContract } from "./actions"

export default async function NewContractPage({ searchParams }: { searchParams: Promise<{ member_id: string }> }) {
  const supabase = await createClient()
  
  // CORRECCIÓN: Await searchParams
  const params = await searchParams
  const memberId = params.member_id

  if (!memberId) return <div className="p-10 text-red-500">Error: No se seleccionó ningún miembro.</div>

  // Fetch paralelo de datos necesarios
  const [memberRes, plansRes] = await Promise.all([
    supabase.schema('members').from('members').select('*').eq('id', memberId).single(),
    supabase.schema('sales').from('plans').select('*').eq('status', 'active')
  ])

  const member = memberRes.data
  const plans = plansRes.data

  if (!member) return <div className="p-10">Cargando...</div>

  return (
    <main className="p-10 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Nueva Venta</h1>
      
      <div className="bg-blue-50 p-4 rounded mb-6 border border-blue-200">
        <p className="font-bold text-blue-900">Cliente: {member.first_name} {member.last_name}</p>
        <p className="text-sm text-blue-700">Código: {member.member_code}</p>
      </div>

      <form action={createContract} className="bg-white p-6 rounded-lg shadow border space-y-4">
        <input type="hidden" name="member_id" value={member.id} />
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Seleccionar Plan</label>
          <select name="plan_id" required className="w-full border p-2 rounded">
            <option value="">-- Seleccione un Plan --</option>
            {plans?.map((p: any) => (
              <option key={p.id} value={p.id}>
                {p.name} - ${p.price} ({p.duration_value} meses)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Método de Pago</label>
          <select name="payment_method" className="w-full border p-2 rounded">
            <option value="cash">Efectivo</option>
            <option value="card">Tarjeta</option>
            <option value="transfer">Transferencia</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Monto Pagado</label>
          <input type="number" name="paid_amount" step="0.01" required className="w-full border p-2 rounded" placeholder="0.00" />
        </div>

        <button type="submit" className="w-full bg-green-600 text-white p-3 rounded font-bold hover:bg-green-700">
          Registrar Venta y Contrato
        </button>
      </form>
    </main>
  )
}