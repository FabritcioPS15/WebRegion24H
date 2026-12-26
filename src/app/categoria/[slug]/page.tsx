import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import NewsletterCard from '../../../components/NewsletterCard';
import {
  CategoryBreadcrumb,
  CategorySubNav,
  TopStoryCard,
  SecondaryCard,
  SubcategoryBlockSection,
  LatestNewsRow,
  CategoryPagination,
} from '../../../components/CategoryFront';
import { getCategoryPageData, CATEGORY_PAGE_SIZE } from '../../../lib/categoryData';
import { CATEGORY_STRUCTURE, getCategoryDefBySlug } from '../../../lib/categories';

export const revalidate = 300;

export function generateStaticParams() {
  return CATEGORY_STRUCTURE.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const { slug } = params;
  const def = getCategoryDefBySlug(slug);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  if (!def) {
    return { title: 'Categoría no encontrada', robots: { index: false, follow: false } };
  }

  const title = `${def.label} | Noticias 24H`;
  const description = def.description || `Últimas noticias de ${def.label} en Región 24H.`;
  const url = `${siteUrl}/categoria/${def.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      title,
      description,
      url,
      siteName: 'NOTICIAS 24H',
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { page?: string };
}) {
  const { slug } = params;
  const page = Math.max(1, parseInt(searchParams.page || '1', 10) || 1);

  const data = await getCategoryPageData(slug, page);
  if (!data) notFound();

  const { def, subs, topStories, subBlocks, latest, page: currentPage, totalPages } = data;
  const basePath = `/categoria/${def.slug}`;
  const [mainStory, ...secondaryStories] = topStories;

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: process.env.NEXT_PUBLIC_SITE_URL || '/' },
      { '@type': 'ListItem', position: 2, name: def.label, item: `${process.env.NEXT_PUBLIC_SITE_URL || ''}${basePath}` },
    ],
  };

  return (
    <div className="min-h-screen bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Header />

      <CategoryBreadcrumb categoryLabel={def.label} categorySlug={def.slug} />

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-14">
        {/* Encabezado de categoría */}
        <header className="mb-10">
          <div className="flex items-center gap-4 mb-4">
            <h1 className="text-4xl md:text-6xl font-serif font-black text-accent tracking-tight">
              {def.label}
            </h1>
            <div className="flex-1 h-[2px] bg-gray-100"></div>
          </div>
          {def.description && (
            <p className="text-gray-500 font-serif italic text-lg max-w-2xl">{def.description}</p>
          )}
          <div className="mt-6">
            <CategorySubNav categorySlug={def.slug} subs={subs} />
          </div>
        </header>

        {/* Noticias destacadas */}
        {mainStory && (
          <section className="mb-16">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2">
                <TopStoryCard article={mainStory} large />
              </div>
              <div className="flex flex-col gap-8">
                {secondaryStories.map((article) => (
                  <SecondaryCard key={article.id} article={article} />
                ))}
                {secondaryStories.length === 0 && (
                  <div className="flex flex-col gap-8">
                    {latest.slice(0, 3).map((article) => (
                      <SecondaryCard key={article.id} article={article} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Bloques por subcategoría */}
        {currentPage === 1 &&
          subBlocks.map((block) => (
            <SubcategoryBlockSection
              key={block.sub.slug}
              block={block}
              categorySlug={def.slug}
            />
          ))}

        {/* Últimas noticias */}
        <section>
          <div className="flex items-center gap-4 mb-2">
            <h2 className="text-sm font-black text-accent uppercase tracking-[0.4em] border-l-4 border-brand pl-6 py-1">
              Últimas Noticias
            </h2>
            <div className="flex-1 h-[1px] bg-gray-100"></div>
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6">
            {data.total} artículo{data.total !== 1 ? 's' : ''} en {def.label}
          </p>

          {latest.length === 0 ? (
            <div className="border border-dashed border-gray-200 py-16 text-center">
              <p className="font-serif font-black text-accent text-lg mb-2">Sin contenido aún</p>
              <p className="text-gray-400 text-sm font-serif italic">
                Aún no hemos agregado artículos en esta categoría.
              </p>
            </div>
          ) : (
            <div>
              {latest.map((article) => (
                <LatestNewsRow key={article.id} article={article} />
              ))}
            </div>
          )}

          <CategoryPagination page={currentPage} totalPages={totalPages} basePath={basePath} />
        </section>

        <div className="mt-16">
          <NewsletterCard />
        </div>
      </main>

      <Footer />
    </div>
  );
}
