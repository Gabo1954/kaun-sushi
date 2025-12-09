import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="w-full bg-gray-900 text-gray-300 mt-12 py-10">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
        
        {/* Sección 1: Logo y Nombre */}
        <div>
          <h3 className="text-2xl font-bold text-white mb-2">🍣 Kaun Sushi</h3>
          <p className="text-gray-400">
            Delivery y Retiro en Local.
            <br />
            © {new Date().getFullYear()} Todos los derechos reservados.
          </p>

          {/* --- ENLACE DE ACCESO ADMIN AÑADIDO AQUÍ --- */}
          <Link 
            href="/admin" 
            className="text-sm text-gray-600 hover:text-gray-400 transition-colors mt-4 block"
            aria-label="Acceso al panel de administración"
          >
            [Acceso Admin]
          </Link>
          {/* -------------------------------------- */}

        </div>

        {/* Sección 2: Contacto y Ubicación */}
        <div>
          <h4 className="text-lg font-semibold text-white mb-3">Contacto y Ubicación</h4>
          <ul className="space-y-2">
            <li>
              <p><strong>Dirección:</strong> Av. Siempre Viva 123, Springfield</p>
            </li>
            <li>
              <p><strong>Teléfono/WhatsApp:</strong> +56 9 1234 5678</p>
            </li>
          </ul>
        </div>

        {/* Sección 3: Horarios y Redes */}
        <div>
          <h4 className="text-lg font-semibold text-white mb-3">Horarios</h4>
          <ul className="space-y-1 text-gray-400">
            <li>Martes a Jueves: 18:00 - 23:00</li>
            <li>Viernes y Sábado: 18:00 - 00:00</li>
            <li>Domingo: 17:00 - 23:00</li>
            <li>Lunes: Cerrado</li>
          </ul>
          {/* Links a Redes Sociales */}
          <div className="flex space-x-4 mt-4">
            <a href="#" target="_blank" className="hover:text-white">Instagram</a>
            <a href="#" target="_blank" className="hover:text-white">Facebook</a>
            <a href="#" target="_blank" className="hover:text-white">TikTok</a>
          </div>
        </div>

      </div>
    </footer>
  );
}