import { cache } from 'react';
import { createSupabaseServerClient } from './supabase/server';
import type { NewsArticle, Podcast, Video } from '../types/news';

const PUBLISHED_FILTER = 'status.is.null,status.eq.published,status.eq.publicado';

function mapNews(row: any): NewsArticle {
  return {
    id: String(row.id),
    slug: row.slug || undefined,
    title: String(row.title ?? ''),
    subtitle: row.subtitle ?? undefined,
    pullQuote: row.pull_quote ?? row.pullQuote ?? undefined,
    intro: row.intro ?? undefined,
    content: String(row.content ?? ''),
    category: String(row.category ?? ''),
    date: String(row.date ?? ''),
    time: row.time ?? undefined,
    image: String(row.image ?? ''),
    author: row.author ?? undefined,
    tags: row.tags ?? undefined,
    featured: row.featured ?? false,
    breaking: row.breaking ?? false,
    links: row.links ?? undefined,
    status: row.status ?? undefined,
  };
}

function mapPodcast(row: any): Podcast {
  return {
    id: String(row.id),
    slug: row.slug || undefined,
    title: String(row.title ?? ''),
    description: String(row.description ?? ''),
    duration: String(row.duration ?? ''),
    image: String(row.image ?? ''),
    link: row.link ?? undefined,
    live: row.live ?? false,
    status: row.status ?? undefined,
  };
}

function mapVideo(row: any): Video {
  return {
    id: String(row.id),
    slug: row.slug || undefined,
    title: String(row.title ?? ''),
    description: String(row.description ?? ''),
    thumbnail: String(row.thumbnail ?? ''),
    url: row.url ?? undefined,
    duration: String(row.duration ?? ''),
    category: String(row.category ?? ''),
    status: row.status ?? undefined,
  };
}

export interface SiteContent {
  news: NewsArticle[];
  podcasts: Podcast[];
  videos: Video[];
}

// Datos públicos para SSR/ISR. Solo contenido publicado (el filtro RLS
// de anon ya lo garantiza, pero lo hacemos explícito).
export const getSiteContent = cache(async (): Promise<SiteContent> => {
  try {
    const supabase = createSupabaseServerClient();

    const [newsRes, podcastsRes, videosRes] = await Promise.all([
      supabase
        .from('news')
        .select('*')
        .or(PUBLISHED_FILTER)
        .order('created_at', { ascending: false })
        .limit(100),
      supabase
        .from('podcasts')
        .select('*')
        .or(PUBLISHED_FILTER)
        .order('created_at', { ascending: false })
        .limit(20),
      supabase
        .from('videos')
        .select('*')
        .or(PUBLISHED_FILTER)
        .order('created_at', { ascending: false })
        .limit(20),
    ]);

    if (newsRes.error) console.error('SSR fetch news:', newsRes.error.message);
    if (podcastsRes.error) console.error('SSR fetch podcasts:', podcastsRes.error.message);
    if (videosRes.error) console.error('SSR fetch videos:', videosRes.error.message);

    return {
      news: (newsRes.data || []).map(mapNews),
      podcasts: (podcastsRes.data || []).map(mapPodcast),
      videos: (videosRes.data || []).map(mapVideo),
    };
  } catch (error) {
    console.error('SSR fetch site content:', error);
    return { news: [], podcasts: [], videos: [] };
  }
});
