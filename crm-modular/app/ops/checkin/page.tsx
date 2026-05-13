import CheckinForm from './CheckinForm';

export default function CheckinPage() {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-xl overflow-hidden">
        <div className="bg-blue-600 p-4 text-white text-center">
            <h1 className="text-xl font-bold">Control de Acceso</h1>
            <p className="text-sm opacity-80">Escanea o ingresa el documento</p>
        </div>
        
        <div className="p-6">
            <CheckinForm />
        </div>
      </div>
    </div>
  );
}