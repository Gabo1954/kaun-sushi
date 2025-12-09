'use client';

import { useCart, type ProductToAdd } from '@/context/CartContext';

// 1. Definimos el tipo de promoción
type Promocion = {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
};

// 2. El componente recibe las promociones como 'props'
export default function PromocionesClient({ promociones }: { promociones: Promocion[] }) {
  
  // 3. Inicializamos el hook del carrito
  const { addToCart } = useCart();

  // 4. Función para manejar el "click"
  const handleAddToCart = (promo: Promocion) => {
    const productToAdd: ProductToAdd = {
      id: promo.id,
      nombre: promo.nombre,
      precio: promo.precio,
    };
    addToCart(productToAdd);
    alert(`"${promo.nombre}" se agregó al carrito!`);
  };

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        🔥 Nuestras Promociones 🔥
      </h1>

      {promociones.length === 0 ? (
        <p className="text-gray-500 text-center text-lg">
          Aún no hay promociones cargadas. ¡Vuelve pronto!
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {promociones.map((promo) => (
            <div key={promo.id} className="border rounded-lg shadow-lg overflow-hidden flex flex-col">
              
              <div className="h-48 bg-gray-300 flex items-center justify-center">
                 <span className="text-gray-500">[Imagen de la Promo]</span>
              </div>
              
              <div className="p-4 flex-grow">
                <h2 className="text-xl font-semibold mb-2">{promo.nombre}</h2>
                <p className="text-gray-700 mb-4">
                  {promo.descripcion || 'Promoción especial de CaunSushi.'}
                </p>
                <p className="text-2xl font-bold text-right text-blue-600">
                  ${promo.precio}
                </p>
              </div>

              {/* 5. AÑADIMOS EL BOTÓN */}
              <button
                onClick={() => handleAddToCart(promo)}
                className="w-full bg-green-600 text-white p-3 font-medium hover:bg-green-700 transition-all"
              >
                Agregar al Carrito
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}