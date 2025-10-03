"use server";

import { createClient } from '@supabase/supabase-js';

// Esta acciÃ³n requiere privilegios de administrador y solo debe usarse en un entorno de servidor seguro.
// AsegÃºrate de que SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY estÃ©n configuradas en tus variables de entorno.
export async function checkIfAuthUserExists(email: string): Promise<boolean> {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error("Las credenciales de administrador de Supabase no estÃ¡n configuradas.");
    // Falla de forma segura: en caso de mala configuraciÃ³n, es mÃ¡s seguro prevenir el registro.
    return true;
  }

  const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );

  try {
    const { data, error } = await supabaseAdmin.auth.admin.getUserByEmail(email);

    if (error) {
      if (error.message === 'User not found') {
        return false; // El usuario no existe, que es lo que queremos para permitir el registro.
      }
      // Para otros errores, los registramos pero bloqueamos el registro por seguridad.
      console.error("Error al verificar la existencia del usuario:", error.message);
      return true;
    }

    // Si 'data.user' existe, el usuario fue encontrado.
    return !!data.user;

  } catch (err) {
    console.error("Error inesperado en checkIfAuthUserExists:", err);
    return true; // Falla de forma segura en errores inesperados.
  }
}
