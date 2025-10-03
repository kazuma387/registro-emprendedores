"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import type { EntrepreneurData, WizardStep, FormState, ValidationError } from "@/lib/types"
import { generateRegistrationNumber } from "@/lib/validation"
import { saveEntrepreneurData } from "@/lib/supabase-client-storage"
import { updateEntrepreneur } from "@/app/admin/actions"
import { useRouter } from "next/navigation"
import { Step1RegistroUnico } from "./forms/step1-registro-unico"
import { Step2DatosDemograficos } from "./forms/step2-datos-demograficos"
import { Step3UbicacionGeografica } from "./forms/step3-ubicacion-geografica"
import { Step4SituacionLegal } from "./forms/step4-situacion-legal"
import { Step5SituacionFinanciera } from "./forms/step5-situacion-financiera"
import { Step6EvaluacionNecesidades } from "./forms/step6-evaluacion-necesidades"

interface RegistrationWizardProps {
  initialData?: Partial<EntrepreneurData>;
  isEditing?: boolean;
  onStepChange?: (step: number) => void;
  onDataChange?: (data: Partial<EntrepreneurData>) => void;
  onSubmit?: (data: EntrepreneurData) => void;
}

const wizardSteps: WizardStep[] = [
  {
    id: 1,
    title: "Registro Único",
    description: "Datos personales básicos",
    isCompleted: false,
    isActive: true,
  },
  {
    id: 2,
    title: "Datos Demográficos",
    description: "Información personal",
    isCompleted: false,
    isActive: false,
  },
  {
    id: 3,
    title: "Ubicación",
    description: "Datos geográficos",
    isCompleted: false,
    isActive: false,
  },
  {
    id: 4,
    title: "Situación Legal",
    description: "Información empresarial",
    isCompleted: false,
    isActive: false,
  },
  {
    id: 5,
    title: "Situación Financiera",
    description: "Datos económicos",
    isCompleted: false,
    isActive: false,
  },
  {
    id: 6,
    title: "Evaluación",
    description: "Necesidades de apoyo",
    isCompleted: false,
    isActive: false,
  },
]

