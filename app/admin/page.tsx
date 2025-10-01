import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { createClient } from "@/lib/supabase/server"
import AdminDashboardClient from "./admin-client"
import { getAllEntrepreneurs, getEntrepreneurStats } from "./actions" // Import server actions

export default async function AdminPage() {
  const cookieStore = cookies()
  const supabase = createClient(cookieStore)

  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error || !user) {
      redirect("/auth/login")
    }

    // Fetch initial data using server actions
    const [entrepreneursResult, statsResult] = await Promise.all([
      getAllEntrepreneurs(),
      getEntrepreneurStats(),
    ])

    if (!entrepreneursResult.success || !statsResult.success) {
      // Handle error, maybe redirect to an error page or show a message
      console.error("Error fetching initial admin data:", entrepreneursResult.error, statsResult.error)
      redirect("/auth/login") // Or a more appropriate error handling
    }

    const initialEntrepreneurs = entrepreneursResult.data
    const initialStats = statsResult.stats

    return (
      <AdminDashboardClient
        initialEntrepreneurs={initialEntrepreneurs}
        initialStats={initialStats}
      />
    )
  } catch (error) {
    // If there's any error with auth or data fetching, redirect to login
    console.error("AdminPage error:", error)
    redirect("/auth/login")
  }
}
