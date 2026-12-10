'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useNews } from '../context/NewsContext';
import OptimizedImage from './OptimizedImage';

const CATEGORY_TARGETS: { label: string; candidates: string[] }[] = [
  { label: 'Economía', candidates: ['economía', 'economia'] },
  { label: 'Deportes', candidates: ['deportes'] },
  { label: 'Cultura & Región', candidates: ['cultura', 'región', 'region'] },
  { label: 'Mundo', candidates: ['internacionales', 'nacionales'] },
];

export default function CategoryShowcase() {
  const { displayNews: news, isLoading } = useNews();

  if (isLoading || news.length === 0) return null;

  const cards = CATEGORY_TARGETS.map((target) => ({
    ...target,
    article: news.find((a) =>
      target.candidates.includes((a.category || '').toLowerCase())
    ),
  })).filter((c) => c.article);

  if (cards.length === 0) return null;

  const hrefFor = (a: { id: string; slug?: string }) => `/articulo/${a.slug || a.id}`;

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-6 py-10">
      <div className="flex items-center gap-4 mb-6">
        <h2 className="text-xs md:text-sm font-black text-accent uppercase tracking-[0.3em] border-l-4 border-brand pl-4 py-1">
          Por Categoría
        </h2>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      <div className={`grid grid-cols-1 sm:grid-cols-2 ${cards.length >= 4 ? 'lg:grid-cols-4' : cards.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-6`}>
        {cards.map(({ label, article }) => (
          <Link
            key={label}
            href={hrefFor(article!)}
            className="group bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg hover:border-brand/40 transition-all duration-300 flex flex-col"
          >
            <div className="relative h-44 overflow-hidden bg-gray-100">
              <OptimizedImage
                src={article!.image}
                alt={article!.title}
                className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition duration-700"
                width={500}
              />
              <span className="absolute top-3 left-3 bg-brand text-white px-2.5 py-1 text-[9px] font-black uppercase tracking-widest">
                {article!.category}
              </span>
            </div>
            <div className="p-4 flex flex-col flex-1">
              <span className="text-[9px] font-black uppercase tracking-[0.25em] text-executive-gold mb-2">
                {label}
              </span>
              <h3 className="font-serif font-black text-accent text-lg leading-snug line-clamp-3 group-hover:text-brand transition-colors flex-1">
                {article!.title}
              </h3>
              <span className="mt-3 inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-brand">
                Leer más <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
