'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useNews } from '../context/NewsContext';
import OptimizedImage from './OptimizedImage';
import { Skeleton } from './LoadingSkeleton';

const AUTOPLAY_INTERVAL_MS = 7000;
const MAX_HERO_SLIDES = 5;

export default function FeaturedNews() {
  const { displayNews: news, changedIds, isPreviewMode, isLoading } = useNews();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const featuredArticles = news.filter((article) => article.featured);
  const heroSlides = (
    featuredArticles.length >= 2
      ? featuredArticles
      : [...featuredArticles, ...news.filter((n) => !n.featured)]
  ).slice(0, MAX_HERO_SLIDES);

  const slideCount = heroSlides.length;

  useEffect(() => {
    if (slideCount <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, AUTOPLAY_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [slideCount, isPaused]);

  if (isLoading) {
    return (
      <section className="max-w-7xl mx-auto px-4 md:px-6 pt-8">
        <div className="flex items-center gap-4 mb-6 border-b-2 border-black pb-3">
          <Skeleton className="h-5 w-48" />
          <div className="flex-1 h-px bg-gray-200" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-8 h-[420px] md:h-[520px]" />
          <div className="lg:col-span-4 flex flex-col gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (news.length === 0) return null;

  const safeIndex = slideCount > 0 ? activeIndex % slideCount : 0;
  const mainNews = heroSlides[safeIndex] || news[0];
  if (!mainNews) return null;

  // Secundarias: primero las de "último momento", luego el resto
  const sideNews = [
    ...news.filter(n => n.id !== mainNews.id && n.breaking),
    ...news.filter(n => n.id !== mainNews.id && !n.breaking),
  ].slice(0, 3);

  const hrefFor = (a: { id: string; slug?: string }) => `/articulo/${a.slug || a.id}`;

  const previewClass = (id: string) =>
    isPreviewMode && changedIds.has(id)
      ? 'ring-4 ring-red-500 ring-offset-2'
      : '';

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slideCount);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-6 pt-8">
      {/* Encabezado de sección */}
      <div className="flex items-center gap-4 mb-6 border-b-2 border-black pb-3">
        <h2 className="text-xs md:text-sm font-black text-accent uppercase tracking-[0.3em]">
          Destacados del Día
        </h2>
        <div className="flex-1 h-px bg-gray-200" />
        <span className="hidden md:block text-[9px] font-black text-gray-400 uppercase tracking-[0.3em]">
          Edición Ejecutiva
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Noticia principal (~65%) - Carrusel */}
        <div
          className={`lg:col-span-8 group relative h-[440px] md:h-[540px] overflow-hidden bg-accent ${previewClass(mainNews.id)}`}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <Link
            key={mainNews.id}
            href={hrefFor(mainNews)}
            className="block w-full h-full relative animate-fade-in"
          >
            <OptimizedImage
              src={mainNews.image}
              alt={mainNews.subtitle || mainNews.title}
              className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition duration-700"
              priority={true}
              width={1200}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/10" />

            {/* Etiqueta de categoría */}
            <span className="absolute top-4 left-4 bg-brand text-white px-3 py-1.5 text-[10px] font-black uppercase tracking-widest">
              {mainNews.category || 'NOTICIA'}
            </span>
            {mainNews.breaking && (
              <span className="absolute top-4 right-4 bg-executive-gold text-accent px-3 py-1.5 text-[10px] font-black uppercase tracking-widest">
                Última Hora
              </span>
            )}

            {/* Titular superpuesto */}
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 text-white">
              <h2 className="text-3xl md:text-5xl font-serif font-black leading-[1.1] tracking-tight mb-3 group-hover:underline decoration-executive-gold decoration-4 underline-offset-8 transition-all">
                {mainNews.title}
              </h2>
              {(mainNews.subtitle || mainNews.intro) && (
                <p className="text-gray-300 text-sm md:text-base font-serif italic line-clamp-2 mb-5 max-w-2xl">
                  {mainNews.subtitle || mainNews.intro}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <div className="flex items-center gap-3 sm:gap-4 text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-gray-400">
                  <span>{mainNews.date}</span>
                  {mainNews.time && <span>{mainNews.time}</span>}
                  {mainNews.author && <span className="hidden md:inline">Por {mainNews.author}</span>}
                </div>
                <span className="ml-auto inline-flex items-center gap-1.5 sm:gap-2 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] text-white/90 group-hover:text-executive-gold transition-colors whitespace-nowrap">
                  Leer más <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                </span>
              </div>
            </div>
          </Link>

          {/* Controles e indicadores del carrusel dentro de la imagen */}
          {slideCount > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Noticia destacada anterior"
                className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-black/45 hover:bg-brand text-white backdrop-blur-sm border border-white/15 absolute left-3 top-1/2 -translate-y-1/2 z-20 opacity-0 group-hover:opacity-100 transition-all"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Siguiente noticia destacada"
                className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-black/45 hover:bg-brand text-white backdrop-blur-sm border border-white/15 absolute right-3 top-1/2 -translate-y-1/2 z-20 opacity-0 group-hover:opacity-100 transition-all"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              <div
                className="absolute bottom-[70px] md:bottom-[86px] right-6 md:right-10 z-20 flex items-center gap-2 bg-black/45 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/15"
                role="tablist"
                aria-label="Noticias destacadas"
              >
                {heroSlides.map((slide, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Ver destacado ${idx + 1}: ${slide.title}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        isActive
                          ? 'w-7 bg-executive-gold'
                          : 'w-2 bg-white/45 hover:bg-white/80'
                      }`}
                    />
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Noticias secundarias (~35%) */}
        <div className="lg:col-span-4 flex flex-col">
          {sideNews.map((article, index) => (
            <Link
              key={article.id}
              href={hrefFor(article)}
              className={`flex-1 flex gap-4 py-4 group ${index > 0 ? 'border-t border-gray-100' : ''} ${previewClass(article.id)}`}
            >
              <div className="w-36 md:w-44 shrink-0 relative h-24 md:h-28 overflow-hidden bg-gray-100">
                <OptimizedImage
                  src={article.image}
                  alt={article.title}
                  className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition duration-500"
                  width={300}
                />
              </div>
              <div className="flex flex-col justify-center border-l-2 border-executive-gold pl-3 min-w-0">
                <span className="text-[9px] font-black uppercase tracking-widest text-brand mb-1">
                  {article.category}
                </span>
                <h3 className="font-serif font-black text-accent text-base md:text-lg leading-snug line-clamp-2 group-hover:text-brand transition-colors">
                  {article.title}
                </h3>
                {article.subtitle && (
                  <p className="text-xs text-gray-500 line-clamp-2 mt-1 hidden md:block">
                    {article.subtitle}
                  </p>
                )}
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-2">
                  {article.date}{article.time ? ` · ${article.time}` : ''}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
