import Link from 'next/link';
import { ChevronRight, ArrowRight, Calendar } from 'lucide-react';
import OptimizedImage from './OptimizedImage';
import type { CategoryCard, CategorySub, SubcategoryBlock } from '../lib/categoryData';
import { articleHref } from '../lib/categoryData';

// ---------------------------------------------------------------------------
// Breadcrumb: Inicio / Categoría [/ Subcategoría]
// ---------------------------------------------------------------------------
export function CategoryBreadcrumb({
  categoryLabel,
  categorySlug,
  subLabel,
  subSlug,
}: {
  categoryLabel: string;
  categorySlug: string;
  subLabel?: string;
  subSlug?: string;
}) {
  return (
    <div className="bg-gray-50 border-b border-gray-100 py-4 sticky top-[var(--header-height,110px)] z-30">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
          <Link href="/" className="hover:text-brand transition-colors">
            Inicio
          </Link>
          <ChevronRight size={10} />
          <Link
            href={`/categoria/${categorySlug}`}
            className={subLabel ? 'text-brand hover:underline' : 'text-brand'}
          >
            {categoryLabel}
          </Link>
          {subLabel && (
            <>
              <ChevronRight size={10} />
              <span className="text-accent truncate max-w-[200px]">{subLabel}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Navegación secundaria de subcategorías (chips horizontales, scroll en móvil)
// ---------------------------------------------------------------------------
export function CategorySubNav({
  categorySlug,
  subs,
  activeSubSlug,
}: {
  categorySlug: string;
  subs: CategorySub[];
  activeSubSlug?: string;
}) {
  if (subs.length === 0) return null;
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-1 px-1 [scrollbar-width:thin]">
      <Link
        href={`/categoria/${categorySlug}`}
        className={`shrink-0 px-4 py-2 text-[10px] font-black uppercase tracking-widest border transition-all whitespace-nowrap ${
          !activeSubSlug
            ? 'bg-brand text-white border-brand'
            : 'bg-white text-gray-500 border-gray-200 hover:border-brand hover:text-brand'
        }`}
      >
        Todos
      </Link>
      {subs.map((sub) => {
        const active = activeSubSlug === sub.slug;
        return (
          <Link
            key={sub.slug}
            href={`/categoria/${categorySlug}/${sub.slug}`}
            className={`shrink-0 px-4 py-2 text-[10px] font-black uppercase tracking-widest border transition-all whitespace-nowrap ${
              active
                ? 'bg-brand text-white border-brand'
                : 'bg-white text-gray-500 border-gray-200 hover:border-brand hover:text-brand'
            }`}
          >
            {sub.name}
          </Link>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tarjetas
// ---------------------------------------------------------------------------
function formatDate(date?: string) {
  if (!date) return '';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function TopStoryCard({ article, large = false }: { article: CategoryCard; large?: boolean }) {
  return (
    <Link href={articleHref(article)} className="group block">
      <article>
        <div className={`relative overflow-hidden bg-accent border border-gray-100 mb-5 ${large ? 'aspect-[16/9]' : 'aspect-video'}`}>
          {article.image ? (
            <OptimizedImage
              src={article.image}
              alt={article.title}
              className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
              width={large ? 900 : 500}
            />
          ) : (
            <div className="w-full h-full bg-gray-200" />
          )}
          {article.featured && (
            <span className="absolute top-3 left-3 bg-brand text-white px-3 py-1 text-[9px] font-black uppercase tracking-widest">
              Destacado
            </span>
          )}
        </div>
        <h3
          className={`font-serif font-black text-accent leading-tight group-hover:text-brand transition-colors line-clamp-3 ${
            large ? 'text-2xl md:text-4xl' : 'text-lg md:text-xl'
          }`}
        >
          {article.title}
        </h3>
        {large && article.description && (
          <p className="text-gray-500 font-serif italic mt-3 line-clamp-3">{article.description}</p>
        )}
        <div className="flex items-center gap-2 mt-3 text-[9px] font-black text-gray-400 uppercase tracking-widest">
          <Calendar size={11} className="text-brand" />
          <span>{formatDate(article.date)}</span>
        </div>
      </article>
    </Link>
  );
}

export function SecondaryCard({ article }: { article: CategoryCard }) {
  return (
    <Link href={articleHref(article)} className="group flex gap-4 items-start">
      <div className="relative w-28 h-24 shrink-0 overflow-hidden bg-accent border border-gray-100">
        {article.image ? (
          <OptimizedImage
            src={article.image}
            alt={article.title}
            className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
            width={300}
          />
        ) : (
          <div className="w-full h-full bg-gray-200" />
        )}
      </div>
      <div className="min-w-0">
        <span className="text-brand text-[8px] font-black uppercase tracking-widest block mb-1">
          {article.category}
        </span>
        <h4 className="font-serif font-black text-accent text-base leading-snug line-clamp-3 group-hover:text-brand transition-colors">
          {article.title}
        </h4>
      </div>
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Bloque de subcategoría dentro de la portada
// ---------------------------------------------------------------------------
export function SubcategoryBlockSection({
  block,
  categorySlug,
}: {
  block: SubcategoryBlock;
  categorySlug: string;
}) {
  const [main, ...rest] = block.articles;
  if (!main) return null;
  return (
    <section className="mb-14">
      <div className="flex items-center gap-4 mb-8">
        <h3 className="text-xs font-black text-accent uppercase tracking-[0.3em] border-l-4 border-brand pl-4 py-1">
          {block.sub.name}
        </h3>
        <div className="flex-1 h-[1px] bg-gray-100"></div>
        <Link
          href={`/categoria/${categorySlug}/${block.sub.slug}`}
          className="text-[10px] font-black text-brand uppercase tracking-widest hover:text-accent transition-colors flex items-center gap-1.5 shrink-0"
        >
          Ver todas <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <TopStoryCard article={main} />
        </div>
        <div className="lg:col-span-2 flex flex-col divide-y divide-gray-100">
          {rest.slice(0, 3).map((article) => (
            <div key={article.id} className="py-5 first:pt-0 last:pb-0">
              <SecondaryCard article={article} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Últimas noticias (lista cronológica con paginación ?page=N)
// ---------------------------------------------------------------------------
export function LatestNewsRow({ article }: { article: CategoryCard }) {
  return (
    <Link
      href={articleHref(article)}
      className="group flex gap-5 items-start py-5 border-b border-gray-100 last:border-b-0"
    >
      <div className="relative w-32 h-24 shrink-0 overflow-hidden bg-accent border border-gray-100">
        {article.image ? (
          <OptimizedImage
            src={article.image}
            alt={article.title}
            className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
            width={300}
          />
        ) : (
          <div className="w-full h-full bg-gray-200" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <span className="text-brand text-[8px] font-black uppercase tracking-widest block mb-1">
          {article.category}
        </span>
        <h3 className="font-serif font-black text-accent text-lg leading-snug line-clamp-2 group-hover:text-brand transition-colors">
          {article.title}
        </h3>
        {article.description && (
          <p className="text-gray-400 text-xs font-serif italic mt-1.5 line-clamp-2 hidden sm:block">
            {article.description}
          </p>
        )}
        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-2 flex items-center gap-1.5">
          <Calendar size={10} className="text-brand" />
          {formatDate(article.date)}
        </span>
      </div>
    </Link>
  );
}

export function CategoryPagination({
  page,
  totalPages,
  basePath,
}: {
  page: number;
  totalPages: number;
  basePath: string;
}) {
  if (totalPages <= 1) return null;
  const pages: number[] = [];
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  for (let i = start; i <= Math.min(totalPages, start + 4); i++) pages.push(i);

  const linkClass = (active: boolean) =>
    `min-w-[36px] h-9 px-2 flex items-center justify-center text-[10px] font-black uppercase tracking-widest border transition-all ${
      active
        ? 'bg-brand text-white border-brand'
        : 'bg-white text-gray-500 border-gray-200 hover:border-brand hover:text-brand'
    }`;

  return (
    <nav className="mt-12 flex items-center justify-center gap-2 flex-wrap" aria-label="Paginación">
      {page > 1 && (
        <Link href={page === 2 ? basePath : `${basePath}?page=${page - 1}`} className={linkClass(false)}>
          ← Anterior
        </Link>
      )}
      {pages.map((p) => (
        <Link
          key={p}
          href={p === 1 ? basePath : `${basePath}?page=${p}`}
          className={linkClass(p === page)}
          aria-current={p === page ? 'page' : undefined}
        >
          {p}
        </Link>
      ))}
      {page < totalPages && (
        <Link href={`${basePath}?page=${page + 1}`} className={linkClass(false)}>
          Siguiente →
        </Link>
      )}
    </nav>
  );
}
