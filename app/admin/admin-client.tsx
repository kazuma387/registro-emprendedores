"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  Users,
  Search,
  Download,
  Eye,
  Trash2,
  BarChart3,
  FileText,
  Filter,
  LogOut,
  Edit,
} from "lucide-react"
import { deleteEntrepreneur, searchEntrepreneurs, getAllEntrepreneurs, getEntrepreneurStats } from "@/app/admin/actions"
import type { EntrepreneurData } from "@/lib/types"
import { venezuelanStates, municipalitiesByState, parishesByMunicipality } from "@/lib/venezuela-data"
import { exportTableToPDF, exportFichaToPDF } from "@/lib/export-utils"

interface AdminDashboardClientProps {
  initialEntrepreneurs: any[];
  initialStats: {
    total: number;
    byGender: Record<string, number>;
    byParroquia: Record<string, number>;
  };
}

const transformEntrepreneurData = (item: any): EntrepreneurData => ({
  registrationNumber: `EMP-${item.id.slice(0, 8).toUpperCase()}`,
  fullName: [item.nombres, item.apellidos].filter(Boolean).join(" ") || "Nombre no disponible",
  id: item.id,
  created_at: item.created_at,
  updated_at: item.updated_at,
  cedula: item.cedula,
  nombres: item.nombres,
  apellidos: item.apellidos,
  fecha_nacimiento: item.fecha_nacimiento,
  telefono: item.telefono,
  email: item.email,
  genero: item.genero,
  estado_civil: item.estado_civil,
  nivel_educativo: item.nivel_educativo,
  profesion: item.profesion || undefined,
  discapacidad: item.discapacidad,
  tipo_discapacidad: item.tipo_discapacidad || undefined,
  estado: item.estado,
  municipio: item.municipio,
  parroquia: item.parroquia,
  direccion: item.direccion,
  tiene_emprendimiento: item.tiene_emprendimiento,
  situacion_legal: item.situacion_legal,
  rif: item.rif || undefined,
  nombre_empresa: item.nombre_empresa || undefined,
  actividad_economica: item.actividad_economica,
  sector_economico: item.sector_economico,
  tiempo_actividad: item.tiempo_actividad,
  numero_empleados: item.numero_empleados,
  has_bank_account: item.has_bank_account,
  has_active_credits: item.has_active_credits,
  ingresos_mensuales: item.ingresos_mensuales,
  fuente_financiamiento: item.fuente_financiamiento,
  metodo_pago: item.metodo_pago,
  banco: item.banco || undefined,
  numero_cuenta: item.numero_cuenta || undefined,
  necesidades_capacitacion: item.necesidades_capacitacion || [],
  otras_necesidades: item.otras_necesidades || undefined,
  observaciones: item.observaciones || undefined,
  user_id: item.user_id,
});

