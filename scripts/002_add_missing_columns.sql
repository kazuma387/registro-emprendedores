-- Add missing columns to the entrepreneurs table for Step 4 data
ALTER TABLE public.entrepreneurs
ADD COLUMN IF NOT EXISTS is_currently_operative BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS operation_location VARCHAR(50),
ADD COLUMN IF NOT EXISTS social_networks TEXT,
ADD COLUMN IF NOT EXISTS mercantile_registry_year VARCHAR(4);

-- Note: The form uses 'commercialName' for 'nombre_empresa'. This is just a note, no schema change needed.
-- The form also uses UI-only state like 'hasEntrepreneurship' and 'isLegallyConstituted'
-- which are derived into the 'situacion_legal' column and do not need their own columns.
