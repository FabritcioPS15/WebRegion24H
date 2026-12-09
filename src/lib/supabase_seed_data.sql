-- ============================================================================
-- WEBREGION24H - DATOS DE PRUEBA (SEED)
-- ----------------------------------------------------------------------------
-- Ejecutar en Supabase Dashboard > SQL Editor DESPUÉS de:
--   1. supabase_full_setup.sql
--   2. supabase_admin_management.sql
--
-- Es IDEMPOTENTE: se puede ejecutar varias veces sin duplicar registros
-- (solo inserta títulos/emails que no existan).
--
-- Cada INSERT dispara los triggers de auditoría: al terminar, revisa la
-- pestaña "Auditoría" del panel para verificar que registra los cambios.
-- ============================================================================

-- ============================================================================
-- NOTICIAS (8)
-- ============================================================================
INSERT INTO news (title, subtitle, pull_quote, intro, content, category, date, time, image, author, tags, featured, breaking, status, links)
SELECT v.title, v.subtitle, v.pull_quote, v.intro, v.content, v.category, v.date, v.time, v.image, v.author, v.tags, v.featured, v.breaking, v.status, v.links
FROM (VALUES
  (
    'Alcalde anuncia plan de infraestructura vial para 2027',
    'Inversión histórica en avenidas y puentes de la ciudad',
    'Es el proyecto más ambicioso de la última década',
    'La municipalidad presentó el cronograma oficial de obras.',
    'El alcalde detalló un plan de inversión sin precedentes que contempla la renovación de 12 avenidas principales, la construcción de dos puentes peatonales y la repavimentación de más de 40 kilómetros de vías urbanas. Las obras iniciarían en marzo y tendrían una duración estimada de 18 meses.',
    'Nacionales',
    '09 de Diciembre, 2026',
    '08:00',
    'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80',
    'Redacción',
    ARRAY['Infraestructura', 'Ciudad', 'Obras'],
    true,
    true,
    'published',
    '[]'::jsonb
  ),
  (
    'Exportaciones regionales alcanzan récord en noviembre',
    'El agro y la minería impulsan la balanza comercial',
    '',
    '',
    'Las exportaciones de la región crecieron un 22% interanual durante noviembre, según datos del Ministerio de Comercio Exterior. Los principales impulsores fueron el café certificado, el cobre y los productos pesqueros congelados destinados a Asia y Europa.',
    'Economía',
    '08 de Diciembre, 2026',
    '10:15',
    'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&q=80',
    'Ricardo Alva',
    ARRAY['Exportaciones', 'Comercio', 'Región'],
    false,
    false,
    'published',
    '[]'::jsonb
  ),
  (
    'Descubren nueva especie de orquídea en reserva natural',
    'El hallazgo fue confirmado por biólogos internacionales',
    '',
    '',
    'Un equipo de investigación local documentó una especie de orquídea desconocida para la ciencia en la reserva de selva alta. El descubrimiento fue validado por el Herbario Nacional y será publicado en una revista científica de botánica.',
    'Medio Ambiente',
    '08 de Diciembre, 2026',
    '07:30',
    'https://images.unsplash.com/photo-1462275646964-a0e3386b89fa?auto=format&fit=crop&q=80',
    'María Gómez',
    ARRAY['Biodiversidad', 'Ciencia', 'Naturaleza'],
    false,
    false,
    'published',
    '[]'::jsonb
  ),
  (
    'Universidad lanza carrera de inteligencia artificial aplicada',
    'La primera cohorte ingresará en marzo con 120 vacantes',
    '',
    '',
    'La Universidad Nacional anunció la creación de un pregrado en Inteligencia Artificial Aplicada, enfocado en resolver problemas de la industria regional. El programa incluye prácticas en empresas tecnológicas y un convenio con laboratorios de investigación.',
    'Educación',
    '07 de Diciembre, 2026',
    '15:45',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80',
    'Juan Pérez',
    ARRAY['Universidad', 'Tecnología', 'Educación'],
    false,
    false,
    'published',
    '[]'::jsonb
  ),
  (
    'Equipo local avanza a semifinales del campeonato nacional',
    'Victoria agónica en tiempo extra frente al favorito del torneo',
    '',
    '',
    'Con un gol en el minuto 118, el Club Deportivo Regional eliminó al líder del campeonato en un partido que quedará en la memoria de los hinchas. El equipo ahora enfrentará al campeón defensor en semifinales el próximo domingo.',
    'Deportes',
    '07 de Diciembre, 2026',
    '21:20',
    'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&q=80',
    'Sofía Pineda',
    ARRAY['Fútbol', 'Campeonato', 'Club Regional'],
    false,
    false,
    'published',
    '[]'::jsonb
  ),
  (
    'Cumbre climática mundial acuerda nuevo fondo de adaptación',
    'Los países en desarrollo tendrán acceso prioritario',
    '',
    '',
    'Tras dos semanas de negociaciones, las delegaciones acordaron la creación de un fondo multilateral de 40 mil millones de dólares para financiar proyectos de adaptación al cambio climático en países vulnerables. La medida fue calificada como histórica por organizaciones ambientalistas.',
    'Internacionales',
    '06 de Diciembre, 2026',
    '13:00',
    'https://images.unsplash.com/photo-1569163139599-0f4517e36b51?auto=format&fit=crop&q=80',
    'Roberto Díaz',
    ARRAY['Clima', 'Mundo', 'Acuerdos'],
    false,
    false,
    'published',
    '[]'::jsonb
  ),
  (
    'Hospital regional estrena resonador magnético de última generación',
    'La nueva tecnología reduce los tiempos de diagnóstico en un 40%',
    '',
    '',
    'El centro de salud más importante de la zona incorporó un resonador magnético de 3 teslas, el primero de su tipo fuera de la capital. Se espera atender a más de 300 pacientes mensuales y descongestionar la lista de espera.',
    'Salud',
    '06 de Diciembre, 2026',
    '11:30',
    'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80',
    'Ana Torres',
    ARRAY['Salud', 'Tecnología Médica', 'Hospital'],
    false,
    false,
    'published',
    '[]'::jsonb
  ),
  (
    'Festival de cine independiente proyectará 20 producciones locales',
    'Entrada libre durante todo el fin de semana',
    '',
    '',
    'La edición número doce del festival reunirá documentales, cortometrajes y películas de ficción producidas en la región. Habrá charlas con directores, talleres de fotografía y una muestra de cine al aire libre en la plaza principal.',
    'Cultura',
    '05 de Diciembre, 2026',
    '16:00',
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80',
    'Redacción',
    ARRAY['Cine', 'Cultura', 'Eventos'],
    false,
    false,
    'draft',
    '[]'::jsonb
  )
) AS v(title, subtitle, pull_quote, intro, content, category, date, time, image, author, tags, featured, breaking, status, links)
WHERE NOT EXISTS (SELECT 1 FROM news WHERE news.title = v.title);

