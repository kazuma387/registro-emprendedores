"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Wrench, FileCheck, Users, HelpCircle } from "lucide-react"
import type { EntrepreneurData, ValidationError } from "@/lib/types"
import { trainingOptions } from "@/lib/venezuela-data"
import { validateStep6 } from "@/lib/validation"

interface Step6Props {
  data: Partial<EntrepreneurData>
  onDataChange: (data: Partial<EntrepreneurData>) => void
  onValidationChange: (errors: ValidationError[]) => void
}

export function Step6EvaluacionNecesidades({ data, onDataChange, onValidationChange }: Step6Props) {
  const [currentStepErrors, setCurrentStepErrors] = useState<ValidationError[]>([])

  useEffect(() => {
    const validationErrors = validateStep6(data)

    if (JSON.stringify(validationErrors) !== JSON.stringify(currentStepErrors)) {
      setCurrentStepErrors(validationErrors)
      onValidationChange(validationErrors)
    }
  }, [data, onValidationChange, currentStepErrors])

  const handleTrainingNeedChange = (need: string, checked: boolean) => {
    const currentNeeds = data.necesidades_capacitacion || []
    let newNeeds: string[]

    if (checked) {
      newNeeds = [...currentNeeds, need]
    } else {
      newNeeds = currentNeeds.filter((n) => n !== need)
      // Clear otras_necesidades if "Otro" is unchecked
      if (need === "Otro") {
        onDataChange({ necesidades_capacitacion: newNeeds, otras_necesidades: "" })
        return
      }
    }

    onDataChange({ necesidades_capacitacion: newNeeds })
  }

  const handleOtherNeedsChange = (value: string) => {
    onDataChange({ otras_necesidades: value })
  }

  const getFieldError = (field: string) => {
    return currentStepErrors.find((error) => error.field === field)?.message
  }

  const getTrainingIcon = (training: string) => {
    switch (training) {
      case "Capacitación en finanzas y gestión":
        return <BookOpen className="w-4 h-4" />
      case "Capacitación técnica y sistemas productivos":
        return <Wrench className="w-4 h-4" />
      case "Registro legal y trámites":
        return <FileCheck className="w-4 h-4" />
      case "Participación en ferias y eventos":
        return <Users className="w-4 h-4" />
      case "Otro":
        return <HelpCircle className="w-4 h-4" />
      default:
        return <BookOpen className="w-4 h-4" />
    }
  }

  const getTrainingDescription = (training: string) => {
    switch (training) {
      case "Capacitación en finanzas y gestión":
        return "Contabilidad, presupuestos, flujo de caja, gestión empresarial"
      case "Capacitación técnica y sistemas productivos":
        return "Mejora de procesos, tecnología, calidad, productividad"
      case "Registro legal y trámites":
        return "Formalización, permisos, RIF, registro mercantil"
      case "Participación en ferias y eventos":
        return "Exposiciones, networking, promoción de productos"
      case "Otro":
        return "Especifique qué otro tipo de apoyo necesita"
      default:
        return ""
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold mb-2">Evaluación de Necesidades</h3>
        <p className="text-muted-foreground">
          Seleccione las áreas donde necesita capacitación o apoyo para fortalecer su emprendimiento
        </p>
      </div>

      {/* Training Needs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Necesidades de Capacitación y Apoyo
          </CardTitle>
          <CardDescription>
            Seleccione todas las áreas donde considera que necesita apoyo o capacitación. Esta información nos ayudará a
            ofrecerle programas específicos.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Áreas de capacitación/apoyo requeridas *</Label>
            <div className="space-y-3 mt-3">
              {trainingOptions.map((option) => (
                <div key={option} className="border rounded-lg p-4 hover:bg-accent/30 transition-colors">
                  <div className="flex items-start space-x-3">
                    <Checkbox
                      id={`training-${option}`}
                      checked={data.necesidades_capacitacion?.includes(option) || false}
                      onCheckedChange={(checked) => handleTrainingNeedChange(option, checked as boolean)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {getTrainingIcon(option)}
                        <Label htmlFor={`training-${option}`} className="cursor-pointer font-medium">
                          {option}
                        </Label>
                      </div>
                      <p className="text-sm text-muted-foreground">{getTrainingDescription(option)}</p>
                    </div>
                  </div>

                  {/* Other needs text area */}
                  {option === "Otro" && data.necesidades_capacitacion?.includes("Otro") && (
                    <div className="mt-3 ml-6">
                      <Label htmlFor="otras_necesidades">Especifique qué otro apoyo necesita *</Label>
                      <Textarea
                        id="otras_necesidades"
                        placeholder="Describa específicamente qué tipo de capacitación o apoyo necesita..."
                        value={data.otras_necesidades || ""}
                        onChange={(e) => handleOtherNeedsChange(e.target.value)}
                        rows={3}
                        className={getFieldError("otras_necesidades") ? "border-destructive" : ""}
                      />
                      {getFieldError("otras_necesidades") && (
                        <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                          <AlertDescription className="text-destructive text-sm">
                            {getFieldError("otras_necesidades")}
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
            {getFieldError("necesidades_capacitacion") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">
                  {getFieldError("necesidades_capacitacion")}
                </AlertDescription>
              </Alert>
            )}
          </div>

          {data.necesidades_capacitacion && data.necesidades_capacitacion.length > 0 && (
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <h4 className="font-medium text-primary mb-2">Necesidades seleccionadas:</h4>
              <div className="flex flex-wrap gap-2">
                {data.necesidades_capacitacion.map((need) => (
                  <Badge key={need} variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                    {need}
                  </Badge>
                ))}
              </div>
              {data.otras_necesidades && (
                <div className="mt-3 p-3 bg-background rounded border">
                  <p className="text-sm">
                    <strong>Otras necesidades:</strong> {data.otras_necesidades}
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary Card */}
      <Card className="bg-success/5 border-success/20">
        <CardHeader>
          <CardTitle className="text-success">¡Casi terminamos!</CardTitle>
          <CardDescription>
            Ha completado toda la información necesaria para su registro como emprendedor.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className="border-success/50 bg-success/5">
            <AlertDescription className="text-success">
              Una vez que complete el registro, recibirá información sobre programas de apoyo específicos para las
              necesidades que ha identificado. También podrá acceder a recursos, capacitaciones y oportunidades de
              financiamiento disponibles en su región.
            </AlertDescription>
          </Alert>

          <div>
            <Label htmlFor="observaciones">Observaciones Adicionales (Opcional)</Label>
            <Textarea
              id="observaciones"
              placeholder="Cualquier comentario o información adicional que considere relevante..."
              value={data.observaciones || ""}
              onChange={(e) => onDataChange({ observaciones: e.target.value })}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <Alert>
        <AlertDescription>
          La información proporcionada será utilizada para personalizar los programas de apoyo y capacitación que se le
          ofrecerán. Puede actualizar estas preferencias en cualquier momento.
        </AlertDescription>
      </Alert>
    </div>
  )
}
