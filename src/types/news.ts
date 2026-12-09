export interface NewsArticle {
  id: string;
  slug?: string;
  title: string;
  subtitle?: string;
  pullQuote?: string;
  intro?: string;
  content: string;
  category: string;
  date: string;
  time?: string;
  image: string;
  author?: string;
  tags?: string[];
  featured?: boolean;
  breaking?: boolean;
  links?: { label: string; url: string }[];
  status?: 'published' | 'publicado' | 'hidden' | 'draft' | 'pending';
}

export interface Podcast {
  id: string;
  slug?: string;
  title: string;
  description: string;
  duration: string;
  image: string;
  link?: string;
  live?: boolean;
  status?: 'published' | 'publicado' | 'hidden' | 'draft' | 'pending';
}

export interface Video {
  id: string;
  slug?: string;
  title: string;
  description: string;
  thumbnail: string;
  url?: string;
  duration: string;
  category: string;
  status?: 'published' | 'publicado' | 'hidden' | 'draft' | 'pending';
}
