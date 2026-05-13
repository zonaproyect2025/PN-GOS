import { createClient } from "@/utils/supabase/server";

export default async function Home() {
  const supabase = await createClient();

  // Fetch paralelo de datos
  const [locationsRes, plansRes, rolesRes] = await Promise.all([
    supabase.schema('core').from('locations').select('id, name, city'),
    supabase.schema('sales').from('plans').select('sku_code, name, price'),
    supabase.schema('iam').from('roles').select('name')
  ]);

  // Manejo de errores simple
  if (locationsRes.error || plansRes.error || rolesRes.error) {
    return <div className="p-10 text-red-500">Error cargando datos</div>;
  }

  const locations = locationsRes.data;
  const plans = plansRes.data;
  const roles = rolesRes.data;

  return (
    <main className="p-10">
      <h1 className="text-3xl font-bold mb-8">Dashboard CRM Modular</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Tarjeta Sedes */}
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Sedes Activas</h2>
          <ul className="space-y-2">
            {locations?.map((loc: any) => (
              <li key={loc.id} className="flex justify-between text-gray-600">
                <span>{loc.name}</span>
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">{loc.city}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tarjeta Planes */}
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Planes Disponibles</h2>
          <ul className="space-y-2">
            {plans?.map((plan: any) => (
              <li key={plan.sku_code} className="flex justify-between text-gray-600">
                <span>{plan.name}</span>
                <span className="font-mono text-green-600">${plan.price}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tarjeta Roles */}
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Roles Sistema</h2>
          <ul className="space-y-2">
            {roles?.map((role: any) => (
              <li key={role.name} className="text-gray-600 capitalize">
                • {role.name.replace('_', ' ')}
              </li>
            ))}
          </ul>
        </div>

      </div>
    </main>
  );
}