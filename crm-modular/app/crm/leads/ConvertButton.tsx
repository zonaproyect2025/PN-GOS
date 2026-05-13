'use client'

import { convertLeadToMember } from './actions'
import { useState } from 'react'

export default function ConvertButton({ leadId }: { leadId: string }) {
  const [loading, setLoading] = useState(false)

  const handleClick = async () => {
    if (confirm('¿Convertir este Lead en Miembro?')) {
      setLoading(true)
      const result = await convertLeadToMember(leadId)
      if (result.error) {
        alert('Error: ' + result.error)
        setLoading(false)
      }
      // El revalidatePath en el action refrescará la página automáticamente
    }
  }

  return (
    <button 
      onClick={handleClick}
      disabled={loading}
      className="text-green-600 hover:text-green-900 disabled:text-gray-400 text-sm font-medium"
    >
      {loading ? 'Convirtiendo...' : 'Convertir a Miembro'}
    </button>
  )
}