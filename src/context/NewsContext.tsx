'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { NewsArticle, Podcast, Video } from '../types/news';
import type { SiteContent } from '../lib/content';
import { supabase } from '../lib/supabase';
import imageCompression from 'browser-image-compression';
import { slugify } from '../lib/slug';

interface NewsContextType {
  news: NewsArticle[];
  podcasts: Podcast[];
  videos: Video[];
  displayNews: NewsArticle[];
  displayPodcasts: Podcast[];
  displayVideos: Video[];
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  addNews: (article: Omit<NewsArticle, 'id'>) => Promise<void>;
  updateNews: (id: string, article: Partial<NewsArticle>) => Promise<void>;
  deleteNews: (id: string) => Promise<void>;
  addPodcast: (podcast: Omit<Podcast, 'id'>) => Promise<void>;
  updatePodcast: (id: string, podcast: Partial<Podcast>) => Promise<void>;
  deletePodcast: (id: string) => Promise<void>;
  addVideo: (video: Omit<Video, 'id'>) => Promise<void>;
  updateVideo: (id: string, video: Partial<Video>) => Promise<void>;
  deleteVideo: (id: string) => Promise<void>;
  uploadFile: (file: File, folder: 'news' | 'podcasts' | 'videos') => Promise<string>;
  changedIds: Set<string>;
  isPreviewMode: boolean;
  setIsPreviewMode: (value: boolean) => void;
  clearChanges: () => void;
  activeDraft: NewsArticle | Podcast | Video | null;
  setActiveDraft: (draft: NewsArticle | Podcast | Video | null) => void;
  isLoading: boolean;
}

const NewsContext = createContext<NewsContextType | undefined>(undefined);

const CATEGORY_GROUPS: Record<string, string[]> = {
  cultura: ['historia y patrimonio', 'literatura y libros', 'arte y espectáculos', 'tradiciones y festividades', 'agenda cultural'],
  deportes: ['fútbol', 'vóley', 'básquetbol', 'otras disciplinas', 'deporte escolar', 'deportistas y competencias'],
  educacion: ['educación básica', 'educación superior', 'universidades e institutos', 'becas y oportunidades'],
  economia: ['economía regional', 'agricultura y pesca', 'empresas y comercio', 'empleo y emprendimiento', 'inversiones y proyectos'],
  politica: ['gobierno nacional', 'gobierno regional', 'municipalidades', 'congreso y política nacional'],
  seguridad: ['seguridad ciudadana', 'policiales', 'accidentes y emergencias'],
  salud: ['salud pública', 'hospitales y centros de salud', 'enfermedades y prevención', 'salud mental y nutrición'],
  sociedad: ['problemática social', 'organizaciones sociales', 'servicios públicos', 'derechos ciudadanos'],
  turismo: ['destinos turísticos', 'playas y naturaleza', 'turismo histórico y arqueológico', 'gastronomía regional', 'rutas y experiencias turísticas'],
};

const CATEGORY_ALIASES: Record<string, string[]> = {
  'nacional': ['nacionales'],
  'empresas y comercio': ['empresarial'],
};

const normalizeCategory = (category: string | undefined) =>
  category?.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') || '';

const categoryEquals = (articleCategory: string, candidate: string) => {
  const article = normalizeCategory(articleCategory);
  const normalizedCandidate = normalizeCategory(candidate);
  if (!article || !normalizedCandidate) return false;
  if (article === normalizedCandidate) return true;
  return (CATEGORY_ALIASES[normalizedCandidate] || []).some((alias) => article === normalizeCategory(alias));
};

export function matchesCategoryFilter(articleCategory: string | undefined, selectedCategory: string) {
  if (selectedCategory === 'Todas' || selectedCategory === 'Más') return true;

  const article = normalizeCategory(articleCategory);
  const selected = normalizeCategory(selectedCategory);
  if (!article) return false;

  if (categoryEquals(article, selected)) return true;
  return (CATEGORY_GROUPS[selected] || []).some((child) => categoryEquals(article, child));
}

