'use client'; // <-- Es un componente cliente porque usa hooks (useCart)

import { useCart, type ProductToAdd } from '@/context/CartContext';

// 1. Definimos el tipo de producto que esta página recibe como prop
// Es el tipo 'completo' que viene de Supabase (o cualquier)
type Producto = {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  categoria: string;
};

// 2. El componente recibe los productos como 'props'
export default function CartaClient({ productos }: { productos: Producto[] }) {
  
  // 3. Inicializamos el hook del carrito
  const { addToCart } = useCart();

  // 4. Función para manejar el "click"
  const handleAddToCart = (producto: Producto) => {
    // Creamos el objeto 'ProductToAdd' que el carrito espera (solo con lo necesario)
    const productToAdd: ProductToAdd = {
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
    };
    addToCart(productToAdd);
    alert(`"${producto.nombre}" se agregó al carrito!`); // (Alerta temporal)
  };

  // 5. Separamos por categoría (misma lógica de antes)
  const frios = productos?.filter(p => p.categoria === 'Frios') || [];
  const calientes = productos?.filter(p => p.categoria === 'Calientes') || [];
  // (Puedes agregar más categorías aquí)

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
        Menú CaunSushi
      </h1>

      {/* --- Categoría: Rolls Fríos --- */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold border-b-2 border-blue-600 pb-2 mb-6">
          Rolls Fríos
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {frios.map((producto) => (
            <div key={producto.id} className="border rounded-lg shadow overflow-hidden flex flex-col">
              {/* Contenido (igual que antes) */}
              <div className="p-4 flex-grow">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-lg font-semibold">{producto.nombre}</h3>
                  <span className="text-lg font-bold text-gray-800">${producto.precio}</span>
                </div>
                <p className="text-gray-600 text-sm">
                  {producto.descripcion || 'Roll fresco a tu elección.'}
                </p>
              </div>
              {/* 6. AÑADIMOS EL BOTÓN */}
              <button
                onClick={() => handleAddToCart(producto)}
                className="w-full bg-blue-600 text-white p-3 font-medium hover:bg-blue-700 transition-all"
              >
                Agregar al Carrito
              </button>
            </div>
          ))}
          {frios.length === 0 && <p className="text-gray-500">Próximamente...</p>}
        </div>
      </section>

      {/* --- Categoría: Rolls Calientes (Fritos) --- */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold border-b-2 border-blue-600 pb-2 mb-6">
          Rolls Calientes (Fritos)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {calientes.map((producto) => (
            <div key={producto.id} className="border rounded-lg shadow overflow-hidden flex flex-col">
              <div className="p-4 flex-grow">
                {/* ... (contenido igual) ... */}
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-lg font-semibold">{producto.nombre}</h3>
                  <span className="text-lg font-bold text-gray-800">${producto.precio}</span>
                </div>
                <p className="text-gray-600 text-sm">
                  {producto.descripcion || 'Roll frito en panko.'}
                </p>
              </div>
              {/* 6. AÑADIMOS EL BOTÓN */}
              <button
                onClick={() => handleAddToCart(producto)}
                className="w-full bg-blue-600 text-white p-3 font-medium hover:bg-blue-700 transition-all"
              >
                Agregar al Carrito
              </button>
            </div>
          ))}
          {calientes.length === 0 && <p className="text-gray-500">Próximamente...</p>}
        </div>
      </section>
    </div>
  );
}