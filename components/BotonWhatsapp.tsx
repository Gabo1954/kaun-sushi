// Marcamos este componente como "Client Component"
// Es necesario para que los links de 'wa.me' funcionen 100% bien en Next.js
'use client';

// Importamos un ícono de WhatsApp (puedes cambiarlo si quieres)
import { FaWhatsapp } from 'react-icons/fa';

export default function BotonWhatsApp() {
  
  // --- ¡CONFIGURA ESTO! ---
  const numeroTelefono = "56912345678"; // Reemplaza con tu número (código de país + número)
  
  // Mensaje predeterminado basado en tus requisitos
  const mensajePredeterminado = `¡Hola CaunSushi! 🍣
Quiero hacer un pedido:

*Mi Nombre:* *Mi Pedido:* (ej: 1 Promo 30 piezas, 1 Ebi Cheese)
*Datos Adicionales:* (ej: sin cebollín, dirección de despacho, etc.)
*Total a Pagar:* (El cliente lo calculará manualmente por ahora)

¡Gracias!
`;

  // Codificamos el mensaje para que funcione en una URL
  const linkWhatsApp = `https://wa.me/${numeroTelefono}?text=${encodeURIComponent(mensajePredeterminado)}`;

  return (
    <a
      href={linkWhatsApp}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 p-4 bg-green-500 rounded-full shadow-lg hover:bg-green-600 transition-all duration-300 ease-in-out"
      aria-label="Pedir por WhatsApp"
    >
      {/* Usamos un ícono de WhatsApp. 
        Necesitaremos instalar 'react-icons' (ver siguiente paso)
      */}
      <FaWhatsapp size={32} className="text-white" />
    </a>
  );
}