import type { EntrepreneurData, ValidationError } from "./types" // Assuming these types are declared in another file

export const validateCedula = (cedula: string): boolean => {
  const cedulaRegex = /^[VE]-\d{7,8}$/
  return cedulaRegex.test(cedula)
}

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^0\d{3}-\d{7}$/
  return phoneRegex.test(phone)
}

export const validateRIF = (rif: string): boolean => {
  const rifRegex = /^[JG]-\d{8}-\d$/
  return rifRegex.test(rif)
}

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const generateRegistrationNumber = (): string => {
  const year = new Date().getFullYear()
  const randomNumber = Math.floor(Math.random() * 999999)
    .toString()
    .padStart(6, "0")
  return `EMP-${year}-${randomNumber}`
}

export const validateStep1 = (data: Partial<EntrepreneurData>): ValidationError[] => {
  const errors: ValidationError[] = []

  if (!data.cedula || !validateCedula(data.cedula)) {
    errors.push({ field: "cedula", message: "Formato de cédula inválido (V-12345678 o E-12345678)" })
  }

  if (!data.fullName || data.fullName.trim().split(" ").length < 2) {
    errors.push({ field: "fullName", message: "Debe incluir nombres y apellidos completos" })
  }

  if (!data.telefono || !validatePhone(data.telefono)) {
    errors.push({ field: "telefono", message: "Formato de teléfono inválido (0414-1234567)" })
  }

  // secondaryPhone is no longer collected, so no validation needed

  if (!data.email || !validateEmail(data.email)) {
    errors.push({ field: "email", message: "Formato de correo electrónico inválido" })
  }

  return errors
}

export const validateStep2 = (data: Partial<EntrepreneurData>): ValidationError[] => {
  const errors: ValidationError[] = []

  if (!data.fecha_nacimiento) {
    errors.push({ field: "fecha_nacimiento", message: "La fecha de nacimiento es requerida" })
  } else {
    const birthDate = new Date(data.fecha_nacimiento)
    const today = new Date()
    const age = today.getFullYear() - birthDate.getFullYear()
    if (age < 18) {
      errors.push({ field: "fecha_nacimiento", message: "Debe ser mayor de 18 años" })
    }
  }

  if (!data.genero) {
    errors.push({ field: "genero", message: "El género es requerido" })
  }

  if (!data.nivel_educativo) {
    errors.push({ field: "nivel_educativo", message: "El nivel académico es requerido" })
  }

  if (!data.estado_civil) {
    errors.push({ field: "estado_civil", message: "El estado civil es requerido" })
  }

  // profesion is optional, no validation needed here

  if (data.discapacidad && (!data.tipo_discapacidad || data.tipo_discapacidad.trim() === "")) {
    errors.push({ field: "tipo_discapacidad", message: "Debe especificar el tipo de discapacidad" })
  }

  return errors
}

export const validateStep3 = (data: Partial<EntrepreneurData>): ValidationError[] => {
  const errors: ValidationError[] = []

  if (!data.estado) {
    errors.push({ field: "estado", message: "El estado es requerido" })
  }

  if (!data.municipio) {
    errors.push({ field: "municipio", message: "El municipio es requerido" })
  }

  if (!data.parroquia) {
    errors.push({ field: "parroquia", message: "La parroquia es requerida" })
  }

  if (!data.direccion || data.direccion.trim() === "") {
    errors.push({ field: "direccion", message: "La dirección completa es requerida" })
  }

  return errors
}

export const validateStep4 = (data: Partial<EntrepreneurData>): ValidationError[] => {
  const errors: ValidationError[] = []

  if (data.hasEntrepreneurship === undefined) {
    errors.push({ field: "hasEntrepreneurship", message: "Debe indicar si tiene un emprendimiento" })
  }

  if (data.hasEntrepreneurship && data.isLegallyConstituted === undefined) {
    errors.push({
      field: "isLegallyConstituted",
      message: "Debe indicar si está constituido legalmente",
    })
  }

  if (data.isLegallyConstituted && data.rif && !validateRIF(data.rif)) {
    errors.push({ field: "rif", message: "Formato de RIF inválido (J-12345678-1)" })
  }

  if (data.isLegallyConstituted && data.mercantileRegistryYear) {
    const currentYear = new Date().getFullYear()
    const year = Number.parseInt(data.mercantileRegistryYear.toString())
    if (year < 1900 || year > currentYear) {
      errors.push({
        field: "mercantileRegistryYear",
        message: `El año debe estar entre 1900 y ${currentYear}`,
      })
    }
  }

  if (!data.operationLocation) {
    errors.push({ field: "operationLocation", message: "Debe indicar dónde opera su negocio" })
  }

  if (!data.actividadEconomica || data.actividadEconomica.trim() === "") {
    errors.push({ field: "actividadEconomica", message: "La actividad económica principal es requerida" })
  }

  if (!data.sectorEconomico) {
    errors.push({ field: "sectorEconomico", message: "El sector económico es requerido" })
  }

  if (!data.tiempoActividad) {
    errors.push({ field: "tiempoActividad", message: "El tiempo de actividad del emprendimiento es requerido" })
  }

  if (data.numeroEmpleados === undefined || data.numeroEmpleados < 0) {
    errors.push({ field: "numeroEmpleados", message: "El número de empleados debe ser 0 o mayor" })
  }

  return errors
}

export const validateStep5 = (data: Partial<EntrepreneurData>): ValidationError[] => {
  const errors: ValidationError[] = []

  if (data.hasBankAccount === undefined) {
    errors.push({ field: "hasBankAccount", message: "Debe indicar si tiene cuenta bancaria" })
  }

  if (data.hasActiveCredits === undefined) {
    errors.push({ field: "hasActiveCredits", message: "Debe indicar si tiene créditos activos" })
  }

  if (!data.metodo_pago || data.metodo_pago.split(', ').length === 0) {
    errors.push({ field: "metodo_pago", message: "Debe seleccionar al menos un método de pago" })
  }

  if (!data.ingresos_mensuales) {
    errors.push({ field: "ingresos_mensuales", message: "Los ingresos mensuales son requeridos" })
  }

  if (!data.fuente_financiamiento) {
    errors.push({ field: "fuente_financiamiento", message: "La fuente de financiamiento es requerida" })
  }

  // banco and numero_cuenta are optional, no validation needed here

  return errors
}

export const validateStep6 = (data: Partial<EntrepreneurData>): ValidationError[] => {
  const errors: ValidationError[] = []

  // Ensure necesidades_capacitacion is an array before checking length
  const selectedNeeds = data.necesidades_capacitacion || [];

  if (selectedNeeds.length === 0) {
    errors.push({
      field: "necesidades_capacitacion",
      message: "Debe seleccionar al menos una necesidad de capacitación o apoyo",
    })
  }

  if (selectedNeeds.includes("Otro") && (!data.otras_necesidades || data.otras_necesidades.trim() === "")) {
    errors.push({
      field: "otras_necesidades",
      message: "Debe especificar qué otro tipo de apoyo necesita",
    })
  }

  // observaciones is optional, no validation needed here

  return errors
}
