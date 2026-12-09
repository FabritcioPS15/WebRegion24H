import type { Metadata } from 'next';

import VideosPageClient from '../../components/VideosPageClient';
import { NewsProvider } from '../../context/NewsContext';
import { getSiteContent } from '../../lib/content';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Videos',
  description:
    'Videos y documentales de NOTICIAS 24H: reportajes en video, entrevistas y cobertura multimedia de la región.',
  alternates: { canonical: '/videos' },
  openGraph: {
    title: 'Videos | NOTICIAS 24H',
    description:
      'Videos y documentales de NOTICIAS 24H: reportajes en video y cobertura multimedia.',
    url: '/videos',
    type: 'website',
  },
};

export default async function VideosPage() {
  const initialData = await getSiteContent();

  return (
    <NewsProvider initialData={initialData}>
      <VideosPageClient />
    </NewsProvider>
  );
}