export function RegistrationWizard({ 
  initialData,
  isEditing = false,
  onStepChange, 
  onDataChange, 
  onSubmit 
}: RegistrationWizardProps) {
  const router = useRouter()
  const [formState, setFormState] = useState<FormState>({
    data: initialData || {
      registrationNumber: "", // Initialize as empty
      creationDate: new Date().toISOString().split("T")[0],
    },
    currentStep: 1,
    errors: [],
    isSubmitting: false,
  })

  useEffect(() => {
    // Generate registration number only for new entries, not when editing
    if (!isEditing && !formState.data.registrationNumber) {
      setFormState((prev) => ({
        ...prev,
        data: {
          ...prev.data,
          registrationNumber: generateRegistrationNumber(),
        },
      }));
    }
  }, [isEditing, formState.data.registrationNumber]);

  const [steps, setSteps] = useState<WizardStep[]>(wizardSteps)
  const [showSuccess, setShowSuccess] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    // Sincronizar el estado con las props para evitar datos residuales
    setFormState(prev => ({
      ...prev,
      data: initialData || {
        registrationNumber: generateRegistrationNumber(),
        creationDate: new Date().toISOString().split("T")[0],
      },
      currentStep: 1, // Siempre volver al paso 1 al cambiar de modo
      errors: [],
      isSubmitting: false,
    }));
    setSteps(wizardSteps.map(s => ({ ...s, isActive: s.id === 1, isCompleted: false })));
    setShowSuccess(false);
    setSubmitError(null);
  }, [initialData, isEditing]);

  useEffect(() => {
    onStepChange?.(formState.currentStep)
  }, [formState.currentStep, onStepChange])

  useEffect(() => {
    onDataChange?.(formState.data)
  }, [formState.data, onDataChange])

  const updateSteps = (currentStep: number) => {
    setSteps((prevSteps) =>
      prevSteps.map((step) => ({
        ...step,
        isActive: step.id === currentStep,
        isCompleted: step.id < currentStep,
      })),
    )
  }

  const nextStep = () => {
    if (formState.errors.length > 0) {
      setSubmitError("Por favor, corrija los errores antes de continuar.")
      return
    }
    if (formState.currentStep < 6) {
      const newStep = formState.currentStep + 1
      setFormState((prev) => ({ ...prev, currentStep: newStep }))
      updateSteps(newStep)
      setSubmitError(null) // Clear any previous submission errors
    }
  }

  const prevStep = () => {
    if (formState.currentStep > 1) {
      const newStep = formState.currentStep - 1
      setFormState((prev) => ({ ...prev, currentStep: newStep }))
      updateSteps(newStep)
    }
  }

  const goToStep = (stepNumber: number) => {
    if (stepNumber >= 1 && stepNumber <= 6) {
      setFormState((prev) => ({ ...prev, currentStep: stepNumber }))
      updateSteps(stepNumber)
    }
  }

  const updateData = (newData: Partial<EntrepreneurData>) => {
    setFormState((prev) => ({
      ...prev,
      data: { ...prev.data, ...newData },
    }))
  }

  const onValidationChange = (errors: ValidationError[]) => {
    setFormState((prev) => ({ ...prev, errors }))
  }

  const handleSubmit = async () => {
    if (formState.errors.length > 0) {
      setSubmitError(`Por favor, corrija los errores antes de ${isEditing ? 'guardar los cambios' : 'completar el registro'}.`)
      return
    }
    if (formState.currentStep === 6) {
      setFormState((prev) => ({ ...prev, isSubmitting: true }))
      setSubmitError(null)

      try {
        const result = isEditing
          ? await updateEntrepreneur(formState.data as EntrepreneurData)
          : await saveEntrepreneurData(formState.data as EntrepreneurData)

        if (result.success) {
          setShowSuccess(true)
          onSubmit?.(formState.data as EntrepreneurData)

          setTimeout(() => {
            router.push(isEditing ? "/admin" : "/status")
            router.refresh()
          }, 2000)
        } else {
          throw new Error(result.error || "Error al guardar los datos")
        }
      } catch (error) {
        console.error(`Error ${isEditing ? 'updating' : 'saving'} registration:`, error)
        setSubmitError(
          error instanceof Error ? error.message : `Error al ${isEditing ? 'actualizar' : 'guardar'} el registro. Por favor, inténtelo de nuevo.`,
        )
      } finally {
        setFormState((prev) => ({ ...prev, isSubmitting: false }))
      }
    }
  }

  const progress = (formState.currentStep / 6) * 100

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-success rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">✅</span>
            </div>
            <CardTitle className="text-success">{isEditing ? '¡Registro Actualizado!' : '¡Registro Completado!'}</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">
              {isEditing
                ? 'Los datos del emprendedor han sido actualizados exitosamente.'
                : 'Su registro como emprendedor ha sido guardado exitosamente en la base de datos.'}
            </p>
            <div className="p-4 bg-success/5 border border-success/20 rounded-lg">
              <p className="font-medium">Número de Registro:</p>
              <p className="font-mono text-success">{formState.data.registrationNumber}</p>
            </div>
            <p className="text-sm text-muted-foreground">
              {isEditing
                ? 'Será redirigido al panel de administración en unos segundos...'
                : 'Será redirigido a su página de estado en unos segundos...'}
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold">📄</span>
              </div>
              <div>
                <h1 className="text-xl font-bold">{isEditing ? 'Editando Emprendedor' : 'Registro de Emprendedor'}</h1>
                <p className="text-sm text-muted-foreground">
                  {formState.data.registrationNumber} • {formState.data.creationDate}
                </p>
              </div>
            </div>
            <Badge variant="outline">Paso {formState.currentStep} de 6</Badge>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">{steps.find((s) => s.id === formState.currentStep)?.title}</h2>
            <span className="text-sm text-muted-foreground">{Math.round(progress)}% completado</span>
          </div>
          <Progress value={progress} className="h-2 mb-6" />

          {/* Step Indicators */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
            {steps.map((step) => (
              <button
                key={step.id}
                onClick={() => goToStep(step.id)}
                className={`p-3 rounded-lg border text-left transition-all ${
                  step.isActive
                    ? "border-primary bg-primary/5 text-primary"
                    : step.isCompleted
                      ? "border-success bg-success/5 text-success hover:bg-success/10"
                      : "border-border bg-card hover:bg-accent"
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  {step.isCompleted ? (
                    <span className="text-success">✓</span>
                  ) : (
                    <span className="w-4 h-4 rounded-full border-2 border-current flex items-center justify-center text-xs">
                      {step.id}
                    </span>
                  )}
                  <span className="font-medium text-sm">{step.title}</span>
                </div>
                <p className="text-xs text-muted-foreground">{step.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Form Content */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold">
                {formState.currentStep}
              </span>
              {steps.find((s) => s.id === formState.currentStep)?.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="min-h-[400px]">
              {formState.currentStep === 1 && (
                <Step1RegistroUnico
                  data={formState.data}
                  onDataChange={updateData}
                  onValidationChange={onValidationChange}
                />
              )}
              {formState.currentStep === 2 && (
                <Step2DatosDemograficos
                  data={formState.data}
                  onDataChange={updateData}
                  onValidationChange={onValidationChange}
                />
              )}
              {formState.currentStep === 3 && (
                <Step3UbicacionGeografica
                  data={formState.data}
                  onDataChange={updateData}
                  onValidationChange={onValidationChange}
                />
              )}
              {formState.currentStep === 4 && (
                <Step4SituacionLegal
                  data={formState.data}
                  onDataChange={updateData}
                  onValidationChange={onValidationChange}
                />
              )}
              {formState.currentStep === 5 && (
                <Step5SituacionFinanciera
                  data={formState.data}
                  onDataChange={updateData}
                  onValidationChange={onValidationChange}
                />
              )}
              {formState.currentStep === 6 && (
                <Step6EvaluacionNecesidades
                  data={formState.data}
                  onDataChange={updateData}
                  onValidationChange={onValidationChange}
                />
              )}
            </div>
            {submitError && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{submitError}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={formState.currentStep === 1}
            className="flex items-center gap-2 bg-transparent"
          >
            <span>←</span>
            Anterior
          </Button>

          {formState.currentStep === 6 ? (
            <Button onClick={handleSubmit} disabled={formState.isSubmitting} className="flex items-center gap-2">
              {formState.isSubmitting ? "Guardando..." : (isEditing ? "Guardar Cambios" : "Completar Registro")}
            </Button>
          ) : (
            <Button onClick={nextStep} className="flex items-center gap-2">
              Siguiente
              <span>→</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

const useWizardData = (newData: Partial<EntrepreneurData>) => {
  // This function should be implemented to update the wizard data
}

export { useWizardData }
