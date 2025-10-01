import { createClient } from "@/lib/supabase/client"
import type { EntrepreneurData } from "@/lib/types"

export async function saveEntrepreneurData(
  data: EntrepreneurData,
): Promise<{ success: boolean; error?: string; id?: string }> {
  try {
    const supabase = createClient()

    // Check if user is authenticated
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return { success: false, error: "Usuario no autenticado" }
    }

    // Transform data to match database schema
    const dbData = {
      // Step 1: Registro Único
      cedula: data.cedula,
      nombres: data.fullName.split(' ')[0] || '',
      apellidos: data.fullName.split(' ').slice(1).join(' ') || '',
      fecha_nacimiento: data.fecha_nacimiento,
      telefono: data.telefono,
      email: data.email,

      // Step 2: Datos Demográficos
      genero: data.genero,
      estado_civil: data.estado_civil,
      nivel_educativo: data.nivel_educativo,
      profesion: data.profesion || null,
      discapacidad: data.discapacidad,
      tipo_discapacidad: data.tipo_discapacidad || null,

      // Step 3: Ubicación Geográfica
      estado: data.estado,
      municipio: data.municipio,
      parroquia: data.parroquia,
      direccion: data.direccion,

      // Step 4: Situación Legal y Operativa
      situacion_legal: data.situacion_legal,
      rif: data.rif || null,
      nombre_empresa: data.nombre_empresa || null,
      actividad_economica: data.actividad_economica,
      sector_economico: data.sector_economico,
      tiempo_actividad: data.tiempo_actividad,
      numero_empleados: data.numero_empleados,

      // Step 5: Situación Financiera
      has_bank_account: data.hasBankAccount,
      has_active_credits: data.hasActiveCredits,
      ingresos_mensuales: data.ingresos_mensuales,
      fuente_financiamiento: data.fuente_financiamiento,
      metodo_pago: data.metodo_pago,
      banco: data.banco || null,
      numero_cuenta: data.numero_cuenta || null,

      // Step 6: Evaluación de Necesidades
      necesidades_capacitacion: data.necesidades_capacitacion,
      otras_necesidades: data.otras_necesidades || null,
      observaciones: data.observaciones || null,

      // Metadata
      user_id: user.id,
    }

    const { data: result, error } = await supabase.from("entrepreneurs").insert(dbData).select("id").single()

    if (error) {
      // Handle unique constraint violation for 'cedula'
      if (error.code === '23505' && error.message.includes('cedula')) {
        return { success: false, error: "Usuario ya cuenta con un emprendimiento registrado y no puede registarse con otro" };
      }
      console.error("Error saving entrepreneur data:", error)
      return { success: false, error: error.message }
    }

    // If insertion is successful, update user metadata to mark as registered
    const { error: updateUserError } = await supabase.auth.updateUser({
      data: { has_registered: true },
    });

    if (updateUserError) {
      // Log the error, but don't block success since the main data was saved.
      console.error("Error updating user metadata:", updateUserError);
    }

    return { success: true, id: result.id }
  } catch (error) {
    console.error("Error in saveEntrepreneurData:", error)
    return { success: false, error: "Error interno del servidor" }
  }
}
