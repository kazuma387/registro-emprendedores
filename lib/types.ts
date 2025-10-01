export interface EntrepreneurData {
  // Derived fields for frontend
  registrationNumber: string;
  fullName: string;

  // From SQL Schema
  id: string; // Added from SQL
  created_at: string; // Added from SQL
  updated_at: string; // Added from SQL

  // Step 1: Registro Único de Emprendedor
  cedula: string;
  nombres: string; // Added from SQL
  apellidos: string; // Added from SQL
  fecha_nacimiento: string; // Renamed from birthDate
  telefono: string; // Renamed from primaryPhone
  email: string;

  // Step 2: Datos Demográficos
  genero: "masculino" | "femenino" | "otro" | "prefiero-no-decir"; // Renamed from gender
  estado_civil: string;
  nivel_educativo: "primaria" | "bachillerato" | "tecnico" | "universitario" | "postgrado"; // Renamed from educationLevel
  profesion?: string;
  discapacidad: boolean;
  tipo_discapacidad?: string; // Renamed from tipoDiscapacidad

  // Step 3: Ubicación Geográfica
  estado: string;
  municipio: string;
  parroquia: string;
  direccion: string;

  // Step 4: Situación Legal y Operativa
  situacion_legal: string; // Renamed from hasEntrepreneurship, isLegallyConstituted, isCurrentlyOperative
  rif?: string;
  nombre_empresa?: string; // Renamed from commercialName
  actividad_economica: string;
  sector_economico: string;
  tiempo_actividad: string;
  numero_empleados: number;

  // Step 5: Situación Financiera
  hasBankAccount: boolean; // Re-added
  hasActiveCredits: boolean; // Re-added
  ingresos_mensuales: string;
  fuente_financiamiento: string;
  metodo_pago: string; // Renamed from paymentMethods (array to string)
  banco?: string;
  numero_cuenta?: string;

  // Step 6: Evaluación de Necesidades
  necesidades_capacitacion: string[]; // Renamed from trainingNeeds
  otras_necesidades?: string; // Renamed from otherNeeds
  observaciones?: string;

  user_id: string; // Added from SQL
}

export interface WizardStep {
  id: number
  title: string
  description: string
  isCompleted: boolean
  isActive: boolean
}

export interface ValidationError {
  field: string
  message: string
}

export interface FormState {
  data: Partial<EntrepreneurData>
  currentStep: number
  errors: ValidationError[]
  isSubmitting: boolean
}

export interface SearchFilters {
  query?: string
  state?: string
  hasEntrepreneurship?: boolean
  isLegallyConstituted?: boolean
  isCurrentlyOperative?: boolean
  educationLevel?: string
  gender?: string
}

export interface ExportOptions {
  format: "json" | "csv"
  includeAll: boolean
  selectedIds?: string[]
}
