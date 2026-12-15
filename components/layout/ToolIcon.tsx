import { MapPin, ScanSearch, Eraser, FileImage, Minimize2, Crosshair, Type, Repeat, LocateFixed, Scaling, FileText, Gauge, FileOutput, Combine, Scissors, Signature, Wand2, Crop, RotateCw, FlipHorizontal2, QrCode, CircleDot } from 'lucide-react';
import type { ToolIcon as ToolIconName } from '@/lib/tools';

const ICONS = {
  mapPin: MapPin,
  scan: ScanSearch,
  eraser: Eraser,
  fileImage: FileImage,
  minimize: Minimize2,
  crosshair: Crosshair,
  type: Type,
  repeat: Repeat,
  locate: LocateFixed,
  scaling: Scaling,
  fileText: FileText,
  gauge: Gauge,
  pdfImage: FileOutput,
  merge: Combine,
  scissors: Scissors,
  signature: Signature,
  wand: Wand2,
  crop: Crop,
  rotate: RotateCw,
  flip: FlipHorizontal2,
  qr: QrCode,
  radius: CircleDot,
} as const;

export default function ToolIcon({ name, className }: { name: ToolIconName; className?: string }) {
  const Icon = ICONS[name];
  return <Icon className={className} aria-hidden />;
}
