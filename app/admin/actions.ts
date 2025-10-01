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

    // Get stats by state
    const { data: stateStats, error: stateError } = await supabase
      .from("entrepreneurs")
      .select("estado")
      .not("estado", "is", null)

    if (stateError) {
      console.error("Error getting state stats:", stateError)
      return { success: false, error: stateError.message }
    }

    // Process stats
    const genderCounts =
      genderStats?.reduce((acc: any, item) => {
        acc[item.genero] = (acc[item.genero] || 0) + 1
        return acc
      }, {}) || {}

    const stateCounts =
      stateStats?.reduce((acc: any, item) => {
        acc[item.estado] = (acc[item.estado] || 0) + 1
        return acc
      }, {}) || {}

    return {
      success: true,
      stats: {
        total: totalCount || 0,
        byGender: genderCounts,
        byState: stateCounts,
      },
    }
  } catch (error) {
    console.error("Error in getEntrepreneurStats:", error)
    return { success: false, error: "Error interno del servidor" }
  }
}
