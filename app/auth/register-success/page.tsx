import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function RegisterSuccessPage() {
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
            <CardTitle className="text-xl text-green-700">¡Registro Exitoso!</CardTitle>
            <CardDescription>Verifique su correo electrónico para confirmar su cuenta</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-sm text-gray-600 mb-6">
              Se ha enviado un enlace de confirmación a su correo electrónico. Por favor, revise su bandeja de entrada y
              haga clic en el enlace para activar su cuenta antes de iniciar sesión.
            </p>
            <Button asChild>
              <Link href="/auth/login">Ir a Iniciar Sesión</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
