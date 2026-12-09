-- ============================================================================
-- WEBREGION24H - SETUP COMPLETO DE SUPABASE
-- ----------------------------------------------------------------------------
-- IMPORTANTE: este script BORRA las tablas públicas actuales y las recrea.
-- Ejecutar solo en el proyecto de Supabase que quieras reiniciar.
--
-- Incluye:
--   1. Tablas: news, podcasts, videos, subscriptions, admin_users, audit_log
--   2. Slugs automáticos, updated_at y auditoría de cambios
--   3. Bucket público "media" con escritura solo para administradores
--   4. RLS: lectura pública solo de contenido publicado; escritura solo admin
--   5. Datos iniciales de ejemplo
--
-- Después de ejecutarlo:
--   - Crea un usuario en Supabase Auth (Authentication > Users > Add user).
--   - Agrega su email en admin_users (ver instrucciones al final).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS unaccent;

-- ============================================================================
-- 1. RESET DE TABLAS PÚBLICAS
-- ============================================================================
DROP TABLE IF EXISTS audit_log CASCADE;
DROP TABLE IF EXISTS subscriptions CASCADE;
DROP TABLE IF EXISTS videos CASCADE;
DROP TABLE IF EXISTS podcasts CASCADE;
DROP TABLE IF EXISTS news CASCADE;
DROP TABLE IF EXISTS admin_users CASCADE;

DROP FUNCTION IF EXISTS public.audit_trigger_function() CASCADE;
DROP FUNCTION IF EXISTS public.is_admin() CASCADE;
DROP FUNCTION IF EXISTS public.set_updated_at() CASCADE;
DROP FUNCTION IF EXISTS public.set_slug_from_title() CASCADE;

