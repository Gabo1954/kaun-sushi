import { supabase } from '@/lib/SupabaseClient'; // 1. Corregido: 'supabaseClient'
import CartaClient from '@/components/CartaClient';

export const revalidate = 0;

export default async function CartaPage() {
  
  // 2. La página del servidor SOLO HACE EL FETCH (la búsqueda de datos)
  const { data: productos, error } = await supabase
    .from('productos')
    .select('id, nombre, descripcion, precio, categoria, imagen_url') // <-- 2. CORREGIDO: Añadimos 'imagen_url'
    .order('nombre', { ascending: true });

  if (error || !productos) {
    console.error('Error al cargar la carta:', error);
    return <p>Error al cargar el menú. Por favor, intente más tarde.</p>;
  }

  // 3. Pasamos los datos al componente cliente (ahora con la imagen)
  return <CartaClient productos={productos} />;
}