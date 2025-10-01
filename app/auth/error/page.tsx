import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>
}) {
  const params = await searchParams

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-blue-900 mb-2">Sistema de Registro de Emprendedores</h1>
          <p className="text-sm text-blue-700">Alcaldía Bolivariana de Jesús Enrique Lossada</p>
          <p className="text-sm text-blue-600">Dirección de Desarrollo Social</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-xl text-red-700">Error de Autenticación</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            {params?.error ? (
              <p className="text-sm text-red-600 mb-6">Error: {params.error}</p>
            ) : (
              <p className="text-sm text-red-600 mb-6">Ocurrió un error no especificado durante la autenticación.</p>
            )}
            <Button asChild>
              <Link href="/auth/login">Volver a Iniciar Sesión</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
