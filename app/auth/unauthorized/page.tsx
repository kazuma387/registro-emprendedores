'use client'

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-red-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full text-center shadow-lg border-red-200">
        <CardHeader>
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl text-red-600">🚫</span>
          </div>
          <CardTitle className="text-2xl text-red-800">Acceso Denegado</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-700 mb-6">No tienes los permisos necesarios para acceder a esta página.</p>
          <Button asChild>
            <Link href="/">Volver a la página de inicio</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
