'use client';

import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import OptimizedImage from './OptimizedImage';

interface Ad {
  id: string;
  image: string;
  title: string;
  description: string;
  link?: string;
}

// Edita esta lista para colocar tus anuncios: solo cambia `image`, `title`,
// `description` y opcionalmente `link`.
const ADS: Ad[] = [
  {
    id: 'ad-1',
    image: 'https://picsum.photos/id/1015/800/500',
    title: 'Turismo en la región',
    description: 'Descubre los mejores destinos y experiencias de nuestra región.',
    link: '#',
  },
  {
    id: 'ad-2',
    image: 'https://picsum.photos/id/1039/800/500',
    title: 'Gastronomía local',
    description: 'Sabores auténticos que cuentan la historia de nuestras tierras.',
    link: '#',
  },
  {
    id: 'ad-3',
    image: 'https://picsum.photos/id/1043/800/500',
    title: 'Eventos y cultura',
    description: 'Agenda cultural completa: conciertos, ferias y festivales.',
    link: '#',
  },
  {
    id: 'ad-4',
    image: 'https://picsum.photos/id/1050/800/500',
    title: 'Emprendedores',
    description: 'Negocios locales que están creciendo y generando empleo.',
    link: '#',
  },
  {
    id: 'ad-5',
    image: 'https://picsum.photos/id/1060/800/500',
    title: 'Deportes regionales',
    description: 'Resultados, fichajes y toda la cobertura de nuestros equipos.',
    link: '#',
  },
  {
    id: 'ad-6',
    image: 'https://picsum.photos/id/1080/800/500',
    title: 'Salud y bienestar',
    description: 'Campañas de prevención y servicios de salud para toda la familia.',
    link: '#',
  },
];

const PER_VIEW = 2;
const AUTO_PLAY_MS = 5000;

function chunk<T>(arr: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
}

export default function AdsSection() {
  const slides = chunk(ADS, PER_VIEW);
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);

  const goTo = useCallback(
    (next: number, dir: number) => {
      setDirection(dir);
      setPage(((next % slides.length) + slides.length) % slides.length);
    },
    [slides.length]
  );

  const next = useCallback(() => goTo(page + 1, 1), [page, goTo]);
  const prev = useCallback(() => goTo(page - 1, -1), [page, goTo]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(next, AUTO_PLAY_MS);
    return () => clearInterval(interval);
  }, [next, slides.length]);

  if (ADS.length === 0) {
    return null;
  }

  return (
    <section className="bg-white py-16 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center gap-6 mb-12">
          <h2 className="text-sm font-black text-accent uppercase tracking-[0.3em] sm:tracking-[0.5em] border-l-4 border-brand pl-4 sm:pl-6 py-1">
            Espacio Publicitario
          </h2>
          <div className="flex-1 h-[1px] bg-gray-100"></div>
          <span className="text-[9px] font-black text-gray-300 uppercase tracking-[0.3em] hidden sm:block">
            Publicidad
          </span>
        </div>

        <div className="relative">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={page}
              custom={direction}
              initial={{ opacity: 0, x: direction * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -40 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-6"
            >
              {slides[page]?.map((ad) => (
                <motion.a
                  key={ad.id}
                  href={ad.link || '#'}
                  className="group relative block overflow-hidden border border-gray-100 bg-white hover:border-brand transition-colors duration-300"
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="relative h-56 sm:h-64 overflow-hidden bg-gray-100">
                    <OptimizedImage
                      src={ad.image}
                      alt={ad.title}
                      className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                      width={600}
                    />
                    <span className="absolute top-3 left-3 bg-accent/80 text-white px-3 py-1 text-[9px] font-black uppercase tracking-[0.25em]">
                      Publicidad
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-t from-accent/70 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="absolute bottom-0 left-0 right-0 p-5">
                      <h3 className="font-serif font-black text-xl text-white leading-tight drop-shadow">
                        {ad.title}
                      </h3>
                      <p className="text-white/80 text-xs font-serif italic mt-1 line-clamp-2">
                        {ad.description}
                      </p>
                    </div>
                    <div className="absolute top-3 right-3 bg-white text-accent p-2 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:rotate-45">
                      <ArrowUpRight className="h-4 w-4" />
                    </div>
                  </div>
                </motion.a>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {slides.length > 1 && (
          <div className="mt-10 flex items-center justify-between">
            <div className="flex gap-2">
              {slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i, i > page ? 1 : -1)}
                  aria-label={`Ir al anuncio ${i + 1}`}
                  className={`h-1.5 transition-all duration-300 ${
                    i === page ? 'w-8 bg-brand' : 'w-3 bg-gray-200 hover:bg-gray-300'
                  }`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={prev}
                aria-label="Anuncios anteriores"
                className="p-2 border border-accent text-accent hover:bg-brand hover:text-white hover:border-brand transition-all"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={next}
                aria-label="Siguientes anuncios"
                className="p-2 border border-accent text-accent hover:bg-brand hover:text-white hover:border-brand transition-all"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
