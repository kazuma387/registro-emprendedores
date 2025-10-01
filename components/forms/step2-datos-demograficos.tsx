"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Users, GraduationCap, Calendar } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import type { EntrepreneurData, ValidationError } from "@/lib/types"
import { validateStep2 } from "@/lib/validation"

interface Step2Props {
  data: Partial<EntrepreneurData>
  onDataChange: (data: Partial<EntrepreneurData>) => void
  onValidationChange: (errors: ValidationError[]) => void
}

export function Step2DatosDemograficos({ data, onDataChange, onValidationChange }: Step2Props) {
  const [currentStepErrors, setCurrentStepErrors] = useState<ValidationError[]>([])

  useEffect(() => {
    const validationErrors = validateStep2(data)
    if (JSON.stringify(validationErrors) !== JSON.stringify(currentStepErrors)) {
      setCurrentStepErrors(validationErrors)
      onValidationChange(validationErrors)
    }
  }, [data, onValidationChange, currentStepErrors])

  const handleInputChange = (field: keyof EntrepreneurData, value: string) => {
    onDataChange({ [field]: value })
  }

  const getFieldError = (field: string) => {
    return currentStepErrors.find((error) => error.field === field)?.message
  }

  const calculateAge = (birthDate: string) => {
    if (!birthDate) return null
    const today = new Date()
    const birth = new Date(birthDate)
    const age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      return age - 1
    }
    return age
  }

  const age = data.birthDate ? calculateAge(data.birthDate) : null

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold mb-2">Datos Demográficos</h3>
        <p className="text-muted-foreground">Proporcione información demográfica para completar su perfil</p>
      </div>

      {/* Birth Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Información de Nacimiento
          </CardTitle>
          <CardDescription>Ingrese su fecha de nacimiento para verificar la edad mínima requerida</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="fecha_nacimiento">Fecha de Nacimiento *</Label>
              <Input
                id="fecha_nacimiento"
                type="date"
                value={data.fecha_nacimiento || ""}
                onChange={(e) => handleInputChange("fecha_nacimiento", e.target.value)}
                className={getFieldError("fecha_nacimiento") ? "border-destructive" : ""}
                max={new Date().toISOString().split("T")[0]}
              />
              {getFieldError("fecha_nacimiento") && (
                <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                  <AlertDescription className="text-destructive text-sm">{getFieldError("fecha_nacimiento")}</AlertDescription>
                </Alert>
              )}
            </div>

            {age !== null && (
              <div>
                <Label>Edad Calculada</Label>
                <div className="mt-2">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      age >= 18 ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
                    }`}
                  >
                    {age} años {age >= 18 ? "✓" : "⚠️ Menor de edad"}
                  </span>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Gender Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Información Personal
          </CardTitle>
          <CardDescription>Seleccione su género e información demográfica</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="genero">Género *</Label>
            <Select value={data.genero || ""} onValueChange={(value) => handleInputChange("genero", value)}>
              <SelectTrigger className={getFieldError("genero") ? "border-destructive" : ""}>
                <SelectValue placeholder="Seleccione su género" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="masculino">Masculino</SelectItem>
                <SelectItem value="femenino">Femenino</SelectItem>
                <SelectItem value="otro">Otro</SelectItem>
                <SelectItem value="prefiero-no-decir">Prefiero no decir</SelectItem>
              </SelectContent>
            </Select>
            {getFieldError("genero") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">{getFieldError("genero")}</AlertDescription>
              </Alert>
            )}
          </div>

          <div>
            <Label htmlFor="estado_civil">Estado Civil *</Label>
            <Select value={data.estado_civil || ""} onValueChange={(value) => handleInputChange("estado_civil", value)}>
              <SelectTrigger className={getFieldError("estado_civil") ? "border-destructive" : ""}>
                <SelectValue placeholder="Seleccione su estado civil" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="soltero">Soltero(a)</SelectItem>
                <SelectItem value="casado">Casado(a)</SelectItem>
                <SelectItem value="divorciado">Divorciado(a)</SelectItem>
                <SelectItem value="viudo">Viudo(a)</SelectItem>
                <SelectItem value="union-estable-hecho">Unión Estable de Hecho</SelectItem>
              </SelectContent>
            </Select>
            {getFieldError("estado_civil") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">{getFieldError("estado_civil")}</AlertDescription>
              </Alert>
            )}
          </div>

          <div>
            <Label htmlFor="profesion">Profesión (Opcional)</Label>
            <Input
              id="profesion"
              placeholder="Ej: Ingeniero, Abogado, Comerciante"
              value={data.profesion || ""}
              onChange={(e) => handleInputChange("profesion", e.target.value)}
              className={getFieldError("profesion") ? "border-destructive" : ""}
            />
            {getFieldError("profesion") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">{getFieldError("profesion")}</AlertDescription>
              </Alert>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="discapacidad"
              checked={data.discapacidad || false}
              onCheckedChange={(checked) => handleInputChange("discapacidad", checked as boolean)}
            />
            <Label htmlFor="discapacidad">¿Tiene alguna discapacidad?</Label>
          </div>

          {data.discapacidad && (
            <div>
              <Label htmlFor="tipo_discapacidad">Tipo de Discapacidad (Opcional)</Label>
              <Input
                id="tipo_discapacidad"
                placeholder="Ej: Visual, Auditiva, Motora"
                value={data.tipo_discapacidad || ""}
                onChange={(e) => handleInputChange("tipo_discapacidad", e.target.value)}
                className={getFieldError("tipo_discapacidad") ? "border-destructive" : ""}
              />
              {getFieldError("tipo_discapacidad") && (
                <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                  <AlertDescription className="text-destructive text-sm">{getFieldError("tipo_discapacidad")}</AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Education Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5" />
            Nivel Académico
          </CardTitle>
          <CardDescription>Indique su máximo nivel de educación alcanzado</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="nivel_educativo">Nivel Académico *</Label>
            <Select
              value={data.nivel_educativo || ""}
              onValueChange={(value) => handleInputChange("nivel_educativo", value)}
            >
              <SelectTrigger className={getFieldError("nivel_educativo") ? "border-destructive" : ""}>
                <SelectValue placeholder="Seleccione su nivel académico" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="primaria">Educación Primaria</SelectItem>
                <SelectItem value="bachillerato">Bachillerato</SelectItem>
                <SelectItem value="tecnico">Técnico Superior Universitario</SelectItem>
                <SelectItem value="universitario">Universitario</SelectItem>
                <SelectItem value="postgrado">Postgrado (Especialización, Maestría, Doctorado)</SelectItem>
              </SelectContent>
            </Select>
            {getFieldError("nivel_educativo") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">
                  {getFieldError("nivel_educativo")}
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      <Alert>
        <AlertDescription>
          Esta información demográfica es importante para generar estadísticas y programas de apoyo específicos para
          diferentes grupos de emprendedores.
        </AlertDescription>
      </Alert>
    </div>
  )
}
