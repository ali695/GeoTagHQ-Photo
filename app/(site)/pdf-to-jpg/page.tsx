import ToolLayout, { landingMetadata } from '@/components/tools/ToolLayout';
import PdfToImage from '@/components/tools/pdf/PdfToImage';
import { PDF_TO_JPG as content } from '@/lib/content/pdfTools';

export const metadata = landingMetadata(content);

export default function Page() {
  return (
    <ToolLayout content={content}>
      <PdfToImage format="jpg" />
    </ToolLayout>
  );
}
