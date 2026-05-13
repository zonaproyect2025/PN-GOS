import { populateCheckinCache } from './actions';

export default function AdminToolsPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Herramientas de Administración</h1>
      
      <div className="bg-white p-6 rounded-lg shadow border max-w-lg">
        <h2 className="text-lg font-semibold mb-2">Mantenimiento de Cache</h2>
        <p className="text-sm text-gray-600 mb-4">
          Sincroniza la tabla de acceso rápido con los datos reales.
        </p>
        
        {/* Usamos un formulario para la action */}
        <form action={populateCheckinCache} className="space-y-4">
          <button 
            type="submit" 
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 font-medium w-full"
          >
            Ejecutar Poblado Masivo
          </button>
        </form>
      </div>
    </div>
  );
}