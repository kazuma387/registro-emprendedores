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
      user_id: user.id,
      cedula: data.cedula,
      nombres: data.nombres,
      apellidos: data.apellidos,
      fecha_nacimiento: data.fecha_nacimiento,
      telefono: data.telefono,
      email: data.email,
      genero: data.genero,
      estado_civil: data.estado_civil,
      nivel_educativo: data.nivel_educativo,
      profesion: data.profesion || null,
      discapacidad: Boolean(data.discapacidad),
      tipo_discapacidad: data.tipo_discapacidad || null,
      estado: data.estado,
      municipio: data.municipio,
      parroquia: data.parroquia,
      direccion: data.direccion,
      tiene_emprendimiento: data.tiene_emprendimiento,
      situacion_legal: data.situacion_legal,
      rif: data.rif || null,
      nombre_empresa: data.commercialName || null,
      mercantile_registry_year: data.mercantileRegistryYear,
      actividad_economica: data.actividad_economica,
      sector_economico: data.sector_economico,
      tiempo_actividad: data.tiempo_actividad,
      numero_empleados: data.numero_empleados,
      is_currently_operative: Boolean(data.isCurrentlyOperative),
      operation_location: data.operationLocation,
      social_networks: data.socialNetworks,
      ingresos_mensuales: data.ingresos_mensuales,
      fuente_financiamiento: data.fuente_financiamiento,
      metodo_pago: data.metodo_pago,
      banco: data.banco || null,
      numero_cuenta: data.numero_cuenta || null,
      has_bank_account: Boolean(data.hasBankAccount),
      has_active_credits: Boolean(data.hasActiveCredits),
      necesidades_capacitacion: data.necesidades_capacitacion,
      otras_necesidades: data.otras_necesidades || null,
      observaciones: data.observaciones || null,
    };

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
