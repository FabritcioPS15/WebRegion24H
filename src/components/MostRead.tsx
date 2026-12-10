'use client';

import Link from 'next/link';
import { Flame } from 'lucide-react';
import { useNews } from '../context/NewsContext';

export default function MostRead() {
  const { displayNews: news, isLoading } = useNews();

  if (isLoading || news.length === 0) return null;

  // Sin métricas de visitas en el backend: priorizamos selección editorial
  // (destacadas > último momento > más recientes).
  const popular = [...news]
    .sort((a, b) => {
      const score = (n: typeof a) => (n.featured ? 2 : 0) + (n.breaking ? 1 : 0);
      return score(b) - score(a);
    })
    .slice(0, 7);

  const hrefFor = (a: { id: string; slug?: string }) => `/articulo/${a.slug || a.id}`;

  return (
    <aside className="lg:sticky lg:top-[calc(var(--header-height,110px)+1rem)] self-start">
      <div className="bg-white border border-gray-200 overflow-hidden">
        <div className="bg-brand text-white px-4 py-3 flex items-center gap-2">
          <Flame className="h-4 w-4 text-executive-gold" />
          <h2 className="text-[11px] font-black uppercase tracking-[0.25em]">Lo Más Leído</h2>
        </div>
        <ol>
          {popular.map((article, index) => (
            <li key={article.id} className={index > 0 ? 'border-t border-gray-100' : ''}>
              <Link
                href={hrefFor(article)}
                className="flex items-start gap-3 px-4 py-3.5 group hover:bg-gray-50 transition-colors"
              >
                <span className="shrink-0 w-7 h-7 rounded-full bg-executive-gold text-accent text-[11px] font-black flex items-center justify-center mt-0.5">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="font-serif font-black text-accent text-sm leading-snug line-clamp-3 group-hover:text-brand transition-colors">
                    {article.title}
                  </h3>
                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1 block">
                    {article.category} · {article.date}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}
