export default function ContactoPage() {
  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
        Visítanos y Contáctanos
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        
        {/* Columna Izquierda: Mapa y Dirección */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">📍 Ubicación</h2>
          
          {/* Aquí irá el mapa de Google Maps */}
          <div className="h-64 bg-gray-300 rounded-lg flex items-center justify-center mb-4">
            <span className="text-gray-500">[Espacio para Google Maps]</span>
          </div>
          <p className="text-lg text-gray-700">
            Av. Siempre Viva 123, Springfield
            <br />
            (Al lado del local rojo)
          </p>
          <p className="mt-2 text-gray-600">
            Contamos con estacionamiento para retiro.
          </p>
        </div>

        {/* Columna Derecha: Horarios y Redes */}
        <div className="space-y-8">
          
          {/* Sección Horarios */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">⏰ Horarios de Atención</h2>
            <ul className="text-lg text-gray-700 space-y-2">
              <li><strong>Martes a Jueves:</strong> 18:00 - 23:00 hrs</li>
              <li><strong>Viernes y Sábado:</strong> 18:00 - 00:00 hrs</li>
              <li><strong>Domingo:</strong> 17:00 - 23:00 hrs</li>
              <li><strong>Lunes:</strong> Cerrado</li>
            </ul>
          </div>

          {/* Sección Redes Sociales */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">📱 Redes Sociales</h2>
            <div className="flex space-x-4">
              {/* Reemplaza '#' con tus links reales */}
              <a href="#" target="_blank" className="text-blue-600 hover:underline text-lg">
                Instagram
              </a>
              <a href="#" target="_blank" className="text-blue-600 hover:underline text-lg">
                Facebook
              </a>
              <a href="#" target="_blank" className="text-blue-600 hover:underline text-lg">
                TikTok
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}