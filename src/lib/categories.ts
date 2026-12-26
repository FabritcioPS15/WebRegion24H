// Estructura de navegación por categorías.
// `filter` es la categoría real en news.category (o 'Todas');
// `children` son subopciones que filtran por categorías reales existentes.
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
