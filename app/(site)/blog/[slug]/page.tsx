import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2, Lightbulb } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import RichText, { plain } from '@/components/blog/RichText';
import { BLOG_POSTS, postBySlug } from '@/lib/content/blog';
import { toolById } from '@/lib/tools';
import { FOUNDER, OG_IMAGE, SITE_URL } from '@/lib/site';

export const dynamicParams = false;
export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = postBySlug((await params).slug);
  if (!p) return {};
  const url = `${SITE_URL}/blog/${p.slug}`;
  return {
    title: { absolute: `${p.metaTitle} | PinPixl` },
    description: p.description,
    alternates: { canonical: url },
    authors: [{ name: FOUNDER.name, url: `${SITE_URL}/about` }],
    openGraph: {
      title: p.metaTitle, description: p.description, url, type: 'article', siteName: 'PinPixl', locale: 'en_US', images: [OG_IMAGE],
      publishedTime: p.published, modifiedTime: p.updated, authors: [FOUNDER.name],
    },
    twitter: { card: 'summary_large_image', title: p.metaTitle, description: p.description, images: [OG_IMAGE.url] },
  };
}

const fmt = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default async function BlogPostPage({ params }: Props) {
  const p = postBySlug((await params).slug);
  if (!p) notFound();
  const url = `${SITE_URL}/blog/${p.slug}`;
  const tools = p.tools.map(toolById).filter((t): t is NonNullable<typeof t> => !!t);
  // Related reading: same topic first, then the rest.
  const others = BLOG_POSTS.filter((x) => x.slug !== p.slug);
  const more = [...others.filter((x) => x.category === p.category), ...others.filter((x) => x.category !== p.category)].slice(0, 3);
  const words = [
    p.answer, ...p.takeaways, ...p.intro,
    ...p.sections.flatMap((s) => [s.title, ...(s.paragraphs || []), ...(s.bullets || []), ...(s.steps || []), ...(s.table ? [...s.table.head, ...s.table.rows.flat()] : []), s.code?.text || '', s.tip || '']),
    ...p.faqs.flatMap((f) => [f.q, f.a]),
  ].join(' ').split(/\s+/).length;
  const minutes = Math.max(3, Math.round(words / 200));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        headline: p.title,
        description: p.description,
        url,
        mainEntityOfPage: url,
        datePublished: p.published,
        dateModified: p.updated,
        inLanguage: 'en',
        wordCount: words,
        image: `${SITE_URL}${OG_IMAGE.url}`,
        author: { '@type': 'Person', '@id': `${SITE_URL}/#founder`, name: FOUNDER.name, url: `${SITE_URL}/about`, sameAs: [FOUNDER.linkedin] },
        publisher: { '@id': `${SITE_URL}/#organization` },
        isPartOf: { '@id': `${SITE_URL}/blog#blog` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'PinPixl', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
          { '@type': 'ListItem', position: 3, name: p.title, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: p.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })),
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header lang="en" />
      <main className="flex-1">
        <section className="relative bg-slate-950 text-white">
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 start-[-10%] h-[30rem] w-[30rem] rounded-full bg-blue-600/35 blur-[120px]" />
            <div className="absolute top-10 end-[-12%] h-[28rem] w-[28rem] rounded-full bg-violet-600/30 blur-[120px]" />
          </div>
          <div className="relative mx-auto max-w-3xl px-4 pb-24 pt-10 sm:px-6 md:pt-14">
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-400">
              <Link href="/" className="hover:text-white">PinPixl</Link>
              <span className="mx-2 text-slate-600" aria-hidden>/</span>
              <Link href="/blog" className="hover:text-white">Blog</Link>
            </nav>
            <h1 className="text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-4xl md:text-[2.75rem]">{p.title}</h1>
            <p className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-300">
              <span>By <Link href="/about" className="font-semibold text-white hover:underline">{FOUNDER.name}</Link>, SEO specialist</span>
              <span>{p.category}</span>
              <time dateTime={p.updated}>Updated {fmt(p.updated)}</time>
              <span>{minutes} min read</span>
            </p>
          </div>
        </section>

        <article className="relative z-10 mx-auto -mt-12 max-w-3xl px-4 pb-16 sm:px-6">
          <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-xl shadow-slate-900/5 md:p-8">
            <p className="text-sm font-semibold text-blue-700">Quick answer</p>
            <p className="mt-3 text-lg leading-relaxed text-slate-800"><RichText text={p.answer} /></p>
            <ul className="mt-5 space-y-2 border-t border-slate-100 pt-5">
              {p.takeaways.map((t) => (
                <li key={t} className="flex gap-2.5 text-[15px] leading-relaxed text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" aria-hidden /> <span><RichText text={t} /></span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10 space-y-5 text-[17px] leading-[1.8] text-slate-700">
            {p.intro.map((x) => <p key={x}><RichText text={x} /></p>)}
          </div>

          <nav aria-label="Contents" className="mt-10 rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-200">
            <p className="text-sm font-bold text-slate-900">In this guide</p>
            <ol className="mt-3 list-decimal space-y-1.5 ps-5 text-[15px] text-slate-700">
              {p.sections.map((s) => <li key={s.title}><a href={`#${anchor(s.title)}`} className="hover:text-blue-700">{s.title}</a></li>)}
              <li><a href="#faq" className="hover:text-blue-700">Frequently asked questions</a></li>
            </ol>
          </nav>

          {p.sections.map((s) => (
            <section key={s.title} id={anchor(s.title)} className="mt-12 scroll-mt-24">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 md:text-[1.7rem]">{s.title}</h2>
              <div className="mt-4 space-y-4 text-[17px] leading-[1.8] text-slate-700">
                {s.paragraphs?.map((x) => <p key={x}><RichText text={x} /></p>)}
                {s.bullets && (
                  <ul className="list-disc space-y-2.5 ps-6 marker:text-blue-500">
                    {s.bullets.map((x) => <li key={x}><RichText text={x} /></li>)}
                  </ul>
                )}
                {s.steps && (
                  <ol className="list-decimal space-y-2.5 ps-6 marker:font-bold marker:text-blue-600">
                    {s.steps.map((x) => <li key={x}><RichText text={x} /></li>)}
                  </ol>
                )}
                {s.table && (
                  <div className="overflow-x-auto rounded-2xl ring-1 ring-slate-200">
                    <table className="w-full min-w-[36rem] text-left text-[15px] leading-relaxed">
                      <thead className="bg-slate-50 text-slate-900">
                        <tr>{s.table.head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-bold">{h}</th>)}</tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {s.table.rows.map((r) => (
                          <tr key={r.join('|')}>{r.map((c, j) => <td key={j} className="px-4 py-3 align-top"><RichText text={c} /></td>)}</tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {s.code && (
                  <figure>
                    <figcaption className="mb-2 text-sm font-semibold text-slate-500">{s.code.label}</figcaption>
                    <pre className="overflow-x-auto rounded-2xl bg-slate-950 p-4 font-mono text-[13.5px] leading-relaxed text-slate-100"><code>{s.code.text}</code></pre>
                  </figure>
                )}
                {s.tip && (
                  <p className="flex gap-3 rounded-2xl bg-amber-50 p-4 text-[15px] leading-relaxed text-amber-900 ring-1 ring-amber-200">
                    <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" aria-hidden /> <span><RichText text={s.tip} /></span>
                  </p>
                )}
              </div>
            </section>
          ))}

          {tools.length > 0 && (
            <aside className="mt-14 rounded-3xl bg-slate-950 p-6 text-white md:p-8">
              <p className="text-sm font-semibold text-blue-200">Free tools for this</p>
              <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                {tools.map((t) => (
                  <li key={t.id}>
                    <Link href={t.path} className="group flex h-full flex-col rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 transition hover:bg-white/10">
                      <span className="font-bold">{t.name}</span>
                      <span className="mt-1 flex-1 text-sm text-slate-400">{t.desc}</span>
                      <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-300">Open <ArrowRight className="h-4 w-4" aria-hidden /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          )}

          <section id="faq" className="mt-14 scroll-mt-24">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 md:text-[1.7rem]">Frequently asked questions</h2>
            <div className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200">
              {p.faqs.map((f) => (
                <details key={f.q} className="group p-5">
                  <summary className="cursor-pointer list-none font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">{f.q}</summary>
                  <p className="mt-3 text-[15px] leading-relaxed text-slate-700"><RichText text={f.a} /></p>
                </details>
              ))}
            </div>
          </section>

          <div className="mt-14 flex items-center gap-4 rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-200">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-lg font-extrabold text-white">AH</div>
            <p className="text-sm leading-relaxed text-slate-600">
              Written by <Link href="/about" className="font-semibold text-slate-900 hover:text-blue-700">{FOUNDER.name}</Link>, an SEO specialist who builds PinPixl and other tools for working with images and search.
            </p>
          </div>
        </article>

        <section className="border-t border-slate-200 bg-slate-50 py-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <h2 className="text-xl font-extrabold text-slate-950">More guides</h2>
            <ul className="mt-5 grid gap-4 md:grid-cols-3">
              {more.map((x) => (
                <li key={x.slug}>
                  <Link href={`/blog/${x.slug}`} className="block h-full rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-200">
                    <span className="block font-bold leading-snug text-slate-900">{x.title}</span>
                    <span className="mt-2 block text-sm text-slate-500">{x.category}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer lang="en" />
    </div>
  );
}
