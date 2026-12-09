import type { Metadata } from 'next';

import HomeShell from './home-shell';
import { NewsProvider } from '../context/NewsContext';
import { getSiteContent } from '../lib/content';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'NOTICIAS 24H | Periodismo Independiente',
  description:
    'Noticias de última hora, reportajes, podcasts y videos con foco regional, nacional e internacional. Cobertura de economía, deportes, cultura y más.',
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  const initialData = await getSiteContent();

  return (
    <NewsProvider initialData={initialData}>
      <HomeShell />
    </NewsProvider>
  );
}
