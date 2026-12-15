import RootDocument from '@/components/layout/RootDocument';
import NotFoundPage from '@/components/layout/NotFoundPage';

// 404 for URLs that match no route at all. The site has two root layouts
// (English and localized), so this page brings its own <html> shell.
export { metadata } from '@/components/layout/NotFoundPage';

export default function GlobalNotFound() {
  return (
    <RootDocument lang="en">
      <NotFoundPage />
    </RootDocument>
  );
}
