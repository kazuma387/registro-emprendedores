"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MapPin, Navigation } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import type { EntrepreneurData, ValidationError } from "@/lib/types"
import { venezuelanStates, municipalitiesByState, parishesByMunicipality } from "@/lib/venezuela-data"
import { validateStep3 } from "@/lib/validation"

interface Step3Props {
  data: Partial<EntrepreneurData>
  onDataChange: (data: Partial<EntrepreneurData>) => void
  onValidationChange: (errors: ValidationError[]) => void
}

export function Step3UbicacionGeografica({ data, onDataChange, onValidationChange }: Step3Props) {
  const [currentStepErrors, setCurrentStepErrors] = useState<ValidationError[]>([])
  const [availableMunicipalities, setAvailableMunicipalities] = useState<string[]>([])
  const [availableParishes, setAvailableParishes] = useState<string[]>([])

  useEffect(() => {
    const validationErrors = validateStep3(data) // Call the imported validation function
    if (JSON.stringify(validationErrors) !== JSON.stringify(currentStepErrors)) {
      setCurrentStepErrors(validationErrors)
      onValidationChange(validationErrors)
    }
  }, [data, onValidationChange, currentStepErrors])

  useEffect(() => {
    if (data.estado) {
      const municipalities = municipalitiesByState[data.estado] || []
      setAvailableMunicipalities(municipalities)

      // Reset municipio and parroquia if estado changes
      if (data.municipio && !municipalities.includes(data.municipio)) {
        onDataChange({ municipio: "", parroquia: "" })
      }
    } else {
      setAvailableMunicipalities([])
      setAvailableParishes([])
    }
  }, [data.estado, data.municipio, onDataChange])

  useEffect(() => {
    if (data.municipio) {
      const parishes = parishesByMunicipality[data.municipio] || []
      setAvailableParishes(parishes)

      // Reset parroquia if municipio changes
      if (data.parroquia && !parishes.includes(data.parroquia)) {
        onDataChange({ parroquia: "" })
      }
    } else {
      setAvailableParishes([])
    }
  }, [data.municipio, data.parroquia, onDataChange])

  const handleInputChange = (field: keyof EntrepreneurData, value: string) => {
    if (field === "state") {
      onDataChange({ [field]: value, municipality: "", parish: "" })
    } else if (field === "municipality") {
      onDataChange({ [field]: value, parish: "" })
    } else {
      onDataChange({ [field]: value })
    }
  }

  const getFieldError = (field: string) => {
    return currentStepErrors.find((error) => error.field === field)?.message
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold mb-2">Ubicación Geográfica</h3>
        <p className="text-muted-foreground">Indique su ubicación actual para facilitar programas de apoyo regional</p>
      </div>

      {/* Location Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Ubicación Actual
          </CardTitle>
          <CardDescription>
            Seleccione su estado, municipio y parroquia de residencia actual. Esta información es importante para
            programas de apoyo regional.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4">
            {/* State Selection */}
            <div>
              <Label htmlFor="estado">Estado *</Label>
              <Select value={data.estado || ""} onValueChange={(value) => handleInputChange("estado", value)}>
                <SelectTrigger className={getFieldError("estado") ? "border-destructive" : ""}>
                  <SelectValue placeholder="Seleccione su estado" />
                </SelectTrigger>
                <SelectContent>
                  {venezuelanStates.map((estado) => (
                    <SelectItem key={estado} value={estado}>
                      {estado}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {getFieldError("estado") && (
                <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                  <AlertDescription className="text-destructive text-sm">{getFieldError("estado")}</AlertDescription>
                </Alert>
              )}
            </div>

            {/* Municipality Selection */}
            <div>
              <Label htmlFor="municipio">Municipio *</Label>
              <Select
                value={data.municipio || ""}
                onValueChange={(value) => handleInputChange("municipio", value)}
                disabled={!data.estado}
              >
                <SelectTrigger className={getFieldError("municipio") ? "border-destructive" : ""}>
                  <SelectValue placeholder={data.estado ? "Seleccione su municipio" : "Primero seleccione un estado"} />
                </SelectTrigger>
                <SelectContent>
                  {availableMunicipalities.map((municipio) => (
                    <SelectItem key={municipio} value={municipio}>
                      {municipio}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {getFieldError("municipio") && (
                <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                  <AlertDescription className="text-destructive text-sm">
                    {getFieldError("municipio")}
                  </AlertDescription>
                </Alert>
              )}
            </div>

            {/* Parish Selection */}
            <div>
              <Label htmlFor="parroquia">Parroquia *</Label>
              <Select
                value={data.parroquia || ""}
                onValueChange={(value) => handleInputChange("parroquia", value)}
                disabled={!data.municipio}
              >
                <SelectTrigger className={getFieldError("parroquia") ? "border-destructive" : ""}>
                  <SelectValue
                    placeholder={data.municipio ? "Seleccione su parroquia" : "Primero seleccione un municipio"}
                  />
                </SelectTrigger>
                <SelectContent>
                  {availableParishes.map((parroquia) => (
                    <SelectItem key={parroquia} value={parroquia}>
                      {parroquia}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {getFieldError("parroquia") && (
                <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                  <AlertDescription className="text-destructive text-sm">{getFieldError("parroquia")}</AlertDescription>
                </Alert>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="direccion">Dirección Completa *</Label>
            <Textarea
              id="direccion"
              placeholder="Ej: Calle Principal, Casa #123, Sector El Centro"
              value={data.direccion || ""}
              onChange={(e) => handleInputChange("direccion", e.target.value)}
              className={getFieldError("direccion") ? "border-destructive" : ""}
              rows={3}
            />
            {getFieldError("direccion") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">{getFieldError("direccion")}</AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Location Summary */}
      {data.state && data.municipality && data.parish && (
        <Card className="bg-success/5 border-success/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-success">
              <Navigation className="w-5 h-5" />
              Ubicación Confirmada
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm">
              <p className="font-medium">Su ubicación registrada:</p>
              <p className="text-muted-foreground mt-1">
                {data.parish}, {data.municipality}, {data.state}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Alert>
        <AlertDescription>
          La información geográfica nos permite identificar oportunidades de apoyo específicas para su región y
          facilitar la participación en programas locales de emprendimiento.
        </AlertDescription>
      </Alert>
    </div>
  )
}
