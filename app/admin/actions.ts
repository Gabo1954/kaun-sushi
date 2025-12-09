'use server'; // ¡Esto lo marca como un Server Action!

import { createClient } from '@supabase/supabase-js';

// NOTA: Esta acción se ejecuta en el servidor, no en el navegador.

export async function createAdminUser(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  // 1. Validamos los datos
  if (!email || !password) {
    return { error: 'El correo y la contraseña son obligatorios.' };
  }
  if (password.length < 6) {
    return { error: 'La contraseña debe tener al menos 6 caracteres.' };
  }

  // 2. Obtenemos las llaves secretas desde las variables de entorno
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return { error: 'Faltan las variables de entorno del servidor.' };
  }

  // 3. Creamos un "cliente admin" de Supabase especial para esta acción
  const supabaseAdmin = createClient(supabaseUrl, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  // 4. Intentamos crear el usuario
  try {
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true, // Lo creamos ya confirmado
    });

    if (error) {
      console.error('Error de Supabase al crear usuario:', error.message);
      return { error: error.message };
    }

    return { success: `Usuario ${data.user.email} creado con éxito.` };

  } catch (e: any) {
    console.error('Error inesperado:', e.message);
    return { error: e.message };
  }
}