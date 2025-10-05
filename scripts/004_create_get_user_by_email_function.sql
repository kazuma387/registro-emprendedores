CREATE OR REPLACE FUNCTION get_user_id_by_email(user_email TEXT)
RETURNS TABLE (id UUID, email TEXT, created_at TIMESTAMPTZ, last_sign_in_at TIMESTAMPTZ, raw_app_meta_data JSONB, raw_user_meta_data JSONB)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    au.id,
    au.email,
    au.created_at,
    au.last_sign_in_at,
    au.raw_app_meta_data,
    au.raw_user_meta_data
  FROM
    auth.users AS au
  WHERE
    au.email = user_email;
END;
$$;

-- Revocar permisos de ejecución para roles públicos para mayor seguridad
REVOKE EXECUTE ON FUNCTION public.get_user_id_by_email(TEXT) FROM anon, authenticated, public;
