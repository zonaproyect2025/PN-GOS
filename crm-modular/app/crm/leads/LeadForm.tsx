'use client'

import { useState } from 'react'
import { createLead } from './actions'

interface Staff {
  id: string
  full_name: string
}

export default function LeadForm({ staff }: { staff: Staff[] }) {
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    await createLead(formData)
    setLoading(false)
  }

  return (
    <form action={handleSubmit} className="bg-white p-6 rounded-lg shadow-md border mb-8">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Nuevo Lead</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input name="first_name" placeholder="Nombre" required className="border p-2 rounded" />
        <input name="last_name" placeholder="Apellido" required className="border p-2 rounded" />
        <input name="email" type="email" placeholder="Email" className="border p-2 rounded" />
        <input name="phone" placeholder="Teléfono" className="border p-2 rounded" />
        <input name="source" placeholder="Origen (Ej: Facebook, Web)" className="border p-2 rounded" />
        
        {/* Select para Asesor (Datos del módulo IAM) */}
        <select name="assigned_fc_id" className="border p-2 rounded text-gray-700">
          <option value="">Sin asignar</option>
          {staff.map((s) => (
            <option key={s.id} value={s.id}>
              {s.full_name}
            </option>
          ))}
        </select>
      </div>

      <button 
        type="submit" 
        disabled={loading}
        className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? 'Guardando...' : 'Guardar Lead'}
      </button>
    </form>
  )
}