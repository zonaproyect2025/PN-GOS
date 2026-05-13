import MemberManager from './MemberManager';

export default function MembersPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Directorio de Miembros</h1>
      <p className="text-sm text-gray-500 mb-4">Búsqueda y gestión de fichas</p>
      
      <MemberManager />
    </div>
  );
}