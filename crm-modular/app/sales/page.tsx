import { createClient } from "@/utils/supabase/server"
import Link from "next/link"

export default async function SalesHistoryPage() {
  const supabase = await createClient()

  // 1. Obtener contratos del esquema 'sales'
  const { data: contracts } = await supabase
    .schema('sales')
    .from('contracts')
    .select('*')
    .order('purchase_date', { ascending: false })

  // 2. Obtener IDs de miembros únicos de esos contratos
  const memberIds = [...new Set(contracts?.map(c => c.member_id) || [])]
  
  let members: any[] = []
  if (memberIds.length > 0) {
    const { data } = await supabase
      .schema('members')
      .from('members')
      .select('id, first_name, last_name')
      .in('id', memberIds)
    members = data || []
  }

  // Mapa rápido para buscar nombres
  const membersMap = new Map(members.map(m => [m.id, m]))

  return (
    <main className="p-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Historial de Ventas</h1>
        <Link href="/members" className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700">
          + Nueva Venta
        </Link>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Plan</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Monto</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {contracts?.map((c: any) => {
              const member = membersMap.get(c.member_id)
              return (
                <tr key={c.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {member ? `${member.first_name} ${member.last_name}` : 'Desconocido'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {c.plan_sku}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-bold">
                    ${c.paid_amount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(c.purchase_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${c.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {c.status}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </main>
  )
}