"use server"

import { cookies } from 'next/headers'
import { createClient as createServerClient } from "@/lib/supabase/server"
import type { EntrepreneurData, SearchFilters } from "@/lib/types"

// Server-side functions for admin dashboard
export async function getAllEntrepreneurs() {
  try {
    const cookieStore = cookies()
    const supabase = createServerClient(cookieStore)

    const { data, error } = await supabase.from("entrepreneurs").select("*").order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching entrepreneurs:", error)
      return { success: false, error: error.message, data: [] }
    }

    return { success: true, data: data || [] }
  } catch (error) {
    console.error("Error in getAllEntrepreneurs:", error)
    return { success: false, error: "Error interno del servidor", data: [] }
  }
}

export async function getEntrepreneurById(id: string) {
  try {
    const cookieStore = cookies()
    const supabase = createServerClient(cookieStore)

    const { data, error } = await supabase.from("entrepreneurs").select("*").eq("id", id).single()

    if (error) {
      console.error("Error fetching entrepreneur:", error)
      return { success: false, error: error.message, data: null }
    }

    return { success: true, data }
  } catch (error) {
    console.error("Error in getEntrepreneurById:", error)
    return { success: false, error: "Error interno del servidor", data: null }
  }
}

export async function deleteEntrepreneur(id: string) {
  try {
    const cookieStore = cookies()
    const supabase = createServerClient(cookieStore)

    const { error } = await supabase.from("entrepreneurs").delete().eq("id", id)

    if (error) {
      console.error("Error deleting entrepreneur:", error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error) {
    console.error("Error in deleteEntrepreneur:", error)
    return { success: false, error: "Error interno del servidor" }
  }
}

export async function searchEntrepreneurs(query: string) {
  try {
    const cookieStore = cookies()
    const supabase = createServerClient(cookieStore)

    const { data, error } = await supabase
      .from("entrepreneurs")
      .select("*")
      .or(`nombres.ilike.%${query}%,apellidos.ilike.%${query}%,cedula.ilike.%${query}%,email.ilike.%${query}%`)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error searching entrepreneurs:", error)
      return { success: false, error: error.message, data: [] }
    }

    return { success: true, data: data || [] }
  } catch (error) {
    console.error("Error in searchEntrepreneurs:", error)
    return { success: false, error: "Error interno del servidor", data: [] }
  }
}

// Statistics functions
export async function getEntrepreneurStats() {
  try {
    const cookieStore = cookies()
    const supabase = createServerClient(cookieStore)

    // Get total count
    const { count: totalCount, error: countError } = await supabase
      .from("entrepreneurs")
      .select("*", { count: "exact", head: true })

    if (countError) {
      console.error("Error getting total count:", countError)
      return { success: false, error: countError.message }
    }

    // Get stats by gender
    const { data: genderStats, error: genderError } = await supabase
      .from("entrepreneurs")
      .select("genero")
      .not("genero", "is", null)

    if (genderError) {
      console.error("Error getting gender stats:", genderError)
      return { success: false, error: genderError.message }
    }

    // Get stats by parroquia
    const { data: parroquiaStats, error: parroquiaError } = await supabase
      .from("entrepreneurs")
      .select("parroquia")
      .not("parroquia", "is", null)

    if (parroquiaError) {
      console.error("Error getting parroquia stats:", parroquiaError)
      return { success: false, error: parroquiaError.message }
    }

    // Process stats
    const genderCounts =
      genderStats?.reduce((acc: any, item) => {
        acc[item.genero] = (acc[item.genero] || 0) + 1
        return acc
      }, {}) || {}

    const parroquiaCounts =
      parroquiaStats?.reduce((acc: any, item) => {
        acc[item.parroquia] = (acc[item.parroquia] || 0) + 1
        return acc
      }, {}) || {}

    return {
      success: true,
      stats: {
        total: totalCount || 0,
        byGender: genderCounts,
        byParroquia: parroquiaCounts,
      },
    }
  } catch (error) {
    return { success: false, error: "Error interno del servidor" }
  }
}

import { revalidatePath } from 'next/cache'

export async function updateEntrepreneur(data: any) {
  try {
    const cookieStore = cookies()
    const supabase = createServerClient(cookieStore)

    const { id } = data;
    if (!id) {
      return { success: false, error: "ID de emprendedor no proporcionado" };
    }

    // Transform data from form state to database schema
    const dbData = {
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
      nombre_empresa: data.commercialName || null, // Mapped from form
      mercantile_registry_year: data.mercantileRegistryYear, // Mapped from form
      actividad_economica: data.actividad_economica,
      sector_economico: data.sector_economico,
      tiempo_actividad: data.tiempo_actividad,
      numero_empleados: data.numero_empleados,
      ingresos_mensuales: data.ingresos_mensuales,
      fuente_financiamiento: data.fuente_financiamiento,
      metodo_pago: data.metodo_pago,
      banco: data.banco || null,
      numero_cuenta: data.numero_cuenta || null,
      necesidades_capacitacion: data.necesidades_capacitacion,
      otras_necesidades: data.otras_necesidades || null,
      observaciones: data.observaciones || null,
      has_bank_account: Boolean(data.hasBankAccount),
      has_active_credits: Boolean(data.hasActiveCredits),
      is_currently_operative: Boolean(data.isCurrentlyOperative),
      operation_location: data.operationLocation,
      social_networks: data.socialNetworks,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("entrepreneurs")
      .update(dbData)
      .eq("id", id);

    if (error) {
      console.error("Error updating entrepreneur:", error);
      return { success: false, error: error.message };
    }

    revalidatePath('/admin');
    revalidatePath(`/admin/edit/${id}`);
    return { success: true };

  } catch (error) {
    console.error("Error in updateEntrepreneur:", error);
    return { success: false, error: "Error interno del servidor" };
  }
}

