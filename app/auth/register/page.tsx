"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { checkIfAuthUserExists } from "../actions"

export default function RegisterPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [warning, setWarning] = useState<string | null>(null) // New state for warnings
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const validateEmail = (emailInput: string) => {
    setWarning(null) // Clear warning on new input

    if (!emailInput) {
      setEmailError("El correo es requerido")
      return false
    }

    const emailRegex = /^[a-zA-Z0-9.!#$%&\'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
    if (!emailRegex.test(emailInput)) {
      setEmailError("Formato de correo inválido")
      return false
    }

    setEmailError(null) // Clear error if format is valid

    // Non-blocking check for common domains
    const commonDomains = ["gmail.com", "hotmail.com", "yahoo.com", "yahoo.es", "outlook.com"]
    const domain = emailInput.split("@")[1]?.toLowerCase()

    if (domain && !commonDomains.includes(domain)) {
      setWarning("Verifica que el dominio (ej: gmail.com) esté bien escrito.")
    }

    return true // Return true as long as format is valid
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateEmail(email)) {
      setIsLoading(false)
      return
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden")
      setIsLoading(false)
      return
    }

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres")
      setIsLoading(false)
      return
    }

    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const userExists = await checkIfAuthUserExists(email)
      if (userExists) {
        setError("Este correo ya está registrado. Por favor, inicie sesión.")
        setIsLoading(false)
        return
      }

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            role: "user",
          },
          emailRedirectTo: `${window.location.origin}/`,
        },
      })
      if (error) throw error
      router.push("/auth/register-success")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Ocurrió un error")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-blue-900 mb-2">Sistema de Registro de Emprendedores</h1>
          <p className="text-sm text-blue-700">Alcaldía Bolivariana de Jesús Enrique Lossada</p>
          <p className="text-sm text-blue-600">Dirección de Desarrollo Social</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-xl text-blue-900">Crear Cuenta</CardTitle>
            <CardDescription>Cree una nueva cuenta para continuar</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegister}>
              <div className="flex flex-col gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="email">Correo Electrónico</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@ejemplo.com"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      validateEmail(e.target.value)
                    }}
                    className={emailError ? "border-destructive" : ""}
                  />
                  {emailError && <p className="text-red-500 text-sm mt-1">{emailError}</p>}
                  {warning && !emailError && <p className="text-yellow-600 text-sm mt-1">{warning}</p>}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Contraseña</Label>
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="confirmPassword">Confirmar Contraseña</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
                {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>}
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                      Creando cuenta...
                    </div>
                  ) : (
                    "Crear Cuenta"
                  )}
                </Button>
              </div>
              <div className="mt-4 text-center text-sm">
                ¿Ya tiene una cuenta?{" "}
                <Link href="/auth/login" className="text-blue-600 hover:underline">
                  Iniciar Sesión
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
