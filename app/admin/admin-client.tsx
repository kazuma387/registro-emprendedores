"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client" // Import missing client
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Users,
  Search,
  Download,
  MoreHorizontal,
  Eye,
  Trash2,
  BarChart3,
  FileText,
  Plus,
  Filter,
  LogOut,
} from "lucide-react"
import { deleteEntrepreneur, searchEntrepreneurs, getAllEntrepreneurs, // Keep getAllEntrepreneurs for refreshing data
  getEntrepreneurStats, // Keep getEntrepreneurStats for refreshing data
} from "@/app/admin/actions"
import type { EntrepreneurData, SearchFilters } from "@/lib/types"
import { venezuelanStates } from "@/lib/venezuela-data"
import { exportToExcel, exportToPDF } from "@/lib/export-utils"

interface AdminDashboardClientProps {
  initialEntrepreneurs: EntrepreneurData[];
  initialStats: {
    total: number;
    byGender: Record<string, number>;
    byState: Record<string, number>;
  };
}

export default function AdminDashboardClient({ initialEntrepreneurs, initialStats }: AdminDashboardClientProps) {
  const router = useRouter()
  const [entrepreneurs, setEntrepreneurs] = useState<EntrepreneurData[]>(initialEntrepreneurs)
  const [filteredEntrepreneurs, setFilteredEntrepreneurs] = useState<EntrepreneurData[]>(initialEntrepreneurs)
  const [searchQuery, setSearchQuery] = useState("")
  const [filters, setFilters] = useState<SearchFilters>({
    state: "all",
    hasEntrepreneurship: "all",
    isLegallyConstituted: "all",
    isCurrentlyOperative: "all",
    educationLevel: "all",
    gender: "all",
  })
  const [selectedEntrepreneur, setSelectedEntrepreneur] = useState<any | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [stats, setStats] = useState(initialStats) // Use initialStats
  const [isLoading, setIsLoading] = useState(false) // No longer loading initially
  const [error, setError] = useState<string | null>(null)
  const [isSigningOut, setIsSigningOut] = useState(false)

  // Remove useEffect for loadData()

  useEffect(() => {
    applyFilters()
  }, [entrepreneurs, searchQuery, filters])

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

  const loadData = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const [entrepreneursResult, statsResult] = await Promise.all([getAllEntrepreneurs(), getEntrepreneurStats()])

      if (entrepreneursResult.success) {
        const transformedData = entrepreneursResult.data.map((item: any) => ({
          // Derived fields for frontend
          registrationNumber: `EMP-${item.id.slice(0, 8).toUpperCase()}`,
          fullName: `${item.nombres} ${item.apellidos}`,

          // From SQL Schema
          id: item.id,
          created_at: item.created_at,
          updated_at: item.updated_at,

          // Step 1: Registro Único de Emprendedor
          cedula: item.cedula,
          nombres: item.nombres,
          apellidos: item.apellidos,
          fecha_nacimiento: item.fecha_nacimiento,
          telefono: item.telefono,
          email: item.email,

          // Step 2: Datos Demográficos
          genero: item.genero,
          estado_civil: item.estado_civil,
          nivel_educativo: item.nivel_educativo,
          profesion: item.profesion || undefined,
          discapacidad: item.discapacidad,
          tipo_discapacidad: item.tipo_discapacidad || undefined,

          // Step 3: Ubicación Geográfica
          estado: item.estado,
          municipio: item.municipio,
          parroquia: item.parroquia,
          direccion: item.direccion,

          // Step 4: Situación Legal y Operativa
          situacion_legal: item.situacion_legal,
          rif: item.rif || undefined,
          nombre_empresa: item.nombre_empresa || undefined,
          actividad_economica: item.actividad_economica,
          sector_economico: item.sector_economico,
          tiempo_actividad: item.tiempo_actividad,
          numero_empleados: item.numero_empleados,

          // Step 5: Situación Financiera
          ingresos_mensuales: item.ingresos_mensuales,
          fuente_financiamiento: item.fuente_financiamiento,
          metodo_pago: item.metodo_pago,
          banco: item.banco || undefined,
          numero_cuenta: item.numero_cuenta || undefined,

          // Step 6: Evaluación de Necesidades
          necesidades_capacitacion: item.necesidades_capacitacion || [],
          otras_necesidades: item.otras_necesidades || undefined,
          observaciones: item.observaciones || undefined,

          user_id: item.user_id,
        }))

        setEntrepreneurs(transformedData)
      } else {
        setError(entrepreneursResult.error || "Error al cargar los datos")
      }

      if (statsResult.success) {
        setStats(statsResult.stats)
      }
    } catch (err) {
      setError("Error de conexión al cargar los datos")
      console.error("Error loading data:", err)
    } finally {
      setIsLoading(false)
    }
  }

  const applyFilters = async () => {
    let filtered = entrepreneurs

    if (searchQuery.trim()) {
      try {
        const searchResult = await searchEntrepreneurs(searchQuery)
        if (searchResult.success) {
          filtered = searchResult.data.map((item: any) => ({
            // Derived fields for frontend
            registrationNumber: `EMP-${item.id.slice(0, 8).toUpperCase()}`,
            fullName: `${item.nombres} ${item.apellidos}`,

            // From SQL Schema
            id: item.id,
            created_at: item.created_at,
            updated_at: item.updated_at,

            // Step 1: Registro Único de Emprendedor
            cedula: item.cedula,
            nombres: item.nombres,
            apellidos: item.apellidos,
            fecha_nacimiento: item.fecha_nacimiento,
            telefono: item.telefono,
            email: item.email,

            // Step 2: Datos Demográficos
            genero: item.genero,
            estado_civil: item.estado_civil,
            nivel_educativo: item.nivel_educativo,
            profesion: item.profesion || undefined,
            discapacidad: item.discapacidad,
            tipo_discapacidad: item.tipo_discapacidad || undefined,

            // Step 3: Ubicación Geográfica
            estado: item.estado,
            municipio: item.municipio,
            parroquia: item.parroquia,
            direccion: item.direccion,

            // Step 4: Situación Legal y Operativa
            situacion_legal: item.situacion_legal,
            rif: item.rif || undefined,
            nombre_empresa: item.nombre_empresa || undefined,
            actividadEconomica: item.actividad_economica,
            sectorEconomico: item.sector_economico,
            tiempoActividad: item.tiempo_actividad,
            numeroEmpleados: item.numero_empleados,

                      // Step 5: Situación Financiera
                      hasBankAccount: item.has_bank_account,
                      hasActiveCredits: item.has_active_credits,
                      ingresosMensuales: item.ingresos_mensuales,
                      fuenteFinanciamiento: item.fuente_financiamiento,
                      metodoPago: item.metodo_pago,
                      banco: item.banco || undefined,
                      numeroCuenta: item.numero_cuenta || undefined,
            // Step 6: Evaluación de Necesidades
            necesidades_capacitacion: item.necesidades_capacitacion || [],
            otras_necesidades: item.otras_necesidades || undefined,
            observaciones: item.observaciones || undefined,

            user_id: item.user_id,
          }))
        }
      } catch (err) {
        console.error("Error searching:", err)
        filtered = []
      }
    }

    // Apply additional filters
    filtered = filtered.filter((entrepreneur) => {
      if (filters.state !== "all" && entrepreneur.state !== filters.state) return false
      if (
        filters.hasEntrepreneurship !== "all" &&
        entrepreneur.hasEntrepreneurship !== (filters.hasEntrepreneurship === "true")
      )
        return false
      if (
        filters.isLegallyConstituted !== "all" &&
        entrepreneur.isLegallyConstituted !== (filters.isLegallyConstituted === "true")
      )
        return false
      if (
        filters.isCurrentlyOperative !== "all" &&
        entrepreneur.isCurrentlyOperative !== (filters.isCurrentlyOperative === "true")
      )
        return false
      if (filters.educationLevel !== "all" && entrepreneur.educationLevel !== filters.educationLevel) return false
      if (filters.gender !== "all" && entrepreneur.gender !== filters.gender) return false
      return true
    })

    setFilteredEntrepreneurs(filtered)
  }

  const handleExportExcel = async () => {
    try {
      await exportToExcel(filteredEntrepreneurs)
    } catch (error) {
      alert("Error al exportar datos: " + (error as Error).message)
    }
  }

  const handleExportPDF = async () => {
    try {
      await exportToPDF(filteredEntrepreneurs)
    } catch (error) {
      alert("Error al exportar datos: " + (error as Error).message)
    }
  }

  const handleDelete = async (registrationNumber: string) => {
    if (confirm("¿Está seguro de que desea eliminar este registro?")) {
      try {
        const entrepreneur = entrepreneurs.find((e) => e.registrationNumber === registrationNumber)
        if (!entrepreneur || !entrepreneur.id) {
          alert("Error: No se pudo encontrar el registro")
          return
        }

        const result = await deleteEntrepreneur(entrepreneur.id)
        if (result.success) {
          await loadData()
          alert("Registro eliminado exitosamente")
        } else {
          alert("Error al eliminar el registro: " + result.error)
        }
      } catch (error) {
        console.error("Error deleting entrepreneur:", error)
        alert("Error al eliminar el registro")
      }
    }
  }

  const clearFilters = () => {
    setSearchQuery("")
    setFilters({
      state: "all",
      hasEntrepreneurship: "all",
      isLegallyConstituted: "all",
      isCurrentlyOperative: "all",
      educationLevel: "all",
      gender: "all",
    })
    setShowFilters(false)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-VE")
  }

  const getStatusBadge = (entrepreneur: EntrepreneurData) => {
    if (entrepreneur.hasEntrepreneurship && entrepreneur.isCurrentlyOperative) {
      return <Badge className="bg-success/10 text-success border-success/20">Activo</Badge>
    }
    if (entrepreneur.hasEntrepreneurship && !entrepreneur.isCurrentlyOperative) {
      return <Badge variant="secondary">Pausado</Badge>
    }
    return <Badge variant="outline">Sin Emprendimiento</Badge>
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Cargando datos...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={loadData}>Reintentar</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Panel Administrativo</h1>
                <p className="text-sm text-muted-foreground">Gestión de Registros de Emprendedores</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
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
                          </Button>              <Button asChild>
                <Link href="/registro">
                  <Plus className="w-4 h-4 mr-2" />
                  Nuevo Registro
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Registros</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground">Emprendedores registrados</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Por Género</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Object.values(stats.byGender).reduce((a, b) => a + b, 0)}</div>
              <p className="text-xs text-muted-foreground">
                {Object.entries(stats.byGender)
                  .map(([key, value]) => `${key}: ${value}`)
                  .join(", ")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Por Estado</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Object.keys(stats.byState).length}</div>
              <p className="text-xs text-muted-foreground">Estados representados</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Filtrados</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{filteredEntrepreneurs.length}</div>
              <p className="text-xs text-muted-foreground">Registros mostrados</p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5" />
              Búsqueda y Filtros
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Label htmlFor="search">Buscar</Label>
                <Input
                  id="search"
                  placeholder="Buscar por nombre, cédula, email, registro..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
                  <Filter className="w-4 h-4 mr-2" />
                  Filtros
                </Button>
                <Button variant="outline" onClick={clearFilters}>
                  Limpiar
                </Button>
              </div>
            </div>

            {showFilters && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
                <div>
                  <Label>Estado</Label>
                  <Select value={filters.state} onValueChange={(value) => setFilters({ ...filters, state: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todos los estados" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos los estados</SelectItem>
                      {venezuelanStates.map((state) => (
                        <SelectItem key={state} value={state}>
                          {state}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Tiene Emprendimiento</Label>
                  <Select
                    value={filters.hasEntrepreneurship}
                    onValueChange={(value) => setFilters({ ...filters, hasEntrepreneurship: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="true">Sí</SelectItem>
                      <SelectItem value="false">No</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Estado Operativo</Label>
                  <Select
                    value={filters.isCurrentlyOperative}
                    onValueChange={(value) => setFilters({ ...filters, isCurrentlyOperative: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="true">Operativo</SelectItem>
                      <SelectItem value="false">No operativo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Export Actions */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="w-5 h-5" />
              Exportar Datos
            </CardTitle>
            <CardDescription>
              Exportar {filteredEntrepreneurs.length} registros{" "}
              {searchQuery || Object.keys(filters).some((key) => filters[key] !== "all") ? "filtrados" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Button onClick={handleExportExcel} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Exportar Excel
              </Button>
              <Button onClick={handleExportPDF} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Exportar PDF
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card>
          <CardHeader>
            <CardTitle>Registros de Emprendedores</CardTitle>
            <CardDescription>
              Mostrando {filteredEntrepreneurs.length} de {entrepreneurs.length} registros
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredEntrepreneurs.length === 0 ? (
              <Alert>
                <AlertDescription>
                  {entrepreneurs.length === 0
                    ? "No hay registros disponibles. Cree el primer registro."
                    : "No se encontraron registros que coincidan con los criterios de búsqueda."}
                </AlertDescription>
              </Alert>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Registro</TableHead>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Cédula</TableHead>
                      <TableHead>Estado Geográfico</TableHead>
                      <TableHead>Estado del Emprendimiento</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEntrepreneurs.map((entrepreneur) => (
                      <TableRow key={entrepreneur.id}>
                        <TableCell className="font-mono text-sm">{entrepreneur.registrationNumber}</TableCell>
                        <TableCell className="font-medium">{entrepreneur.fullName}</TableCell>
                        <TableCell>{entrepreneur.cedula}</TableCell>
                        <TableCell>{entrepreneur.state}</TableCell>
                        <TableCell>{getStatusBadge(entrepreneur)}</TableCell>
                        <TableCell>{formatDate(entrepreneur.creationDate)}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem key="view-details" onClick={() => setSelectedEntrepreneur(entrepreneur)}>
                                <Eye className="mr-2 h-4 w-4" />
                                Ver detalles
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                key="delete-entrepreneur"
                                onClick={() => handleDelete(entrepreneur.registrationNumber)}
                                className="text-destructive"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Eliminar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={!!selectedEntrepreneur} onOpenChange={() => setSelectedEntrepreneur(null)}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Detalles del Emprendedor</DialogTitle>
              <DialogDescription>
                Información completa del registro {selectedEntrepreneur?.registrationNumber}
              </DialogDescription>
            </DialogHeader>

            {selectedEntrepreneur && (
              <div className="space-y-6">
                {/* Personal Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Información Personal</CardTitle>
                  </CardHeader>
                  <CardContent className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium">Nombre Completo</Label>
                      <p className="text-sm">{selectedEntrepreneur.fullName}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Cédula</Label>
                      <p className="text-sm">{selectedEntrepreneur.cedula}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Email</Label>
                      <p className="text-sm">{selectedEntrepreneur.email}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Teléfono</Label>
                      <p className="text-sm">{selectedEntrepreneur.telefono}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Fecha de Nacimiento</Label>
                      <p className="text-sm">{formatDate(selectedEntrepreneur.fecha_nacimiento)}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Género</Label>
                      <p className="text-sm capitalize">{selectedEntrepreneur.genero}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Estado Civil</Label>
                      <p className="text-sm capitalize">{selectedEntrepreneur.estado_civil}</p>
                    </div>
                    {selectedEntrepreneur.profesion && (
                      <div>
                        <Label className="text-sm font-medium">Profesión</Label>
                        <p className="text-sm">{selectedEntrepreneur.profesion}</p>
                      </div>
                    )}
                    <div>
                      <Label className="text-sm font-medium">Discapacidad</Label>
                      <p className="text-sm">{selectedEntrepreneur.discapacidad ? "Sí" : "No"}</p>
                    </div>
                    {selectedEntrepreneur.discapacidad && selectedEntrepreneur.tipo_discapacidad && (
                      <div>
                        <Label className="text-sm font-medium">Tipo de Discapacidad</Label>
                        <p className="text-sm">{selectedEntrepreneur.tipo_discapacidad}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Location */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Ubicación</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">
                      {selectedEntrepreneur.parroquia}, {selectedEntrepreneur.municipio}, {selectedEntrepreneur.estado}
                    </p>
                    <div>
                      <Label className="text-sm font-medium">Dirección Completa</Label>
                      <p className="text-sm">{selectedEntrepreneur.direccion}</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Business Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Información del Emprendimiento</CardTitle>
                  </CardHeader>
                  <CardContent className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium">Situación Legal</Label>
                      <p className="text-sm">{selectedEntrepreneur.situacion_legal}</p>
                    </div>
                    {selectedEntrepreneur.nombre_empresa && (
                      <div>
                        <Label className="text-sm font-medium">Nombre Comercial</Label>
                        <p className="text-sm">{selectedEntrepreneur.nombre_empresa}</p>
                      </div>
                    )}
                    {selectedEntrepreneur.rif && (
                      <div>
                        <Label className="text-sm font-medium">RIF</Label>
                        <p className="text-sm">{selectedEntrepreneur.rif}</p>
                      </div>
                    )}
                    <div>
                      <Label className="text-sm font-medium">Actividad Económica</Label>
                      <p className="text-sm">{selectedEntrepreneur.actividad_economica}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Sector Económico</Label>
                      <p className="text-sm">{selectedEntrepreneur.sector_economico}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Tiempo de Actividad</Label>
                      <p className="text-sm">{selectedEntrepreneur.tiempo_actividad}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Número de Empleados</Label>
                      <p className="text-sm">{selectedEntrepreneur.numero_empleados}</p>
                    </div>
                    {selectedEntrepreneur.socialNetworks && (
                      <div>
                        <Label className="text-sm font-medium">Redes Sociales</Label>
                        <p className="text-sm whitespace-pre-wrap">{selectedEntrepreneur.socialNetworks}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Financial Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Información Financiera</CardTitle>
                  </CardHeader>
                  <CardContent className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium">Tiene Cuenta Bancaria</Label>
                      <p className="text-sm">{selectedEntrepreneur.hasBankAccount ? "Sí" : "No"}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Tiene Créditos Activos</Label>
                      <p className="text-sm">{selectedEntrepreneur.hasActiveCredits ? "Sí" : "No"}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Ingresos Mensuales</Label>
                      <p className="text-sm">{selectedEntrepreneur.ingresos_mensuales}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Fuente de Financiamiento</Label>
                      <p className="text-sm">{selectedEntrepreneur.fuente_financiamiento}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Métodos de Pago</Label>
                      <p className="text-sm">{selectedEntrepreneur.metodo_pago}</p>
                    </div>
                    {selectedEntrepreneur.banco && (
                      <div>
                        <Label className="text-sm font-medium">Banco</Label>
                        <p className="text-sm">{selectedEntrepreneur.banco}</p>
                      </div>
                    )}
                    {selectedEntrepreneur.numero_cuenta && (
                      <div>
                        <Label className="text-sm font-medium">Número de Cuenta</Label>
                        <p className="text-sm">{selectedEntrepreneur.numero_cuenta}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Training Needs */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Necesidades de Capacitación</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedEntrepreneur.necesidades_capacitacion && selectedEntrepreneur.necesidades_capacitacion.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selectedEntrepreneur.necesidades_capacitacion.map((need) => (
                          <Badge key={need} variant="secondary">
                            {need}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No se especificaron necesidades de capacitación.</p>
                    )}
                    {selectedEntrepreneur.otras_necesidades && (
                      <div className="mt-4">
                        <Label className="text-sm font-medium">Otras Necesidades</Label>
                        <p className="text-sm mt-1">{selectedEntrepreneur.otras_necesidades}</p>
                      </div>
                    )}
                    {selectedEntrepreneur.observaciones && (
                      <div className="mt-4">
                        <Label className="text-sm font-medium">Observaciones Adicionales</Label>
                        <p className="text-sm mt-1 whitespace-pre-wrap">{selectedEntrepreneur.observaciones}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
