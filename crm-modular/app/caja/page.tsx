import { getCashierSetupData } from './actions';
import CajaClient from './CajaClient';

export default async function CajaPage() {
  // Cargamos datos iniciales: Empresa, Series de la sede actual
  const setupData = await getCashierSetupData();

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Módulo de Caja</h1>
      <p className="text-sm text-gray-500 mb-6">Búsqueda y cobranza de servicios</p>
      
      <CajaClient setupData={setupData} />
    </div>
  );
}