-- ============================================================================
-- 2. ADMIN USERS (allowlist por email de Supabase Auth)
-- ============================================================================
CREATE TABLE admin_users (
  email TEXT PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
-- Sin políticas: solo la función security definer puede leerla.

CREATE OR REPLACE FUNCTION public.is_admin()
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
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- ============================================================================
-- 3. CONTENIDO
-- ============================================================================
CREATE TABLE news (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  slug TEXT UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT,
  pull_quote TEXT,
  intro TEXT,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT,
  image TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT 'Redacción',
  tags TEXT[] DEFAULT '{}',
  featured BOOLEAN DEFAULT false,
  breaking BOOLEAN DEFAULT false,
  links JSONB DEFAULT '[]'::jsonb,
  status TEXT CHECK (status IN ('published', 'hidden', 'draft', 'pending', 'publicado')) DEFAULT 'published',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE podcasts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  slug TEXT UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  duration TEXT NOT NULL,
  image TEXT NOT NULL,
  link TEXT,
  live BOOLEAN DEFAULT false,
  status TEXT CHECK (status IN ('published', 'hidden', 'draft', 'pending', 'publicado')) DEFAULT 'published',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE videos (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  slug TEXT UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  thumbnail TEXT NOT NULL,
  url TEXT,
  duration TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT CHECK (status IN ('published', 'hidden', 'draft', 'pending', 'publicado')) DEFAULT 'published',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE subscriptions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS news_status_created_idx ON news (status, created_at DESC);
CREATE INDEX IF NOT EXISTS news_category_idx ON news (category);
CREATE INDEX IF NOT EXISTS podcasts_status_created_idx ON podcasts (status, created_at DESC);
CREATE INDEX IF NOT EXISTS videos_status_created_idx ON videos (status, created_at DESC);
CREATE INDEX IF NOT EXISTS subscriptions_created_idx ON subscriptions (created_at DESC);

-- ============================================================================
-- 4. HELPERS: slug automático + updated_at
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_slug_from_title()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF (NEW.slug IS NULL OR NEW.slug = '') AND NEW.title IS NOT NULL THEN
    NEW.slug := LOWER(
      REGEXP_REPLACE(
        REGEXP_REPLACE(
          REGEXP_REPLACE(
            unaccent(NEW.title),
            '[^a-zA-Z0-9\s]', '', 'g'
          ),
          '\s+', '-', 'g'
        ),
        '-+', '-', 'g'
      )
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := timezone('utc'::text, now());
  RETURN NEW;
END;
$$;

CREATE TRIGGER news_set_slug
BEFORE INSERT OR UPDATE ON news
FOR EACH ROW EXECUTE FUNCTION public.set_slug_from_title();

CREATE TRIGGER podcasts_set_slug
BEFORE INSERT OR UPDATE ON podcasts
FOR EACH ROW EXECUTE FUNCTION public.set_slug_from_title();

CREATE TRIGGER videos_set_slug
BEFORE INSERT OR UPDATE ON videos
FOR EACH ROW EXECUTE FUNCTION public.set_slug_from_title();

CREATE TRIGGER news_set_updated_at
BEFORE UPDATE ON news
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER podcasts_set_updated_at
BEFORE UPDATE ON podcasts
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER videos_set_updated_at
BEFORE UPDATE ON videos
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 5. AUDITORÍA
-- ============================================================================
CREATE TABLE audit_log (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  table_name TEXT NOT NULL,
  record_id UUID,
  operation TEXT NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
  old_data JSONB,
  new_data JSONB,
  changed_by UUID,
  changed_by_email TEXT,
  changed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX audit_log_table_record_idx ON audit_log (table_name, record_id, changed_at DESC);
CREATE INDEX audit_log_changed_at_idx ON audit_log (changed_at DESC);
CREATE INDEX audit_log_operation_idx ON audit_log (operation, changed_at DESC);

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read audit log"
  ON audit_log FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.audit_trigger_function()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  old_record JSONB;
  new_record JSONB;
  record_id UUID;
BEGIN
  IF TG_OP = 'DELETE' THEN
    old_record := to_jsonb(OLD);
    record_id := OLD.id;
  ELSIF TG_OP = 'UPDATE' THEN
    old_record := to_jsonb(OLD);
    new_record := to_jsonb(NEW);
    record_id := NEW.id;
  ELSE
    new_record := to_jsonb(NEW);
    record_id := NEW.id;
  END IF;

  INSERT INTO audit_log (
    table_name,
    record_id,
    operation,
    old_data,
    new_data,
    changed_by,
    changed_by_email
  ) VALUES (
    TG_TABLE_NAME,
    record_id,
    TG_OP,
    old_record,
    new_record,
    auth.uid(),
    auth.jwt() ->> 'email'
  );

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER audit_news
AFTER INSERT OR UPDATE OR DELETE ON news
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_podcasts
AFTER INSERT OR UPDATE OR DELETE ON podcasts
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_videos
AFTER INSERT OR UPDATE OR DELETE ON videos
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_subscriptions
AFTER INSERT OR UPDATE OR DELETE ON subscriptions
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

-- ============================================================================
-- 6. STORAGE: bucket media
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'media',
  'media',
  true,
  5242880,
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/avif',
    'video/mp4',
    'video/webm',
    'audio/mpeg',
    'audio/mp4',
    'audio/wav',
    'application/pdf'
  ]
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Elimina políticas antiguas que mencionen el bucket media y recrea las nuevas.
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND (COALESCE(qual, '') ILIKE '%media%' OR COALESCE(with_check, '') ILIKE '%media%')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', pol.policyname);
  END LOOP;
END $$;

DROP POLICY IF EXISTS media_public_select ON storage.objects;
CREATE POLICY media_public_select
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'media');

DROP POLICY IF EXISTS media_admin_insert ON storage.objects;
CREATE POLICY media_admin_insert
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'media' AND public.is_admin());

DROP POLICY IF EXISTS media_admin_update ON storage.objects;
CREATE POLICY media_admin_update
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'media' AND public.is_admin())
  WITH CHECK (bucket_id = 'media' AND public.is_admin());

DROP POLICY IF EXISTS media_admin_delete ON storage.objects;
CREATE POLICY media_admin_delete
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'media' AND public.is_admin());

