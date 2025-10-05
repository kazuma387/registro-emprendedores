"use server";

import { createClient } from '@supabase/supabase-js';

// Esta acciÃ³n requiere privilegios de administrador y solo debe usarse en un entorno de servidor seguro.
// AsegÃºrate de que SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY estÃ©n configuradas en tus variables de entorno.
export async function checkIfAuthUserExists(email: string): Promise<boolean> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error("Las credenciales de administrador de Supabase no estÃ¡n configuradas.");
    // Falla de forma segura: en caso de mala configuraciÃ³n, es mÃ¡s seguro prevenir el registro.
    return true;
  }

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );

  try {
    // Llama a la funciÃ³n RPC que creamos en la base de datos.
    const { data, error } = await supabaseAdmin.rpc('get_user_id_by_email', {
      user_email: email,
    });

    if (error) {
      // Si hay un error en la llamada RPC, lo registramos y bloqueamos el registro por seguridad.
      console.error("Error al llamar a la funciÃ³n RPC para verificar el usuario:", error.message);
      return true;
    }

    // La RPC devuelve un array. Si el array tiene elementos (longitud > 0), significa que encontrÃ³ un usuario.
    // Si estÃ¡ vacÃ­o, el usuario no existe en auth.users.
    return data && data.length > 0;

  } catch (err) {
    console.error("Error inesperado en checkIfAuthUserExists:", err);
    return true; // Falla de forma segura en errores inesperados.
  }
}
