import type { Metadata } from 'next';

import PodcastsPageClient from '../../components/PodcastsPageClient';
import { NewsProvider } from '../../context/NewsContext';
import { getSiteContent } from '../../lib/content';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Podcasts',
  description:
    'Escucha los podcasts de NOTICIAS 24H: entrevistas, análisis y programas en vivo con enfoque regional.',
  alternates: { canonical: '/podcasts' },
  openGraph: {
    title: 'Podcasts | NOTICIAS 24H',
    description:
      'Escucha los podcasts de NOTICIAS 24H: entrevistas, análisis y programas en vivo.',
    url: '/podcasts',
    type: 'website',
  },
};

export default async function PodcastsPage() {
  const initialData = await getSiteContent();

  return (
    <NewsProvider initialData={initialData}>
      <PodcastsPageClient />
    </NewsProvider>
  );
}
