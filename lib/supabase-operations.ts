import { cookies } from 'next/headers'
import { createClient } from "@/lib/supabase/server"
import type { EntrepreneurData } from "@/lib/types"

  const cookieStore = cookies()
  const supabase = createClient(cookieStore)

  // Get the current user
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError || !user) {
    throw new Error("Usuario no autenticado")
  }

  // Insert entrepreneur data
  const { data: result, error } = await supabase
    .from("entrepreneurs")
    .insert({
      ...data,
      user_id: user.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Error al guardar datos: ${error.message}`)
  }

  return result
}

  const cookieStore = cookies()
  const supabase = createClient(cookieStore)

  const { data, error } = await supabase.from("entrepreneurs").select("*").order("created_at", { ascending: false })

  if (error) {
    throw new Error(`Error al obtener datos: ${error.message}`)
  }

  return data
}

  const cookieStore = cookies()
  const supabase = createClient(cookieStore)

  const { data, error } = await supabase.from("entrepreneurs").select("*").eq("id", id).single()

  if (error) {
    throw new Error(`Error al obtener emprendedor: ${error.message}`)
  }

  return data
}

  const cookieStore = cookies()
  const supabase = createClient(cookieStore)

  const { data: result, error } = await supabase
    .from("entrepreneurs")
    .update({
      ...data,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single()

  if (error) {
    throw new Error(`Error al actualizar datos: ${error.message}`)
  }

  return result
}

export async function deleteEntrepreneurData(id: string) {
  const cookieStore = cookies()
  const supabase = createClient(cookieStore)

  const { error } = await supabase.from("entrepreneurs").delete().eq("id", id)

  if (error) {
    throw new Error(`Error al eliminar emprendedor: ${error.message}`)
  }

  return true
}
