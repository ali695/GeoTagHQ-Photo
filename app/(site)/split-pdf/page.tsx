import ToolLayout, { landingMetadata } from '@/components/tools/ToolLayout';
import SplitPdf from '@/components/tools/pdf/SplitPdf';
import { SPLIT_PDF as content } from '@/lib/content/pdfTools';

export const metadata = landingMetadata(content);

export default function Page() {
  return (
    <ToolLayout content={content}>
      <SplitPdf />
    </ToolLayout>
  );
}
