import { notFound } from 'next/navigation';
import RootDocument, { SITE_LOCALES, rootMetadata, rootViewport } from '@/components/layout/RootDocument';

// Root layout for localized pages (/de, /ar/remove-exif-data, ...). The language comes
// from the URL segment, so these pages are prerendered at build time.
export const metadata = rootMetadata;
export const viewport = rootViewport;
export const dynamicParams = false;

export function generateStaticParams() {
  return SITE_LOCALES.map((lang) => ({ lang }));
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!SITE_LOCALES.includes(lang)) notFound();
  return <RootDocument lang={lang}>{children}</RootDocument>;
}
