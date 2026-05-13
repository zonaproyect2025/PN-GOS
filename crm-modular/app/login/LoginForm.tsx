'use client'

import { useState } from 'react'
import { login } from './actions'

export default function LoginForm() {
  const [error, setError] = useState<string | null>(null)

  return (
    <form action={async (formData) => {
      setError(null)
      const result = await login(formData)
      if (result?.error) setError(result.error)
    }}>
      <div className="mb-4">
        <label className="block text-sm mb-1">Email</label>
        <input 
          type="email" 
          name="email" 
          required 
          className="w-full border p-2 rounded"
          placeholder="admin@demo.com"
        />
      </div>
      <div className="mb-4">
        <label className="block text-sm mb-1">Contraseña</label>
        <input 
          type="password" 
          name="password" 
          required 
          className="w-full border p-2 rounded"
          placeholder="password"
        />
      </div>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
        Entrar
      </button>
    </form>
  )
}
