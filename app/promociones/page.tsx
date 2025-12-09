import { supabase } from '@/lib/SupabaseClient';
import PromocionesClient from '@/components/PromocionesClient'; // 1. Importamos

export const revalidate = 0;

export default async function PromocionesPage() {
  
  // 2. La página del servidor SOLO HACE EL FETCH
  const { data: promociones, error } = await supabase
    .from('promociones')
    .select('id, nombre, descripcion, precio') // Pedimos solo lo necesario
    .order('precio', { ascending: true });

  if (error || !promociones) {
    console.error('Error al cargar promociones:', error);
    return <p>Error al cargar las promociones. Por favor, intente más tarde.</p>;
  }

  // 3. Pasamos los datos al componente cliente
  return <PromocionesClient promociones={promociones} />;
}