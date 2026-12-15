import ToolLayout, { landingMetadata } from '@/components/tools/ToolLayout';
import RadiusMap from '@/components/tools/RadiusMap';
import { RADIUS_MAP as content } from '@/lib/content/editTools';

export const metadata = landingMetadata(content);

export default function Page() {
  return (
    <ToolLayout content={content}>
      <RadiusMap />
    </ToolLayout>
  );
}
