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

export function Step1RegistroUnico({ data, onDataChange, onValidationChange }: StepProps) {
  const [currentStepErrors, setCurrentStepErrors] = useState<ValidationError[]>([])

  const handleInputChange = (field: keyof EntrepreneurData, value: any) => {
    onDataChange({ [field]: value })
  }

  useEffect(() => {
    const validationErrors: ValidationError[] = []
    if (!data.nombres) {
      validationErrors.push({ field: "nombres", message: "El nombre es requerido" })
    }
    if (!data.apellidos) {
      validationErrors.push({ field: "apellidos", message: "El apellido es requerido" })
    }
    if (!data.cedula) {
      validationErrors.push({ field: "cedula", message: "La cédula es requerida" })
    }
    if (!data.fecha_nacimiento) {
      validationErrors.push({ field: "fecha_nacimiento", message: "La fecha de nacimiento es requerida" })
    }
    if (!data.telefono) {
      validationErrors.push({ field: "telefono", message: "El teléfono es requerido" })
    }
    if (!data.email) {
      validationErrors.push({ field: "email", message: "El email es requerido" })
    } else if (!/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/.test(data.email)) {
      validationErrors.push({ field: "email", message: "Formato de email inválido" })
    }

    if (JSON.stringify(validationErrors) !== JSON.stringify(currentStepErrors)) {
      setCurrentStepErrors(validationErrors)
      onValidationChange(validationErrors)
    }
  }, [data, onValidationChange, currentStepErrors])

  const getFieldError = (field: string) => {
    return currentStepErrors.find((error) => error.field === field)?.message
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold mb-2">Registro Único del Emprendedor</h3>
        <p className="text-muted-foreground">Completa tus datos personales para crear tu perfil único.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="nombres">Nombres</Label>
          <Input
            id="nombres"
            placeholder="John"
            value={data.nombres || ""}
            onChange={(e) => handleInputChange("nombres", e.target.value)}
            required
            className={getFieldError("nombres") ? "border-destructive" : ""}
          />
          {getFieldError("nombres") && <p className="text-destructive text-sm mt-1">{getFieldError("nombres")}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="apellidos">Apellidos</Label>
          <Input
            id="apellidos"
            placeholder="Doe"
            value={data.apellidos || ""}
            onChange={(e) => handleInputChange("apellidos", e.target.value)}
            required
            className={getFieldError("apellidos") ? "border-destructive" : ""}
          />
          {getFieldError("apellidos") && <p className="text-destructive text-sm mt-1">{getFieldError("apellidos")}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="cedula">Cédula de Identidad</Label>
          <Input
            id="cedula"
            placeholder="V-12345678"
            value={data.cedula || ""}
            onChange={(e) => handleInputChange("cedula", e.target.value)}
            required
            className={getFieldError("cedula") ? "border-destructive" : ""}
          />
          {getFieldError("cedula") && <p className="text-destructive text-sm mt-1">{getFieldError("cedula")}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="fecha_nacimiento">Fecha de Nacimiento</Label>
          <Input
            id="fecha_nacimiento"
            type="date"
            value={data.fecha_nacimiento || ""}
            onChange={(e) => handleInputChange("fecha_nacimiento", e.target.value)}
            required
            className={getFieldError("fecha_nacimiento") ? "border-destructive" : ""}
          />
          {getFieldError("fecha_nacimiento") && (
            <p className="text-destructive text-sm mt-1">{getFieldError("fecha_nacimiento")}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="telefono">Teléfono</Label>
          <Input
            id="telefono"
            placeholder="0414-1234567"
            value={data.telefono || ""}
            onChange={(e) => handleInputChange("telefono", e.target.value)}
            required
            className={getFieldError("telefono") ? "border-destructive" : ""}
          />
          {getFieldError("telefono") && <p className="text-destructive text-sm mt-1">{getFieldError("telefono")}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Correo Electrónico</Label>
          <Input
            id="email"
            type="email"
            placeholder="john.doe@example.com"
            value={data.email || ""}
            onChange={(e) => handleInputChange("email", e.target.value)}
            required
            className={getFieldError("email") ? "border-destructive" : ""}
          />
          {getFieldError("email") && <p className="text-destructive text-sm mt-1">{getFieldError("email")}</p>}
        </div>
      </div>

      <Alert>
        <AlertDescription>
          Asegúrate de que todos tus datos personales sean correctos. Estos serán utilizados para identificarte en el
          programa.
        </AlertDescription>
      </Alert>
    </div>
  )
}
