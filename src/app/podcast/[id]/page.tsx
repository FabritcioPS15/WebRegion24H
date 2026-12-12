import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { createSupabaseServerClient } from '../../../lib/supabase/server';
import PodcastDetailClient from '../../../components/PodcastDetailClient';

type Params = { id: string };

export const revalidate = 300;

const PODCAST_SELECT = 'id,slug,title,description,duration,image,link,live,created_at';
const PUBLISHED_FILTER = 'status.is.null,status.eq.published,status.eq.publicado';

export async function generateStaticParams() {
  try {
    const supabase = createSupabaseServerClient();
    const { data } = await supabase
      .from('podcasts')
      .select('id, slug')
      .or(PUBLISHED_FILTER);

    const params = (data || [])
      .filter((p) => p && p.id)
      .map((p) => ({ id: p.slug || p.id }));

    return params.length > 0 ? params : [{ id: 'placeholder' }];
  } catch (error) {
    console.error('Error en generateStaticParams podcasts:', error);
    return [{ id: 'placeholder' }];
  }
}

const getPodcastBySlugOrId = cache(async (slugOrId: string) => {
    if (slugOrId === 'placeholder') return null;
    const supabase = createSupabaseServerClient();

    // Try by slug
    const { data: bySlug } = await supabase
        .from('podcasts')
        .select(PODCAST_SELECT)
        .eq('slug', slugOrId)
        .maybeSingle();

    if (bySlug) return bySlug;

    // Fallback by ID (only if it looks like a UUID to avoid DB error)
    if (slugOrId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
        const { data: byId } = await supabase
            .from('podcasts')
            .select(PODCAST_SELECT)
            .eq('id', slugOrId)
            .maybeSingle();

        return byId;
    }

    return null;
});

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
    const { id } = await params;
    const podcast = await getPodcastBySlugOrId(id);

    if (!podcast) {
        return {
            title: 'Podcast no encontrado',
            robots: { index: false, follow: false },
        };
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://noticias24h.pe';
    const podcastUrl = `${siteUrl}/podcast/${podcast.slug || podcast.id}`;

    return {
        title: `${podcast.title} | PODCAST 24H`,
        description: podcast.description,
        alternates: { canonical: podcastUrl },
        openGraph: {
            title: podcast.title,
            description: podcast.description,
            url: podcastUrl,
            siteName: 'NOTICIAS 24H',
            type: 'article',
            locale: 'es_PE',
            images: podcast.image ? [{ url: podcast.image, alt: podcast.title }] : undefined,
        },
        twitter: {
            card: 'summary_large_image',
            title: podcast.title,
            description: podcast.description,
            images: podcast.image ? [podcast.image] : undefined,
        },
    };
}

export default async function PodcastPage({ params }: { params: Promise<Params> }) {
    const { id } = await params;
    const podcast = await getPodcastBySlugOrId(id);

    if (!podcast) notFound();

    const supabase = createSupabaseServerClient();
    const { data: recentPodcasts } = await supabase
        .from('podcasts')
        .select(PODCAST_SELECT)
        .or(PUBLISHED_FILTER)
        .order('created_at', { ascending: false })
        .limit(20);

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://noticias24h.pe';
    const podcastUrl = `${siteUrl}/podcast/${podcast.slug || podcast.id}`;

    const podcastJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'PodcastEpisode',
      name: podcast.title,
      description: podcast.description,
      url: podcastUrl,
      image: podcast.image ? [podcast.image] : undefined,
      datePublished: podcast.created_at || undefined,
      duration: podcast.duration || undefined,
      partOfSeries: {
        '@type': 'PodcastSeries',
        name: 'NOTICIAS 24H Podcasts',
      },
      publisher: {
        '@type': 'NewsMediaOrganization',
        name: 'NOTICIAS 24H',
        logo: {
          '@type': 'ImageObject',
          url: `${siteUrl}/Logo_NoticiasRegion_Horizontal.png`,
        },
      },
      inLanguage: 'es-PE',
    };

    return (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(podcastJsonLd) }}
          />
          <PodcastDetailClient
            podcast={podcast}
            recentPodcasts={recentPodcasts || []}
          />
        </>
    );
}
