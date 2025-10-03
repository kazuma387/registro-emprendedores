-- Paso 1 del plan de reestructuraciÃ³n: AÃ±adir columna booleana dedicada.
-- Esta columna serÃ¡ la Ãºnica fuente de verdad para saber si un registro tiene un emprendimiento.
ALTER TABLE public.entrepreneurs
ADD COLUMN IF NOT EXISTS tiene_emprendimiento BOOLEAN;
