import { cache } from 'react';
import { createSupabaseServerClient } from './supabase/server';
import {
  getCategoryDefBySlug,
  getCategoryDefByLabel,
} from './categories';
import type { CategoryDef, SubcategoryDef } from './categories';
import { slugify } from './slug';

const PUBLISHED_FILTER = 'status.is.null,status.eq.published,status.eq.publicado';
const TABLE = process.env.SUPABASE_ARTICLES_TABLE || 'news';
export const CATEGORY_PAGE_SIZE = 12;

// Columnas mínimas para tarjetas (soporta esquema es/en como articles.ts)
const CARD_SELECT =
  'id,slug,title,titulo,category,categoria,image,imagen,date,fecha_publicacion,created_at,featured,status,subtitle,description,descripcion';

export interface CategoryCard {
  id: string;
  slug: string;
  title: string;
  category: string;
  image?: string;
  date?: string;
  description?: string;
  featured: boolean;
}

export interface CategorySub extends SubcategoryDef {
  id?: string;
  aliases: string[];
}

// Alias históricos estáticos (fallback si la tabla subcategory_aliases
// aún no existe). Espejo de CATEGORY_ALIASES de NewsContext.
const STATIC_ALIASES: Record<string, string> = {
  Empresarial: 'empresas-y-comercio',
};

function mapCardRow(row: any): CategoryCard {
  return {
    id: String(row.id),
    slug: String(row.slug || ''),
    title: String(row.title ?? row.titulo ?? ''),
    category: String(row.category ?? row.categoria ?? ''),
    image: (row.image ?? row.imagen ?? undefined) as string | undefined,
    date: (row.date ?? row.fecha_publicacion ?? row.created_at ?? undefined) as
      | string
      | undefined,
    description: (row.subtitle ?? row.description ?? row.descripcion ?? undefined) as
      | string
      | undefined,
    featured: Boolean(row.featured),
  };
}

function isPublishedRow(row: any) {
  const status = row.status;
  return !status || status === 'published' || status === 'publicado';
}

async function queryCardsByValues(
  values: string[],
  opts: { featuredOnly?: boolean; limit?: number; offset?: number } = {}
): Promise<CategoryCard[]> {
  if (values.length === 0) return [];
  const supabase = createSupabaseServerClient();
  let query = supabase
    .from(TABLE)
    .select(CARD_SELECT)
    .in('category', values)
    .or(PUBLISHED_FILTER)
    .order('created_at', { ascending: false });

  if (opts.featuredOnly) query = query.eq('featured', true);
  if (opts.offset !== undefined || opts.limit !== undefined) {
    const from = opts.offset ?? 0;
    const to = from + (opts.limit ?? CATEGORY_PAGE_SIZE) - 1;
    query = query.range(from, to);
  } else if (opts.limit) {
    query = query.limit(opts.limit);
  }

  const { data, error } = await query;
  if (error) {
    console.error('categoryData queryCardsByValues:', error.message);
    return [];
  }
  return (data || []).map(mapCardRow).filter((c) => c.title);
}

async function countCardsByValues(values: string[]): Promise<number> {
  if (values.length === 0) return 0;
  const supabase = createSupabaseServerClient();
  const { count, error } = await supabase
    .from(TABLE)
    .select('id', { count: 'exact', head: true })
    .in('category', values)
    .or(PUBLISHED_FILTER);
  if (error) {
    console.error('categoryData countCardsByValues:', error.message);
    return 0;
  }
  return count ?? 0;
}

// ---------------------------------------------------------------------------
// Subcategorías: tabla `subcategories` (post-migración) con fallback estático
// derivado de CATEGORY_STRUCTURE. Los alias vienen de `subcategory_aliases`
// o del mapa estático.
// ---------------------------------------------------------------------------

export const getSubcategoriesForCategory = cache(
  async (categoryLabel: string): Promise<CategorySub[]> => {
    const def = getCategoryDefByLabel(categoryLabel);
    if (!def) return [];

    try {
      const supabase = createSupabaseServerClient();
      const { data, error } = await supabase
        .from('subcategories')
        .select('id,name,slug,category_value,sort_order,active')
        .eq('category', def.label)
        .eq('active', true)
        .order('sort_order', { ascending: true });

      if (!error && data && data.length > 0) {
        const ids = data.map((d: any) => d.id);
        const { data: aliasRows } = await supabase
          .from('subcategory_aliases')
          .select('alias,subcategory_id')
          .in('subcategory_id', ids);

        const aliasesBySub = new Map<string, string[]>();
        for (const row of aliasRows || []) {
          const list = aliasesBySub.get(row.subcategory_id) || [];
          list.push(row.alias);
          aliasesBySub.set(row.subcategory_id, list);
        }

        return data.map((d: any) => ({
          id: d.id,
          name: d.name,
          value: d.category_value,
          slug: d.slug,
          sortOrder: d.sort_order ?? 0,
          aliases: aliasesBySub.get(d.id) || [],
        }));
      }
    } catch {
      // Tabla aún no existe: usar fallback estático
    }

    // Fallback estático: hijos de NAV_ITEMS + alias conocidos
    return def.children.map((child) => ({
      ...child,
      aliases: Object.entries(STATIC_ALIASES)
        .filter(([, targetSlug]) => targetSlug === child.slug)
        .map(([alias]) => alias),
    }));
  }
);

function subQueryValues(sub: CategorySub): string[] {
  return [sub.value, ...sub.aliases];
}

