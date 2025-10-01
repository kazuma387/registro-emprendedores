'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { LogOut } from "lucide-react"

// Define a type for the entrepreneur data we expect
interface EntrepreneurStatus {
  registrationNumber: string;
  fullName: string;
  cedula: string;
  creationDate: string;
}

export default function StatusPage() {
  const router = useRouter()
  const [status, setStatus] = useState<EntrepreneurStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSigningOut, setIsSigningOut] = useState(false)

  useEffect(() => {
    const fetchEntrepreneurData = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        router.push('/auth/login') // Should be handled by middleware, but as a fallback
        return
      }

      try {
        const { data, error } = await supabase
          .from('entrepreneurs')
          .select('id, nombres, apellidos, cedula, created_at')
          .eq('user_id', user.id)
          .single()

        if (error) throw new Error("No se encontró un registro de emprendimiento asociado a su cuenta.")

        if (data) {
          setStatus({
            registrationNumber: `EMP-${data.id.slice(0, 8).toUpperCase()}`,
            fullName: `${data.nombres} ${data.apellidos}`,
            cedula: data.cedula,
            creationDate: new Date(data.created_at).toLocaleDateString('es-VE'),
          })
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchEntrepreneurData()
  }, [router])

  const handleSignOut = async () => {
    setIsSigningOut(true)
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
      router.push("/")
    } catch (error) {
      console.error("Sign out error", error)
    } finally {
      setIsSigningOut(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Cargando información...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
      <Card className="max-w-lg w-full text-center shadow-lg">
        <CardHeader>
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl text-green-600">✅</span>
          </div>
          <CardTitle className="text-2xl text-gray-800">Registro Encontrado</CardTitle>
          <CardDescription>Ya se encuentra registrado en el sistema.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error ? (
            <p className="text-red-600">{error}</p>
          ) : status ? (
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-2">
              <div>
                <Label className="text-sm font-medium text-gray-500">Número de Registro</Label>
                <p className="font-mono text-lg text-green-700">{status.registrationNumber}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Nombre</Label>
                <p className="text-lg">{status.fullName}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Cédula</Label>
                <p className="text-lg">{status.cedula}</p>
              </div>
               <div>
                <Label className="text-sm font-medium text-gray-500">Fecha de Registro</Label>
                <p className="text-sm">{status.creationDate}</p>
              </div>
            </div>
          ) : null}
          <p className="text-sm text-gray-500">
            No puede volver a registrarse. Si necesita actualizar sus datos, por favor contacte a un administrador.
          </p>
          <Button variant="outline" onClick={handleSignOut} disabled={isSigningOut}>
            {isSigningOut ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                Cerrando sesión...
              </>
            ) : (
              <>
                <LogOut className="w-4 h-4 mr-2" />
                Cerrar Sesión
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
