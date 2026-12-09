-- ============================================================================
-- GESTIÓN DE ADMINISTRADORES Y ROLES
-- Ejecutar en Supabase Dashboard > SQL Editor después de supabase_full_setup.sql
--
-- Agrega rol 'admin' | 'super' a admin_users y funciones RPC para que el
-- super administrador pueda listar, crear y eliminar administradores desde
-- el panel web (la tabla no tiene políticas RLS, solo security definer).
-- ============================================================================

ALTER TABLE admin_users
  ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'admin'
  CHECK (role IN ('admin', 'super'));

-- Designa al super administrador inicial (ajusta el correo si es necesario)
INSERT INTO admin_users (email, role)
VALUES ('centraldecontrolti@gmail.com', 'super')
ON CONFLICT (email) DO UPDATE SET role = 'super';

-- ============================================================================
-- is_super_admin(): true si el usuario autenticado tiene rol 'super'
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM admin_users
    WHERE lower(email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
      AND role = 'super'
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_super_admin() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.is_super_admin() FROM anon;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;

-- ============================================================================
-- list_admin_users(): solo super admin. Devuelve email, rol y fecha.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.list_admin_users()
RETURNS TABLE (email TEXT, role TEXT, created_at TIMESTAMP WITH TIME ZONE)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'not authorized';
  END IF;

  RETURN QUERY
    SELECT a.email, a.role, a.created_at
    FROM admin_users a
    ORDER BY a.created_at ASC;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.list_admin_users() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.list_admin_users() FROM anon;
GRANT EXECUTE ON FUNCTION public.list_admin_users() TO authenticated;

-- ============================================================================
-- add_admin_user(email, role): solo super admin.
-- Crea el administrador o actualiza su rol si ya existe.
-- NOTA: el usuario debe existir en Authentication > Users para poder entrar.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.add_admin_user(p_email TEXT, p_role TEXT DEFAULT 'admin')
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'not authorized';
  END IF;

  IF p_role NOT IN ('admin', 'super') THEN
    RAISE EXCEPTION 'invalid role: %', p_role;
  END IF;

  IF p_email IS NULL OR position('@' in p_email) = 0 THEN
    RAISE EXCEPTION 'invalid email';
  END IF;

  INSERT INTO admin_users (email, role)
  VALUES (lower(trim(p_email)), p_role)
  ON CONFLICT (email) DO UPDATE SET role = EXCLUDED.role;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.add_admin_user(TEXT, TEXT) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.add_admin_user(TEXT, TEXT) FROM anon;
GRANT EXECUTE ON FUNCTION public.add_admin_user(TEXT, TEXT) TO authenticated;

-- ============================================================================
-- remove_admin_user(email): solo super admin.
-- No permite eliminarse a sí mismo ni quitar el último super administrador.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.remove_admin_user(p_email TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email TEXT := lower(trim(p_email));
  v_current_email TEXT := lower(COALESCE(auth.jwt() ->> 'email', ''));
  v_target_role TEXT;
  v_super_count INT;
BEGIN
  IF NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'not authorized';
  END IF;

  IF v_email = v_current_email THEN
    RAISE EXCEPTION 'cannot remove yourself';
  END IF;

  SELECT role INTO v_target_role
  FROM admin_users
  WHERE lower(email) = v_email;

  IF v_target_role IS NULL THEN
    RAISE EXCEPTION 'admin user not found';
  END IF;

  IF v_target_role = 'super' THEN
    SELECT count(*) INTO v_super_count
    FROM admin_users
    WHERE role = 'super';

    IF v_super_count <= 1 THEN
      RAISE EXCEPTION 'cannot remove the last super admin';
    END IF;
  END IF;

  DELETE FROM admin_users WHERE lower(email) = v_email;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.remove_admin_user(TEXT) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.remove_admin_user(TEXT) FROM anon;
GRANT EXECUTE ON FUNCTION public.remove_admin_user(TEXT) TO authenticated;

-- ============================================================================
-- POST-INSTALACIÓN
-- 1) Ejecuta este script completo en el SQL Editor.
-- 2) Los demás administradores se crean desde el panel (pestaña
--    "Administradores") o con:
--      SELECT public.add_admin_user('correo@ejemplo.com', 'admin');
-- 3) IMPORTANTE: el correo debe existir en Authentication > Users para
--    poder iniciar sesión (Authentication > Users > Add user).
-- ============================================================================
