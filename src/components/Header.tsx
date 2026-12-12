'use client';

import { Search, Menu, Youtube, Facebook, X, Home, Tv, ChevronDown } from 'lucide-react';
import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import AppLink from './AppLink';
import XIcon from './XIcon';
import { useNews } from '../context/NewsContext';

// Opciones del navbar. `filter` es la categoría real en news.category
// (o 'Todas'); `children` son subopciones que filtran por categorías reales existentes.
interface NavChild { label: string; filter: string }
interface NavItem { label: string; filter: string; children: NavChild[] }

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Actualidad', filter: 'Todas',
    children: [
      { label: 'Últimas noticias', filter: 'Todas' },
      { label: 'Región', filter: 'Región' },
      { label: 'Lima', filter: 'Lima' },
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
      { label: 'Universidades e institutos', filter: 'Universidades e institutos' },
      { label: 'Becas y oportunidades', filter: 'Becas y oportunidades' },
    ],
  },
  {
    label: 'Salud', filter: 'Salud',
    children: [
      { label: 'Salud pública', filter: 'Salud pública' },
      { label: 'Hospitales y centros de salud', filter: 'Hospitales y centros de salud' },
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

function HighlightText({ text, highlight }: { text: string; highlight: string }) {
  if (!highlight.trim()) return <span>{text}</span>;
  const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
  return (
    <span>
      {parts.map((part, i) =>
        part.toLowerCase() === highlight.toLowerCase() ? (
          <span key={i} className="text-brand font-black">{part}</span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
}

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const headerRef = useRef<HTMLElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileNav, setExpandedMobileNav] = useState<string | null>(null);
  const [activeNavLabel, setActiveNavLabel] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(!isHome);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [activeResult, setActiveResult] = useState(-1);
  const router = useRouter();
  const { selectedCategory, setSelectedCategory, searchQuery, setSearchQuery, news, podcasts, videos } = useNews();

  // Cerrar menú/buscador móvil al cambiar de ruta o presionar Escape / clic fuera
  useEffect(() => {
    setMobileMenuOpen(false);
    setIsSearchOpen(false);
    setExpandedMobileNav(null);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen && !isSearchOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setIsSearchOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mobileMenuOpen, isSearchOpen]);

  useEffect(() => {
    const handleScroll = () => {
      // En páginas internas el header siempre inicia colapsado
      if (!isHome) {
        setIsScrolled(true);
        return;
      }
      const scrollPos = window.scrollY;
      if (scrollPos > 80) {
        setIsScrolled(true);
      } else if (scrollPos < 10) {
        setIsScrolled(false);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHome]);

  // Expone la altura real del header como variable CSS para elementos sticky
  useEffect(() => {
    const updateHeaderHeight = () => {
      if (headerRef.current) {
        document.documentElement.style.setProperty(
          '--header-height',
          `${headerRef.current.offsetHeight}px`
        );
      }
    };
    updateHeaderHeight();
    const observer = new ResizeObserver(updateHeaderHeight);
    if (headerRef.current) observer.observe(headerRef.current);
    window.addEventListener('resize', updateHeaderHeight);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateHeaderHeight);
    };
  }, [isScrolled]);

  // Filtrar todo tipo de contenido en tiempo real
  const searchResults = useMemo(() => {
    if (!searchQuery || searchQuery.length < 2) return [];
    const query = searchQuery.toLowerCase();

    const matchedNews = news
      .filter(article =>
        article.title?.toLowerCase().includes(query) ||
        article.subtitle?.toLowerCase().includes(query) ||
        article.category?.toLowerCase().includes(query)
      )
      .map(n => ({
        id: n.id,
        title: n.title,
        image: n.image,
        category: n.category,
        type: 'NOTICIA',
        url: `/articulo/${n.slug || n.id}`
      }));

    const matchedPodcasts = podcasts
      .filter(podcast =>
        podcast.title?.toLowerCase().includes(query) ||
        podcast.description?.toLowerCase().includes(query)
      )
      .map(p => ({
        id: p.id,
        title: p.title,
        image: p.image,
        category: 'Podcast',
        type: 'PODCAST',
        url: '/podcasts'
      }));

    const matchedVideos = videos
      .filter(video =>
        video.title?.toLowerCase().includes(query) ||
        video.description?.toLowerCase().includes(query)
      )
      .map(v => ({
        id: v.id,
        title: v.title,
        image: v.thumbnail,
        category: 'Video',
        type: 'VIDEO',
        url: '/videos'
      }));

    return [...matchedNews, ...matchedPodcasts, ...matchedVideos].slice(0, 10);
  }, [searchQuery, news, podcasts, videos]);

  // Búsquedas populares: destacados/última hora primero, luego recientes
  const popularSearches = useMemo(() => {
    const score = (n: (typeof news)[number]) => (n.featured ? 2 : 0) + (n.breaking ? 1 : 0);
    return [...news]
      .sort((a, b) => score(b) - score(a))
      .slice(0, 5)
      .map((n) => ({ id: n.id, title: n.title, url: `/articulo/${n.slug || n.id}` }));
  }, [news]);

  const currentDate = new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const toggleMobileMenu = () => {
    setMobileMenuOpen((prev) => {
      const next = !prev;
      if (next) setIsSearchOpen(false);
      return next;
    });
  };

  const toggleMobileSearch = () => {
    setIsSearchOpen((prev) => {
      const next = !prev;
      if (next) {
        setMobileMenuOpen(false);
        setShowResults(true);
      }
      return next;
    });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setShowResults(true);
    setActiveResult(-1);
  };

  const handleResultClick = () => {
    setShowResults(false);
    setSearchQuery('');
    setIsSearchOpen(false);
    setActiveResult(-1);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setShowResults(false);
      setSearchQuery('');
      setActiveResult(-1);
      return;
    }
    if (!showResults || searchResults.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveResult((i) => Math.min(i + 1, searchResults.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveResult((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = searchResults[activeResult >= 0 ? activeResult : 0];
      if (target) {
        handleResultClick();
        router.push(target.url);
      }
    }
  };

  const isNavActive = (item: NavItem) => {
    if (!isHome) return false;
    if (activeNavLabel) return activeNavLabel === item.label;
    return selectedCategory !== 'Todas' && item.filter === selectedCategory;
  };

  const handleCategoryClick = (item: NavChild, parentLabel?: string) => {
    setActiveNavLabel(parentLabel || item.label);
    setSelectedCategory(item.filter);
    setMobileMenuOpen(false);
    setIsSearchOpen(false);
    if (!isHome) {
      router.push('/');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navLinkClass = (active: boolean) =>
    `group relative flex items-center justify-center h-full lg:px-1.5 xl:px-2.5 lg:text-[11px] xl:text-[13px] font-bold transition-colors whitespace-nowrap ${
      active ? 'text-executive-gold' : 'text-white hover:bg-white/10'
    }`;

  const navIndicator = (active: boolean) =>
    active ? (
      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-[3px] bg-executive-gold" />
    ) : null;

  const renderResults = (mobile = false) => {
    if (!showResults) return null;
    const hasQuery = searchQuery.length >= 2;

    return (
      <div
        className={
          mobile
            ? 'relative mt-2 w-full bg-white border border-gray-200 shadow-lg max-h-[55dvh] overflow-y-auto'
            : 'absolute left-0 right-0 mt-1 bg-white border border-gray-200 shadow-2xl max-h-96 overflow-y-auto z-50'
        }
      >
        {!hasQuery ? (
          /* Sugerencias cuando el campo está vacío/enfocado */
          <div className="py-2">
            <p className="px-4 pt-2 pb-1 text-[9px] font-black uppercase tracking-[0.25em] text-gray-400">
              Búsquedas populares
            </p>
            {popularSearches.length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-4">Escribe para buscar noticias, podcasts y videos</p>
            ) : (
              popularSearches.map((item, index) => (
                <Link
                  key={item.id}
                  href={item.url}
                  onClick={handleResultClick}
                  className={`flex items-center gap-3 px-4 py-2.5 border-b border-gray-50 transition-colors ${
                    index === activeResult ? 'bg-brand-light' : 'hover:bg-gray-50'
                  }`}
                >
                  <span className="text-[9px] font-black text-executive-gold w-4">{index + 1}</span>
                  <p className="text-xs font-bold text-accent leading-snug line-clamp-2">{item.title}</p>
                </Link>
              ))
            )}
          </div>
        ) : searchResults.length === 0 ? (
          <p className="text-xs text-gray-500 text-center py-4">No se encontraron resultados para &quot;{searchQuery}&quot;</p>
        ) : (
          <>
            <p className="px-4 pt-2 pb-1 text-[9px] font-black uppercase tracking-[0.25em] text-gray-400 sticky top-0 bg-white">
              {searchResults.length} resultado{searchResults.length !== 1 ? 's' : ''}
            </p>
            {searchResults.map((result, index) => (
              <Link
                key={`${result.type}-${result.id}`}
                href={result.url}
                onClick={handleResultClick}
                onMouseEnter={() => setActiveResult(index)}
                className={`flex items-center gap-3 p-3 border-b border-gray-50 transition-colors ${
                  index === activeResult ? 'bg-brand-light' : 'hover:bg-gray-50'
                }`}
              >
                {result.image && (
                  <div className="w-12 h-12 flex-shrink-0 overflow-hidden bg-gray-100">
                    <img src={result.image} alt="" className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[8px] font-black px-1.5 py-0.5 text-white tracking-widest ${result.type === 'NOTICIA' ? 'bg-brand' : result.type === 'VIDEO' ? 'bg-accent' : 'bg-executive-gold'}`}>
                      {result.type}
                    </span>
                    <span className="text-[9px] text-gray-400 font-black uppercase tracking-widest truncate">{result.category}</span>
                  </div>
                  <p className="text-xs font-bold text-accent line-clamp-2">
                    <HighlightText text={result.title} highlight={searchQuery} />
                  </p>
                </div>
              </Link>
            ))}
          </>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Real Fixed Header */}
      <header ref={headerRef} className="bg-white fixed top-0 left-0 w-full z-[60] shadow-sm">
        {/* Masthead compacto */}
        <div className="border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className={`flex items-center justify-between gap-4 transition-all duration-300 ${isScrolled ? 'py-2' : 'py-3 md:py-4'}`}>
              {/* Logo */}
              <AppLink
                to="/"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="flex items-center gap-3 shrink-0 group"
              >
                <div className="flex flex-col">
                  <img
                    src="/Logo_NoticiasRegion_Horizontal.png"
                    alt="Noticias 24H"
                    className={`w-auto object-contain transition-all duration-300 ${isScrolled ? 'h-12 sm:h-14' : 'h-16 sm:h-20 md:h-24'}`}
                  />
                </div>
              </AppLink>

              {/* Centro: eslogan editorial (desktop) */}
              <div className="hidden lg:flex flex-col items-start justify-center flex-1 min-w-0 pl-6">
                <span className="text-lg md:text-xl font-serif italic text-accent">
                  Información continua
                </span>
                <span className="mt-1 block h-0.5 w-12 bg-executive-gold" />
              </div>

              {/* Derecha: buscador + redes */}
              <div className="flex items-center gap-4 shrink-0">
                {/* Buscador desktop */}
                <div
                  className="relative hidden sm:block"
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                      setShowResults(false);
                      setActiveResult(-1);
                    }
                  }}
                >
                  <div className="flex items-stretch bg-white border border-gray-200">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={handleSearchChange}
                      onFocus={() => setShowResults(true)}
                      onKeyDown={handleSearchKeyDown}
                      placeholder="Buscar noticias..."
                      className="w-44 lg:w-64 bg-transparent border-none px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-accent placeholder-gray-400 focus:outline-none"
                      aria-label="Buscar noticias"
                      role="combobox"
                      aria-expanded={showResults}
                      aria-controls="search-results"
                      aria-autocomplete="list"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => { setSearchQuery(''); setShowResults(true); setActiveResult(-1); }}
                        className="flex items-center px-3.5 text-gray-400 hover:text-brand transition-colors"
                        aria-label="Limpiar búsqueda"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                    <span className="flex items-center justify-center bg-brand px-3.5 text-white">
                      <Search className="h-4 w-4" />
                    </span>
                  </div>
                  <div id="search-results">{renderResults()}</div>
                </div>

                <div className="hidden md:flex items-center gap-2.5">
                  {[Youtube, Facebook, XIcon].map((Icon, idx) => (
                    <a
                      key={idx}
                      href="#"
                      aria-label="Red social"
                      className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-500 hover:bg-brand hover:text-white hover:border-brand transition-colors"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Barra de navegación roja */}
        <nav className="bg-brand relative h-[52px] flex items-end overflow-visible" aria-label="Secciones">
          {/* Botón Inicio (naranja, extremo izquierdo con corte diagonal) */}
          <AppLink
            to="/"
            onClick={() => {
              setActiveNavLabel(null);
              setSelectedCategory('Todas');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="Inicio"
            className="group/home relative z-10 hidden lg:flex items-center justify-center w-[96px] lg:w-[112px] pl-3 pr-7 h-full overflow-hidden shrink-0"
          >
            {/* Fondo naranja cortado en diagonal y decoración diagonal derecha (//) */}
            <span
              className="absolute inset-y-0 -left-6 right-[43px] bg-executive-gold group-hover/home:bg-[#ff9d1a] transition-colors -skew-x-[20deg] origin-bottom pointer-events-none"
              aria-hidden="true"
            />
            <span
              className="absolute inset-y-0 right-[31px] w-2 bg-executive-gold/85 group-hover/home:bg-[#ff9d1a] transition-colors -skew-x-[20deg] origin-bottom pointer-events-none"
              aria-hidden="true"
            />
            <span
              className="absolute inset-y-0 right-[21px] w-1.5 bg-executive-gold/60 group-hover/home:bg-[#ff9d1a]/80 transition-colors -skew-x-[20deg] origin-bottom pointer-events-none"
              aria-hidden="true"
            />
            <Home className="h-5 w-5 text-white relative shrink-0" />
          </AppLink>

          {/* Categorías (desktop/tablet) */}
          <ul className="hidden lg:flex flex-1 items-stretch justify-around h-full min-w-0">
            {NAV_ITEMS.map((item) => (
              <li key={item.label} className="group/nav relative shrink-0 flex h-full">
                <button
                  onClick={() => handleCategoryClick(item)}
                  className={navLinkClass(isNavActive(item))}
                  aria-pressed={isNavActive(item)}
                  aria-haspopup="true"
                >
                  <span className="flex items-center gap-1">
                    {item.label}
                    <ChevronDown className="h-3 w-3 opacity-60 group-hover:rotate-180 group-hover/nav:rotate-180 transition-transform duration-300" />
                  </span>
                  {navIndicator(isNavActive(item))}
                </button>

                {/* Dropdown de subcategorías */}
                <ul className="absolute top-full left-1/2 -translate-x-1/2 min-w-[190px] bg-white border border-gray-200 shadow-xl py-1 z-50 opacity-0 invisible group-hover/nav:opacity-100 group-hover/nav:visible group-focus-within/nav:opacity-100 group-focus-within/nav:visible transition-all duration-200">
                  {item.children.map((child) => (
                    <li key={child.label}>
                      <button
                        onClick={() => handleCategoryClick(child, item.label)}
                        className={`w-full text-left px-4 py-2.5 text-xs font-bold transition-colors ${
                          selectedCategory === child.filter
                            ? 'text-brand bg-brand-light'
                            : 'text-gray-700 hover:bg-gray-100 hover:text-brand'
                        }`}
                      >
                        {child.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>

          {/* Botón En Vivo (naranja, extremo derecho con corte diagonal) */}
          <AppLink
            to="/podcasts"
            className="group/live relative z-10 hidden lg:flex items-center justify-center gap-1.5 lg:gap-2 w-[140px] lg:w-[168px] xl:w-[180px] pl-7 pr-3 h-full overflow-hidden shrink-0"
          >
            {/* Decoración diagonal izquierda (//) y fondo naranja cortado en diagonal */}
            <span
              className="absolute inset-y-0 left-1.5 w-1.5 bg-executive-gold/60 group-hover/live:bg-[#ff9d1a]/80 transition-colors -skew-x-[20deg] origin-bottom pointer-events-none"
              aria-hidden="true"
            />
            <span
              className="absolute inset-y-0 left-4 w-2 bg-executive-gold/85 group-hover/live:bg-[#ff9d1a] transition-colors -skew-x-[20deg] origin-bottom pointer-events-none"
              aria-hidden="true"
            />
            <span
              className="absolute inset-y-0 left-[29px] -right-6 bg-executive-gold group-hover/live:bg-[#ff9d1a] transition-colors -skew-x-[20deg] origin-bottom pointer-events-none"
              aria-hidden="true"
            />
            <Tv className="h-4 w-4 text-white relative shrink-0" />
            <span className="relative text-white font-black text-sm tracking-wide whitespace-nowrap">EN VIVO</span>
          </AppLink>

          {/* Barra compacta móvil/tablet (< lg) */}
          <div className="lg:hidden flex items-center w-full h-full">
            {/* Home compacto con corte diagonal */}
            <AppLink
              to="/"
              onClick={() => {
                setActiveNavLabel(null);
                setSelectedCategory('Todas');
                setMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-label="Inicio"
              className="group/home relative z-10 flex items-center justify-center w-[64px] pl-1.5 pr-5 h-full overflow-hidden shrink-0"
            >
              <span
                className="absolute inset-y-0 -left-6 right-[26px] bg-executive-gold group-hover/home:bg-[#ff9d1a] transition-colors -skew-x-[20deg] origin-bottom pointer-events-none"
                aria-hidden="true"
              />
              <span
                className="absolute inset-y-0 right-[17px] w-1.5 bg-executive-gold/80 -skew-x-[20deg] origin-bottom pointer-events-none"
                aria-hidden="true"
              />
              <Home className="h-4 w-4 text-white relative shrink-0" />
            </AppLink>

            {/* Botón Menú Secciones */}
            <button
              type="button"
              className="flex items-center gap-2 text-white h-full px-3 hover:bg-white/10 transition-colors min-w-0"
              onClick={toggleMobileMenu}
              aria-expanded={mobileMenuOpen}
              aria-label="Abrir menú de secciones"
            >
              {mobileMenuOpen ? <X className="h-5 w-5 shrink-0" /> : <Menu className="h-5 w-5 shrink-0" />}
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-white/95 truncate">
                {selectedCategory !== 'Todas' ? selectedCategory : 'Secciones'}
              </span>
            </button>

            <div className="ml-auto flex items-center h-full shrink-0">
              {/* Buscador solo en móviles pequeños (en sm+ ya aparece arriba) */}
              <button
                type="button"
                className="sm:hidden flex items-center justify-center w-11 h-full text-white hover:bg-white/10 transition-colors"
                onClick={toggleMobileSearch}
                aria-expanded={isSearchOpen}
                aria-label="Abrir buscador"
              >
                {isSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
              </button>

              {/* Botón En Vivo móvil con corte diagonal */}
              <AppLink
                to="/podcasts"
                className="group/live relative z-10 flex items-center justify-center gap-1.5 w-[122px] pl-5 pr-2.5 h-full overflow-hidden shrink-0"
              >
                <span
                  className="absolute inset-y-0 left-1 w-1.5 bg-executive-gold/60 group-hover/live:bg-[#ff9d1a]/80 transition-colors -skew-x-[20deg] origin-bottom pointer-events-none"
                  aria-hidden="true"
                />
                <span
                  className="absolute inset-y-0 left-3.5 w-1.5 bg-executive-gold/85 group-hover/live:bg-[#ff9d1a] transition-colors -skew-x-[20deg] origin-bottom pointer-events-none"
                  aria-hidden="true"
                />
                <span
                  className="absolute inset-y-0 left-[24px] -right-6 bg-executive-gold group-hover/live:bg-[#ff9d1a] transition-colors -skew-x-[20deg] origin-bottom pointer-events-none"
                  aria-hidden="true"
                />
                <Tv className="h-3.5 w-3.5 text-white relative shrink-0" />
                <span className="relative text-white font-black text-xs tracking-wide whitespace-nowrap">EN VIVO</span>
              </AppLink>
            </div>
          </div>

          {/* Panel móvil: buscador + menú acordeón con scroll */}
          {(mobileMenuOpen || isSearchOpen) && (
            <div className="lg:hidden absolute top-full left-0 right-0 bg-brand-dark border-t border-white/10 px-4 py-4 z-50 shadow-2xl max-h-[calc(100dvh-110px)] overflow-y-auto overscroll-contain">
              {isSearchOpen && (
                <div className="relative mb-2">
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={handleSearchChange}
                      onFocus={() => setShowResults(true)}
                      onKeyDown={handleSearchKeyDown}
                      placeholder="Buscar noticias, podcasts..."
                      className="w-full bg-white/10 border border-white/20 pl-4 pr-10 py-3 text-xs font-bold tracking-wide text-white placeholder-white/50 focus:outline-none focus:border-executive-gold"
                      autoFocus
                      aria-label="Buscar noticias"
                    />
                    {searchQuery ? (
                      <button
                        type="button"
                        onClick={() => { setSearchQuery(''); setShowResults(true); setActiveResult(-1); }}
                        className="absolute right-3 text-white/60 hover:text-white"
                        aria-label="Limpiar búsqueda"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    ) : (
                      <Search className="h-4 w-4 text-white/50 absolute right-3 pointer-events-none" />
                    )}
                  </div>
                  {renderResults(true)}
                </div>
              )}
              {mobileMenuOpen && (
                <div className="flex flex-col">
                  <ul className="flex flex-col">
                    <li>
                      <AppLink
                        to="/"
                        onClick={() => {
                          setActiveNavLabel(null);
                          setSelectedCategory('Todas');
                          setMobileMenuOpen(false);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`flex items-center gap-3 py-3 text-sm font-bold border-b border-white/10 ${
                          selectedCategory === 'Todas' ? 'text-executive-gold' : 'text-white'
                        }`}
                      >
                        <Home className="h-4 w-4 text-executive-gold" />
                        Inicio / Todas las noticias
                      </AppLink>
                    </li>
                    {NAV_ITEMS.map((item) => {
                      const isExpanded = expandedMobileNav === item.label;
                      return (
                        <li key={item.label} className="border-b border-white/10">
                          <div className="flex items-center">
                            <button
                              type="button"
                              onClick={() => handleCategoryClick(item)}
                              className={`flex-1 text-left py-3 text-sm font-bold ${
                                isNavActive(item) ? 'text-executive-gold' : 'text-white'
                              }`}
                            >
                              {item.label}
                            </button>
                            <button
                              type="button"
                              onClick={() => setExpandedMobileNav(isExpanded ? null : item.label)}
                              aria-expanded={isExpanded}
                              aria-label={`Mostrar subsecciones de ${item.label}`}
                              className="p-2.5 text-white/70 hover:text-white transition-colors"
                            >
                              <ChevronDown
                                className={`h-4 w-4 transition-transform duration-200 ${
                                  isExpanded ? 'rotate-180 text-executive-gold' : ''
                                }`}
                              />
                            </button>
                          </div>
                          {isExpanded && (
                            <ul className="bg-black/20 mb-2 border-l-2 border-executive-gold/60 ml-2">
                              {item.children.map((child) => (
                                <li key={child.label}>
                                  <button
                                    type="button"
                                    onClick={() => handleCategoryClick(child, item.label)}
                                    className={`w-full text-left py-2.5 pl-4 text-xs font-semibold border-b border-white/5 last:border-b-0 ${
                                      selectedCategory === child.filter ? 'text-executive-gold' : 'text-white/75 hover:text-white'
                                    }`}
                                  >
                                    {child.label}
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>

                  {/* Pie del menú móvil: fecha y redes sociales */}
                  <div className="mt-4 pt-3 border-t border-white/10 flex flex-col gap-3">
                    <AppLink
                      to="/podcasts"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-2 bg-executive-gold hover:bg-[#ff9d1a] text-white text-xs font-black uppercase tracking-widest px-4 py-3 transition-colors"
                    >
                      <Tv className="h-4 w-4" />
                      Ver En Vivo / Podcasts
                    </AppLink>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-white/50 capitalize truncate">
                        {currentDate}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        {[Youtube, Facebook, XIcon].map((Icon, idx) => (
                          <a
                            key={idx}
                            href="#"
                            aria-label="Red social"
                            className="w-7 h-7 rounded-full border border-white/20 flex items-center justify-center text-white/70 hover:text-white hover:border-white transition-colors"
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </nav>
      </header>

      {/* Spacer Header (Invisible placeholder to prevent layout shift) */}
      <div className="invisible pointer-events-none opacity-0 select-none" aria-hidden="true">
        <div className="border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className={`flex items-center justify-between gap-4 transition-all duration-300 ${isScrolled ? 'py-2' : 'py-3 md:py-4'}`}>
              <div className="flex flex-col">
                <img
                  src="/Logo_NoticiasRegion_Horizontal.png"
                  alt=""
                  aria-hidden="true"
                  className={`w-auto object-contain ${isScrolled ? 'h-12 sm:h-14' : 'h-16 sm:h-20 md:h-24'}`}
                />
              </div>
              <div className="hidden lg:flex flex-col items-start justify-center flex-1 pl-6">
                <span className="text-lg md:text-xl font-serif italic text-accent">Información continua</span>
                <span className="mt-1 block h-0.5 w-12 bg-executive-gold" />
              </div>
              <div className="hidden sm:block w-40 lg:w-56 h-7 bg-gray-100" />
            </div>
          </div>
        </div>
        <nav className="bg-brand h-[52px] flex items-center">
          <div className="w-[85px] bg-executive-gold shrink-0 hidden lg:block h-full" />
          <div className="flex-1 flex items-center justify-around overflow-hidden">
            {NAV_ITEMS.map((item) => (
              <span key={item.label} className="px-1.5 md:px-2 xl:px-3 text-[10px] md:text-[11px] lg:text-xs xl:text-sm font-bold text-white/80 whitespace-nowrap">
                {item.label}
              </span>
            ))}
          </div>
          <div className="w-[150px] xl:w-[165px] bg-executive-gold shrink-0 hidden lg:block h-full" />
          <div className="lg:hidden flex items-center px-2 py-2 gap-2 w-full">
            <span className="text-white"><Menu className="h-5 w-5" /></span>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-white/70">Secciones</span>
          </div>
        </nav>
      </div>
    </>
  );
}
