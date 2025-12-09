'use client';

import { useCart } from '@/context/CartContext';
import { useState } from 'react';
import Link from 'next/link';
import { FaTrash } from 'react-icons/fa'; // Ícono de basura

export default function CarritoPage() {
  
  // 1. Obtenemos todo lo necesario de nuestro hook 'useCart'
  const { cartItems, removeFromCart, clearCart, totalPrice, totalItems } = useCart();
  
  // 2. Creamos un estado para el campo de "Datos Adicionales"
  const [datosAdicionales, setDatosAdicionales] = useState('');

  // 3. --- ¡CONFIGURA ESTO! ---
  const numeroTelefono = "56912345678"; // Reemplaza con tu número de WhatsApp

  // 4. Función para finalizar el pedido
  const handleFinalizarPedido = () => {
    // Construimos el resumen del pedido
    const resumenPedido = cartItems.map(item => 
      `- ${item.quantity}x ${item.nombre} ($${item.precio * item.quantity})`
    ).join('\n'); // \n es un salto de línea

    // Construimos el mensaje final
    let mensaje = `¡Hola CaunSushi! 🍣
Quiero hacer el siguiente pedido:

${resumenPedido}

*Instrucciones Especiales:*
${datosAdicionales || 'Ninguna'}

*TOTAL A PAGAR:* $${totalPrice}

¡Quedo atento/a a la confirmación!
`;

    // Codificamos el mensaje y abrimos WhatsApp
    const linkWhatsApp = `https://wa.me/${numeroTelefono}?text=${encodeURIComponent(mensaje)}`;
    window.open(linkWhatsApp, '_blank');
  };

  return (
    <div className="container mx-auto p-8 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        🛒 Tu Carrito de Compras
      </h1>

      {/* 5. Verificamos si el carrito está vacío */}
      {cartItems.length === 0 ? (
        <div className="text-center">
          <p className="text-xl text-gray-500 mb-4">Tu carrito está vacío.</p>
          <Link href="/carta" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700">
            Volver a la Carta
          </Link>
        </div>
      ) : (
        // 6. Si hay items, mostramos el resumen
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          
          {/* Columna Izquierda: Lista de Items */}
          <div className="md:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 bg-white border rounded-lg shadow-sm">
                <div>
                  <h2 className="text-lg font-semibold">{item.nombre}</h2>
                  <p className="text-gray-600">
                    {item.quantity} x ${item.precio} = <span className="font-bold">${item.quantity * item.precio}</span>
                  </p>
                </div>
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="text-red-500 hover:text-red-700"
                  aria-label="Quitar item"
                >
                  <FaTrash size={20} />
                </button>
              </div>
            ))}
            <button
              onClick={clearCart}
              className="text-sm text-gray-500 hover:text-red-500 mt-4"
            >
              Vaciar Carrito
            </button>
          </div>

          {/* Columna Derecha: Resumen y Finalizar */}
          <div className="md:col-span-1 bg-white p-6 rounded-lg shadow-lg h-fit sticky top-28">
            <h2 className="text-2xl font-bold mb-4 border-b pb-2">Resumen del Pedido</h2>
            
            <div className="flex justify-between text-lg mb-2">
              <span>Items Totales:</span>
              <span className="font-semibold">{totalItems}</span>
            </div>
            <div className="flex justify-between text-2xl font-bold mb-6">
              <span>Total a Pagar:</span>
              <span>${totalPrice}</span>
            </div>

            {/* 7. CAMPO DE DATOS ADICIONALES */}
            <div className="mb-6">
              <label htmlFor="datosAdicionales" className="block text-sm font-medium text-gray-700 mb-2">
                Instrucciones Especiales (ej: sin kanikama, extra soya)
              </label>
              <textarea
                id="datosAdicionales"
                value={datosAdicionales}
                onChange={(e) => setDatosAdicionales(e.target.value)}
                rows={3}
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm"
                placeholder="Escribe tus peticiones aquí..."
              />
            </div>

            {/* 8. BOTÓN DE WHATSAPP */}
            <button
              onClick={handleFinalizarPedido}
              className="w-full bg-green-500 text-white text-lg font-bold py-3 rounded-lg shadow hover:bg-green-600 transition-all"
            >
              Finalizar Pedido por WhatsApp
            </button>
          </div>

        </div>
      )}
    </div>
  );
}