-- ============================================================================
-- 7. RLS DE TABLAS
-- ============================================================================
ALTER TABLE news ENABLE ROW LEVEL SECURITY;
ALTER TABLE podcasts ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Lectura pública: solo contenido publicado
CREATE POLICY "Public read published news"
  ON news FOR SELECT
  TO public
  USING (status IS NULL OR status IN ('published', 'publicado'));

CREATE POLICY "Public read published podcasts"
  ON podcasts FOR SELECT
  TO public
  USING (status IS NULL OR status IN ('published', 'publicado'));

CREATE POLICY "Public read published videos"
  ON videos FOR SELECT
  TO public
  USING (status IS NULL OR status IN ('published', 'publicado'));

-- Administración: solo usuarios autenticados que estén en admin_users
CREATE POLICY "Admin full access news"
  ON news FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin full access podcasts"
  ON podcasts FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin full access videos"
  ON videos FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Suscripciones: cualquiera puede suscribirse; solo admin puede ver/borrar
CREATE POLICY "Public subscribe"
  ON subscriptions FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Admin full access subscriptions"
  ON subscriptions FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Permisos de tabla (RLS filtra filas; el GRANT habilita la tabla en sí)
GRANT SELECT ON news, podcasts, videos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON news, podcasts, videos TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON subscriptions TO authenticated;
GRANT INSERT ON subscriptions TO anon;
GRANT SELECT ON audit_log TO authenticated;

-- ============================================================================
-- 8. DATOS INICIALES
-- ============================================================================
INSERT INTO news (title, subtitle, pull_quote, intro, content, category, date, time, image, author, tags, featured, breaking, status, links)
VALUES
  (
    'Inauguración del Nuevo Hospital Regional',
    'Una obra esperada por más de 10 años',
    '',
    '',
    'El presidente regional inauguró hoy las modernas instalaciones del hospital que beneficiará a más de 500,000 habitantes. Cuenta con equipos de última generación y áreas especializadas para atención de emergencias, cirugía y hospitalización.',
    'Región',
    '04 de Febrero, 2026',
    '10:30',
    'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&q=80',
    'Carlos Méndez',
    ARRAY['Salud', 'Obras', 'Inauguración'],
    false,
    true,
    'published',
    '[]'::jsonb
  ),
  (
    'Crisis Hídrica: Agricultores Piden Ayuda',
    'La sequía afecta a más del 60% de los cultivos',
    '',
    '',
    'Representantes del sector agrario se reunieron con autoridades locales para exigir medidas urgentes ante la falta de lluvias que amenaza la campaña de este año. Piden reactivación de canales de riego y apoyo técnico inmediato.',
    'Región',
    '03 de Febrero, 2026',
    '08:15',
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80',
    'María Gómez',
    ARRAY['Agricultura', 'Clima', 'Región'],
    false,
    false,
    'published',
    '[]'::jsonb
  ),
  (
    'El Turismo Crece un 15% este Verano',
    'Playas del norte son las más visitadas',
    '',
    '',
    'El Ministerio de Turismo reportó cifras alentadoras para el sector. La ocupación hotelera en Tumbes y Piura alcanzó niveles históricos durante el mes de enero, impulsada por eventos culturales y festividades locales.',
    'Economía',
    '02 de Febrero, 2026',
    '14:20',
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80',
    'Ricardo Alva',
    ARRAY['Turismo', 'Economía', 'Región'],
    true,
    false,
    'published',
    '[]'::jsonb
  ),
  (
    'Triunfo Histórico de la Selección de Vóley',
    'Clasifican al mundial después de 12 años',
    '',
    '',
    'En un partido vibrante, el equipo nacional venció a Brasil por 3 sets a 2. La capitana del equipo destacó el esfuerzo y la disciplina del grupo, que logró una clasificación histórica para el próximo campeonato mundial.',
    'Deportes',
    '01 de Febrero, 2026',
    '18:45',
    'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&q=80',
    'Sofía Pineda',
    ARRAY['Vóley', 'Selección', 'Deportes'],
    false,
    true,
    'published',
    '[]'::jsonb
  ),
  (
    'Nuevas Tecnologías para la Educación Rural',
    'Tablets con internet satelital llegan a la sierra',
    '',
    '',
    'El programa "Conectados" entregó hoy 5,000 dispositivos a escolares de zonas alejadas. Se espera reducir la brecha digital en un 20% para finales de año y mejorar el acceso a contenidos educativos.',
    'Nacionales',
    '31 de Enero, 2026',
    '09:00',
    'https://images.unsplash.com/photo-1571260899304-425eee4c7efc?auto=format&fit=crop&q=80',
    'Juan Pérez',
    ARRAY['Educación', 'Tecnología', 'Inclusión'],
    false,
    false,
    'published',
    '[]'::jsonb
  ),
  (
    'Feria Gastronómica "Sabores del Valle"',
    'Este fin de semana en la plaza principal',
    '',
    '',
    'Más de 50 expositores presentarán lo mejor de la cocina local. Habrá concursos, música en vivo y clases maestras con chefs reconocidos de la región.',
    'Información',
    '30 de Enero, 2026',
    '11:30',
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80',
    'Ana Torres',
    ARRAY['Cultura', 'Gastronomía', 'Eventos'],
    false,
    false,
    'published',
    '[]'::jsonb
  ),
  (
    'Mercados Globales Cierran con Pérdidas',
    'Incertidumbre por conflictos internacionales',
    '',
    '',
    'Las bolsas de Nueva York y Londres registraron caídas significativas hoy. Expertos advierten sobre una posible recesión si la situación geopolítica no mejora en las próximas semanas.',
    'Internacionales',
    '29 de Enero, 2026',
    '16:10',
    'https://images.unsplash.com/photo-1611974765270-ca12586343bb?auto=format&fit=crop&q=80',
    'Roberto Díaz',
    ARRAY['Finanzas', 'Mundo', 'Economía'],
    false,
    false,
    'published',
    '[]'::jsonb
  ),
  (
    'Alerta Ambiental: Derrame de Petróleo',
    'Controlan fuga en oleoducto tras 48 horas',
    '',
    '',
    'Equipos de emergencia lograron contener el vertido que amenazaba un río local. Autoridades investigan las causas y anuncian sanciones severas para los responsables.',
    'Región',
    '28 de Enero, 2026',
    '07:45',
    'https://images.unsplash.com/photo-1611273426761-53c8577a3c7f?auto=format&fit=crop&q=80',
    'Redacción',
    ARRAY['Ambiente', 'Región', 'Emergencia'],
    false,
    true,
    'published',
    '[]'::jsonb
  );

