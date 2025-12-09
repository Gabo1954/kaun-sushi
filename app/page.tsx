export default function Home() {
  return (
    // 2. Eliminamos el <div> extra que rodeaba a <main>.
    //    Dejamos <main> como el contenedor principal.
    // 3. Agregamos tus clases de estilo (bg-zinc-50, font-sans) directamente al <main>.
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-zinc-50 font-sans">
      
      {/* 4. Ajustamos el color del texto para que se lea bien sobre el fondo claro */}
      <h1 className="text-4xl font-bold text-gray-900">
        🍣 Bienvenidos a Kaun Sushi 🍣
      </h1>
      
      {/* 5. Cambiamos text-gray-300 (muy claro) a text-gray-700 (legible) */}
      <p className="mt-4 text-lg text-gray-700">
        Nuestra nueva página web está en construcción.
      </p>
    </main>
  );
}