-- ============================================================================
-- PODCASTS (4)
-- ============================================================================
INSERT INTO podcasts (title, description, duration, image, link, live, status)
SELECT v.title, v.description, v.duration, v.image, v.link, v.live, v.status
FROM (VALUES
  (
    'Región al Día',
    'El resumen informativo de cada mañana con las noticias más importantes de la región.',
    '15:30',
    'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=800&q=80',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    false,
    'published'
  ),
  (
    'Emprende con Nosotros',
    'Historias de emprendedores locales que transformaron sus ideas en negocios exitosos.',
    '42:10',
    'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&q=80',
    NULL,
    false,
    'published'
  ),
  (
    'Ciencia Abierta',
    'Divulgación científica con investigadores invitados cada semana.',
    '38:25',
    'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&q=80',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    false,
    'published'
  ),
  (
    'Deportes en Vivo',
    'Análisis y comentarios del campeonato nacional. Emisión en vivo cada domingo.',
    '55:00',
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&q=80',
    NULL,
    true,
    'published'
  )
) AS v(title, description, duration, image, link, live, status)
WHERE NOT EXISTS (SELECT 1 FROM podcasts WHERE podcasts.title = v.title);

-- ============================================================================
-- VIDEOS (4)
-- ============================================================================
INSERT INTO videos (title, description, thumbnail, url, duration, category, status)
SELECT v.title, v.description, v.thumbnail, v.url, v.duration, v.category, v.status
FROM (VALUES
  (
    'Así avanza la obra del nuevo hospital',
    'Recorrido por la construcción del nuevo centro de salud regional.',
    'https://images.unsplash.com/photo-1581093458791-9d42e3c7e117?w=800&q=80',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    '04:20',
    'Región',
    'published'
  ),
  (
    'Entrevista: la historia del café regional',
    'Productores de altura cuentan cómo el café conquistó mercados internacionales.',
    'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800&q=80',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    '12:45',
    'Economía',
    'published'
  ),
  (
    'Documental: vida en la reserva natural',
    'Imágenes de especies protegidas y el trabajo de los guardaparques.',
    'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800&q=80',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    '22:30',
    'Medio Ambiente',
    'published'
  ),
  (
    'Resumen deportivo de la semana',
    'Los resultados, las mejores jugadas y la tabla de posiciones.',
    'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    '08:15',
    'Deportes',
    'draft'
  )
) AS v(title, description, thumbnail, url, duration, category, status)
WHERE NOT EXISTS (SELECT 1 FROM videos WHERE videos.title = v.title);

-- ============================================================================
-- SUSCRIPCIONES DE PRUEBA (3)
-- ============================================================================
INSERT INTO subscriptions (email)
SELECT v.email
FROM (VALUES
  ('lector.prueba1@ejemplo.com'),
  ('lector.prueba2@ejemplo.com'),
  ('lector.prueba3@ejemplo.com')
) AS v(email)
WHERE NOT EXISTS (SELECT 1 FROM subscriptions WHERE subscriptions.email = v.email);

-- ============================================================================
-- VERIFICACIÓN
-- ============================================================================
-- Los INSERT anteriores ya deben estar en audit_log gracias a los triggers.
-- Ejecuta esto para confirmar que la auditoría está funcionando:
--
--   SELECT table_name, operation, changed_by_email, changed_at
--   FROM audit_log
--   ORDER BY changed_at DESC
--   LIMIT 20;
--
-- Nota: los registros insertados desde el SQL Editor tienen
-- changed_by_email = NULL (no hay sesión de usuario). Los cambios hechos
-- desde el panel sí registran el correo del administrador.
-- ============================================================================
