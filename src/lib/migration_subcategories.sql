-- ============================================================================
-- MIGRACIÓN: Subcategorías editoriales + alias históricos (NO DESTRUCTIVA)
-- ----------------------------------------------------------------------------
-- Proyecto: Región 24H / Noticias 24H
-- Fecha: 2025-12-26 (rev. 2)
--
-- QUÉ HACE:
--   1. Crea `subcategories`: subcategorías por categoría principal.
--   2. Crea `subcategory_aliases`: alias históricos de news.category.
--   3. Agrega `news.subcategory_id` (UUID nullable, FK -> subcategories).
--   4. Trigger de coherencia: si subcategory_id está asignado, news.category
--      debe coincidir con category_value o un alias de esa subcategoría.
--   5. RLS: lectura pública de subcategorías activas; escritura solo admin.
--   6. Seed de las 39 subcategorías auditadas + alias conocidos.
--
-- QUÉ NO HACE:
--   - NO modifica news.category ni ningún valor existente.
--   - NO reclasifica artículos antiguos (subcategory_id queda NULL).
--   - NO elimina ni renombra categorías principales.
--
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- ============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS unaccent;

-- ============================================================================
-- 1. TABLA subcategories
-- ============================================================================
CREATE TABLE IF NOT EXISTS subcategories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,               -- Nombre visible: 'Fútbol'
  slug TEXT NOT NULL,               -- URL: 'futbol'
  category TEXT NOT NULL,           -- Categoría principal: 'Deportes'
  category_value TEXT NOT NULL,     -- Valor canónico en news.category: 'Fútbol'
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,

  -- Sin nombres ni slugs duplicados dentro de la misma categoría
  CONSTRAINT subcategories_category_name_unique UNIQUE (category, name),
  CONSTRAINT subcategories_category_slug_unique UNIQUE (category, slug),

  -- Solo categorías principales válidas (las 9 secciones del navbar)
  CONSTRAINT subcategories_category_check CHECK (
    category IN (
      'Política', 'Sociedad', 'Economía', 'Seguridad', 'Educación',
      'Salud', 'Cultura', 'Deportes', 'Turismo'
    )
  )
);

-- Consultas por categoría principal (portadas) y por valor hoja (agrupación)
CREATE INDEX IF NOT EXISTS subcategories_category_idx
  ON subcategories (category, active, sort_order);

CREATE INDEX IF NOT EXISTS subcategories_category_value_idx
  ON subcategories (category_value);

-- Slug único global para URLs limpias (/categoria/[padre]/[slug])
CREATE UNIQUE INDEX IF NOT EXISTS subcategories_slug_global_unique
  ON subcategories (slug);

DROP TRIGGER IF EXISTS subcategories_set_updated_at ON subcategories;
CREATE TRIGGER subcategories_set_updated_at
  BEFORE UPDATE ON subcategories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 2. TABLA subcategory_aliases (alias históricos de news.category)
