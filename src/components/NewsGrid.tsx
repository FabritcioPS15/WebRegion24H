'use client';

import { matchesCategoryFilter, useNews } from '../context/NewsContext';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { FolderOpen, SearchX } from 'lucide-react';
import OptimizedImage from './OptimizedImage';
import MostRead from './MostRead';
import { Skeleton } from './LoadingSkeleton';

export default function NewsGrid() {
  const { displayNews: news, news: allArticles, selectedCategory, searchQuery, changedIds, isPreviewMode, isLoading } = useNews();

  if (isLoading) {
    return (
      <section className="max-w-7xl mx-auto px-4 py-12 border-t border-gray-100">
        <div className="flex items-center gap-4 mb-12">
          <Skeleton className="h-6 w-48" />
          <div className="flex-1 h-[1px] bg-gray-100"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-x-8 md:gap-y-16">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="bg-white">
              <Skeleton className="h-56 mb-6" />
              <div className="pr-2">
                <Skeleton className="h-6 w-full mb-4" />
                <Skeleton className="h-6 w-3/4 mb-4" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  const hasPublishedArticles =
    isPreviewMode ||
    allArticles.some(
      (a) => !a.status || a.status === 'published' || a.status === 'publicado'
    );

  if (!hasPublishedArticles) return null;

  const filteredNews = news.filter(article => {
    const isRegular = !article.featured && !article.breaking;
    // Since 'news' (from displayNews) is already filtered by category in the context,
    // we only need to filter out featured/breaking articles for the grid.
    // We add an extra safety check for category just in case.
    return isRegular && matchesCategoryFilter(article.category, selectedCategory);
  }).slice(0, 8);

  const hrefFor = (a: { id: string; slug?: string }) => `/articulo/${a.slug || a.id}`;

  const hasActiveSearch = searchQuery.trim().length > 0;

  return (
    <section className="max-w-7xl mx-auto px-4 py-12 border-t border-gray-100">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 min-w-0">
          <div className="flex items-center gap-4 mb-12">
            <h2 className="text-sm font-black text-accent uppercase tracking-[0.4em] border-l-4 border-brand pl-6 py-1">Archivo de Noticias</h2>
            <div className="flex-1 h-[1px] bg-gray-100"></div>
          </div>

          {news.length === 0 ? (
            <div className="border border-dashed border-gray-200 py-20 px-6 text-center">
              {hasActiveSearch ? (
                <>
                  <SearchX className="h-8 w-8 text-gray-300 mx-auto mb-4" />
                  <p className="font-serif font-black text-accent text-lg mb-2">Sin resultados</p>
                  <p className="text-gray-400 text-sm font-serif italic">
                    No se encontraron noticias para &quot;{searchQuery}&quot;.
                  </p>
                </>
              ) : (
                <>
                  <FolderOpen className="h-8 w-8 text-gray-300 mx-auto mb-4" />
                  <p className="font-serif font-black text-accent text-lg mb-2">Categoría sin contenido</p>
                  <p className="text-gray-400 text-sm font-serif italic">
                    Aún no hemos agregado artículos con este tipo de clasificación o categoría.
                  </p>
                </>
              )}
            </div>
          ) : filteredNews.length === 0 ? (
            <p className="text-gray-400 text-sm font-serif italic py-10 text-center border border-dashed border-gray-200">
              Los artículos de esta categoría se muestran en las secciones destacadas.
            </p>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 md:gap-x-8 md:gap-y-16">
            {filteredNews.map((article, index) => (
          <Link href={hrefFor(article)} key={article.id} className="block group">
            <motion.article
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              viewport={{ once: true }}
              className={`bg-white transition-all ${isPreviewMode && changedIds.has(article.id) ? 'border-4 border-red-500 p-2 bg-red-50/10' : ''}`}
            >
              <div className="relative h-56 overflow-hidden mb-6 bg-accent border border-gray-100">
                <OptimizedImage
                  src={article.image}
                  alt={article.title}
                  className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition duration-700 grayscale-[20%] group-hover:grayscale-0"
                  width={400}
                />
                <span className="absolute top-0 right-0 bg-brand text-white px-3 py-1.5 text-[9px] font-black uppercase tracking-widest shadow-xl">
                  {article.category}
                </span>
              </div>
              <div className="pr-2">
                <h3 className="text-xl font-serif font-black text-accent mb-4 line-clamp-2 leading-[1.2] group-hover:text-brand transition-colors duration-500">
                  {article.title}
                </h3>
                <div className="flex items-center text-[9px] font-black text-gray-400 uppercase tracking-widest gap-2">
                  <span className="text-brand">●</span>
                  <span>{article.date}</span>
                </div>
              </div>
            </motion.article>
          </Link>
            ))}
          </div>
          )}
        </div>

        <div className="lg:col-span-4">
          <MostRead />
        </div>
      </div>
    </section>
  );
}
