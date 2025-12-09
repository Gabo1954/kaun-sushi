'use client'; 

import { supabase } from '@/lib/SupabaseClient';
import { useRouter } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';

// 1. Importamos los nuevos componentes
import ProductManager from '@/components/admin/ProductManager';
import PromoManager from '@/components/admin/PromoManager';
import UserManager from '@/components/admin/UserManager';

// Definimos los tipos de vistas
type AdminView = 'productos' | 'promociones' | 'usuarios';

export default function AdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<AdminView>('productos'); // Estado para controlar la pestaña

  // --- Seguridad: Verificamos la sesión al cargar ---
  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
      } else {
        setLoading(false);
      }
    };
    checkSession();
  }, [router]);

  // --- Función de Logout ---
  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      router.push('/login');
    } catch (error) {
      console.error('Error inesperado al cerrar sesión:', error);
      router.push('/login');
    }
  };

  // Función para renderizar el componente de la pestaña activa
  const renderView = () => {
    switch (view) {
      case 'productos':
        return <ProductManager />;
      case 'promociones':
        return <PromoManager />;
      case 'usuarios':
        return <UserManager />;
      default:
        return <ProductManager />;
    }
  };

  if (loading) {
    return <div className="container mx-auto p-8"><h1 className="text-3xl font-bold">Cargando Panel de Admin...</h1></div>;
  }

  // --- El Contenedor Principal (Shell) ---
  return (
    <div className="container mx-auto p-8">
      {/* --- Encabezado y Logout --- */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-gray-900">
          Panel de Administración
        </h1>
        <button onClick={handleLogout} className="bg-red-500 text-white px-5 py-2 rounded-lg shadow font-medium hover:bg-red-600 w-full sm:w-auto">
          Cerrar Sesión
        </button>
      </div>

      {/* --- LOS BOTONES DE PESTAÑAS (Tabs) --- */}
      <div className="flex space-x-2 border-b-2 border-gray-200 mb-8">
        <button
          onClick={() => setView('productos')}
          className={`px-4 py-3 font-medium text-sm ${view === 'productos' ? 'border-b-4 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Gestionar Productos
        </button>
        <button
          onClick={() => setView('promociones')}
          className={`px-4 py-3 font-medium text-sm ${view === 'promociones' ? 'border-b-4 border-green-600 text-green-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Gestionar Promociones
        </button>
        <button
          onClick={() => setView('usuarios')}
          className={`px-4 py-3 font-medium text-sm ${view === 'usuarios' ? 'border-b-4 border-red-600 text-red-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Gestionar Usuarios
        </button>
      </div>

      {/* --- CONTENIDO DE LA PESTAÑA ACTIVA --- */}
      <div>
        <Suspense fallback={<p>Cargando...</p>}>
          {renderView()}
        </Suspense> {/* <-- ✅ CORREGIDO AQUÍ */}
      </div>
    </div>
  );
}