export default function AdminDashboardClient({ initialEntrepreneurs: rawInitialEntrepreneurs, initialStats }: AdminDashboardClientProps) {
  const router = useRouter()
  const transformedInitialData = rawInitialEntrepreneurs.map(transformEntrepreneurData);

  const [entrepreneurs, setEntrepreneurs] = useState<EntrepreneurData[]>(transformedInitialData)
  const [filteredEntrepreneurs, setFilteredEntrepreneurs] = useState<EntrepreneurData[]>(transformedInitialData)
  const [searchQuery, setSearchQuery] = useState("")
  const [filters, setFilters] = useState({
    state: "all",
    municipality: "all",
    parish: "all",
    situacion_legal: "all",
    educationLevel: "all",
    gender: "all",
  });
  const [municipalityOptions, setMunicipalityOptions] = useState<string[]>([]);
  const [parishOptions, setParishOptions] = useState<string[]>([]);
  const [selectedEntrepreneur, setSelectedEntrepreneur] = useState<EntrepreneurData | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [stats, setStats] = useState(initialStats)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [loadingEditId, setLoadingEditId] = useState<string | null>(null)
  const [loadingDeleteId, setLoadingDeleteId] = useState<string | null>(null)

  useEffect(() => {
    if (filters.state === "all") {
      setMunicipalityOptions([]);
      setParishOptions([]);
    } else {
      setMunicipalityOptions(municipalitiesByState[filters.state] || []);
    }

    if (filters.municipality === "all") {
      setParishOptions([]);
    } else {
      setParishOptions(parishesByMunicipality[filters.municipality] || []);
    }
  }, [filters.state, filters.municipality]);

  useEffect(() => {
    let filtered = entrepreneurs;

    filtered = filtered.filter((entrepreneur) => {
      if (filters.state !== "all" && entrepreneur.estado !== filters.state) return false;
      if (filters.municipality !== "all" && entrepreneur.municipio !== filters.municipality) return false;
      if (filters.parish !== "all" && entrepreneur.parroquia !== filters.parish) return false;
      if (filters.situacion_legal !== "all" && entrepreneur.situacion_legal !== filters.situacion_legal) return false;
      if (filters.educationLevel !== "all" && entrepreneur.nivel_educativo !== filters.educationLevel) return false;
      if (filters.gender !== "all" && entrepreneur.genero !== filters.gender) return false;
      return true;
    });

    setFilteredEntrepreneurs(filtered);
  }, [entrepreneurs, filters]);

  useEffect(() => {
    const handleSearch = async () => {
      if (searchQuery.trim()) {
        setIsLoading(true);
        try {
          const searchResult = await searchEntrepreneurs(searchQuery);
          if (searchResult.success) {
            const transformed = searchResult.data.map(transformEntrepreneurData);
            setEntrepreneurs(transformed);
          } else {
            setError(searchResult.error || "Error en la búsqueda");
            setEntrepreneurs([]);
          }
        } catch (err) {
          console.error("Error searching:", err);
          setError("Error de conexión al buscar");
          setEntrepreneurs([]);
        } finally {
          setIsLoading(false);
        }
      } else {
        loadData();
      }
    };

    const debounceTimer = setTimeout(() => {
      handleSearch();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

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
        const transformedData = entrepreneursResult.data.map(transformEntrepreneurData)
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

  const handleExportPDF = async () => {
    try {
      await exportTableToPDF(filteredEntrepreneurs)
    } catch (error) {
      alert("Error al exportar datos: " + (error as Error).message)
    }
  }

  const handleExportFicha = async (entrepreneur: EntrepreneurData | null) => {
    if (!entrepreneur) {
      alert("No se ha seleccionado ningún emprendedor.");
      return;
    }
    try {
      await exportFichaToPDF(entrepreneur);
    } catch (error) {
      alert("Error al exportar la ficha: " + (error as Error).message);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("¿Está seguro de que desea eliminar este registro?")) {
      setLoadingDeleteId(id);
      try {
        const result = await deleteEntrepreneur(id)
        if (result.success) {
          await loadData()
          alert("Registro eliminado exitosamente")
        } else {
          alert("Error al eliminar el registro: " + result.error)
        }
      } catch (error) {
        console.error("Error deleting entrepreneur:", error)
        alert("Error al eliminar el registro")
      } finally {
        setLoadingDeleteId(null);
      }
    }
  }

  const clearFilters = () => {
    setSearchQuery("")
    setFilters({
      state: "all",
      municipality: "all",
      parish: "all",
      situacion_legal: "all",
      educationLevel: "all",
      gender: "all",
    })
    setShowFilters(false)
  }

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "N/A"
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return "Fecha inválida"
    return date.toLocaleDateString("es-VE", { timeZone: 'UTC' })
  }

  const getStatusBadge = (entrepreneur: EntrepreneurData) => {
    switch (entrepreneur.situacion_legal) {
      case "No tiene emprendimiento":
        return <Badge variant="outline">Sin Emprendimiento</Badge>;
      case "Informal":
        return <Badge variant="secondary">Informal</Badge>;
      case "Legalmente Constituido":
        return <Badge className="bg-success/10 text-success border-success/20">Constituido</Badge>;
      default:
        return <Badge variant="destructive">{entrepreneur.situacion_legal || "N/A"}</Badge>;
    }
  }

  if (isLoading && filteredEntrepreneurs.length === 0) {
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
              <img src="https://i.imgur.com/ORK6EMJ.png" alt="Logo" className="w-10 h-10 rounded-lg" />
              <div>
                <h1 className="text-xl font-bold">Panel Administrativo</h1>
                <p className="text-sm text-muted-foreground">Gestión de Registros de Emprendedores</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleSignOut} disabled={isSigningOut}>
                {isSigningOut ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                    <span className="hidden sm:inline sm:ml-2">Cerrando sesión...</span>
                  </>
                ) : (
                  <>
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline sm:ml-2">Cerrar Sesión</span>
                  </>
                )}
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
              <CardTitle className="text-sm font-medium">Por Parroquia</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Object.keys(stats.byParroquia).length}</div>
              <p className="text-xs text-muted-foreground">Parroquias representadas</p>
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
                  <Select 
                    value={filters.state} 
                    onValueChange={(value) => setFilters({ ...filters, state: value, municipality: 'all', parish: 'all' })}
                  >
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
                  <Label>Municipio</Label>
                  <Select 
                    value={filters.municipality} 
                    onValueChange={(value) => setFilters({ ...filters, municipality: value, parish: 'all' })}
                    disabled={filters.state === 'all'}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Todos los municipios" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos los municipios</SelectItem>
                      {municipalityOptions.map((municipality) => (
                        <SelectItem key={municipality} value={municipality}>
                          {municipality}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Parroquia</Label>
                  <Select 
                    value={filters.parish} 
                    onValueChange={(value) => setFilters({ ...filters, parish: value })}
                    disabled={filters.municipality === 'all'}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Todas las parroquias" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas las parroquias</SelectItem>
                      {parishOptions.map((parish) => (
                        <SelectItem key={parish} value={parish}>
                          {parish}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Situación Legal</Label>
                  <Select
                    value={filters.situacion_legal}
                    onValueChange={(value) => setFilters({ ...filters, situacion_legal: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Todas" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas</SelectItem>
                      <SelectItem value="Legalmente Constituido">Constituido</SelectItem>
                      <SelectItem value="Informal">Informal</SelectItem>
                      <SelectItem value="No tiene emprendimiento">Sin Emprendimiento</SelectItem>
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
              {searchQuery || Object.values(filters).some((v) => v !== "all") ? "filtrados" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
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
                      <TableHead>Nombre Completo</TableHead>
                      <TableHead>Cédula</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEntrepreneurs.map((entrepreneur) => (
                      <TableRow key={entrepreneur.id}>
                        <TableCell className="font-mono text-sm">{entrepreneur.registrationNumber}</TableCell>
                        <TableCell className="font-medium">{entrepreneur.fullName}</TableCell>
                        <TableCell>{entrepreneur.cedula}</TableCell>
                        <TableCell>{getStatusBadge(entrepreneur)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => setSelectedEntrepreneur(entrepreneur)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setLoadingEditId(entrepreneur.id)
                                router.push(`/admin/edit/${entrepreneur.id}`)
                              }}
                              disabled={loadingEditId === entrepreneur.id}
                            >
                              {loadingEditId === entrepreneur.id ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
                              ) : (
                                <Edit className="h-4 w-4" />
                              )}
                            </Button>
                            <Button 
                              variant="destructive" 
                              size="sm" 
                              onClick={() => handleDelete(entrepreneur.id)}
                              disabled={loadingDeleteId === entrepreneur.id}
                            >
                              {loadingDeleteId === entrepreneur.id ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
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
              <div className="flex justify-between items-center">
                <div>
                  <DialogTitle>Detalles del Emprendedor</DialogTitle>
                  <DialogDescription>
                    Información completa del registro {selectedEntrepreneur?.registrationNumber}
                  </DialogDescription>
                </div>
                <Button variant="outline" onClick={() => handleExportFicha(selectedEntrepreneur)}>
                  <Download className="w-4 h-4 mr-2" />
                  Exportar Ficha
                </Button>
              </div>
            </DialogHeader>

            {selectedEntrepreneur && (
              <div className="space-y-6 p-4">
                {/* Personal Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Información Personal</CardTitle>
                  </CardHeader>
                  <CardContent className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <Label className="font-medium text-muted-foreground">Nombre Completo</Label>
                      <p>{selectedEntrepreneur.fullName}</p>
                    </div>
                    <div>
                      <Label className="font-medium text-muted-foreground">Cédula</Label>
                      <p>{selectedEntrepreneur.cedula}</p>
                    </div>
                    <div>
                      <Label className="font-medium text-muted-foreground">Email</Label>
                      <p>{selectedEntrepreneur.email}</p>
                    </div>
                    <div>
                      <Label className="font-medium text-muted-foreground">Teléfono</Label>
                      <p>{selectedEntrepreneur.telefono}</p>
                    </div>
                    <div>
                      <Label className="font-medium text-muted-foreground">Fecha de Nacimiento</Label>
                      <p>{formatDate(selectedEntrepreneur.fecha_nacimiento)}</p>
                    </div>
                    <div>
                      <Label className="font-medium text-muted-foreground">Género</Label>
                      <p className="capitalize">{selectedEntrepreneur.genero}</p>
                    </div>
                    <div>
                      <Label className="font-medium text-muted-foreground">Estado Civil</Label>
                      <p className="capitalize">{selectedEntrepreneur.estado_civil}</p>
                    </div>
                    {selectedEntrepreneur.profesion && (
                      <div>
                        <Label className="font-medium text-muted-foreground">Profesión</Label>
                        <p>{selectedEntrepreneur.profesion}</p>
                      </div>
                    )}
                    <div>
                      <Label className="font-medium text-muted-foreground">Discapacidad</Label>
                      <p>{selectedEntrepreneur.discapacidad ? "Sí" : "No"}</p>
                    </div>
                    {selectedEntrepreneur.discapacidad && selectedEntrepreneur.tipo_discapacidad && (
                      <div>
                        <Label className="font-medium text-muted-foreground">Tipo de Discapacidad</Label>
                        <p>{selectedEntrepreneur.tipo_discapacidad}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Location */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Ubicación Geográfica</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                     <div>
                        <Label className="font-medium text-muted-foreground">Ubicación</Label>
                        <p>{selectedEntrepreneur.estado}, {selectedEntrepreneur.municipio}, {selectedEntrepreneur.parroquia}</p>
                    </div>
                    <div>
                      <Label className="font-medium text-muted-foreground">Dirección Detallada</Label>
                      <p className="whitespace-pre-wrap">{selectedEntrepreneur.direccion}</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Business Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Información del Emprendimiento</CardTitle>
                  </CardHeader>
                  <CardContent className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <Label className="font-medium text-muted-foreground">¿Tiene Emprendimiento?</Label>
                      <p>{selectedEntrepreneur.tiene_emprendimiento ? "Sí" : "No"}</p>
                    </div>
                    <div>
                      <Label className="font-medium text-muted-foreground">Estado Actual</Label>
                      <div>{getStatusBadge(selectedEntrepreneur)}</div>
                    </div>
                    <div>
                      <Label className="font-medium text-muted-foreground">Situación Legal</Label>
                      <p>{selectedEntrepreneur.situacion_legal}</p>
                    </div>
                    {selectedEntrepreneur.nombre_empresa && (
                      <div>
                        <Label className="font-medium text-muted-foreground">Nombre Comercial</Label>
                        <p>{selectedEntrepreneur.nombre_empresa}</p>
                      </div>
                    )}
                    {selectedEntrepreneur.rif && (
                      <div>
                        <Label className="font-medium text-muted-foreground">RIF</Label>
                        <p>{selectedEntrepreneur.rif}</p>
                      </div>
                    )}
                    <div>
                      <Label className="font-medium text-muted-foreground">Actividad Económica</Label>
                      <p>{selectedEntrepreneur.actividad_economica}</p>
                    </div>
                    <div>
                      <Label className="font-medium text-muted-foreground">Sector Económico</Label>
                      <p>{selectedEntrepreneur.sector_economico}</p>
                    </div>
                    <div>
                      <Label className="font-medium text-muted-foreground">Tiempo de Actividad</Label>
                      <p>{selectedEntrepreneur.tiempo_actividad}</p>
                    </div>
                    <div>
                      <Label className="font-medium text-muted-foreground">Número de Empleados</Label>
                      <p>{selectedEntrepreneur.numero_empleados}</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Financial Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Información Financiera</CardTitle>
                  </CardHeader>
                  <CardContent className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <Label className="font-medium text-muted-foreground">Tiene Cuenta Bancaria</Label>
                      <p>{selectedEntrepreneur.has_bank_account ? "Sí" : "No"}</p>
                    </div>
                    <div>
                      <Label className="font-medium text-muted-foreground">Tiene Créditos Activos</Label>
                      <p>{selectedEntrepreneur.has_active_credits ? "Sí" : "No"}</p>
                    </div>
                    <div>
                      <Label className="font-medium text-muted-foreground">Ingresos Mensuales</Label>
                      <p>{selectedEntrepreneur.ingresos_mensuales}</p>
                    </div>
                    <div>
                      <Label className="font-medium text-muted-foreground">Fuente de Financiamiento</Label>
                      <p>{selectedEntrepreneur.fuente_financiamiento}</p>
                    </div>
                    <div>
                      <Label className="font-medium text-muted-foreground">Métodos de Pago</Label>
                      <p>{Array.isArray(selectedEntrepreneur.metodo_pago) ? selectedEntrepreneur.metodo_pago.join(", ") : selectedEntrepreneur.metodo_pago}</p>
                    </div>
                    {selectedEntrepreneur.banco && (
                      <div>
                        <Label className="font-medium text-muted-foreground">Banco</Label>
                        <p>{selectedEntrepreneur.banco}</p>
                      </div>
                    )}
                    {selectedEntrepreneur.numero_cuenta && (
                      <div>
                        <Label className="font-medium text-muted-foreground">Número de Cuenta</Label>
                        <p>{selectedEntrepreneur.numero_cuenta}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Training Needs */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Evaluación de Necesidades</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm">
                    {selectedEntrepreneur.necesidades_capacitacion && selectedEntrepreneur.necesidades_capacitacion.length > 0 ? (
                      <div className="mb-4">
                        <Label className="font-medium text-muted-foreground">Necesidades de Capacitación</Label>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {selectedEntrepreneur.necesidades_capacitacion.map((need) => (
                            <Badge key={need} variant="secondary">
                              {need}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No se especificaron necesidades de capacitación.</p>
                    )}
                    {selectedEntrepreneur.otras_necesidades && (
                      <div className="mt-4">
                        <Label className="font-medium text-muted-foreground">Otras Necesidades</Label>
                        <p className="mt-1 whitespace-pre-wrap">{selectedEntrepreneur.otras_necesidades}</p>
                      </div>
                    )}
                    {selectedEntrepreneur.observaciones && (
                      <div className="mt-4">
                        <Label className="font-medium text-muted-foreground">Observaciones Adicionales</Label>
                        <p className="mt-1 whitespace-pre-wrap">{selectedEntrepreneur.observaciones}</p>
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