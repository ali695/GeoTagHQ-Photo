import ToolLayout, { landingMetadata } from '@/components/tools/ToolLayout';
import QrCodeGenerator from '@/components/tools/QrCodeGenerator';
import { QR_CODE_GENERATOR as content } from '@/lib/content/editTools';

export const metadata = landingMetadata(content);

export default function Page() {
  return (
    <ToolLayout content={content}>
      <QrCodeGenerator />
    </ToolLayout>
  );
}