INSERT INTO podcasts (title, description, duration, image, link, live, status)
VALUES
  (
    'Hablemos de Economía',
    'Entrevistas con especialistas sobre la situación financiera actual y las perspectivas para el próximo trimestre.',
    '32:15',
    'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800&q=80',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    false,
    'published'
  ),
  (
    'Cultura en Red',
    'Todo sobre las expresiones artísticas y culturales de nuestra tierra, con artistas locales e internacionales.',
    '28:40',
    'https://images.unsplash.com/photo-1514525253344-f814d8742985?w=800&q=80',
    NULL,
    false,
    'published'
  );

INSERT INTO videos (title, description, thumbnail, url, duration, category, status)
VALUES
  (
    'Documental: Patrimonio Regional',
    'Un viaje visual por los lugares más emblemáticos de nuestra región.',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    '18:10',
    'Cultura',
    'published'
  );

-- ============================================================================
-- 9. POST-INSTALACIÓN (manual)
-- ============================================================================
-- 1) Authentication > Users > Add user:
--      Email: el correo que usará el administrador
--      Password: una contraseña segura
--      Auto Confirm User: sí
--
-- 2) Ejecuta esto reemplazando el correo:
--      INSERT INTO admin_users (email)
--      VALUES ('tucorreo@ejemplo.com');
--
-- 3) Para revisar auditoría:
--      SELECT * FROM audit_log ORDER BY changed_at DESC;
--
-- 4) El bucket "media" queda público para lectura y solo admin puede subir.
-- ============================================================================
