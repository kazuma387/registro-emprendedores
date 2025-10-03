import { getEntrepreneurById } from "@/app/admin/actions";
import { RegistrationWizard } from "@/components/registration-wizard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

// This function transforms raw DB data (snake_case) to the format the form expects.
// It correctly derives the UI state (like hasEntrepreneurship) from the `situacion_legal` field.
const transformDbToFormData = (dbData: any) => {
  if (!dbData) return {};

  let hasEntrepreneurship: boolean | undefined;
  let isLegallyConstituted: boolean | undefined;

  switch (dbData.situacion_legal) {
    case "No tiene emprendimiento":
      hasEntrepreneurship = false;
      isLegallyConstituted = undefined;
      break;
    case "Informal":
      hasEntrepreneurship = true;
      isLegallyConstituted = false;
      break;
    case "Legalmente Constituido":
      hasEntrepreneurship = true;
      isLegallyConstituted = true;
      break;
    default:
      hasEntrepreneurship = undefined;
      isLegallyConstituted = undefined;
  }

  return {
    id: dbData.id,
    cedula: dbData.cedula,
    nombres: dbData.nombres,
    apellidos: dbData.apellidos,
    fecha_nacimiento: dbData.fecha_nacimiento,
    telefono: dbData.telefono,
    email: dbData.email,
    genero: dbData.genero,
    estado_civil: dbData.estado_civil,
    nivel_educativo: dbData.nivel_educativo,
    profesion: dbData.profesion,
    discapacidad: dbData.discapacidad,
    tipo_discapacidad: dbData.tipo_discapacidad,
    estado: dbData.estado,
    municipio: dbData.municipio,
    parroquia: dbData.parroquia,
    direccion: dbData.direccion,
    situacion_legal: dbData.situacion_legal,
    rif: dbData.rif,
    // nombre_empresa is mapped to commercialName below
    actividad_economica: dbData.actividad_economica,
    sector_economico: dbData.sector_economico,
    tiempo_actividad: dbData.tiempo_actividad,
    numero_empleados: dbData.numero_empleados,
    ingresos_mensuales: dbData.ingresos_mensuales,
    fuente_financiamiento: dbData.fuente_financiamiento,
    metodo_pago: dbData.metodo_pago,
    banco: dbData.banco,
    numero_cuenta: dbData.numero_cuenta,
    necesidades_capacitacion: dbData.necesidades_capacitacion,
    otras_necesidades: dbData.otras_necesidades,
    observaciones: dbData.observaciones,
    user_id: dbData.user_id,

    // --- UI State & Mapped Fields (camelCase as expected by form components) ---
    hasEntrepreneurship: hasEntrepreneurship,
    isLegallyConstituted: isLegallyConstituted,
    hasBankAccount: dbData.has_bank_account,
    hasActiveCredits: dbData.has_active_credits,
    
    // NOTE: These fields do not exist in the DB yet. Defaulting them.
    isCurrentlyOperative: true, // Defaulting to true, user can change it.
    operationLocation: dbData.operation_location || "",
    socialNetworks: dbData.social_networks || "",
    commercialName: dbData.nombre_empresa || "",
    mercantileRegistryYear: dbData.mercantile_registry_year,

    // --- Metadata for UI ---
    registrationNumber: `EMP-${dbData.id.slice(0, 8).toUpperCase()}`,
    creationDate: new Date(dbData.created_at).toISOString().split("T")[0],
  };
};


interface EditPageProps {
    params: {
        id: string;
    };
}

export default async function EditEntrepreneurPage({ params }: EditPageProps) {
    const { id } = params;
    const { data: entrepreneurData, error } = await getEntrepreneurById(id);

    if (error || !entrepreneurData) {
        return (
            <div className="container mx-auto px-4 py-8">
                <Card className="max-w-lg mx-auto">
                    <CardHeader>
                        <CardTitle className="text-destructive">Error</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>No se pudo encontrar el emprendedor con ID: {id}.</p>
                        <p className="text-sm text-muted-foreground mt-2">{error}</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const formData = transformDbToFormData(entrepreneurData);

    return (
        <RegistrationWizard 
            initialData={formData} 
            isEditing={true} 
        />
    );
}