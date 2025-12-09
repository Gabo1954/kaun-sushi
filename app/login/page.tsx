'use client'; 

import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from '@/lib/SupabaseClient';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function LoginPage() {
  const router = useRouter();

  // "Listener" de autenticación para redirigir
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      
      if (event === 'SIGNED_IN') {
        // Al Iniciar Sesión, redirigimos a /admin
        router.push('/admin');
      }

    });

    // "Limpiamos" el listener
    return () => subscription.unsubscribe();
  }, [router]); 

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center mb-6">
          Iniciar Sesión - Panel Admin
        </h1>
        
        {/* Componente de Login de Supabase */}
        <Auth
          supabaseClient={supabase}
          appearance={{ theme: ThemeSupa }}
          providers={[]} 
          theme="light"
          
          // --- ✅ CORRECCIÓN DE SEGURIDAD ---
          view="sign_in"     // Muestra solo la vista de "Iniciar Sesión"
          showLinks={false}  // Oculta el enlace de "Registrarse"
          // ---------------------------------
          
          localization={{
            variables: {
              sign_in: {
                email_label: 'Tu correo electrónico',
                password_label: 'Tu contraseña',
                button_label: 'Iniciar Sesión',
                social_provider_text: 'Iniciar con {{provider}}',
                link_text: '¿Ya tienes cuenta? Inicia sesión', // Este link ya no se muestra, pero lo dejamos por si acaso
              },
              // Ya no es necesario traducir 'sign_up'
            },
          }}
        />
      </div>
    </div>
  );
}