function parentQueryValues(
  def: CategoryDef,
  subs: CategorySub[]
): string[] {
  const values = new Set<string>([def.label]);
  for (const sub of subs) {
    for (const v of subQueryValues(sub)) values.add(v);
  }
  return [...values];
}

// ---------------------------------------------------------------------------
// Datos de portada de categoría
// ---------------------------------------------------------------------------

export interface SubcategoryBlock {
  sub: CategorySub;
  articles: CategoryCard[];
}

export interface CategoryPageData {
  def: CategoryDef;
  subs: CategorySub[];
  topStories: CategoryCard[]; // destacadas (o últimas si no hay featured)
  subBlocks: SubcategoryBlock[];
  latest: CategoryCard[];
  page: number;
  totalPages: number;
  total: number;
}

export const getCategoryPageData = cache(
  async (slug: string, page = 1): Promise<CategoryPageData | null> => {
    const def = getCategoryDefBySlug(slug);
    if (!def) return null;

    const safePage = Math.max(1, page);
    const subs = await getSubcategoriesForCategory(def.label);
    const values = parentQueryValues(def, subs);

    const [featured, total] = await Promise.all([
      queryCardsByValues(values, { featuredOnly: true, limit: 4 }),
      countCardsByValues(values),
    ]);

    // Bloques por subcategoría (solo las que tienen artículos)
    const subBlocksRaw = await Promise.all(
      subs.map(async (sub) => ({
        sub,
        articles: await queryCardsByValues(subQueryValues(sub), { limit: 4 }),
      }))
    );
    const subBlocks = subBlocksRaw.filter((b) => b.articles.length > 0);

    const shownIds = new Set<string>();
    featured.forEach((a) => shownIds.add(a.id));
    subBlocks.forEach((b) => b.articles.forEach((a) => shownIds.add(a.id)));

    // Si no hay destacadas, las "top stories" son las más recientes
    let topStories = featured;
    if (topStories.length === 0) {
      const recent = await queryCardsByValues(values, { limit: 4 });
      topStories = recent;
      recent.forEach((a) => shownIds.add(a.id));
    }

    const totalPages = Math.max(1, Math.ceil(total / CATEGORY_PAGE_SIZE));
    const clampedPage = Math.min(safePage, totalPages);

    // Últimas noticias paginadas; en página 1 excluye lo ya mostrado arriba
    const fetchLimit = CATEGORY_PAGE_SIZE + (clampedPage === 1 ? shownIds.size : 0);
    const latestAll = await queryCardsByValues(values, {
      limit: fetchLimit,
      offset: (clampedPage - 1) * CATEGORY_PAGE_SIZE,
    });
    const latest =
      clampedPage === 1
        ? latestAll.filter((a) => !shownIds.has(a.id)).slice(0, CATEGORY_PAGE_SIZE)
        : latestAll;

    return { def, subs, topStories, subBlocks, latest, page: clampedPage, totalPages, total };
  }
);

// ---------------------------------------------------------------------------
// Datos de página de subcategoría
// ---------------------------------------------------------------------------

export interface SubcategoryPageData {
  def: CategoryDef;
  sub: CategorySub;
  topStories: CategoryCard[];
  articles: CategoryCard[];
  page: number;
  totalPages: number;
  total: number;
}

export const getSubcategoryPageData = cache(
  async (
    categorySlug: string,
    subSlug: string,
    page = 1
  ): Promise<SubcategoryPageData | null> => {
    const def = getCategoryDefBySlug(categorySlug);
    if (!def) return null;

    const subs = await getSubcategoriesForCategory(def.label);
    const sub = subs.find((s) => s.slug === subSlug || s.name === subSlug);
    if (!sub) return null;

    const values = subQueryValues(sub);
    const safePage = Math.max(1, page);

    const [featured, total] = await Promise.all([
      queryCardsByValues(values, { featuredOnly: true, limit: 4 }),
      countCardsByValues(values),
    ]);

    let topStories = featured;
    if (topStories.length === 0) {
      topStories = await queryCardsByValues(values, { limit: 4 });
    }
    const shownIds = new Set(topStories.map((a) => a.id));

    const totalPages = Math.max(1, Math.ceil(total / CATEGORY_PAGE_SIZE));
    const clampedPage = Math.min(safePage, totalPages);

    const fetchLimit =
      CATEGORY_PAGE_SIZE + (clampedPage === 1 ? shownIds.size : 0);
    const latestAll = await queryCardsByValues(values, {
      limit: fetchLimit,
      offset: (clampedPage - 1) * CATEGORY_PAGE_SIZE,
    });
    const articles =
      clampedPage === 1
        ? latestAll.filter((a) => !shownIds.has(a.id)).slice(0, CATEGORY_PAGE_SIZE)
        : latestAll;

    return { def, sub, topStories, articles, page: clampedPage, totalPages, total };
  }
);

// ---------------------------------------------------------------------------
// Utilidades compartidas
// ---------------------------------------------------------------------------

export function articleHref(card: Pick<CategoryCard, 'slug' | 'id' | 'title'>): string {
  // URL canónica (la misma que usa sitemap.ts). La ruta /[categoria]/[slug]
  // existe pero no es la canónica: su segmento espera el slug de la
  // categoría hoja del artículo, no el de la sección.
  const slug = card.slug || slugify(card.title) || card.id;
  return `/articulo/${slug}`;
}
