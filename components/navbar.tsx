'use client'; // 1. ¡Convertimos el Navbar a Componente Cliente!

import Link from 'next/link';
import { useCart } from '@/context/CartContext'; // 2. Importamos el hook del carrito
import { FaShoppingCart } from 'react-icons/fa'; // (Opcional) Ícono de carrito

export default function Navbar() {
  
  // 3. Obtenemos los datos del carrito
  const { totalItems } = useCart();

  return (
    <nav className="w-full bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto flex items-center justify-between p-4">
        
        {/* Logo/Nombre del Local */}
        <Link href="/" className="text-2xl font-bold text-gray-900">
          🍣 Kaun Sushi
        </Link>

        {/* Links de Navegación */}
        <div className="flex items-center space-x-6">
          <Link href="/promociones" className="text-gray-700 hover:text-blue-600 font-medium">
            Promociones
          </Link>
          <Link href="/carta" className="text-gray-700 hover:text-blue-600 font-medium">
            Carta
          </Link>
          <Link href="/contacto" className="text-gray-700 hover:text-blue-600 font-medium">
            Ubicación y Contacto
          </Link>

          {/* 4. ¡EL NUEVO ICONO DE CARRITO! */}
          <Link href="/carrito" className="relative flex items-center text-gray-700 hover:text-blue-600">
            <FaShoppingCart size={24} />
            
            {/* 5. Burbuja de notificación (solo aparece si hay items) */}
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}