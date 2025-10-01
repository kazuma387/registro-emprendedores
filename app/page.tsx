import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold">👥</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gradient">Registro de Emprendedores</h1>
                <p className="text-sm text-muted-foreground">República Bolivariana de Venezuela</p>
                <p className="text-xs text-muted-foreground">Alcaldía Bolivariana de Jesús Enrique Lossada</p>
                <p className="text-xs text-muted-foreground">Dirección de Desarrollo Social</p>
              </div>
            </div>
            <Badge variant="secondary" className="hidden sm:flex">
              Sistema Oficial
            </Badge>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Registra tu <span className="text-gradient">Emprendimiento</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Sistema oficial para el registro y seguimiento de emprendedores en Venezuela. Completa tu registro en 6
            pasos sencillos.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="text-lg px-8">
              <Link href="/registro">Comenzar Registro</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-lg px-8 bg-transparent">
              <Link href="/admin">Panel Administrativo</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <h3 className="text-3xl font-bold text-center mb-12">Características del Sistema</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="card-hover">
              <CardHeader>
                <div className="w-8 h-8 text-primary mb-2 text-2xl">📄</div>
                <CardTitle>Registro Completo</CardTitle>
                <CardDescription>Formulario de 6 pasos con validación en tiempo real</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Datos personales y demográficos</li>
                  <li>• Información geográfica</li>
                  <li>• Situación legal y operativa</li>
                  <li>• Evaluación de necesidades</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="card-hover">
              <CardHeader>
                <div className="w-8 h-8 text-primary mb-2 text-2xl">🛡️</div>
                <CardTitle>Seguro y Confiable</CardTitle>
                <CardDescription>Validación robusta y almacenamiento seguro de datos</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Validación de cédula venezolana</li>
                  <li>• Formato de teléfonos locales</li>
                  <li>• Verificación de RIF</li>
                  <li>• Datos encriptados</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="card-hover">
              <CardHeader>
                <div className="w-8 h-8 text-primary mb-2 text-2xl">📊</div>
                <CardTitle>Gestión Avanzada</CardTitle>
                <CardDescription>Herramientas de administración y exportación</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Búsqueda y filtros avanzados</li>
                  <li>• Exportación JSON/CSV</li>
                  <li>• Dashboard administrativo</li>
                  <li>• Reportes estadísticos</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t bg-card/50">
        <div className="container mx-auto max-w-4xl text-center">
          <p className="text-muted-foreground">
            © 2025 Sistema de Registro de Emprendedores - República Bolivariana de Venezuela
          </p>
          <p className="text-sm text-muted-foreground mt-2">Alcaldía Bolivariana de Jesús Enrique Lossada</p>
          <p className="text-sm text-muted-foreground">Dirección de Desarrollo Social</p>
        </div>
      </footer>
    </div>
  )
}
