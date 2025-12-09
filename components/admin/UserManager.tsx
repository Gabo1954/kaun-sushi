'use client';

import { useState } from 'react';
// Importamos la acción del servidor
import { createAdminUser } from '@/app/admin/actions'; 

export default function UserManager() {
  const [message, setMessage] = useState<{ error?: string; success?: string } | null>(null);

  const handleSubmit = async (formData: FormData) => {
    setMessage(null);
    const result = await createAdminUser(formData);
    setMessage(result);
    
    if (result.success) {
      (document.getElementById('create-user-form') as HTMLFormElement)?.reset();
    }
  };

  return (
    <section>
      <div className="mb-12 p-6 bg-white rounded-lg shadow border-2 border-red-500">
        <h2 className="text-2xl font-semibold mb-4 text-red-700">Panel de Super-Admin: Crear Usuario</h2>
        <p className="text-sm text-gray-600 mb-4">Crea una nueva cuenta de administrador. Esta persona tendrá permisos para crear y editar productos.</p>
        
        <form id="create-user-form" action={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email del Nuevo Admin</label>
            <input
              type="email"
              id="email"
              name="email"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Contraseña (mín. 6 caracteres)</label>
            <input
              type="password"
              id="password"
              name="password"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-red-600 text-white px-4 py-2 rounded-lg shadow font-medium hover:bg-red-700"
          >
            Crear Nuevo Administrador
          </button>
          {message?.success && <p className="text-green-600 text-center">{message.success}</p>}
          {message?.error && <p className="text-red-600 text-center">{message.error}</p>}
        </form>
      </div>
    </section>
  );
}