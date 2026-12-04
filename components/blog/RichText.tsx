import Link from 'next/link';
import type { ReactNode } from 'react';

// Renders a plain string with [text](/path) links and **bold** spans.
export default function RichText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) {
      const href = m[2];
      out.push(
        href.startsWith('/') ? (
          <Link key={i++} href={href} className="font-semibold text-blue-700 underline decoration-blue-200 underline-offset-2 hover:decoration-blue-600">{m[1]}</Link>
        ) : (
          <a key={i++} href={href} rel="noopener" className="font-semibold text-blue-700 underline decoration-blue-200 underline-offset-2 hover:decoration-blue-600">{m[1]}</a>
        ),
      );
    } else {
      out.push(<strong key={i++} className="font-semibold text-slate-900">{m[3]}</strong>);
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/** Text with link/bold markup removed, for meta descriptions and schema. */
export const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1');
