import type { MetadataRoute } from 'next';
import { createSupabaseServerClient } from '../lib/supabase/server';

export const revalidate = 300;

const PUBLISHED_FILTER = 'status.is.null,status.eq.published,status.eq.publicado';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://noticias24h.pe';

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 1.0,
    },
    {
      url: `${siteUrl}/podcasts`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${siteUrl}/videos`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
  ];

  try {
    const supabase = createSupabaseServerClient();

    const [newsRes, podcastsRes] = await Promise.all([
      supabase
        .from('news')
        .select('id,slug,created_at')
        .or(PUBLISHED_FILTER)
        .order('created_at', { ascending: false })
        .limit(1000),
      supabase
        .from('podcasts')
        .select('id,slug,created_at')
        .or(PUBLISHED_FILTER)
        .order('created_at', { ascending: false })
        .limit(500),
    ]);

    const articleRoutes: MetadataRoute.Sitemap = (newsRes.data || []).map((article) => ({
      url: `${siteUrl}/articulo/${article.slug || article.id}`,
      lastModified: article.created_at ? new Date(article.created_at) : new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    }));

    const podcastRoutes: MetadataRoute.Sitemap = (podcastsRes.data || []).map((podcast) => ({
      url: `${siteUrl}/podcast/${podcast.slug || podcast.id}`,
      lastModified: podcast.created_at ? new Date(podcast.created_at) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.6,
    }));

    return [...staticRoutes, ...articleRoutes, ...podcastRoutes];
  } catch (error) {
    console.error('Error generando sitemap:', error);
    return staticRoutes;
  }
}
