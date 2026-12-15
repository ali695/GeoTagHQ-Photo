import RootDocument, { rootMetadata, rootViewport } from '@/components/layout/RootDocument';

// Root layout for English pages, which live at the site root (/, /heic-to-jpg, /blog, ...).
export const metadata = rootMetadata;
export const viewport = rootViewport;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument lang="en">{children}</RootDocument>;
}
