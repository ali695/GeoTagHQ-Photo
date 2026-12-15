import ToolLayout, { landingMetadata } from '@/components/tools/ToolLayout';
import BackgroundRemover from '@/components/tools/BackgroundRemover';
import { REMOVE_BACKGROUND as content } from '@/lib/content/editTools';

export const metadata = landingMetadata(content);

export default function Page() {
  return (
    <ToolLayout content={content}>
      <BackgroundRemover />
    </ToolLayout>
  );
}