export function NewsProvider({ children, initialData }: { children: ReactNode; initialData?: SiteContent }) {
  const [news, setNews] = useState<NewsArticle[]>(initialData?.news ?? []);
  const [podcasts, setPodcasts] = useState<Podcast[]>(initialData?.podcasts ?? []);
  const [videos, setVideos] = useState<Video[]>(initialData?.videos ?? []);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [changedIds, setChangedIds] = useState<Set<string>>(new Set());
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [activeDraft, setActiveDraft] = useState<NewsArticle | Podcast | Video | null>(null);
  const [isLoading, setIsLoading] = useState(!initialData);

  // Fetch data from Supabase on mount (se omite si el servidor ya proveyó initialData)
  useEffect(() => {
    if (initialData) return;
    let isMounted = true;

    async function fetchData() {
      setIsLoading(true);
      try {
        // Fetch news, podcasts and videos with limits to improve initial load time
        // and only fetch published content by default
        const [newsRes, podcastsRes, videosRes] = await Promise.allSettled([
          supabase
            .from('news')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(100),
          supabase
            .from('podcasts')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(20),
          supabase
            .from('videos')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(20)
        ]);

        if (!isMounted) return;

        if (newsRes.status === 'fulfilled') {
          if (newsRes.value.error) console.error('Error fetching news:', newsRes.value.error);
          if (newsRes.value.data) setNews(newsRes.value.data);
        } else {
          console.error('Error fetching news:', newsRes.reason);
        }

        if (podcastsRes.status === 'fulfilled') {
          if (podcastsRes.value.error) console.error('Error fetching podcasts:', podcastsRes.value.error);
          if (podcastsRes.value.data) setPodcasts(podcastsRes.value.data);
        } else {
          console.error('Error fetching podcasts:', podcastsRes.reason);
        }

        if (videosRes.status === 'fulfilled') {
          if (videosRes.value.error) console.error('Error fetching videos:', videosRes.value.error);
          if (videosRes.value.data) setVideos(videosRes.value.data);
        } else {
          console.error('Error fetching videos:', videosRes.reason);
        }
      } catch (error) {
        console.error('Unexpected error in fetchData:', error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchData();
    return () => { isMounted = false; };
  }, []);

  const uploadFile = async (file: File, folder: 'news' | 'podcasts' | 'videos') => {
    let fileToUpload = file;
    
    // Comprimir imágenes antes de subir
    const isImage = file.type.startsWith('image/');
    if (isImage && file.size > 500 * 1024) { // Solo si es mayor a 500KB
      try {
        const options = {
          maxSizeMB: 0.5,         // Máximo 500KB
          maxWidthOrHeight: 1920, // Máximo 1920px de ancho/alto
          useWebWorker: true,
          fileType: 'image/webp', // Convertir a WebP (mejor compresión)
        };
        fileToUpload = await imageCompression(file, options);
        console.log(`Imagen comprimida: ${(file.size / 1024).toFixed(1)}KB → ${(fileToUpload.size / 1024).toFixed(1)}KB`);
      } catch (compressionError) {
        console.warn('Error al comprimir imagen, subiendo original:', compressionError);
        fileToUpload = file;
      }
    }

    const fileExt = fileToUpload.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}.${isImage ? 'webp' : fileExt}`;
    const filePath = `${folder}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('media')
      .upload(filePath, fileToUpload);

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage
      .from('media')
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const trackChange = (id: string) => {
    setChangedIds(prev => new Set(prev).add(id));
  };

  const addNews = async (article: Omit<NewsArticle, 'id'>) => {
    const payload: any = { ...article };
    if (!payload.slug && payload.title) {
      payload.slug = slugify(String(payload.title));
    }
    if (payload.pullQuote !== undefined) {
      payload.pull_quote = payload.pullQuote;
      payload.pullquote = payload.pullQuote;
      delete payload.pullQuote;
    }

    const { data, error } = await supabase.from('news').insert([payload]).select();
    if (error) throw error;
    if (data && data[0]) {
      setNews([data[0], ...news]);
      trackChange(data[0].id);
    }
  };

  const updateNews = async (id: string, updates: Partial<NewsArticle>) => {
    const payload: any = { ...updates };
    if ((payload.slug === '' || payload.slug == null) && payload.title) {
      payload.slug = slugify(String(payload.title));
    }
    if (payload.pullQuote !== undefined) {
      payload.pull_quote = payload.pullQuote;
      payload.pullquote = payload.pullQuote;
      delete payload.pullQuote;
    }

    const { data, error } = await supabase.from('news').update(payload).eq('id', id).select();
    if (error) throw error;
    if (data && data[0]) {
      setNews(news.map(article => article.id === id ? data[0] : article));
      trackChange(id);
    }
  };

  const deleteNews = async (id: string) => {
    const { error } = await supabase.from('news').delete().eq('id', id);
    if (error) throw error;
    setNews(news.filter(article => article.id !== id));
    setChangedIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const addPodcast = async (podcast: Omit<Podcast, 'id'>) => {
    const payload: any = { ...podcast };
    if (!payload.slug && payload.title) {
      payload.slug = slugify(String(payload.title));
    }
    const { data, error } = await supabase.from('podcasts').insert([payload]).select();
    if (error) throw error;
    if (data && data[0]) {
      setPodcasts([data[0], ...podcasts]);
      trackChange(data[0].id);
    }
  };

  const updatePodcast = async (id: string, updates: Partial<Podcast>) => {
    const payload: any = { ...updates };
    if ((payload.slug === '' || payload.slug == null) && payload.title) {
      payload.slug = slugify(String(payload.title));
    }
    const { data, error } = await supabase.from('podcasts').update(payload).eq('id', id).select();
    if (error) throw error;
    if (data && data[0]) {
      setPodcasts(podcasts.map(p => p.id === id ? data[0] : p));
      trackChange(id);
    }
  };

  const deletePodcast = async (id: string) => {
    const { error } = await supabase.from('podcasts').delete().eq('id', id);
    if (error) throw error;
    setPodcasts(podcasts.filter(p => p.id !== id));
    setChangedIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const addVideo = async (video: Omit<Video, 'id'>) => {
    const payload: any = { ...video };
    if (!payload.slug && payload.title) {
      payload.slug = slugify(String(payload.title));
    }
    const { data, error } = await supabase.from('videos').insert([payload]).select();
    if (error) throw error;
    if (data && data[0]) {
      setVideos([data[0], ...videos]);
      trackChange(data[0].id);
    }
  };

  const updateVideo = async (id: string, updates: Partial<Video>) => {
    const payload: any = { ...updates };
    if ((payload.slug === '' || payload.slug == null) && payload.title) {
      payload.slug = slugify(String(payload.title));
    }
    const { data, error } = await supabase.from('videos').update(payload).eq('id', id).select();
    if (error) throw error;
    if (data && data[0]) {
      setVideos(videos.map(v => v.id === id ? data[0] : v));
      trackChange(id);
    }
  };

  const deleteVideo = async (id: string) => {
    const { error } = await supabase.from('videos').delete().eq('id', id);
    if (error) throw error;
    setVideos(videos.filter(v => v.id !== id));
    setChangedIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const clearChanges = () => {
    setChangedIds(new Set());
    setActiveDraft(null);
  };

  // Computed data for Public View / Preview
  const displayNews = ((isPreviewMode && activeDraft && 'content' in activeDraft)
    ? (activeDraft.id
      ? news.map(n => n.id === activeDraft.id ? activeDraft : n)
      : [{ ...activeDraft, id: 'new_draft_id' }, ...news]) as NewsArticle[]
    : news.filter(n => n.status === 'published' || n.status === 'publicado' || !n.status))
    .filter(n => {
      // Improved category matching
      const matchesCategory = matchesCategoryFilter(n.category, selectedCategory);

      const searchTerms = searchQuery.toLowerCase().trim();
      const matchesSearch = !searchTerms ||
        n.title.toLowerCase().includes(searchTerms) ||
        (n.subtitle && n.subtitle.toLowerCase().includes(searchTerms)) ||
        n.content.toLowerCase().includes(searchTerms);
      return matchesCategory && matchesSearch;
    });

  const displayPodcasts = ((isPreviewMode && activeDraft && 'description' in activeDraft && !('content' in activeDraft))
    ? (activeDraft.id
      ? podcasts.map(p => p.id === activeDraft.id ? activeDraft : p)
      : [{ ...activeDraft, id: 'new_draft_id' }, ...podcasts]) as Podcast[]
    : podcasts.filter(p => p.status === 'published' || p.status === 'publicado' || !p.status))
    .filter(p => {
      const matchesSearch = !searchQuery ||
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    })
    .sort((a, b) => {
      if (a.live && !b.live) return -1;
      if (!a.live && b.live) return 1;
      return 0; // Maintain original fetch order (created_at DESC) for same live status
    });

  const displayVideos = ((isPreviewMode && activeDraft && 'thumbnail' in activeDraft)
    ? (activeDraft.id
      ? videos.map(v => v.id === activeDraft.id ? activeDraft : v)
      : [{ ...activeDraft, id: 'new_draft_id' }, ...videos]) as Video[]
    : videos.filter(v => v.status === 'published' || v.status === 'publicado' || !v.status))
    .filter(v => {
      const matchesCategory = matchesCategoryFilter(v.category, selectedCategory);
      const matchesSearch = !searchQuery ||
        v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });

  const effectiveChangedIds = new Set(changedIds);
  if (activeDraft) {
    effectiveChangedIds.add(activeDraft.id || 'new_draft_id');
  }

  return (
    <NewsContext.Provider value={{
      news,
      podcasts,
      videos,
      displayNews,
      displayPodcasts,
      displayVideos,
      selectedCategory,
      setSelectedCategory,
      searchQuery,
      setSearchQuery,
      addNews,
      updateNews,
      deleteNews,
      addPodcast,
      updatePodcast,
      deletePodcast,
      addVideo,
      updateVideo,
      deleteVideo,
      uploadFile,
      changedIds: effectiveChangedIds,
      isPreviewMode,
      setIsPreviewMode,
      clearChanges,
      activeDraft,
      setActiveDraft,
      isLoading
    }}>
      {children}
    </NewsContext.Provider>
  );
}

export function useNews() {
  const context = useContext(NewsContext);
  if (context === undefined) {
    throw new Error('useNews must be used within a NewsProvider');
  }
  return context;
}