--    Permite que valores antiguos/variantes resuelvan a su subcategoría
--    canónica sin tocar los datos. El alias es GLOBAL (news.category no
--    tiene contexto de padre, así que el alias debe ser único en total).
-- ============================================================================
CREATE TABLE IF NOT EXISTS subcategory_aliases (
  alias TEXT PRIMARY KEY,
  subcategory_id UUID NOT NULL REFERENCES subcategories(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS subcategory_aliases_sub_idx
  ON subcategory_aliases (subcategory_id);

-- ============================================================================
-- 3. COLUMNA news.subcategory_id (nullable, compatible hacia atrás)
-- ============================================================================
ALTER TABLE news
  ADD COLUMN IF NOT EXISTS subcategory_id UUID
  REFERENCES subcategories(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS news_subcategory_idx
  ON news (subcategory_id);

-- ============================================================================
-- 4. VALIDACIÓN DE COHERENCIA news.category <-> subcategory_id
--    - Si subcategory_id es NULL: no valida nada (artículos históricos OK).
--    - Si está asignado: news.category debe ser igual al category_value
--      canónico de la subcategoría O a uno de sus alias (comparación
--      normalizada: minúsculas + sin tildes).
--    - Lanza excepción clara si hay inconsistencia (protege integridad).
-- ============================================================================
CREATE OR REPLACE FUNCTION public.normalize_category_value(p_value TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT lower(unaccent(COALESCE(p_value, '')));
$$;

CREATE OR REPLACE FUNCTION public.validate_news_subcategory()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_category_value TEXT;
BEGIN
  IF NEW.subcategory_id IS NULL THEN
    RETURN NEW; -- artículos históricos y publicaciones sin subcategoría
  END IF;

  SELECT s.category_value INTO v_category_value
  FROM subcategories s
  WHERE s.id = NEW.subcategory_id;

  IF v_category_value IS NULL THEN
    RAISE EXCEPTION 'subcategory_id % no existe en subcategories', NEW.subcategory_id;
  END IF;

  IF public.normalize_category_value(NEW.category) <> public.normalize_category_value(v_category_value)
     AND NOT EXISTS (
       SELECT 1
       FROM subcategory_aliases a
       WHERE a.subcategory_id = NEW.subcategory_id
         AND public.normalize_category_value(a.alias) = public.normalize_category_value(NEW.category)
     )
  THEN
    RAISE EXCEPTION
      'Incoherencia de categoría: news.category="%" no corresponde a la subcategoría "%" (valor esperado: "%")',
      NEW.category, v_category_value, v_category_value;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS news_validate_subcategory ON news;
CREATE TRIGGER news_validate_subcategory
  BEFORE INSERT OR UPDATE OF subcategory_id, category ON news
  FOR EACH ROW EXECUTE FUNCTION public.validate_news_subcategory();

-- ============================================================================
-- 5. RLS
-- ============================================================================
ALTER TABLE subcategories ENABLE ROW LEVEL SECURITY;
ALTER TABLE subcategory_aliases ENABLE ROW LEVEL SECURITY;

-- Lectura pública: solo subcategorías y alias (activos implícitos)
DROP POLICY IF EXISTS "Public read active subcategories" ON subcategories;
CREATE POLICY "Public read active subcategories"
  ON subcategories FOR SELECT
  TO public
  USING (active = true);

DROP POLICY IF EXISTS "Public read subcategory aliases" ON subcategory_aliases;
CREATE POLICY "Public read subcategory aliases"
  ON subcategory_aliases FOR SELECT
  TO public
  USING (true);

-- Admins: acceso total
DROP POLICY IF EXISTS "Admin full access subcategories" ON subcategories;
CREATE POLICY "Admin full access subcategories"
  ON subcategories FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin full access subcategory aliases" ON subcategory_aliases;
CREATE POLICY "Admin full access subcategory aliases"
  ON subcategory_aliases FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Permisos de tabla
GRANT SELECT ON subcategories, subcategory_aliases TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON subcategories, subcategory_aliases TO authenticated;

-- news ya tiene sus políticas RLS; subcategory_id hereda el mismo control.

-- ============================================================================
-- 6. SEED: subcategorías existentes (= valores hoja auditados de news.category)
--    category_value = string exacto que se guarda hoy en news.category.
--    ON CONFLICT DO NOTHING: re-ejecutable sin duplicar.
-- ============================================================================
INSERT INTO subcategories (name, slug, category, category_value, sort_order) VALUES
  -- Política
  ('Gobierno nacional',              'gobierno-nacional',               'Política',  'Gobierno nacional',              1),
  ('Gobierno regional',              'gobierno-regional',               'Política',  'Gobierno regional',              2),
  ('Municipalidades',                'municipalidades',                 'Política',  'Municipalidades',                3),
  ('Congreso y política nacional',   'congreso-y-politica-nacional',    'Política',  'Congreso y política nacional',   4),
  -- Sociedad
  ('Problemática social',            'problematica-social',             'Sociedad',  'Problemática social',            1),
  ('Organizaciones sociales',        'organizaciones-sociales',         'Sociedad',  'Organizaciones sociales',        2),
  ('Servicios públicos',             'servicios-publicos',              'Sociedad',  'Servicios públicos',             3),
  ('Derechos ciudadanos',            'derechos-ciudadanos',             'Sociedad',  'Derechos ciudadanos',            4),
  -- Economía
  ('Economía regional',              'economia-regional',               'Economía',  'Economía regional',              1),
  ('Agricultura y pesca',            'agricultura-y-pesca',             'Economía',  'Agricultura y pesca',            2),
  ('Empresas y comercio',            'empresas-y-comercio',             'Economía',  'Empresas y comercio',            3),
  ('Empleo y emprendimiento',        'empleo-y-emprendimiento',         'Economía',  'Empleo y emprendimiento',        4),
  ('Inversiones y proyectos',        'inversiones-y-proyectos',         'Economía',  'Inversiones y proyectos',        5),
  -- Seguridad
  ('Seguridad ciudadana',            'seguridad-ciudadana',             'Seguridad','Seguridad ciudadana',           1),
  ('Policiales',                     'policiales',                      'Seguridad','Policiales',                    2),
  ('Accidentes y emergencias',       'accidentes-y-emergencias',        'Seguridad','Accidentes y emergencias',      3),
  -- Educación
  ('Educación básica',               'educacion-basica',                'Educación','Educación básica',              1),
  ('Educación superior',             'educacion-superior',              'Educación','Educación superior',            2),
  ('Becas y oportunidades',          'becas-y-oportunidades',           'Educación','Becas y oportunidades',         3),
  -- Salud
  ('Salud pública',                  'salud-publica',                   'Salud',     'Salud pública',                   1),
  ('Medicina Alternativa',           'medicina-alternativa',            'Salud',     'Medicina Alternativa',            2),
  ('Enfermedades y prevención',      'enfermedades-y-prevencion',       'Salud',     'Enfermedades y prevención',       3),
  ('Salud mental y nutrición',       'salud-mental-y-nutricion',        'Salud',     'Salud mental y nutrición',        4),
  -- Cultura
  ('Historia y patrimonio',          'historia-y-patrimonio',           'Cultura',   'Historia y patrimonio',           1),
  ('Literatura y libros',            'literatura-y-libros',             'Cultura',   'Literatura y libros',             2),
  ('Arte y espectáculos',            'arte-y-espectaculos',             'Cultura',   'Arte y espectáculos',             3),
  ('Tradiciones y festividades',     'tradiciones-y-festividades',      'Cultura',   'Tradiciones y festividades',      4),
  ('Agenda cultural',                'agenda-cultural',                 'Cultura',   'Agenda cultural',                 5),
  -- Deportes
  ('Fútbol',                         'futbol',                          'Deportes',  'Fútbol',                          1),
  ('Vóley',                          'voley',                           'Deportes',  'Vóley',                           2),
  ('Básquetbol',                     'basquetbol',                      'Deportes',  'Básquetbol',                      3),
  ('Otras disciplinas',              'otras-disciplinas',               'Deportes',  'Otras disciplinas',               4),
  ('Deporte escolar',                'deporte-escolar',                 'Deportes',  'Deporte escolar',                 5),
  ('Deportistas y competencias',     'deportistas-y-competencias',      'Deportes',  'Deportistas y competencias',      6),
  -- Turismo
  ('Destinos turísticos',            'destinos-turisticos',             'Turismo',   'Destinos turísticos',             1),
  ('Playas y naturaleza',            'playas-y-naturaleza',             'Turismo',   'Playas y naturaleza',             2),
  ('Turismo histórico y arqueológico','turismo-historico-y-arqueologico','Turismo',  'Turismo histórico y arqueológico',3),
  ('Gastronomía regional',           'gastronomia-regional',            'Turismo',   'Gastronomía regional',            4),
  ('Rutas y experiencias turísticas','rutas-y-experiencias-turisticas', 'Turismo',   'Rutas y experiencias turísticas', 5)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 7. SEED: alias históricos detectados en la auditoría
--    news.category puede contener variantes que deben resolver a la
--    subcategoría canónica. Alias es global y único (PK).
--    Ejemplos cubiertos:
--      'Empresarial'      -> Empresas y comercio (alias ya usado en filtros)
--    Para agregar más: INSERT INTO subcategory_aliases (alias, subcategory_id)
--    SELECT 'Nuevo valor', id FROM subcategories WHERE slug='xxx';
-- ============================================================================
INSERT INTO subcategory_aliases (alias, subcategory_id)
SELECT 'Empresarial', id FROM subcategories WHERE slug = 'empresas-y-comercio'
ON CONFLICT (alias) DO NOTHING;

COMMIT;

-- ============================================================================
-- COMPORTAMIENTO RESULTANTE
-- ----------------------------------------------------------------------------
-- ARTÍCULOS HISTÓRICOS (subcategory_id = NULL):
--   - Siguen visibles en todos los filtros actuales (leen news.category).
--   - El trigger no los toca (RETURN NEW inmediato).
--   - Las portadas podrán agruparlos por category_value o por alias.
--
-- NUEVAS PUBLICACIONES:
--   - Formulario guarda news.category = category_value (ej. 'Fútbol')
--     + news.subcategory_id = id de la subcategoría.
--   - El trigger valida que ambos sean coherentes (o que category sea
--     un alias válido de esa subcategoría).
--   - Si hay inconsistencia -> error explícito, no guarda.
--
-- ALIAS:
--   - 'Empresarial' resuelve a 'Empresas y comercio': un artículo con
--     news.category='Empresarial' y subcategory_id de esa subcategoría
--     pasa la validación, y las portadas lo cuentan como tal.
--   - Los alias NO modifican news.category: el dato original se conserva.
--
-- VERIFICACIÓN POST-MIGRACIÓN:
--   SELECT category, count(*) FROM subcategories GROUP BY category ORDER BY 1;
--   SELECT count(*) FROM news WHERE subcategory_id IS NOT NULL;  -- esperado: 0
--   SELECT * FROM subcategory_aliases;
--   SELECT slug, name, category FROM subcategories LIMIT 10;
-- ============================================================================
