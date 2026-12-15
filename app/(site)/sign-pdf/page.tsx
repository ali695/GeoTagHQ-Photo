import ToolLayout, { landingMetadata } from '@/components/tools/ToolLayout';
import SignPdf from '@/components/tools/pdf/SignPdf';
import { SIGN_PDF as content } from '@/lib/content/pdfTools';

export const metadata = landingMetadata(content);

export default function Page() {
  return (
    <ToolLayout content={content}>
      <SignPdf />
    </ToolLayout>
  );
}
