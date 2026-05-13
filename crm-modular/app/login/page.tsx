'use client';

import { useState } from 'react';
import { createClient } from '@/utils/supabase/client'; // Asegúrate de tener este archivo
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState<'staff' | 'member'>('staff'); // Por defecto Staff
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      // Traducir errores comunes
      if (error.message.includes('Invalid login credentials')) {
        setError('Credenciales incorrectas.');
      } else {
        setError(error.message);
      }
      return;
    }

    // Redirección según tipo de usuario seleccionado
    if (userType === 'staff') {
      router.push('/select-local'); // Staff elige sede
    } else {
      router.push('/member/dashboard'); // Miembro va directo a su dashboard
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">Iniciar Sesión</h1>

        {/* Selector de Tipo */}
        <div className="flex mb-6 bg-gray-200 rounded-lg p-1">
          <button
            type="button"
            onClick={() => setUserType('staff')}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              userType === 'staff' ? 'bg-blue-600 text-white shadow' : 'text-gray-600 hover:bg-gray-300'
            }`}
          >
            Personal (Staff)
          </button>
          <button
            type="button"
            onClick={() => setUserType('member')}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              userType === 'member' ? 'bg-green-600 text-white shadow' : 'text-gray-600 hover:bg-gray-300'
            }`}
          >
            Miembro
          </button>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <button
            type="submit"
            className={`w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
              userType === 'staff' 
                ? 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500' 
                : 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
            }`}
          >
            {userType === 'staff' ? 'Ingresar al CRM' : 'Ingresar a mi Cuenta'}
          </button>
        </form>
      </div>
    </div>
  );
}