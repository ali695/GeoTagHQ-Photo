import ToolLayout, { landingMetadata } from '@/components/tools/ToolLayout';
import MergePdf from '@/components/tools/pdf/MergePdf';
import { MERGE_PDF as content } from '@/lib/content/pdfTools';

export const metadata = landingMetadata(content);

export default function Page() {
  return (
    <ToolLayout content={content}>
      <MergePdf />
    </ToolLayout>
  );
}
