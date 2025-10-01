"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { User, Phone, Hash } from "lucide-react"
import type { EntrepreneurData, ValidationError } from "@/lib/types"
import { validateStep1 } from "@/lib/validation"

interface Step1Props {
  data: Partial<EntrepreneurData>
  onDataChange: (data: Partial<EntrepreneurData>) => void
  onValidationChange: (errors: ValidationError[]) => void
}

export function Step1RegistroUnico({ data, onDataChange, onValidationChange }: Step1Props) {
  const [currentStepErrors, setCurrentStepErrors] = useState<ValidationError[]>([])

  useEffect(() => {
    const validationErrors = validateStep1(data)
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

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold mb-2">Registro Único de Emprendedor</h3>
        <p className="text-muted-foreground">Complete sus datos personales básicos para comenzar el registro</p>
      </div>

      {/* Registration Info */}
      <Card className="bg-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary">
            <Hash className="w-5 h-5" />
            Información de Registro
          </CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium">Número de Registro</Label>
            <div className="mt-1">
              <Badge variant="secondary" className="text-sm font-mono">
                {data.registrationNumber}
              </Badge>
            </div>
          </div>
          <div>
            <Label className="text-sm font-medium">Fecha de Creación</Label>
            <div className="mt-1">
              <Badge variant="secondary" className="text-sm">
                {data.creationDate}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Datos Personales
          </CardTitle>
          <CardDescription>
            Ingrese su información personal tal como aparece en su documento de identidad
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="cedula">Cédula de Identidad *</Label>
              <Input
                id="cedula"
                placeholder="V-12345678 o E-12345678"
                value={data.cedula || ""}
                onChange={(e) => handleInputChange("cedula", e.target.value)}
                className={getFieldError("cedula") ? "border-destructive" : ""}
              />
              {getFieldError("cedula") && (
                <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                  <AlertDescription className="text-destructive text-sm">{getFieldError("cedula")}</AlertDescription>
                </Alert>
              )}
            </div>

            <div>
              <Label htmlFor="fullName">Nombres y Apellidos Completos *</Label>
              <Input
                id="fullName"
                placeholder="Juan Carlos Pérez González"
                value={data.fullName || ""}
                onChange={(e) => handleInputChange("fullName", e.target.value)}
                className={getFieldError("fullName") ? "border-destructive" : ""}
              />
              {getFieldError("fullName") && (
                <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                  <AlertDescription className="text-destructive text-sm">{getFieldError("fullName")}</AlertDescription>
                </Alert>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="w-5 h-5" />
            Información de Contacto
          </CardTitle>
          <CardDescription>Proporcione sus datos de contacto actualizados</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="telefono">Teléfono Principal *</Label>
              <Input
                id="telefono"
                placeholder="0414-1234567"
                value={data.telefono || ""}
                onChange={(e) => handleInputChange("telefono", e.target.value)}
                className={getFieldError("telefono") ? "border-destructive" : ""}
              />
              {getFieldError("telefono") && (
                <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                  <AlertDescription className="text-destructive text-sm">
                    {getFieldError("telefono")}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="email">Correo Electrónico *</Label>
            <Input
              id="email"
              type="email"
              placeholder="juan.perez@ejemplo.com"
              value={data.email || ""}
              onChange={(e) => handleInputChange("email", e.target.value)}
              className={getFieldError("email") ? "border-destructive" : ""}
            />
            {getFieldError("email") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">{getFieldError("email")}</AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      <Alert>
        <AlertDescription>
          Los campos marcados con (*) son obligatorios. Asegúrese de que toda la información sea correcta antes de
          continuar.
        </AlertDescription>
      </Alert>
    </div>
  )
}
