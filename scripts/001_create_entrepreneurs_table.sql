-- Create entrepreneurs table to store registration data
CREATE TABLE IF NOT EXISTS public.entrepreneurs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  
  -- Step 1: Registro Único de Emprendedor
  cedula VARCHAR(20) NOT NULL UNIQUE,
  nombres VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  fecha_nacimiento DATE NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  email VARCHAR(255) NOT NULL,
  
  -- Step 2: Datos Demográficos
  genero VARCHAR(20) NOT NULL,
  estado_civil VARCHAR(30) NOT NULL,
  nivel_educativo VARCHAR(50) NOT NULL,
  profesion VARCHAR(100),
  discapacidad BOOLEAN DEFAULT false,
  tipo_discapacidad VARCHAR(100),
  
  -- Step 3: Ubicación Geográfica
  estado VARCHAR(50) NOT NULL,
  municipio VARCHAR(100) NOT NULL,
  parroquia VARCHAR(100) NOT NULL,
  direccion TEXT NOT NULL,
  
  -- Step 4: Situación Legal y Operativa
  situacion_legal VARCHAR(50) NOT NULL,
  rif VARCHAR(20),
  nombre_empresa VARCHAR(200),
  actividad_economica VARCHAR(200) NOT NULL,
  sector_economico VARCHAR(100) NOT NULL,
  tiempo_actividad VARCHAR(50) NOT NULL,
  numero_empleados INTEGER DEFAULT 0,
  
  -- Step 5: Situación Financiera
  has_bank_account BOOLEAN NOT NULL DEFAULT FALSE,
  has_active_credits BOOLEAN NOT NULL DEFAULT FALSE,
  ingresos_mensuales VARCHAR(50) NOT NULL,
  fuente_financiamiento VARCHAR(100) NOT NULL,
  metodo_pago VARCHAR(50) NOT NULL,
  banco VARCHAR(100),
  numero_cuenta VARCHAR(50),
  
  -- Step 6: Evaluación de Necesidades
  necesidades_capacitacion TEXT[] DEFAULT '{}',
  otras_necesidades TEXT,
  observaciones TEXT,
  
  -- Metadata
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Enable Row Level Security
ALTER TABLE public.entrepreneurs ENABLE ROW LEVEL SECURITY;

-- Create policies for RLS
-- Allow authenticated users to view all entrepreneurs (for admin dashboard)
CREATE POLICY "Allow authenticated users to view entrepreneurs" 
ON public.entrepreneurs FOR SELECT 
USING (auth.role() = 'authenticated');

-- Allow authenticated users to insert entrepreneurs
CREATE POLICY "Allow authenticated users to insert entrepreneurs" 
ON public.entrepreneurs FOR INSERT 
WITH CHECK (auth.role() = 'authenticated');

-- Allow authenticated users to update entrepreneurs
CREATE POLICY "Allow authenticated users to update entrepreneurs" 
ON public.entrepreneurs FOR UPDATE 
USING (auth.role() = 'authenticated');

-- Allow authenticated users to delete entrepreneurs
CREATE POLICY "Allow authenticated users to delete entrepreneurs" 
ON public.entrepreneurs FOR DELETE 
USING (auth.role() = 'authenticated');

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS entrepreneurs_cedula_idx ON public.entrepreneurs(cedula);
CREATE INDEX IF NOT EXISTS entrepreneurs_email_idx ON public.entrepreneurs(email);
CREATE INDEX IF NOT EXISTS entrepreneurs_created_at_idx ON public.entrepreneurs(created_at);
CREATE INDEX IF NOT EXISTS entrepreneurs_estado_idx ON public.entrepreneurs(estado);
CREATE INDEX IF NOT EXISTS entrepreneurs_municipio_idx ON public.entrepreneurs(municipio);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_entrepreneurs_updated_at 
    BEFORE UPDATE ON public.entrepreneurs 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
