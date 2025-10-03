"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Building2, FileText, Globe, MapPin } from "lucide-react"
import type { EntrepreneurData, ValidationError } from "@/lib/types"
import { validateRIF } from "@/lib/validation"

interface Step4Props {
  data: Partial<EntrepreneurData>
  onDataChange: (data: Partial<EntrepreneurData>) => void
  onValidationChange: (errors: ValidationError[]) => void
}

export function Step4SituacionLegal({ data, onDataChange, onValidationChange }: Step4Props) {
  const [currentStepErrors, setCurrentStepErrors] = useState<ValidationError[]>([])

    useEffect(() => {
      const changes: Partial<EntrepreneurData> = {};
      let needsUpdate = false;
  
      // 1. Sincronizar el campo de la BD `tiene_emprendimiento` con el estado de la UI `hasEntrepreneurship`
      if (data.hasEntrepreneurship !== undefined && data.tiene_emprendimiento !== data.hasEntrepreneurship) {
        changes.tiene_emprendimiento = data.hasEntrepreneurship;
        needsUpdate = true;
      }
  
      // 2. Derivar el valor correcto para `situacion_legal`
      let derivedSituacionLegal: string | undefined;
      if (data.hasEntrepreneurship === false) {
        derivedSituacionLegal = undefined; // No aplica si no hay emprendimiento
      } else if (data.isLegallyConstituted === true) {
        derivedSituacionLegal = "Legalmente Constituido";
      } else if (data.isLegallyConstituted === false) {
        derivedSituacionLegal = "Informal";
      }
  
      if (data.situacion_legal !== derivedSituacionLegal) {
        changes.situacion_legal = derivedSituacionLegal;
        needsUpdate = true;
      }
  
      // 3. Si se detectaron cambios, enviarlos al estado principal.
      if (needsUpdate) {
        onDataChange(changes);
      }
  
      // --- LÃ³gica de ValidaciÃ³n (usa los campos de la UI) ---
      const validationErrors: ValidationError[] = [];
      if (data.hasEntrepreneurship === undefined) {
        validationErrors.push({ field: "hasEntrepreneurship", message: "Debe indicar si tiene un emprendimiento" });
      }
      if (data.hasEntrepreneurship && data.isLegallyConstituted === undefined) {
        validationErrors.push({
          field: "isLegallyConstituted",
          message: "Debe indicar si estÃ¡ constituido legalmente",
        });
      }
      if (data.isLegallyConstituted && data.rif && !validateRIF(data.rif)) {
        validationErrors.push({ field: "rif", message: "Formato de RIF invÃ¡lido (J-12345678-1)" });
      }
      if (!data.actividad_economica) {
        validationErrors.push({ field: "actividad_economica", message: "La actividad econÃ³mica es requerida" });
      }
      if (!data.sector_economico) {
        validationErrors.push({ field: "sector_economico", message: "El sector econÃ³mico es requerido" });
      }
      if (!data.tiempo_actividad) {
        validationErrors.push({ field: "tiempo_actividad", message: "El tiempo de actividad es requerido" });
      }
  
      if (JSON.stringify(validationErrors) !== JSON.stringify(currentStepErrors)) {
        setCurrentStepErrors(validationErrors);
        onValidationChange(validationErrors);
      }
    }, [data, onDataChange, onValidationChange, currentStepErrors]);

  const handleInputChange = (field: keyof EntrepreneurData, value: any) => {
    // Simply pass the change up. The useEffect will handle all derived logic.
    const changes: Partial<EntrepreneurData> = { [field]: value };

    // When toggling main questions, reset dependent fields immediately for better UX
    if (field === 'hasEntrepreneurship' && value === false) {
        changes.isLegallyConstituted = undefined;
        changes.commercialName = "";
        changes.rif = "";
        changes.mercantileRegistryYear = undefined;
        changes.isCurrentlyOperative = undefined;
        changes.operationLocation = "";
        changes.socialNetworks = "";
    } else if (field === 'isLegallyConstituted' && value === false) {
        changes.commercialName = "";
        changes.rif = "";
        changes.mercantileRegistryYear = undefined;
    }

    onDataChange(changes);
  }

  const getFieldError = (field: string) => {
    return currentStepErrors.find((error) => error.field === field)?.message
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold mb-2">Situación Legal y Operativa</h3>
        <p className="text-muted-foreground">
          Proporcione información sobre su emprendimiento y situación legal actual
        </p>
      </div>

      {/* Entrepreneurship Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Estado del Emprendimiento
          </CardTitle>
          <CardDescription>Indique si actualmente tiene un emprendimiento o negocio</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>¿Tienes un emprendimiento? *</Label>
            <RadioGroup
              value={data.hasEntrepreneurship?.toString() || ""}
              onValueChange={(value) => handleInputChange("hasEntrepreneurship", value === "true")}
              className="mt-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="true" id="has-entrepreneurship-yes" />
                <Label htmlFor="has-entrepreneurship-yes">Sí, tengo un emprendimiento</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="false" id="has-entrepreneurship-no" />
                <Label htmlFor="has-entrepreneurship-no">No, aún no tengo un emprendimiento</Label>
              </div>
            </RadioGroup>
            {getFieldError("hasEntrepreneurship") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">
                  {getFieldError("hasEntrepreneurship")}
                </AlertDescription>
              </Alert>
            )}
          </div>

          {data.hasEntrepreneurship === false && (
            <Alert className="border-primary/50 bg-primary/5">
              <AlertDescription className="text-primary">
                Perfecto. Este registro te ayudará a acceder a programas de apoyo para iniciar tu emprendimiento.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Legal Constitution (only if has entrepreneurship) */}
      {data.hasEntrepreneurship && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Constitución Legal
            </CardTitle>
            <CardDescription>Información sobre la formalización legal de su emprendimiento</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>¿Está constituido legalmente? *</Label>
              <RadioGroup
                value={data.isLegallyConstituted?.toString() || ""}
                onValueChange={(value) => handleInputChange("isLegallyConstituted", value === "true")}
                className="mt-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="true" id="legally-constituted-yes" />
                  <Label htmlFor="legally-constituted-yes">Sí, está registrado legalmente</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="false" id="legally-constituted-no" />
                  <Label htmlFor="legally-constituted-no">No, opera informalmente</Label>
                </div>
              </RadioGroup>
              {getFieldError("isLegallyConstituted") && (
                <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                  <AlertDescription className="text-destructive text-sm">
                    {getFieldError("isLegallyConstituted")}
                  </AlertDescription>
                </Alert>
              )}
            </div>

            {data.isLegallyConstituted && (
              <div className="grid md:grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
                <div>
                  <Label htmlFor="commercialName">Nombre Comercial</Label>
                  <Input
                    id="commercialName"
                    placeholder="Mi Empresa C.A."
                    value={data.commercialName || ""}
                    onChange={(e) => handleInputChange("commercialName", e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="rif">RIF</Label>
                  <Input
                    id="rif"
                    placeholder="J-12345678-1"
                    value={data.rif || ""}
                    onChange={(e) => handleInputChange("rif", e.target.value)}
                    className={getFieldError("rif") ? "border-destructive" : ""}
                  />
                  {getFieldError("rif") && (
                    <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                      <AlertDescription className="text-destructive text-sm">{getFieldError("rif")}</AlertDescription>
                    </Alert>
                  )}
                </div>

                <div>
                  <Label htmlFor="mercantileRegistryYear">Año de Registro Mercantil</Label>
                  <Input
                    id="mercantileRegistryYear"
                    type="number"
                    placeholder="2023"
                    min="1900"
                    max={new Date().getFullYear()}
                    value={data.mercantileRegistryYear || ""}
                    onChange={(e) => handleInputChange("mercantileRegistryYear", Number.parseInt(e.target.value) || 0)}
                    className={getFieldError("mercantileRegistryYear") ? "border-destructive" : ""}
                  />
                  {getFieldError("mercantileRegistryYear") && (
                    <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                      <AlertDescription className="text-destructive text-sm">
                        {getFieldError("mercantileRegistryYear")}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </div>
            )}

            {data.isLegallyConstituted === false && (
              <Alert className="border-warning/50 bg-warning/5">
                <AlertDescription className="text-warning">
                  Te ayudaremos con información sobre los procesos de formalización legal de tu emprendimiento.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Social Networks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            Presencia Digital
          </CardTitle>
          <CardDescription>Información sobre sus redes sociales y presencia en línea</CardDescription>
        </CardHeader>
        <CardContent>
          <div>
            <Label htmlFor="socialNetworks">Redes Sociales (Opcional)</Label>
            <Textarea
              id="socialNetworks"
              placeholder="Instagram: @miempresa&#10;Facebook: Mi Empresa&#10;WhatsApp: 0414-1234567"
              value={data.socialNetworks || ""}
              onChange={(e) => handleInputChange("socialNetworks", e.target.value)}
              rows={3}
            />
            <p className="text-sm text-muted-foreground mt-1">
              Incluya sus perfiles de redes sociales, páginas web, o canales de comunicación
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Operation Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Estado Operativo
          </CardTitle>
          <CardDescription>Información sobre el funcionamiento actual de su emprendimiento</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>¿Tu negocio está operativo actualmente? *</Label>
            <RadioGroup
              value={data.isCurrentlyOperative?.toString() || ""}
              onValueChange={(value) => handleInputChange("isCurrentlyOperative", value === "true")}
              className="mt-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="true" id="operative-yes" />
                <Label htmlFor="operative-yes">Sí, está funcionando actualmente</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="false" id="operative-no" />
                <Label htmlFor="operative-no">No, está pausado o en desarrollo</Label>
              </div>
            </RadioGroup>
          </div>

          <div>
            <Label htmlFor="operationLocation">¿Dónde operas? *</Label>
            <Select
              value={data.operationLocation || ""}
              onValueChange={(value) => handleInputChange("operationLocation", value)}
            >
              <SelectTrigger className={getFieldError("operationLocation") ? "border-destructive" : ""}>
                <SelectValue placeholder="Seleccione el lugar de operación" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="casa">Casa / Hogar</SelectItem>
                <SelectItem value="oficina">Oficina</SelectItem>
                <SelectItem value="local">Local comercial</SelectItem>
                <SelectItem value="online">Solo en línea</SelectItem>
                <SelectItem value="otro">Otro</SelectItem>
              </SelectContent>
            </Select>
            {getFieldError("operationLocation") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">
                  {getFieldError("operationLocation")}
                </AlertDescription>
              </Alert>
            )}
          </div>

          <div>
            <Label htmlFor="actividad_economica">Actividad Económica Principal *</Label>
            <Input
              id="actividad_economica"
              placeholder="Ej: Venta de ropa, Desarrollo de software"
              value={data.actividad_economica || ""}
              onChange={(e) => handleInputChange("actividad_economica", e.target.value)}
              className={getFieldError("actividad_economica") ? "border-destructive" : ""}
            />
            {getFieldError("actividad_economica") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">{getFieldError("actividad_economica")}</AlertDescription>
              </Alert>
            )}
          </div>

          <div>
            <Label htmlFor="sector_economico">Sector Económico *</Label>
            <Select value={data.sector_economico || ""} onValueChange={(value) => handleInputChange("sector_economico", value)}>
              <SelectTrigger className={getFieldError("sector_economico") ? "border-destructive" : ""}>
                <SelectValue placeholder="Seleccione el sector económico" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="comercio">Comercio</SelectItem>
                <SelectItem value="servicios">Servicios</SelectItem>
                <SelectItem value="manufactura">Manufactura</SelectItem>
                <SelectItem value="agricultura">Agricultura</SelectItem>
                <SelectItem value="tecnologia">Tecnología</SelectItem>
                <SelectItem value="otro">Otro</SelectItem>
              </SelectContent>
            </Select>
            {getFieldError("sector_economico") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">{getFieldError("sector_economico")}</AlertDescription>
              </Alert>
            )}
          </div>

          <div>
            <Label htmlFor="tiempo_actividad">Tiempo de Actividad del Emprendimiento *</Label>
            <Select value={data.tiempo_actividad || ""} onValueChange={(value) => handleInputChange("tiempo_actividad", value)}>
              <SelectTrigger className={getFieldError("tiempo_actividad") ? "border-destructive" : ""}>
                <SelectValue placeholder="Seleccione el tiempo de actividad" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="menos-6-meses">Menos de 6 meses</SelectItem>
                <SelectItem value="6-meses-1-ano">6 meses a 1 año</SelectItem>
                <SelectItem value="1-3-anos">1 a 3 años</SelectItem>
                <SelectItem value="mas-3-anos">Más de 3 años</SelectItem>
              </SelectContent>
            </Select>
            {getFieldError("tiempo_actividad") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">{getFieldError("tiempo_actividad")}</AlertDescription>
              </Alert>
            )}
          </div>

          <div>
            <Label htmlFor="numero_empleados">Número de Empleados (Incluyéndote) *</Label>
            <Input
              id="numero_empleados"
              type="number"
              placeholder="Ej: 1, 5, 10"
              value={data.numero_empleados || ""}
              onChange={(e) => handleInputChange("numero_empleados", Number.parseInt(e.target.value) || 0)}
              className={getFieldError("numero_empleados") ? "border-destructive" : ""}
              min="0"
            />
            {getFieldError("numero_empleados") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">{getFieldError("numero_empleados")}</AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      <Alert>
        <AlertDescription>
          Esta información nos ayuda a entender el estado actual de su emprendimiento y ofrecer el apoyo más adecuado
          para su situación específica.
        </AlertDescription>
      </Alert>
    </div>
  )
}
