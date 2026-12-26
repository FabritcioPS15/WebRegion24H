// Estructura de navegación por categorías.
// `filter` es la categoría real en news.category (o 'Todas');
// `children` son subopciones que filtran por categorías reales existentes.
import { slugify } from './slug';

export interface NavChild { label: string; filter: string }
export interface NavItem { label: string; filter: string; children: NavChild[] }

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Actualidad', filter: 'Todas',
    children: [
      { label: 'Últimas noticias', filter: 'Todas' },
      { label: 'Región Lima', filter: 'Región Lima' },
      { label: 'Nacional', filter: 'Nacional' },
    ],
  },
  {
    label: 'Política', filter: 'Política',
    children: [
      { label: 'Gobierno nacional', filter: 'Gobierno nacional' },
      { label: 'Gobierno regional', filter: 'Gobierno regional' },
      { label: 'Municipalidades', filter: 'Municipalidades' },
      { label: 'Congreso y política nacional', filter: 'Congreso y política nacional' },
    ],
  },
  {
    label: 'Sociedad', filter: 'Sociedad',
    children: [
      { label: 'Problemática social', filter: 'Problemática social' },
      { label: 'Organizaciones sociales', filter: 'Organizaciones sociales' },
      { label: 'Servicios públicos', filter: 'Servicios públicos' },
      { label: 'Derechos ciudadanos', filter: 'Derechos ciudadanos' },
    ],
  },
  {
    label: 'Economía', filter: 'Economía',
    children: [
      { label: 'Economía regional', filter: 'Economía regional' },
      { label: 'Agricultura y pesca', filter: 'Agricultura y pesca' },
      { label: 'Empresas y comercio', filter: 'Empresas y comercio' },
      { label: 'Empleo y emprendimiento', filter: 'Empleo y emprendimiento' },
      { label: 'Inversiones y proyectos', filter: 'Inversiones y proyectos' },
    ],
  },
  {
    label: 'Seguridad', filter: 'Seguridad',
    children: [
      { label: 'Seguridad ciudadana', filter: 'Seguridad ciudadana' },
      { label: 'Policiales', filter: 'Policiales' },
      { label: 'Accidentes y emergencias', filter: 'Accidentes y emergencias' },
    ],
  },
  {
    label: 'Educación', filter: 'Educación',
    children: [
      { label: 'Educación básica', filter: 'Educación básica' },
      { label: 'Educación superior', filter: 'Educación superior' },
      { label: 'Becas y oportunidades', filter: 'Becas y oportunidades' },
    ],
  },
  {
    label: 'Salud', filter: 'Salud',
    children: [
      { label: 'Salud pública', filter: 'Salud pública' },
      { label: 'Medicina Alternativa', filter: 'Medicina Alternativa' },
      { label: 'Enfermedades y prevención', filter: 'Enfermedades y prevención' },
      { label: 'Salud mental y nutrición', filter: 'Salud mental y nutrición' },
    ],
  },
  {
    label: 'Cultura', filter: 'Cultura',
    children: [
      { label: 'Historia y patrimonio', filter: 'Historia y patrimonio' },
      { label: 'Literatura y libros', filter: 'Literatura y libros' },
      { label: 'Arte y espectáculos', filter: 'Arte y espectáculos' },
      { label: 'Tradiciones y festividades', filter: 'Tradiciones y festividades' },
      { label: 'Agenda cultural', filter: 'Agenda cultural' },
    ],
  },
  {
    label: 'Deportes', filter: 'Deportes',
    children: [
      { label: 'Fútbol', filter: 'Fútbol' },
      { label: 'Vóley', filter: 'Vóley' },
      { label: 'Básquetbol', filter: 'Básquetbol' },
      { label: 'Otras disciplinas', filter: 'Otras disciplinas' },
      { label: 'Deporte escolar', filter: 'Deporte escolar' },
      { label: 'Deportistas y competencias', filter: 'Deportistas y competencias' },
    ],
  },
  {
    label: 'Turismo', filter: 'Turismo',
    children: [
      { label: 'Destinos turísticos', filter: 'Destinos turísticos' },
      { label: 'Playas y naturaleza', filter: 'Playas y naturaleza' },
      { label: 'Turismo histórico y arqueológico', filter: 'Turismo histórico y arqueológico' },
      { label: 'Gastronomía regional', filter: 'Gastronomía regional' },
      { label: 'Rutas y experiencias turísticas', filter: 'Rutas y experiencias turísticas' },
    ],
  },
];

// ============================================================================
// PORTADAS DE CATEGORÍA (/categoria/[slug])
// Estructura central derivada de NAV_ITEMS: las 9 secciones del navbar.
// `value` = string exacto que se guarda en news.category (valor hoja).
// ============================================================================

export interface SubcategoryDef {
  name: string;
  value: string; // valor almacenado en news.category
  slug: string;
  sortOrder: number;
}

export interface CategoryDef {
  label: string;      // 'Deportes'
  slug: string;       // 'deportes'
  description: string;
  children: SubcategoryDef[];
}

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  'Política': 'Decisiones del gobierno, municipalidades y el Congreso que marcan la agenda nacional.',
  'Sociedad': 'Problemáticas sociales, servicios públicos y la vida de los ciudadanos.',
  'Economía': 'Economía regional, empleo, empresas e inversiones que mueven al país.',
  'Seguridad': 'Sucesos, policía y emergencias que mantienen informada a la región.',
  'Educación': 'Educación básica, superior y oportunidades de becas para los jóvenes.',
  'Salud': 'Salud pública, prevención y bienestar de las familias.',
  'Cultura': 'Historia, arte, letras y tradiciones que forjan nuestra identidad.',
  'Deportes': 'Fútbol, vóley, básquetbol y todas las disciplinas de la región.',
  'Turismo': 'Destinos, gastronomía y experiencias para conocer el Perú.',
};

// 'Actualidad' es acceso rápido (filter 'Todas'): no es portada propia.
export const CATEGORY_STRUCTURE: CategoryDef[] = NAV_ITEMS.filter(
  (item) => item.label !== 'Actualidad'
).map((item) => ({
  label: item.label,
  slug: slugify(item.label),
  description: CATEGORY_DESCRIPTIONS[item.label] || '',
  children: item.children.map((child, index) => ({
    name: child.label,
    value: child.filter,
    slug: slugify(child.filter),
    sortOrder: index + 1,
  })),
}));

export function getCategoryDefBySlug(slug: string): CategoryDef | undefined {
  return CATEGORY_STRUCTURE.find((c) => c.slug === slug);
}

export function getCategoryDefByLabel(label: string): CategoryDef | undefined {
  return CATEGORY_STRUCTURE.find(
    (c) => c.label.trim().toLowerCase() === label.trim().toLowerCase()
  );
}

// Valores de news.category que pertenecen a una categoría principal:
// el nombre de la categoría + todos sus valores hoja.
export function getCategoryLeafValues(categoryLabel: string): string[] {
  const def = getCategoryDefByLabel(categoryLabel);
  if (!def) return [];
  return [def.label, ...def.children.map((c) => c.value)];
}

// Dado un valor de news.category (hoja o padre), devuelve la categoría
// principal a la que pertenece, o null si no tiene portada.
export function getParentCategoryForValue(value: string): CategoryDef | null {
  const normalized = value.trim().toLowerCase();
  for (const def of CATEGORY_STRUCTURE) {
    if (def.label.trim().toLowerCase() === normalized) return def;
    if (def.children.some((c) => c.value.trim().toLowerCase() === normalized)) {
      return def;
    }
  }
  return null;
}
