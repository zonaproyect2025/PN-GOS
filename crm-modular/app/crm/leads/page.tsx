import LeadManager from './LeadManager';

export default function LeadsPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Módulo de Ventas (FC)</h1>
      <p className="text-gray-500 text-sm mb-6">Gestione sus prospectos asignados y registre nuevos interesados.</p>
      
      <LeadManager />
    </div>
  );
}