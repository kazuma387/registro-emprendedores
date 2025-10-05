"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { CreditCard, Banknote, Smartphone, Coins } from "lucide-react"
import type { EntrepreneurData, ValidationError } from "@/lib/types"
import { paymentMethods } from "@/lib/venezuela-data"
import { validateStep5 } from "@/lib/validation"

interface Step5Props {
  data: Partial<EntrepreneurData>
  onDataChange: (data: Partial<EntrepreneurData>) => void
  onValidationChange: (errors: ValidationError[]) => void
}

export function Step5SituacionFinanciera({ data, onDataChange, onValidationChange }: Step5Props) {
  const [currentStepErrors, setCurrentStepErrors] = useState<ValidationError[]>([])

  useEffect(() => {
    const validationErrors = validateStep5(data) // Call the imported validation function
    if (JSON.stringify(validationErrors) !== JSON.stringify(currentStepErrors)) {
      setCurrentStepErrors(validationErrors)
      onValidationChange(validationErrors)
    }
  }, [data, onValidationChange, currentStepErrors])

  const handleInputChange = (field: keyof EntrepreneurData, value: string | boolean | number) => {
    onDataChange({ [field]: value })
  }

  const handlePaymentMethodChange = (method: string, checked: boolean) => {
    const currentMethods = data.metodo_pago ? data.metodo_pago.split(', ') : []
    let newMethods: string[]

    if (checked) {
      newMethods = [...currentMethods, method]
    } else {
      newMethods = currentMethods.filter((m) => m !== method)
    }

    onDataChange({ metodo_pago: newMethods.join(', ') })
  }

  const getFieldError = (field: string) => {
    return currentStepErrors.find((error) => error.field === field)?.message
  }

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case "Punto de Venta":
        return <CreditCard className="w-4 h-4" />
      case "Pago móvil":
      case "Biopago Banco de Venezuela":
        return <Smartphone className="w-4 h-4" />
      case "Transferencias bancarias":
        return <Banknote className="w-4 h-4" />
      case "Criptomonedas":
        return <Coins className="w-4 h-4" />
      default:
        return <CreditCard className="w-4 h-4" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold mb-2">Situación Financiera</h3>
        <p className="text-muted-foreground">Información sobre su situación financiera y métodos de pago disponibles</p>
      </div>

      {/* Banking Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Banknote className="w-5 h-5" />
            Información Bancaria
          </CardTitle>
          <CardDescription>Estado de sus cuentas bancarias y acceso a servicios financieros</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>¿Tienes cuenta bancaria? *</Label>
            <RadioGroup
              value={data.hasBankAccount?.toString() || ""}
              onValueChange={(value) => handleInputChange("hasBankAccount", value === "true")}
              className="mt-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="true" id="bank-account-yes" />
                <Label htmlFor="bank-account-yes">Sí, tengo cuenta bancaria</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="false" id="bank-account-no" />
                <Label htmlFor="bank-account-no">No, no tengo cuenta bancaria</Label>
              </div>
            </RadioGroup>
            {getFieldError("hasBankAccount") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">
                  {getFieldError("hasBankAccount")}
                </AlertDescription>
              </Alert>
            )}

            {data.hasBankAccount === false && (
              <Alert className="mt-2 border-warning/50 bg-warning/5">
                <AlertDescription className="text-warning">
                  Te ayudaremos con información sobre cómo abrir una cuenta bancaria para tu emprendimiento.
                </AlertDescription>
              </Alert>
            )}
          </div>

          <div>
            <Label htmlFor="ingresos_mensuales">Ingresos Mensuales Aproximados *</Label>
            <Select value={data.ingresos_mensuales || ""} onValueChange={(value) => handleInputChange("ingresos_mensuales", value)}>
              <SelectTrigger className={getFieldError("ingresos_mensuales") ? "border-destructive" : ""}>
                <SelectValue placeholder="Seleccione el rango de ingresos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Menos de $100">Menos de $100</SelectItem>
                <SelectItem value="$100 - $150">$100 - $150</SelectItem>
                <SelectItem value="$150 - $200">$150 - $200</SelectItem>
                <SelectItem value="$200 - $250">$200 - $250</SelectItem>
                <SelectItem value="$300 - $400">$300 - $400</SelectItem>
                <SelectItem value="$400 - $500">$400 - $500</SelectItem>
                <SelectItem value="Más de $500">Más de $500</SelectItem>
              </SelectContent>
            </Select>
            {getFieldError("ingresos_mensuales") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">{getFieldError("ingresos_mensuales")}</AlertDescription>
              </Alert>
            )}
          </div>

          <div>
            <Label htmlFor="fuente_financiamiento">Fuente de Financiamiento Principal *</Label>
            <Select value={data.fuente_financiamiento || ""} onValueChange={(value) => handleInputChange("fuente_financiamiento", value)}>
              <SelectTrigger className={getFieldError("fuente_financiamiento") ? "border-destructive" : ""}>
                <SelectValue placeholder="Seleccione la fuente de financiamiento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ahorros-propios">Ahorros Propios</SelectItem>
                <SelectItem value="familia-amigos">Familiares/Amigos</SelectItem>
                <SelectItem value="credito-bancario">Crédito Bancario</SelectItem>
                <SelectItem value="inversionistas">Inversionistas</SelectItem>
                <SelectItem value="otro">Otro</SelectItem>
              </SelectContent>
            </Select>
            {getFieldError("fuente_financiamiento") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">{getFieldError("fuente_financiamiento")}</AlertDescription>
              </Alert>
            )}
          </div>

          {data.hasBankAccount && (
            <div className="grid md:grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
              <div>
                <Label htmlFor="banco">Banco (Opcional)</Label>
                <Input
                  id="banco"
                  placeholder="Ej: Banco de Venezuela"
                  value={data.banco || ""}
                  onChange={(e) => handleInputChange("banco", e.target.value)}
                  className={getFieldError("banco") ? "border-destructive" : ""}
                />
                {getFieldError("banco") && (
                  <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                    <AlertDescription className="text-destructive text-sm">{getFieldError("banco")}</AlertDescription>
                  </Alert>
                )}
              </div>
              <div>
                <Label htmlFor="numero_cuenta">Número de Cuenta (Opcional)</Label>
                <Input
                  id="numero_cuenta"
                  placeholder="Ej: 0102-0304-0506-0708-0910"
                  value={data.numero_cuenta || ""}
                  onChange={(e) => handleInputChange("numero_cuenta", e.target.value)}
                  className={getFieldError("numero_cuenta") ? "border-destructive" : ""}
                />
                {getFieldError("numero_cuenta") && (
                  <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                    <AlertDescription className="text-destructive text-sm">{getFieldError("numero_cuenta")}</AlertDescription>
                  </Alert>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Credit Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Situación Crediticia
          </CardTitle>
          <CardDescription>Información sobre créditos y financiamiento actual</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>¿Tu negocio tiene créditos activos? *</Label>
            <RadioGroup
              value={data.hasActiveCredits?.toString() || ""}
              onValueChange={(value) => handleInputChange("hasActiveCredits", value === "true")}
              className="mt-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="true" id="credits-yes" />
                <Label htmlFor="credits-yes">Sí, tengo créditos activos</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="false" id="credits-no" />
                <Label htmlFor="credits-no">No, no tengo créditos activos</Label>
              </div>
            </RadioGroup>
            {getFieldError("hasActiveCredits") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">
                  {getFieldError("hasActiveCredits")}
                </AlertDescription>
              </Alert>
            )}

            {data.hasActiveCredits === false && (
              <Alert className="mt-2 border-primary/50 bg-primary/5">
                <AlertDescription className="text-primary">
                  Podrás acceder a información sobre programas de financiamiento disponibles para emprendedores.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Payment Methods */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="w-5 h-5" />
            Métodos de Pago
          </CardTitle>
          <CardDescription>Seleccione todos los métodos de pago que tiene disponibles para su negocio</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Métodos de pago disponibles *</Label>
            <div className="grid md:grid-cols-2 gap-3 mt-3">
              {paymentMethods.map((method) => (
                <div key={method} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-accent/50">
                  <Checkbox
                    id={`payment-${method}`}
                    checked={data.metodo_pago?.split(', ').includes(method) || false}
                    onCheckedChange={(checked) => handlePaymentMethodChange(method, checked as boolean)}
                  />
                  <div className="flex items-center gap-2 flex-1">
                    {getPaymentMethodIcon(method)}
                    <Label htmlFor={`payment-${method}`} className="cursor-pointer flex-1">
                      {method}
                    </Label>
                  </div>
                </div>
              ))}
            </div>
            {getFieldError("metodo_pago") && (
              <Alert className="mt-2 border-destructive/50 bg-destructive/5">
                <AlertDescription className="text-destructive text-sm">
                  {getFieldError("metodo_pago")}
                </AlertDescription>
              </Alert>
            )}
          </div>

          {data.metodo_pago && data.metodo_pago.split(', ').length > 0 && (
            <div className="p-4 bg-success/5 border border-success/20 rounded-lg">
              <h4 className="font-medium text-success mb-2">Métodos seleccionados:</h4>
              <div className="flex flex-wrap gap-2">
                {data.metodo_pago.split(', ').map((method) => (
                  <Badge key={method} variant="secondary" className="bg-success/10 text-success border-success/20">
                    {method}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Alert>
        <AlertDescription>
          Esta información financiera nos ayuda a identificar oportunidades de apoyo económico y programas de
          financiamiento adecuados para su emprendimiento.
        </AlertDescription>
      </Alert>
    </div>
  )
}
