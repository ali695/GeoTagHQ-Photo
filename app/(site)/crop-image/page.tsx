import ToolLayout, { landingMetadata } from '@/components/tools/ToolLayout';
import ImageTransformer from '@/components/tools/ImageTransformer';
import { CROP_IMAGE as content } from '@/lib/content/editTools';

export const metadata = landingMetadata(content);

export default function Page() {
  return (
    <ToolLayout content={content}>
      <ImageTransformer mode="crop" />
    </ToolLayout>
  );
}
