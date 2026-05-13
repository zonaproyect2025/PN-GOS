import Link from 'next/link';
import { getUserContext } from '@/app/actions';

export default async function Navbar() {
  const userContext = await getUserContext();

  return (
    <nav className="bg-gray-800 text-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        
        {/* Izquierda: Links */}
        <div className="flex gap-4 items-center">
          <Link href="/" className="font-bold text-lg hover:text-gray-300">
            CRM Gym
          </Link>
          
          {userContext && userContext.roleName !== 'member' && (
            <>
              {/* FC Links */}
              {['fc', 'head_sales', 'admin'].includes(userContext.roleName) && (
                <Link href="/crm/leads" className="hover:text-gray-300 text-sm">
                  Prospectos
                </Link>
              )}

              {/* Counter/Caja Links */}
              {['counter', 'admin'].includes(userContext.roleName) && (
                <>
                  <Link href="/counter" className="hover:text-gray-300 text-sm">
                    Counter
                  </Link>
                  <Link href="/caja" className="hover:text-gray-300 text-sm">
                    Caja
                  </Link>
                  <Link href="/ops/checkin" className="hover:text-gray-300 text-sm">
                    Checkin
                  </Link>
                </>
              )}

              {/* Miembros (Todos los roles staff) */}
              <Link href="/members" className="hover:text-gray-300 text-sm">
                Miembros
              </Link>
            </>
          )}
        </div>

        {/* Derecha: Contexto Usuario */}
        <div className="flex items-center gap-4 text-sm">
          {userContext ? (
            <>
              <div className="text-right border-r border-gray-600 pr-4">
                <p className="font-semibold">{userContext.name}</p>
                <p className="text-xs text-gray-400">
                  {userContext.roleName} | {userContext.localName}
                </p>
              </div>
              
              <Link href="/select-local" className="text-blue-400 hover:text-blue-300 text-xs">
                Cambiar Sede
              </Link>
              
              <form action="/auth/signout" method="post">
                 <button type="submit" className="text-red-400 hover:text-red-300 text-xs">
                   Salir
                 </button>
              </form>
            </>
          ) : (
            <Link href="/login" className="bg-blue-500 px-3 py-1 rounded text-sm">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}